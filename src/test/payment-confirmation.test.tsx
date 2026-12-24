import React from "react";
import { render } from "@react-email/render";
import { describe, expect, it } from "vitest";
import { template } from "@/lib/email-templates/payment-confirmation";

async function emailText() {
  return render(
    React.createElement(template.component, {
      fullName: "Aarav",
      plan: "Basic Plan",
      location: "Salem",
      withKit: false,
      amountInr: 4000,
      paymentId: "pay_test123",
    }),
    { plainText: true },
  );
}

describe("payment confirmation email", () => {
  it("includes the paid billing receipt", async () => {
    const text = await emailText();
    expect(text).toContain("Payment status: Paid");
    expect(text).toContain("Amount paid: ₹4,000");
    expect(text).toContain("Payment reference: pay_test123");
  });

  it("thanks the student and includes the date and both contacts", async () => {
    const text = await emailText();
    expect(text).toContain("Thank you for registering");
    expect(text).toContain("Embeddly 2.0");
    expect(text).toContain("first week of February 2027");
    expect(text).toContain("Akshay V: +91 82480 74812");
    expect(text).toContain("Navaharish: +91 91502 55738");
  });
});
