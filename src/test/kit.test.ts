import { describe, it, expect } from "vitest";
import { LAB_EQUIPMENT_ITEMS, STUDENT_KIT_ITEMS } from "@/lib/kit";
import { answerFor } from "@/lib/chatbot";

describe("student kit contents", () => {
  it("lists the hardware each student keeps", () => {
    expect(STUDENT_KIT_ITEMS).toContain("Arduino UNO SMD + Data Cable");
    expect(STUDENT_KIT_ITEMS).toContain("ESP32 + Data Cable");
    expect(STUDENT_KIT_ITEMS).toContain("Digital Multimeter");
    expect(STUDENT_KIT_ITEMS).toContain("Safety Gloves, Mask & Protective Glasses (2 sets)");
    expect(STUDENT_KIT_ITEMS).toHaveLength(20);
  });

  it("lists the shared lab and project equipment", () => {
    expect(LAB_EQUIPMENT_ITEMS).toContain("PCB Drilling Machines (2)");
    expect(LAB_EQUIPMENT_ITEMS).toContain("24 AWG Solid-Core Wires (2 sets)");
    expect(LAB_EQUIPMENT_ITEMS).toHaveLength(8);
  });
});

describe("chatbot kit answers", () => {
  it("lists what the kit contains when asked", () => {
    const answer = answerFor("What's in the kit?");
    expect(answer.text).toContain("Arduino UNO SMD");
    expect(answer.text).toContain("₹3,000");
    expect(answer.text).toContain("PCB Drilling Machines");
  });

  it("keeps the kit optional in both cities", () => {
    expect(answerFor("Is the kit compulsory in Chennai?").text).toContain("optional in both Salem and Chennai");
  });
});
