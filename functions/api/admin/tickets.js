const ADMIN_EMAIL = "waleedishrat123@gmail.com";
const SENDER_EMAIL = "HarryPhantom Support <support@mail.harryphantom.com>";
const ALLOWED_STATUSES = ["open", "in_progress", "resolved", "closed"];
const ALLOWED_PRIORITIES = ["low", "normal", "high", "urgent"];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

async function sendReplyEmail(env, ticket, reply) {
  if (!env.RESEND_API_KEY) return false;

  const safeName = escapeHtml(ticket.customer_name);
  const safeTicket = escapeHtml(ticket.ticket_number);
  const safeSubject = escapeHtml(ticket.subject);
  const safeReply = escapeHtml(reply).replace(/\n/g, "<br>");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: SENDER_EMAIL,
        to: [ticket.customer_email],
        reply_to: ADMIN_EMAIL,
        subject: `Update on your HarryPhantom support ticket ${ticket.ticket_number}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#172033;line-height:1.6">
            <h2 style="color:#1769e0">HarryPhantom Support</h2>
            <p>Hello ${safeName},</p>
            <p>There is an update to your support ticket <strong>${safeTicket}</strong>.</p>
            <p><strong>Subject:</strong> ${safeSubject}</p>
            <div style="padding:16px;background:#f1f5fb;border-radius:10px">
              <strong>Reply from support:</strong><br>${safeReply}
            </div>
            <p>You can track your ticket at <a href="https://harryphantom.com/track.html">HarryPhantom Ticket Tracking</a>.</p>
            <p>Regards,<br>HarryPhantom Support Team</p>
          </div>
        `,
      }),
    });
    if (!response.ok) {
      console.error("Admin reply email failed:", response.status, await response.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("Admin reply email error:", error);
    return false;
  }
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ success: false, error: "Database unavailable." }, 503);

  const url = new URL(request.url);
  const status = url.searchParams.get("status") || "all";
  const search = (url.searchParams.get("q") || "").trim().slice(0, 150);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 50, 1), 100);
  const offset = Math.max(Number(url.searchParams.get("offset")) || 0, 0);

  if (status !== "all" && !ALLOWED_STATUSES.includes(status)) {
    return json({ success: false, error: "Invalid status filter." }, 400);
  }

  try {
    const where = [];
    const values = [];

    if (status !== "all") {
      where.push("status = ?");
      values.push(status);
    }

    if (search) {
      where.push("(ticket_number LIKE ? OR customer_name LIKE ? OR customer_email LIKE ? OR subject LIKE ?)");
      const term = `%${search}%`;
      values.push(term, term, term, term);
    }

    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const countRow = await env.DB.prepare(
      `SELECT COUNT(*) AS total FROM tickets ${clause}`
    ).bind(...values).first();

    const summary = await env.DB.prepare(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS open, SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress, SUM(CASE WHEN status IN ('resolved', 'closed') THEN 1 ELSE 0 END) AS completed, SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) AS urgent FROM tickets"
    ).first();

    const rows = await env.DB.prepare(
      `SELECT id, ticket_number, customer_name, customer_email, subject, category, priority, message, status, admin_reply, created_at, updated_at
       FROM tickets ${clause}
       ORDER BY datetime(created_at) DESC
       LIMIT ? OFFSET ?`
    ).bind(...values, limit, offset).all();

    return json({
      success: true,
      tickets: rows.results || [],
      total: countRow?.total || 0,
      summary: { total: summary?.total || 0, open: summary?.open || 0, in_progress: summary?.in_progress || 0, completed: summary?.completed || 0, urgent: summary?.urgent || 0 },
      limit,
      offset,
    });
  } catch (error) {
    console.error("Admin ticket list error:", error);
    return json({ success: false, error: "Could not load tickets." }, 500);
  }
}

export async function onRequestPatch({ request, env }) {
  if (!env.DB) return json({ success: false, error: "Database unavailable." }, 503);

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ success: false, error: "Invalid JSON." }, 400);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return json({ success: false, error: "Invalid request data." }, 400);
  }

  const ticketNumber = typeof data.ticket_number === "string" ? data.ticket_number.trim() : "";
  const status = typeof data.status === "string" ? data.status.trim() : "";
  const reply = typeof data.admin_reply === "string" ? data.admin_reply.trim() : "";
  const priority = data.priority === undefined ? null : (typeof data.priority === "string" ? data.priority.trim() : "");

  if (!ticketNumber || ticketNumber.length > 64) {
    return json({ success: false, error: "A valid ticket number is required." }, 400);
  }
  if (!ALLOWED_STATUSES.includes(status)) {
    return json({ success: false, error: "Invalid ticket status." }, 400);
  }
  if (priority !== null && !ALLOWED_PRIORITIES.includes(priority)) {
    return json({ success: false, error: "Invalid ticket priority." }, 400);
  }
  if (reply.length > 5000) {
    return json({ success: false, error: "Reply must be 5,000 characters or fewer." }, 400);
  }

  try {
    const ticket = await env.DB.prepare(
      "SELECT ticket_number, customer_name, customer_email, subject, priority FROM tickets WHERE ticket_number = ?"
    ).bind(ticketNumber).first();

    if (!ticket) return json({ success: false, error: "Ticket not found." }, 404);

    await env.DB.prepare(
      "UPDATE tickets SET status = ?, priority = ?, admin_reply = ?, updated_at = CURRENT_TIMESTAMP WHERE ticket_number = ?"
    ).bind(status, priority || ticket.priority || "normal", reply || null, ticketNumber).run();

    let emailSent = null;
    if (reply) emailSent = await sendReplyEmail(env, ticket, reply);

    return json({
      success: true,
      ticket_number: ticketNumber,
      status,
      priority: priority || ticket.priority || "normal",
      reply_email_sent: emailSent,
      message: "Ticket updated.",
    });
  } catch (error) {
    console.error("Admin ticket update error:", error);
    return json({ success: false, error: "Could not update ticket." }, 500);
  }
}

