import { describe, it, expect } from "vitest";
import { totalFor, paymentLinkFor } from "@/lib/plans";

describe("plan pricing", () => {
  it("Basic without kit is 2900", () => expect(totalFor("basic", false)).toBe(2900));
  it("Basic with kit is 5900", () => expect(totalFor("basic", true)).toBe(5900));
  it("Classic without kit is 5500", () => expect(totalFor("classic", false)).toBe(5500));
  it("Classic with kit is 8500", () => expect(totalFor("classic", true)).toBe(8500));
});

describe("payment page routing", () => {
  it("routes each combination to its own Razorpay page", () => {
    expect(paymentLinkFor("basic", false)).toBe("https://rzp.io/rzp/embeddlytrainingfee");
    expect(paymentLinkFor("basic", true)).toBe("https://pages.razorpay.com/withKit");
    expect(paymentLinkFor("classic", false)).toBe("https://rzp.io/rzp/yBshSZE");
    expect(paymentLinkFor("classic", true)).toBe("https://rzp.io/rzp/2DlV17E");
  });
});
