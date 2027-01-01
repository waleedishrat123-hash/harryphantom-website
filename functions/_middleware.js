export async function onRequest({ request, next }) {
  const url = new URL(request.url);

  // Keep one public hostname so www and apex URLs cannot compete as duplicates.
  if (url.hostname.toLowerCase() === "www.harryphantom.com") {
    url.hostname = "harryphantom.com";
    return Response.redirect(url.toString(), 301);
  }

  // Project files that must not be served as part of the website.
  const path = url.pathname.toLowerCase();
  if (path.startsWith("/migrations") || path === "/readme.md" || path === "/readme" || path === "/wrangler.toml" || path === "/build-css.sh") {
    return new Response("Not found", { status: 404 });
  }

  return next();
}
