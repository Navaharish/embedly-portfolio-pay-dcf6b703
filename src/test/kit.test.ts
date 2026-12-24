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
  it("does not advertise kit purchases in standard enrolment", () => {
    expect(answerFor("What's in the kit?").text).toContain("no longer offers a personal-kit purchase");
  });
});
