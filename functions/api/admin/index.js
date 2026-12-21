export async function onRequestGet() {
  return new Response(
    JSON.stringify({
      success: true,
      message: "HarryPhantom Admin API authentication is working.",
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );
}

export async function onRequest(context) {
  if (context.request.method !== "GET") {
    return new Response(
      JSON.stringify({ success: false, error: "Method not allowed." }),
      {
        status: 405,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          Allow: "GET",
        },
      },
    );
  }

  return context.next();
}
