import { describe, expect, it } from "vitest";
import { answerFor } from "@/lib/chatbot";

describe("website chatbot answers", () => {
  it("quotes the single workshop with no promotional discounts", () => {
    expect(answerFor("What is the price?").text).toContain("₹3,800");
    expect(answerFor("What is the discount?").text).toContain("No promotional discounts are available");
  });

  it("keeps kits separate from enrolment", () => {
    const answer = answerFor("Is the kit compulsory?");
    expect(answer.text).toContain("does not include a kit to take home");
    expect(answer.text).toContain("never added to your enrolment");
    expect(answer.action?.to).toBe("/kits");
  });

  it("gives the confirmed course start date", () => {
    expect(answerFor("When does the course start?").text).toContain("February 1–6, 2027");
    expect(answerFor("When does the course start?").text).not.toMatch(/\b\d+ seats\b/);
  });

  it("hands unknown questions to the team", () => {
    expect(answerFor("Can you help with something unusual?").action?.to).toBe("/contact");
  });
});
