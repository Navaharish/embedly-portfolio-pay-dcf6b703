import { describe, it, expect } from "vitest";
import { PLANS, totalFor, paymentLinkFor, checkoutReadyFor, requireMatchingCheckout } from "@/lib/plans";
import { registrationSchema } from "@/lib/registration";

const valid = { fullName: "Test Student", phone: "9876543210", email: "test@example.com", college: "Test College", department: "ECE", year: "2nd", plan: "basic", location: "salem", withKit: false, ageConfirmed: true, confirmed: true, registrationConsent: true, courseCommunicationsConsent: true, marketingConsent: false };

describe("single workshop plan", () => {
  it("offers only Basic for one week", () => {
    expect(Object.keys(PLANS)).toEqual(["basic"]);
    expect(PLANS.basic.duration).toBe("1 Week");
  });
  it("charges ₹3,800", () => expect(totalFor("basic")).toBe(3800));
  it("rejects removed promo codes instead of discounting the total", () => {
    expect(registrationSchema.safeParse({ ...valid, promoCode: "CHRISTMAS10" }).success).toBe(false);
  });
  it("rejects browser-submitted prices", () => {
    expect(registrationSchema.safeParse({ ...valid, amount: 3600 }).success).toBe(false);
  });
  it("accepts the fixed Basic/Salem/no-kit selection", () => expect(registrationSchema.safeParse(valid).success).toBe(true));
  it("requires an affirmative 18+ declaration", () => {
    expect(registrationSchema.safeParse({ ...valid, ageConfirmed: false }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...valid, ageConfirmed: undefined }).success).toBe(false);
  });
  it("rejects Classic submissions", () => expect(registrationSchema.safeParse({ ...valid, plan: "classic" }).success).toBe(false));
  it("rejects Chennai submissions", () => expect(registrationSchema.safeParse({ ...valid, location: "chennai" }).success).toBe(false));
  it("rejects kit purchases", () => expect(registrationSchema.safeParse({ ...valid, withKit: true }).success).toBe(false));
  it("uses the owner’s new Live Mode ₹3,800 Razorpay URL", () => expect(paymentLinkFor()).toBe("https://rzp.io/rzp/vfMPGDlQ"));
  it("opens checkout only for the verified ₹3,800 fee", () => {
    expect(checkoutReadyFor(3800)).toBe(true);
    expect(() => requireMatchingCheckout(3800)).not.toThrow();
    for (const amount of [4000, 3600, 2900, 0]) {
      expect(checkoutReadyFor(amount)).toBe(false);
      expect(() => requireMatchingCheckout(amount)).toThrow("Razorpay fee is updated");
    }
  });
});
