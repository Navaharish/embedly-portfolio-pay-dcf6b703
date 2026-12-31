import { COMPANY } from "./legal";
import kitShowcase from "@/assets/electronics-kit-showcase.png.asset.json";

export type KitProduct = {
  id: string;
  name: string;
  description: string;
  /** null until the owner confirms the price; never guessed. */
  priceInr: number | null;
  image: { url: string; alt: string } | null;
  video: { url: string; title: string } | null;
  contents: readonly string[];
  sharedEquipment: readonly string[];
  /** A checkout of its own, never the workshop payment page. null = enquiry only. */
  purchaseUrl: string | null;
};

/** Kits are products of the company, separate from the Embeddly training. */
export const KIT_SELLER = COMPANY.legalEntity;

export const KIT_PRODUCTS: readonly KitProduct[] = [
  {
    id: "basic-embedded-electronics-kit",
    name: "Basic Embedded Electronics Kit",
    description: "An electronics kit to own, build with and practise with at home — from development boards and sensors to soldering tools and safety essentials.",
    priceInr: 3450,
    image: { url: kitShowcase.url, alt: "Embeddly Basic Embedded Electronics Kit showcase with development boards, sensors and electronic components" },
    video: {
      url: "https://res.cloudinary.com/hjzxpuhr/video/upload/v1798688401/Get_30_Electronics_Components_with_Your_EMBEDDLY_Course_Dont_just_learn_electronics._Get_th.mp4",
      title: "Watch the Embedded Electronics Kit showcase",
    },
    contents: [
      "Arduino UNO SMD + Data Cable", "ESP32 + Data Cable", "Breadboard", "Copper-Clad Board",
      "Soldering Iron", "Soldering Lead", "Soldering Stand", "Digital Multimeter",
      "Male-to-Male Jumper Wires", "Male-to-Female Jumper Wires", "Female-to-Female Jumper Wires",
      "SG90 Servo Motor", "DHT / LM35 Temperature Sensor", "DHT11 Sensor", "MQ-2 Gas Sensor",
      "Ultrasonic Sensor", "LDR Sensor", "PIR Sensor", "5V Relay Module", "Buzzer",
      "Red LEDs", "Green LEDs", "Blue LEDs", "General-Purpose PCB", "1KΩ Resistors",
      "10KΩ Resistors / Resistor Box", "10K Potentiometer", "Female Pin Headers",
      "Safety Gloves", "Face Mask", "Protective Glasses (2 sets)",
    ],
    sharedEquipment: [
      "PCB Drilling Machines (2)", "PCB Chemicals & Distilled Water", "PCB Storage Boxes & Kit Boxes",
      "Teaching Board", "Photo Sheets", "Junction Boxes (2)", "Cutters (2)", "24 AWG Solid-Core Wires (2 sets)",
    ],
    // Hosted page verified 31 December 2026: Live Mode, INR 345000 paise.
    purchaseUrl: "https://rzp.io/rzp/HXVjytU",
  },
];

export const PLANNED_KIT_CATEGORIES = [
  "Drone Development Kits",
  "Embedded Systems Kits",
  "Robotics Kits",
  "IoT Development Kits",
  "Electronics Project Kits",
] as const;
