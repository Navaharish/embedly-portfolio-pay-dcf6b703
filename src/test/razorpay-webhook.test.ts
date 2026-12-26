import { parsePaymentNotification } from "@/lib/razorpay-webhook";

function event(overrides: Record<string, unknown> = {}) {
  return {
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_test123",
          email: "Student@Example.com",
          amount: 360000,
          currency: "INR",
          status: "captured",
          notes: {},
          ...overrides,
        },
      },
    },
  };
}

describe("Razorpay payment validation", () => {
  it("accepts a documented captured payment and normalises its email", () => {
    expect(parsePaymentNotification(event())).toEqual({
      kind: "payment", paymentId: "pay_test123", email: "student@example.com", amountInr: 3600,
    });
  });

  it("accepts the documented payment_link.paid event", () => {
    expect(parsePaymentNotification({ ...event(), event: "payment_link.paid" }).kind).toBe("payment");
  });

  it("ignores payment.failed and does not assume an undocumented payment_page.paid event", () => {
    expect(parsePaymentNotification({ ...event(), event: "payment.failed" })).toEqual({ kind: "ignored", event: "payment.failed" });
    expect(parsePaymentNotification({ ...event(), event: "payment_page.paid" })).toEqual({ kind: "ignored", event: "payment_page.paid" });
  });

  it("preserves exact paise instead of rounding a mismatched total", () => {
    expect(parsePaymentNotification(event({ amount: 360050 }))).toMatchObject({ amountInr: 3600.5 });
  });

  it.each([
    { amount: 3600.5 },
    { currency: "USD" },
    { status: "authorized" },
    { email: "not-an-email", notes: {} },
  ])("rejects an invalid captured payment: %j", (override) => {
    expect(parsePaymentNotification(event(override)).kind).toBe("invalid");
  });

  it("supports Razorpay notes as either an object or an array", () => {
    expect(parsePaymentNotification(event({ email: null, notes: { email: "notes@example.com" } }))).toMatchObject({ kind: "payment", email: "notes@example.com" });
    expect(parsePaymentNotification(event({ email: null, notes: [] })).kind).toBe("invalid");
  });
});
