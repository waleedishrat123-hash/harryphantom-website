
const ALLOWED_CATEGORIES = [
  "General IT Support",
  "Windows Support",
  "macOS Support",
  "Microsoft 365",
  "Google Workspace",
  "Network & Connectivity",
  "Security & Malware",
  "Other"
];

const ALLOWED_PRIORITIES = ["low", "normal", "high", "urgent"];

const ADMIN_EMAIL = "waleedishrat123@gmail.com";
const SENDER_EMAIL = "HarryPhantom Support <support@mail.harryphantom.com>";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function validText(value, max) {
  return typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= max;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// SEND EMAIL THROUGH RESEND
async function sendEmail(env, emailData) {
  if (!env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not configured.");
    return false;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: SENDER_EMAIL,
        reply_to: ADMIN_EMAIL,
        ...emailData
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Resend email error:", response.status, error);
      return false;
    }

    return true;

  } catch (error) {
    console.error("Email sending failed:", error);
    return false;
  }
}

// CREATE SUPPORT TICKET
export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return json({
      success: false,
      error: "Support service is temporarily unavailable."
    }, 503);
  }

  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return json({
      success: false,
      error: "Invalid request format."
    }, 415);
  }

  let data;

  try {
    data = await request.json();
  } catch {
    return json({
      success: false,
      error: "Invalid JSON."
    }, 400);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return json({
      success: false,
      error: "Invalid request data."
    }, 400);
  }

  if (
    !validText(data.name, 100) ||
    !validText(data.email, 254) ||
    !validText(data.subject, 150) ||
    !validText(data.message, 5000)
  ) {
    return json({
      success: false,
      error: "Please complete all required fields within the allowed limits."
    }, 400);
  }

  const name = data.name.trim();
  const email = data.email.trim().toLowerCase();
  const subject = data.subject.trim();
  const message = data.message.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({
      success: false,
      error: "Please enter a valid email address."
    }, 400);
  }

  if (!ALLOWED_CATEGORIES.includes(data.category)) {
    return json({
      success: false,
      error: "Invalid support category."
    }, 400);
  }

  if (!ALLOWED_PRIORITIES.includes(data.priority)) {
    return json({
      success: false,
      error: "Invalid priority."
    }, 400);
  }

  const ticketNumber =
    "HP-" +
    Date.now().toString(36).toUpperCase() +
    "-" +
    crypto.randomUUID().slice(0, 6).toUpperCase();

  try {
    // SAVE TICKET TO CLOUDFLARE D1
    await env.DB.prepare(`
      INSERT INTO tickets (
        ticket_number,
        customer_name,
        customer_email,
        subject,
        category,
        priority,
        message
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      ticketNumber,
      name,
      email,
      subject,
      data.category,
      data.priority,
      message
    ).run();

  } catch (error) {
    console.error("Ticket database error:", error);

    return json({
      success: false,
      error: "We could not save your ticket. Please try again."
    }, 500);
  }

  // PREPARE SAFE EMAIL CONTENT
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeCategory = escapeHtml(data.category);
  const safePriority = escapeHtml(data.priority);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

  // SEND CUSTOMER CONFIRMATION AND ADMIN NOTIFICATION
  const emailResults = await Promise.allSettled([
    sendEmail(env, {
      to: [email],
      subject: `HarryPhantom Support Ticket Received - ${ticketNumber}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#172033;line-height:1.6">
          <h2 style="color:#1769e0">HarryPhantom Support</h2>
          <p>Hello ${safeName},</p>
          <p>Thank you for contacting HarryPhantom. Your support ticket has been successfully received.</p>
          <div style="background:#f1f5fb;padding:20px;border-radius:10px">
            <p><strong>Your ticket number:</strong></p>
            <h2 style="color:#1769e0">${ticketNumber}</h2>
            <p><strong>Subject:</strong> ${safeSubject}</p>
            <p><strong>Category:</strong> ${safeCategory}</p>
            <p><strong>Priority:</strong> ${safePriority}</p>
            <p><strong>Status:</strong> Open</p>
          </div>
          <p>Please keep your ticket number for future reference.</p>
          <p>For assistance, reply to this email and our team will be notified.</p>
          <p>Regards,<br><strong>HarryPhantom Support Team</strong></p>
          <p><a href="https://harryphantom.com">harryphantom.com</a></p>
        </div>
      `
    }),

    sendEmail(env, {
      to: [ADMIN_EMAIL],
      subject: `New Support Ticket: ${ticketNumber} - ${subject}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:650px;margin:auto;color:#172033;line-height:1.6">
          <h2 style="color:#1769e0">New HarryPhantom Support Ticket</h2>
          <div style="background:#f1f5fb;padding:20px;border-radius:10px">
            <p><strong>Ticket:</strong> ${ticketNumber}</p>
            <p><strong>Customer:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            <p><strong>Subject:</strong> ${safeSubject}</p>
            <p><strong>Category:</strong> ${safeCategory}</p>
            <p><strong>Priority:</strong> ${safePriority}</p>
            <p><strong>Status:</strong> Open</p>
          </div>
          <h3>Customer Message</h3>
          <div style="padding:15px;border:1px solid #ddd;border-radius:8px">
            ${safeMessage}
          </div>
          <p>Reply to this notification to contact the customer.</p>
          <p><a href="https://harryphantom.com">HarryPhantom Website</a></p>
        </div>
      `
    })
  ]);

  const customerEmailSent =
    emailResults[0].status === "fulfilled" && emailResults[0].value;

  const adminEmailSent =
    emailResults[1].status === "fulfilled" && emailResults[1].value;

  if (!customerEmailSent || !adminEmailSent) {
    console.error("One or more ticket email notifications failed.", {
      customerEmailSent,
      adminEmailSent
    });
  }

  return json({
    success: true,
    ticketNumber,
    message: "Your support ticket has been submitted successfully."
  }, 201);
}

// DISABLE PUBLIC TICKET LOOKUP
export async function onRequestGet() {
  return json({
    success: false,
    error: "Ticket lookup requires secure verification."
  }, 405);
}
