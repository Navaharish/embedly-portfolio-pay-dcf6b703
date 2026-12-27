import { verifyTurnstileToken } from "@/lib/turnstile.server";

const token = "valid-test-token";
const secret = "test-only-secret";

function mockResponse(body: unknown, status = 200) {
  return async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("Cloudflare Turnstile server verification", () => {
  it("accepts a verified token without sending an IP or device fingerprint", async () => {
    let requestBody = "";
    const fetchMock: typeof fetch = async (_input, init) => {
      requestBody = String(init?.body ?? "");
      return new Response(JSON.stringify({ success: true, hostname: "embeddly.in" }));
    };
    await expect(verifyTurnstileToken(token, secret, fetchMock)).resolves.toEqual({ success: true, hostname: "embeddly.in" });
    expect(requestBody).not.toContain("remote_ip");
    expect(requestBody).not.toContain("fingerprint");
  });

  it("rejects Cloudflare's failure response", async () => {
    await expect(verifyTurnstileToken(token, secret, mockResponse({ success: false, "error-codes": ["invalid-input-response"] })))
      .resolves.toEqual({ success: false, errors: ["invalid-input-response"] });
  });

  it("fails closed on an unavailable service", async () => {
    await expect(verifyTurnstileToken(token, secret, mockResponse({}, 503))).rejects.toThrow("unavailable (503)");
  });

  it("fails closed on malformed success data", async () => {
    await expect(verifyTurnstileToken(token, secret, mockResponse({ success: "yes" }))).rejects.toThrow("invalid verification response");
  });

  it("rejects blank and overlong tokens before any network call", async () => {
    const fetchMock: typeof fetch = async () => { throw new Error("Network must not be called"); };
    await expect(verifyTurnstileToken("", secret, fetchMock)).rejects.toThrow("Invalid Turnstile");
    await expect(verifyTurnstileToken("x".repeat(2049), secret, fetchMock)).rejects.toThrow("Invalid Turnstile");
  });
});

import { requireHumanVerification, isAllowedTurnstileHostname } from "@/lib/turnstile.server";

describe("registration is blocked unless Turnstile verifies", () => {
  it("passes a valid token solved on embeddly.in", async () => {
    await expect(requireHumanVerification(token, secret, mockResponse({ success: true, hostname: "embeddly.in" }))).resolves.toBeUndefined();
  });

  it("blocks when the secret is not configured, without calling Cloudflare", async () => {
    const fetchMock: typeof fetch = async () => { throw new Error("Network must not be called"); };
    await expect(requireHumanVerification(token, undefined, fetchMock)).rejects.toThrow("not configured");
  });

  it("blocks an invalid token", async () => {
    await expect(requireHumanVerification(token, secret, mockResponse({ success: false, "error-codes": ["invalid-input-response"] })))
      .rejects.toThrow("Human verification failed");
  });

  it("blocks an expired or already used token", async () => {
    await expect(requireHumanVerification(token, secret, mockResponse({ success: false, "error-codes": ["timeout-or-duplicate"] })))
      .rejects.toThrow("Human verification failed");
  });

  it("blocks a token solved on another website or with no hostname", async () => {
    await expect(requireHumanVerification(token, secret, mockResponse({ success: true, hostname: "evil.example" }))).rejects.toThrow("Human verification failed");
    await expect(requireHumanVerification(token, secret, mockResponse({ success: true }))).rejects.toThrow("Human verification failed");
  });

  it("blocks when Cloudflare is unavailable", async () => {
    await expect(requireHumanVerification(token, secret, mockResponse({}, 503))).rejects.toThrow("unavailable");
  });

  it("accepts only the site's own hostnames", () => {
    expect(isAllowedTurnstileHostname("embeddly.in")).toBe(true);
    expect(isAllowedTurnstileHostname("www.embeddly.in")).toBe(true);
    expect(isAllowedTurnstileHostname("embedly-portfolio-pay.lovable.app")).toBe(true);
    expect(isAllowedTurnstileHostname("embeddly.in.evil.example")).toBe(false);
    expect(isAllowedTurnstileHostname("localhost")).toBe(false);
  });
});
