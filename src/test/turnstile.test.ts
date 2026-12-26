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
