import { describe, expect, it } from "vitest";
import { PCB_WORKSHOP } from "@/lib/pcb-workshop";

describe("PCB workshop facts", () => {
  it("keeps the fee at ₹25 per person", () => {
    expect(PCB_WORKSHOP.feeInr).toBe(25);
  });

  it("uses the confirmed 17 January 2027 date", () => {
    expect(PCB_WORKSHOP.date).toBe("17 January 2027");
    expect(PCB_WORKSHOP.startsAt.startsWith("2027-01-17T10:00:00")).toBe(true);
  });

  it("runs from 10:00 am to 1:00 pm for three hours", () => {
    expect(PCB_WORKSHOP.time).toBe("10:00 am–1:00 pm");
    expect(PCB_WORKSHOP.duration).toBe("3 hours");
    expect(PCB_WORKSHOP.endsAt).toBe("2027-01-17T13:00:00+05:30");
  });

  it("is an online workshop", () => {
    expect(PCB_WORKSHOP.mode).toBe("Online");
  });

  it("uses the supplied WhatsApp community", () => {
    expect(PCB_WORKSHOP.communityUrl).toBe("https://chat.whatsapp.com/JntJ130V5gtASgmdA67j2W");
  });

  it("keeps payment in the coming-soon state", () => {
    expect(PCB_WORKSHOP.paymentStatus).toBe("coming_soon");
  });
});
