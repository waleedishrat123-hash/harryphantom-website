function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ success: false, error: "Database unavailable." }, 503);
  const url = new URL(request.url);
  const days = Math.min(Math.max(Number(url.searchParams.get("days")) || 7, 1), 90);
  const cutoff = `-${days} days`;

  try {
    const totals = await env.DB.prepare(
      "SELECT COUNT(*) AS page_views, COUNT(DISTINCT session_id) AS visitors, COUNT(DISTINCT page_path) AS pages FROM analytics_events WHERE datetime(created_at) >= datetime('now', ?)"
    ).bind(cutoff).first();

    const previous = await env.DB.prepare(
      "SELECT COUNT(*) AS page_views, COUNT(DISTINCT session_id) AS visitors FROM analytics_events WHERE datetime(created_at) >= datetime('now', ?) AND datetime(created_at) < datetime('now', ?)"
    ).bind(`-${days * 2} days`, cutoff).first();

    const daily = await env.DB.prepare(
      "SELECT date(created_at) AS day, COUNT(*) AS views, COUNT(DISTINCT session_id) AS visitors FROM analytics_events WHERE datetime(created_at) >= datetime('now', ?) GROUP BY date(created_at) ORDER BY day ASC"
    ).bind(cutoff).all();

    const popular = await env.DB.prepare(
      "SELECT page_path, COUNT(*) AS views, COUNT(DISTINCT session_id) AS visitors FROM analytics_events WHERE datetime(created_at) >= datetime('now', ?) GROUP BY page_path ORDER BY views DESC LIMIT 10"
    ).bind(cutoff).all();

    const countries = await env.DB.prepare(
      "SELECT country, COUNT(*) AS views FROM analytics_events WHERE datetime(created_at) >= datetime('now', ?) GROUP BY country ORDER BY views DESC LIMIT 10"
    ).bind(cutoff).all();

    const devices = await env.DB.prepare(
      "SELECT device, COUNT(*) AS views FROM analytics_events WHERE datetime(created_at) >= datetime('now', ?) GROUP BY device ORDER BY views DESC"
    ).bind(cutoff).all();

    const recent = await env.DB.prepare(
      "SELECT page_path, page_title, country, device, browser, referrer, created_at FROM analytics_events ORDER BY id DESC LIMIT 30"
    ).all();

    return json({
      success: true,
      days,
      totals: { page_views: totals?.page_views || 0, visitors: totals?.visitors || 0, pages: totals?.pages || 0 },
      previous: { page_views: previous?.page_views || 0, visitors: previous?.visitors || 0 },
      daily: daily.results || [],
      popular: popular.results || [],
      countries: countries.results || [],
      devices: devices.results || [],
      recent: recent.results || []
    });
  } catch (error) {
    console.error("Admin analytics error:", error);
    return json({ success: false, error: "Could not load analytics. Confirm the analytics database migration has been run." }, 500);
  }
}

export async function onRequestPost() {
  return json({ success: false, error: "Method not allowed." }, 405);
}
