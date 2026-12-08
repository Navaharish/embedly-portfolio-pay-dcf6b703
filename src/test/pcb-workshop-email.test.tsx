import React from "react";
import { render } from "@react-email/render";
import { describe, expect, it } from "vitest";
import { template } from "@/lib/email-templates/pcb-workshop-confirmation";
import { TEMPLATES } from "@/lib/email-templates/registry";
import { PCB_WORKSHOP } from "@/lib/pcb-workshop";

describe("PCB workshop confirmation email", () => {
  it("is registered for preview without adding a send trigger", () => {
    expect(TEMPLATES["pcb-workshop-confirmation"]).toBe(template);
  });

  it("renders the recipient's payment reference and supplied community URL", async () => {
    const html = await render(
      React.createElement(template.component, {
        fullName: "Aarav",
        paymentId: "pay_pcb_test_123",
      }),
    );

    expect(html).toContain("pay_pcb_test_123");
    expect(html).toContain(PCB_WORKSHOP.communityUrl);
  });

  it("uses the shared event date, schedule, mode and fee", async () => {
    const text = await render(React.createElement(template.component), { plainText: true });

    expect(text).toContain(PCB_WORKSHOP.date);
    expect(text).toContain(PCB_WORKSHOP.time);
    expect(text).toContain(PCB_WORKSHOP.mode);
    expect(text).toContain(`₹${PCB_WORKSHOP.feeInr}`);
  });
});
