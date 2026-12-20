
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
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= max
  );
}

// CREATE SUPPORT TICKET
export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return json({
      success: false,
      error: "Support service is not configured.",
      databaseBindingAvailable: false
    }, 500);
  }

  const contentType = request.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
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

  const email = data.email.trim().toLowerCase();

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
      error: "Invalid support priority."
    }, 400);
  }

  const ticketNumber =
    "HP-" +
    Date.now().toString(36).toUpperCase() +
    "-" +
    crypto.randomUUID().slice(0, 6).toUpperCase();

  try {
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
      data.name.trim(),
      email,
      data.subject.trim(),
      data.category,
      data.priority,
      data.message.trim()
    ).run();

    return json({
      success: true,
      ticketNumber,
      message: "Your support ticket has been submitted successfully."
    }, 201);

  } catch (error) {
    console.error("Ticket database error:", error);

    return json({
      success: false,
      error: "We could not save your ticket. Please try again."
    }, 500);
  }
}

// TEMPORARY DATABASE BINDING DIAGNOSTIC
export async function onRequestGet({ env }) {
  return json({
    success: true,
    databaseBindingAvailable: Boolean(env.DB),
    databaseBindingType: typeof env.DB
  });
}
