const encoder = new TextEncoder();

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

function jsonError(message, status) {
  return new Response(JSON.stringify({ success: false, error: message }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function verifyAccessToken(request, env) {
  const teamDomain = env.ACCESS_TEAM_DOMAIN;
  const expectedAudience = env.ACCESS_ADMIN_AUD;

  if (!teamDomain || !expectedAudience) {
    throw new Error("Access authentication is not configured.");
  }

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || token.length > 20000) {
    throw new Error("Missing or invalid Access assertion.");
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed Access assertion.");
  }

  const header = decodeJsonPart(parts[0]);
  const payload = decodeJsonPart(parts[1]);

  if (header.alg !== "RS256" || typeof header.kid !== "string") {
    throw new Error("Unsupported Access assertion.");
  }

  const issuer = teamDomain.replace(/\/$/, "");
  if (payload.iss !== issuer) {
    throw new Error("Invalid Access issuer.");
  }

  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audiences.includes(expectedAudience)) {
    throw new Error("Invalid Access audience.");
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= now) {
    throw new Error("Expired Access assertion.");
  }
  if (typeof payload.nbf === "number" && payload.nbf > now) {
    throw new Error("Access assertion is not active yet.");
  }

  if (
    typeof payload.email !== "string" ||
    payload.email.toLowerCase() !== "waleedishrat123@gmail.com"
  ) {
    throw new Error("This account is not authorized.");
  }

  const certsUrl = issuer + "/cdn-cgi/access/certs";
  const certsResponse = await fetch(certsUrl, {
    cf: { cacheTtl: 300, cacheEverything: true },
  });

  if (!certsResponse.ok) {
    throw new Error("Unable to retrieve Access signing keys.");
  }

  const certs = await certsResponse.json();
  const jwk = certs.keys?.find((key) => key.kid === header.kid);

  if (!jwk || jwk.kty !== "RSA" || (jwk.use && jwk.use !== "sig") || (jwk.alg && jwk.alg !== "RS256")) {
    throw new Error("Unrecognized Access signing key.");
  }

  const publicKey = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );

  const signingInput = encoder.encode(parts[0] + "." + parts[1]);
  const signature = decodeBase64Url(parts[2]);
  const validSignature = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    publicKey,
    signature,
    signingInput,
  );

  if (!validSignature) {
    throw new Error("Invalid Access signature.");
  }

  return {
    email: payload.email,
    name: typeof payload.name === "string" ? payload.name : "",
  };
}

export async function onRequest(context) {
  try {
    const identity = await verifyAccessToken(context.request, context.env);
    context.data.admin = identity;
    return await context.next();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Authentication failed.";
    const status = message === "This account is not authorized." ? 403 : 401;
    return jsonError(status === 403 ? message : "Unauthorized admin request.", status);
  }
}
