import { describe, expect, it } from "vitest";
import { answerFor } from "@/lib/chatbot";

describe("website chatbot answers", () => {
  it("quotes the single Basic Plan and promotional total", () => {
    expect(answerFor("What is the price?").text).toContain("₹4,000");
    expect(answerFor("What is the discount?").text).toContain("₹3,600");
  });

  it("does not offer kit purchases", () => {
    expect(answerFor("Is the kit compulsory?").text).toContain("no longer offers a personal-kit purchase");
  });

  it("gives the confirmed course start date", () => {
    expect(answerFor("When does the course start?").text).toContain("First week of February 2027");
  });

  it("hands unknown questions to the team", () => {
    expect(answerFor("Can you help with something unusual?").action?.to).toBe("/contact");
  });
});
