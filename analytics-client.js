(() => {
  "use strict";
  let sessionId;
  try {
    sessionId = sessionStorage.getItem("hp_analytics_session");
    if (!sessionId) {
      sessionId = (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === "x" ? r : (r & 3 | 8)).toString(16);
      }));
      sessionStorage.setItem("hp_analytics_session", sessionId);
    }
  } catch {
    sessionId = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + "-anonymous-session";
  }

  let referrer = "Direct / unknown";
  try {
    if (document.referrer) {
      const ref = new URL(document.referrer);
      referrer = ref.hostname + ref.pathname;
    }
  } catch {}

  const payload = {
    session_id: sessionId,
    page_path: location.pathname,
    page_title: document.title || location.pathname,
    referrer
  };

  fetch("/api/analytics", {
    method: "POST",
    credentials: "same-origin",
    keepalive: true,
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});
})();
