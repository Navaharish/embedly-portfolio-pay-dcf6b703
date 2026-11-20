import { KIT_FEE, inr } from "@/lib/plans";

export const STUDENT_KIT_ITEMS = [
  "Arduino UNO SMD + Data Cable",
  "ESP32 + Data Cable",
  "Breadboard & Copper-Clad Board",
  "Soldering Iron, Soldering Lead & Stand",
  "Digital Multimeter",
  "Jumper Wires (Male-Male, Male-Female & Female-Female)",
  "SG90 Servo Motor",
  "DHT / LM35 Temperature Sensor",
  "DHT11 Sensor",
  "MQ-2 Gas Sensor",
  "Ultrasonic Sensor",
  "LDR & PIR Sensor",
  "5V Relay Module",
  "Buzzer",
  "LEDs (Red, Green & Blue)",
  "General-Purpose PCB",
  "Resistors (1KΩ & 10KΩ) / Resistor Box",
  "10K Potentiometer",
  "Female Pin Headers",
  "Safety Gloves, Mask & Protective Glasses (2 sets)",
] as const;

export const LAB_EQUIPMENT_ITEMS = [
  "PCB Drilling Machines (2)",
  "PCB Chemicals & Distilled Water",
  "PCB Storage Boxes & Kit Boxes",
  "Teaching Board",
  "Photo Sheets",
  "Junction Boxes (2)",
  "Cutters (2)",
  "24 AWG Solid-Core Wires (2 sets)",
] as const;

export const KIT_INTRO = "We provide access to a collection of 30+ electronic components, tools and practical equipment.";

export function kitPreview(lead = 8) {
  return `${STUDENT_KIT_ITEMS.slice(0, lead).join(", ")}, and ${STUDENT_KIT_ITEMS.length} items in all — plus shared lab equipment such as ${LAB_EQUIPMENT_ITEMS.slice(0, 3).join(", ")}`;
}

export const KIT_SUMMARY = `The ${inr(KIT_FEE)} personal kit covers ${kitPreview()}.`;
