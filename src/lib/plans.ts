export type PlanId = "basic";
export type LocationId = "salem" | "chennai";

export const KIT_FEE = 3000;

export const PLANS = {
  basic: {
    name: "Basic Plan",
    price: 3800,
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

// Historical verified amount only; do not enable checkout without separate approval.
export const CHECKOUT_VERIFIED_AMOUNT_INR = 2900;
export const PAYMENTS_ENABLED = false;

export function totalFor(_plan: PlanId = "basic") {
  return PLANS.basic.price;
}

export function paymentLinkFor() {
  return PAYMENT_LINKS.basic_without_kit;
}

export function checkoutReadyFor(amount: number) {
  return PAYMENTS_ENABLED && amount === CHECKOUT_VERIFIED_AMOUNT_INR;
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
