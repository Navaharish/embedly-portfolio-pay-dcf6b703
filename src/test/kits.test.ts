import { describe, expect, it } from "vitest";
import { KIT_PRODUCTS } from "@/lib/kits";
import { PAYMENT_LINKS, totalFor } from "@/lib/plans";

describe("Embedded Kits stay separate from the workshop", () => {
  it("prices the Basic Embedded Electronics Kit at ₹3,450", () => {
    expect(KIT_PRODUCTS.find(kit => kit.id === "basic-embedded-electronics-kit")?.priceInr).toBe(3450);
  });
  it("uses the separate owner-supplied kit checkout", () => {
    expect(KIT_PRODUCTS.find(kit => kit.id === "basic-embedded-electronics-kit")?.purchaseUrl).toBe("https://rzp.io/rzp/HXVjytU");
  });
  it("never sends a kit buyer to a workshop payment page", () => {
    const workshopLinks: string[] = Object.values(PAYMENT_LINKS);
    for (const kit of KIT_PRODUCTS) if (kit.purchaseUrl) expect(workshopLinks).not.toContain(kit.purchaseUrl);
  });
  it("keeps the workshop fee at ₹3,800 with no kit added", () => expect(totalFor("basic")).toBe(3800));
});
