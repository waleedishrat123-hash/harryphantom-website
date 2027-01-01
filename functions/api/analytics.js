const SITE_ORIGIN = "https://harryphantom.com";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function classifyBrowser(ua) {
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\//i.test(ua)) return "Opera";
  if (/Firefox\//i.test(ua)) return "Firefox";
  if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) return "Chrome";
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return "Safari";
  return "Other";
}

function classifyDevice(ua) {
  if (/bot|crawler|spider|headless|preview/i.test(ua)) return "Bot / automated";
  if (/tablet|ipad/i.test(ua)) return "Tablet";
  if (/mobile|iphone|android/i.test(ua)) return "Mobile";
  return "Desktop";
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ success: false, error: "Analytics database unavailable." }, 503);
  const origin = request.headers.get("Origin");
  if (origin && origin !== SITE_ORIGIN && origin !== "https://www.harryphantom.com") {
    return json({ success: false, error: "Origin not allowed." }, 403);
  }

  let data;
  try { data = await request.json(); }
  catch { return json({ success: false, error: "Invalid JSON." }, 400); }

  const sessionId = typeof data.session_id === "string" ? data.session_id : "";
  const pagePath = typeof data.page_path === "string" ? data.page_path : "";
  const pageTitle = typeof data.page_title === "string" ? data.page_title.slice(0, 180) : "";
  const referrer = typeof data.referrer === "string" ? data.referrer.slice(0, 300) : "";
  if (!/^[a-f0-9-]{20,64}$/i.test(sessionId) || !/^\/(?!\/)[^\r\n]{0,250}$/.test(pagePath) || pagePath.startsWith("/admin") || pagePath.startsWith("/api/")) {
    return json({ success: false, error: "Invalid analytics event." }, 400);
  }

  const ua = request.headers.get("User-Agent") || "Unknown";
  const country = request.cf?.country || "Unknown";
  const device = classifyDevice(ua);
  const browser = classifyBrowser(ua);
  const event = { page_path: pagePath, page_title: pageTitle || pagePath, country, device, browser, referrer: referrer || "Direct / unknown" };

  try {
    await env.DB.prepare(
      "INSERT INTO analytics_events (session_id, page_path, page_title, referrer, country, device, browser) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).bind(sessionId, pagePath, event.page_title, event.referrer, country, device, browser).run();

    return json({ success: true });
  } catch (error) {
    console.error("Analytics event error:", error);
    return json({ success: false, error: "Could not record page view." }, 500);
  }
}

export async function onRequestGet() {
  return json({ success: false, error: "Method not allowed." }, 405);
}
