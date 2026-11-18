import { describe, expect, it } from "vitest";
import { answerFor } from "@/lib/chatbot";

describe("website chatbot answers", () => {
  it("quotes Classic with the optional kit as ₹8,500", () => {
    expect(answerFor("How much is Classic with kit?").text).toContain("₹8,500");
  });

  it("keeps the kit optional in both cities", () => {
    expect(answerFor("Is the kit compulsory in Chennai?").text).toContain("optional in both Salem and Chennai");
  });

  it("gives the confirmed course start date", () => {
    expect(answerFor("When does the course start?").text).toContain("7 December 2026");
  });

  it("hands unknown questions to the team", () => {
    expect(answerFor("Can you help with something unusual?").action?.to).toBe("/contact");
  });
});
