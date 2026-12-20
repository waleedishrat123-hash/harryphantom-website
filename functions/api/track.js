
const SENDER_EMAIL = "HarryPhantom Support <support@mail.harryphantom.com>";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });

async function hashCode(code) {
  const data = new TextEncoder().encode(code);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

function generateCode() {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);

  return String(bytes[0] % 1000000).padStart(6, "0");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function sendVerificationEmail(env, email, code, ticketNumber) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: SENDER_EMAIL,
      to: [email],
      subject: `Your HarryPhantom ticket verification code`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033;padding:24px">
          <h2 style="color:#087cff">HarryPhantom Support</h2>

          <p>We received a request to access your support ticket.</p>

          <p><strong>Ticket number:</strong> ${escapeHtml(ticketNumber)}</p>

          <p>Your verification code is:</p>

          <div style="font-size:32px;font-weight:bold;letter-spacing:8px;padding:18px;background:#f1f5fb;text-align:center;border-radius:10px">
            ${code}
          </div>

          <p>This code expires in <strong>10 minutes</strong>.</p>

          <p>If you did not request this code, you can safely ignore this email.</p>

          <hr style="border:0;border-top:1px solid #ddd;margin:24px 0">

          <p style="font-size:12px;color:#667085">
            HarryPhantom · Remote IT Support Worldwide
          </p>
        </div>
      `
    })
  });

  if (!response.ok) {
    throw new Error("Email delivery failed");
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.DB || !env.RESEND_API_KEY) {
      return json({
        success: false,
        message: "Support tracking is temporarily unavailable."
      }, 503);
    }

    const contentType = request.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      return json({
        success: false,
        message: "JSON request required."
      }, 415);
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return json({
        success: false,
        message: "Invalid request."
      }, 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({
        success: false,
        message: "Invalid request."
      }, 400);
    }

    const action = body.action;
    const ticketNumber = String(body.ticketNumber || "").trim().toUpperCase();
    const email = String(body.email || "").trim().toLowerCase();

    if (
      !ticketNumber ||
      ticketNumber.length > 80 ||
      !/^[A-Z0-9-]+$/.test(ticketNumber) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      return json({
        success: false,
        message: "Please enter a valid ticket number and email address."
      }, 400);
    }

    if (action === "send-code") {
      const ticket = await env.DB.prepare(`
        SELECT ticket_number, customer_email
        FROM tickets
        WHERE ticket_number = ?
        AND LOWER(customer_email) = ?
        LIMIT 1
      `).bind(ticketNumber, email).first();

      // Use the same response whether or not the ticket exists.
      const genericMessage =
        "If your ticket details match our records, a verification code will be sent to your registered email.";

      if (!ticket) {
        return json({
          success: true,
          message: genericMessage
        });
      }

      const recent = await env.DB.prepare(`
        SELECT COUNT(*) AS total
        FROM ticket_verifications
        WHERE ticket_number = ?
        AND customer_email = ?
        AND created_at >= datetime('now', '-15 minutes')
      `).bind(ticketNumber, email).first();

      if (Number(recent?.total || 0) >= 3) {
        return json({
          success: true,
          message: genericMessage
        });
      }

      const code = generateCode();
      const codeHash = await hashCode(code);

      await env.DB.prepare(`
        DELETE FROM ticket_verifications
        WHERE expires_at <= datetime('now')
      `).run();

      const inserted = await env.DB.prepare(`
        INSERT INTO ticket_verifications
        (ticket_number, customer_email, code_hash, expires_at)
        VALUES (?, ?, ?, datetime('now', '+10 minutes'))
      `).bind(ticketNumber, email, codeHash).run();

      try {
        await sendVerificationEmail(
          env,
          email,
          code,
          ticketNumber
        );
      } catch (error) {
        await env.DB.prepare(`
          DELETE FROM ticket_verifications
          WHERE id = ?
        `).bind(inserted.meta.last_row_id).run();

        console.error("Verification email failed:", error);

        return json({
          success: false,
          message: "We couldn't send your verification email. Please try again later."
        }, 502);
      }

      return json({
        success: true,
        message: genericMessage
      });
    }

    if (action === "verify-code") {
      const code = String(body.code || "").trim();

      if (!/^\d{6}$/.test(code)) {
        return json({
          success: false,
          message: "Enter your 6-digit verification code."
        }, 400);
      }

      const verification = await env.DB.prepare(`
        SELECT id, code_hash, attempts
        FROM ticket_verifications
        WHERE ticket_number = ?
        AND customer_email = ?
        AND expires_at > datetime('now')
        ORDER BY id DESC
        LIMIT 1
      `).bind(ticketNumber, email).first();

      if (!verification || Number(verification.attempts) >= 5) {
        return json({
          success: false,
          message: "Your code is invalid or expired. Request a new code."
        }, 400);
      }

      const submittedHash = await hashCode(code);

      if (submittedHash !== verification.code_hash) {
        await env.DB.prepare(`
          UPDATE ticket_verifications
          SET attempts = attempts + 1
          WHERE id = ?
        `).bind(verification.id).run();

        return json({
          success: false,
          message: "Incorrect verification code."
        }, 400);
      }

      const ticket = await env.DB.prepare(`
        SELECT
          ticket_number,
          customer_name,
          subject,
          category,
          priority,
          message,
          status,
          admin_reply,
          created_at,
          updated_at
        FROM tickets
        WHERE ticket_number = ?
        AND LOWER(customer_email) = ?
        LIMIT 1
      `).bind(ticketNumber, email).first();

      if (!ticket) {
        return json({
          success: false,
          message: "Ticket could not be found."
        }, 404);
      }

      await env.DB.prepare(`
        DELETE FROM ticket_verifications
        WHERE ticket_number = ?
        AND customer_email = ?
      `).bind(ticketNumber, email).run();

      return json({
        success: true,
        message: "Ticket verified successfully.",
        ticket
      });
    }

    return json({
      success: false,
      message: "Invalid tracking action."
    }, 400);

  } catch (error) {
    console.error("Ticket tracking error:", error);

    return json({
      success: false,
      message: "An unexpected error occurred. Please try again later."
    }, 500);
  }
}
