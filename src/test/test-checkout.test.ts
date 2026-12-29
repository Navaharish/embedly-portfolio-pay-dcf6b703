import { describe, expect, it } from "vitest";
import { testCheckoutUrl } from "@/lib/test-checkout";

const page = "https://rzp.io/rzp/embeddly-test";
const preview = "id-preview--365d4904-1d73-4672-a8d8-d3c9dbb29d70.lovable.app";
const dev = "project--365d4904-1d73-4672-a8d8-d3c9dbb29d70-dev.lovable.app";

describe("Razorpay Test Mode checkout gating", () => {
  it("is offered on preview hosts when the page and secret are set", () => {
    expect(testCheckoutUrl(preview, "secret", page)).toBe(page);
    expect(testCheckoutUrl(dev, "secret", page)).toBe(page);
  });
  it("is never offered on the public site", () => {
    for (const host of ["embeddly.in", "www.embeddly.in", "embedly-portfolio-pay.lovable.app", "project--365d4904-1d73-4672-a8d8-d3c9dbb29d70.lovable.app"]) {
      expect(testCheckoutUrl(host, "secret", page)).toBeNull();
    }
  });
  it("stays off without the separate test webhook secret", () => {
    expect(testCheckoutUrl(preview, undefined, page)).toBeNull();
    expect(testCheckoutUrl(preview, "", page)).toBeNull();
  });
  it("stays off until a test page link is supplied", () => {
    expect(testCheckoutUrl(preview, "secret")).toBeNull();
    expect(testCheckoutUrl(preview, "secret", "")).toBeNull();
  });
  it("rejects links that are not Razorpay payment pages", () => {
    expect(testCheckoutUrl(preview, "secret", "https://example.com/pay")).toBeNull();
    expect(testCheckoutUrl(preview, "secret", "http://rzp.io/rzp/x")).toBeNull();
    expect(testCheckoutUrl(preview, "secret", "not a link")).toBeNull();
  });
});
