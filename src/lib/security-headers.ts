const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

/** Request-host classification only; it never grants access to private data. */
export function isPreviewHostname(hostname: string) {
  const host = hostname.toLowerCase();
  if (!PREVIEW_SUFFIXES.some((suffix) => host.endsWith(suffix))) return false;
  const firstLabel = host.split(".")[0] ?? "";
  return /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(firstLabel)
    || /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/.test(firstLabel)
    || /^project--[0-9a-f-]{36}-dev$/.test(firstLabel);
}

const REPORT_ONLY_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "img-src 'self' data: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://lovable.dev https://*.lovable.dev",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://lovable.dev https://*.lovable.dev https://challenges.cloudflare.com",
  "frame-src 'self' https://challenges.cloudflare.com",
  "form-action 'self' https://rzp.io https://pages.razorpay.com https://checkout.razorpay.com",
  "manifest-src 'self'",
].join("; ");

export function withSecurityHeaders(response: Response, request: Request) {
  const url = new URL(request.url);
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const isPublicHttps = url.protocol === "https:" && !isLocal && !isPreviewHostname(url.hostname);

  // Fetched and redirect responses can have immutable headers, so copy before modifying.
  const securedResponse = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });

  securedResponse.headers.set("X-Content-Type-Options", "nosniff");
  securedResponse.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  securedResponse.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  securedResponse.headers.set("Content-Security-Policy-Report-Only", REPORT_ONLY_CSP);

  if (isPublicHttps) {
    securedResponse.headers.set("X-Frame-Options", "DENY");
    securedResponse.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  } else {
    // The Lovable editor must be able to frame recognised preview hosts.
    securedResponse.headers.delete("X-Frame-Options");
    securedResponse.headers.delete("Strict-Transport-Security");
  }

  return securedResponse;
}
