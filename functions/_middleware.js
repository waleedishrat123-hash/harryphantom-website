export async function onRequest({ request, next }) {
  const url = new URL(request.url);

  // Keep one public hostname so www and apex URLs cannot compete as duplicates.
  if (url.hostname.toLowerCase() === "www.harryphantom.com") {
    url.hostname = "harryphantom.com";
    return Response.redirect(url.toString(), 301);
  }

  return next();
}
