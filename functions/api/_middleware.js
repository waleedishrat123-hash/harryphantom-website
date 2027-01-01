// Per-visitor limits for public forms: [max requests, window in seconds].
const LIMITS = {
  "/api/tickets": [5, 3600],
  "/api/reviews": [5, 3600],
  "/api/newsletter": [5, 3600],
  "/api/chat": [5, 3600],
  "/api/track": [20, 900],
};

async function sha256(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function isLimited(env, key, max, windowSeconds) {
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL)"
  ).run();
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare("DELETE FROM rate_limits WHERE expires_at <= ?").bind(now).run();
  const row = await env.DB.prepare(
    "INSERT INTO rate_limits (key, count, expires_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count"
  ).bind(key, now + windowSeconds).first();
  return row.count > max;
}

export async function onRequest({ request, env, next }) {
  const path = new URL(request.url).pathname.replace(/\/+$/, "").toLowerCase();
  const limit = LIMITS[path];
  if (request.method !== "POST" || !limit || !env.DB) return next();

  // Open chats poll by POST, so only starting a new chat counts.
  if (path === "/api/chat") {
    const body = await request.clone().json().catch(() => null);
    if (body?.action !== "start") return next();
  }

  try {
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (await isLimited(env, await sha256(path + "|" + ip), limit[0], limit[1])) {
      const text = "Too many requests. Please try again later.";
      return new Response(JSON.stringify({ success: false, error: text, message: text }), {
        status: 429,
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
      });
    }
  } catch (error) {
    // A limiter fault must not take the forms offline.
    console.error("Rate limit check failed:", error);
  }

  return next();
}
