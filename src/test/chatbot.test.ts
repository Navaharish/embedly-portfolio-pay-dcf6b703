import { describe, expect, it } from "vitest";
import { answerFor } from "@/lib/chatbot";

describe("website chatbot answers", () => {
  it("quotes the single Basic Plan with no promotional discounts", () => {
    expect(answerFor("What is the price?").text).toContain("₹3,800");
    expect(answerFor("What is the discount?").text).toContain("No promotional discounts are available");
  });

  it("does not offer kit purchases", () => {
    expect(answerFor("Is the kit compulsory?").text).toContain("no longer offers a personal-kit purchase");
  });

  it("gives the confirmed course start date", () => {
    expect(answerFor("When does the course start?").text).toContain("First week of February 2027");
    expect(answerFor("When does the course start?").text).not.toMatch(/\b\d+ seats\b/);
  });

  it("hands unknown questions to the team", () => {
    expect(answerFor("Can you help with something unusual?").action?.to).toBe("/contact");
  });
});
