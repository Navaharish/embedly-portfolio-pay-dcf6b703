import { COMPANY } from "./legal";

export type KitProduct = {
  id: string;
  name: string;
  description: string;
  /** null until the owner confirms the price; never guessed. */
  priceInr: number | null;
  image: { url: string; alt: string } | null;
  contents: readonly string[];
  /** A checkout of its own, never the workshop payment page. null = enquiry only. */
  purchaseUrl: string | null;
};

/** Kits are products of the company, separate from the Embeddly training. */
export const KIT_SELLER = COMPANY.legalEntity;

export const KIT_PRODUCTS: readonly KitProduct[] = [
  {
    id: "basic-embedded-electronics-kit",
    name: "Basic Embedded Electronics Kit",
    description: "An electronics kit to own and practise with at home. The full contents and price will be published here.",
    priceInr: null,
    image: null,
    contents: [],
    purchaseUrl: null,
  },
];

export const PLANNED_KIT_CATEGORIES = [
  "Drone Development Kits",
  "Embedded Systems Kits",
  "Robotics Kits",
  "IoT Development Kits",
  "Electronics Project Kits",
] as const;
