export type PlanId = "basic" | "classic";
export type LocationId = "salem" | "chennai";

export const KIT_FEE = 3000;

export const PLANS = {
  basic: {
    name: "Basic Plan",
    price: 2900,
    duration: "1 Week",
    includes: [
      "One-week practical electronics and embedded systems training",
      "Internship and training certificate",
      "Access to 30+ electronic components and tools at the training office",
      "PCB design",
      "PCB printing",
      "Practical hardware learning and project activities",
    ],
    excludes: ["Two-day mentoring session with Balajee Seshadri", "Two-day KarthiKesh Robotics Chennai visit"],
  },
  classic: {
    name: "Classic Plan",
    price: 5500,
    duration: "2 Weeks",
    includes: [
      "Two-week practical electronics and embedded systems training",
      "Internship and training certificate",
      "Access to 30+ electronic components and tools at the training office",
      "PCB design and PCB printing",
      "Two-day mentoring session with Balajee Seshadri (40+ years of electronics expertise)",
      "Two-day visit to KarthiKesh Robotics, Chennai, for drone technology exposure",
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

export function totalFor(plan: PlanId, withKit: boolean) {
  return PLANS[plan].price + (withKit ? KIT_FEE : 0);
}

export function paymentLinkFor(plan: PlanId, withKit: boolean) {
  return PAYMENT_LINKS[`${plan}_${withKit ? "with" : "without"}_kit` as keyof typeof PAYMENT_LINKS];
}

export const START_DATE = "From 7 December 2026";
export const SEATS = 24;

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
