import { withSecurityHeaders, isPreviewHostname } from "@/lib/security-headers";

function secured(url: string) {
  return withSecurityHeaders(new Response("ok", { headers: { "X-Test": "preserved" } }), new Request(url));
}

describe("security response headers", () => {
  it("sets transport and framing protections on the public domain", () => {
    const response = secured("https://embeddly.in/enrol");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("Strict-Transport-Security")).toContain("max-age=63072000");
    expect(response.headers.get("X-Test")).toBe("preserved");
  });

  it.each([
    "https://id-preview--365d4904-1d73-4672-a8d8-d3c9dbb29d70.lovable.app",
    "https://id-preview-6--365d4904-1d73-4672-a8d8-d3c9dbb29d70.lovable.app",
    "https://preview-abcdef1234--embeddly.lovable.app",
    "https://project--365d4904-1d73-4672-a8d8-d3c9dbb29d70-dev.lovable.app",
  ])("keeps editor preview framing available on %s", (url) => {
    expect(isPreviewHostname(new URL(url).hostname)).toBe(true);
    const response = secured(url);
    expect(response.headers.get("X-Frame-Options")).toBeNull();
    expect(response.headers.get("Strict-Transport-Security")).toBeNull();
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("does not treat the published host or an arbitrary lookalike as a preview", () => {
    expect(isPreviewHostname("embedly-portfolio-pay.lovable.app")).toBe(false);
    expect(isPreviewHostname("id-preview--attacker.example.com")).toBe(false);
    expect(secured("https://embedly-portfolio-pay.lovable.app").headers.get("X-Frame-Options")).toBe("DENY");
  });

  it("reports a resource policy without enforcing it", () => {
    const response = secured("http://localhost:8080/enrol");
    const policy = response.headers.get("Content-Security-Policy-Report-Only") ?? "";
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("https://challenges.cloudflare.com");
    expect(policy).toContain("https://fonts.googleapis.com");
    expect(response.headers.get("Content-Security-Policy")).toBeNull();
  });

  it("adds protections to an immutable redirect without replacing it", () => {
    const redirect = Response.redirect("https://embeddly.in/enrol", 307);
    const response = withSecurityHeaders(redirect, new Request("https://embeddly.in/"));

    expect(response.status).toBe(307);
    expect(response.headers.get("Location")).toBe("https://embeddly.in/enrol");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
  });

  it("does not set production transport or framing headers on localhost", () => {
    const response = secured("http://localhost:8080");
    expect(response.headers.get("X-Frame-Options")).toBeNull();
    expect(response.headers.get("Strict-Transport-Security")).toBeNull();
  });
});
