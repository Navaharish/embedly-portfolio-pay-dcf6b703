export type PlanId = "basic";
export type LocationId = "salem" | "chennai";

export const KIT_FEE = 3000;

export const PLANS = {
  basic: {
    name: "Basic Plan",
    price: 4000,
    duration: "1 Week",
    includes: [
      "One-week practical electronics and embedded systems training",
      "Internship and training certificate",
      "Access to 30+ electronic components and tools at the training office",
      "PCB design",
      "PCB printing",
      "Practical hardware learning and project activities",
    ],
    excludes: [] as string[],
  },
} as const;

export const LOCATIONS = {
  salem: {
    name: "Salem",
    address: "Sai Foundation, Sona College of Technology, Salem, Tamil Nadu",
    points: ["Practical electronics and embedded systems learning.", "Technical guidance from the Salem training team."],
  },
  chennai: {
    name: "Chennai",
    address: "No. 19, 2nd Floor, Thiruneermalai Road, Pammal, Chennai – 600075, Tamil Nadu",
    points: ["Practical exposure to the Chennai-based drone technology environment."],
  },
} as const;

export const PAYMENT_LINKS = {
  basic_without_kit: "https://rzp.io/rzp/embeddlytrainingfee",
  basic_with_kit: "https://pages.razorpay.com/withKit",
  classic_without_kit: "https://rzp.io/rzp/yBshSZE",
  classic_with_kit: "https://rzp.io/rzp/2DlV17E",
} as const;

export const PROMO_CODE = "CHRISTMAS10";
export const PROMO_DISCOUNT_PERCENT = 10;
// Last verified hosted price. Re-verify the unchanged URL before updating this value.
export const CHECKOUT_VERIFIED_AMOUNT_INR = 2900;

export function normalizePromoCode(code: string) {
  return code.trim().toUpperCase();
}

export function totalFor(_plan: PlanId = "basic", promoCode = "") {
  return PLANS.basic.price * (normalizePromoCode(promoCode) === PROMO_CODE ? (100 - PROMO_DISCOUNT_PERCENT) / 100 : 1);
}

export function paymentLinkFor() {
  return PAYMENT_LINKS.basic_without_kit;
}

export function checkoutReadyFor(amount: number) {
  return amount === CHECKOUT_VERIFIED_AMOUNT_INR;
}

export function requireMatchingCheckout(amount: number) {
  if (!checkoutReadyFor(amount)) {
    throw new Error("Payment is temporarily unavailable while the Razorpay fee is updated.");
  }
}

export const WORKSHOP_NAME = "Embeddly 2.0";
export const START_DATE = "First week of February 2027 (planned)";
export const SEATS = 24;

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
