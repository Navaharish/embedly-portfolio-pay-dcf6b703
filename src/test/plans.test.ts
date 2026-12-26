import { describe, it, expect } from "vitest";
import { PLANS, totalFor, paymentLinkFor, checkoutReadyFor, requireMatchingCheckout } from "@/lib/plans";
import { registrationSchema } from "@/lib/registration";

const valid = { fullName: "Test Student", phone: "9876543210", email: "test@example.com", college: "Test College", department: "ECE", year: "2nd", plan: "basic", location: "salem", withKit: false, promoCode: "", ageConfirmed: true, confirmed: true };

describe("single workshop plan", () => {
  it("offers only Basic for one week", () => {
    expect(Object.keys(PLANS)).toEqual(["basic"]);
    expect(PLANS.basic.duration).toBe("1 Week");
  });
  it("charges ₹4,000 without a code", () => expect(totalFor("basic")).toBe(4000));
  it("CHRISTMAS10 gives 10% off to ₹3,600", () => expect(totalFor("basic", "CHRISTMAS10")).toBe(3600));
  it("normalizes code spaces and casing", () => expect(totalFor("basic", " christmas10 ")).toBe(3600));
  it("does not give discounts for other codes", () => expect(totalFor("basic", "OTHER")).toBe(4000));
  it("rejects invalid submitted promo codes", () => expect(registrationSchema.safeParse({ ...valid, promoCode: "OTHER" }).success).toBe(false));
  it("accepts the fixed Basic/Salem/no-kit selection", () => expect(registrationSchema.safeParse(valid).success).toBe(true));
  it("requires an affirmative 18+ declaration", () => {
    expect(registrationSchema.safeParse({ ...valid, ageConfirmed: false }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...valid, ageConfirmed: undefined }).success).toBe(false);
  });
  it("rejects Classic submissions", () => expect(registrationSchema.safeParse({ ...valid, plan: "classic" }).success).toBe(false));
  it("rejects Chennai submissions", () => expect(registrationSchema.safeParse({ ...valid, location: "chennai" }).success).toBe(false));
  it("rejects kit purchases", () => expect(registrationSchema.safeParse({ ...valid, withKit: true }).success).toBe(false));
  it("retains the existing Basic Razorpay URL", () => expect(paymentLinkFor()).toBe("https://rzp.io/rzp/embeddlytrainingfee"));
  it("blocks both totals until hosted checkout matches", () => {
    for (const amount of [4000, 3600]) {
      expect(checkoutReadyFor(amount)).toBe(false);
      expect(() => requireMatchingCheckout(amount)).toThrow("Razorpay fee is updated");
    }
  });
});
