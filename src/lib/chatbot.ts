import { CONTACT_EMAIL, CONTACT_PHONES } from "@/lib/site";
import { LOCATIONS, PLANS, SEATS, START_DATE, WORKSHOP_NAME, inr } from "@/lib/plans";

export type ChatAnswer = {
  text: string;
  action?: { label: string; to: "/" | "/enrol" | "/program" | "/trainer" | "/contact" };
};

export function answerFor(question: string): ChatAnswer {
  const query = question.toLowerCase().trim();
  const mentions = (...words: string[]) => words.some((word) => query.includes(word));

  if (mentions("price", "prices", "cost", "fee", "fees", "plan", "promo", "discount", "classic")) {
    return {
      text: `We offer one ${PLANS.basic.name}: a one-week workshop for ${inr(PLANS.basic.price)}. A valid 10% promo code reduces the fee to ₹3,600. Classic is no longer offered in standard enrolment.`,
      action: { label: "View your plan", to: "/enrol" },
    };
  }

  if (mentions("location", "locations", "where", "venue", "chennai", "salem") && !mentions("kit", "compulsory", "mandatory", "components")) {
    return {
      text: `The Basic Plan workshop takes place in Salem at ${LOCATIONS.salem.address}. There is no location selection in standard enrolment.`,
      action: { label: "View the venue", to: "/enrol" },
    };
  }

  if (mentions("kit", "compulsory", "mandatory", "components")) {
    return {
      text: "Standard enrolment no longer offers a personal-kit purchase. Components and tools are available at the training office.",
      action: { label: "View enrolment", to: "/enrol" },
    };
  }

  if (mentions("start", "starting", "date", "when", "december", "february")) {
    return { text: `${WORKSHOP_NAME}: ${START_DATE}. The exact start day will be confirmed. There are ${SEATS} seats.`, action: { label: "Enrol now", to: "/enrol" } };
  }

  if (mentions("duration", "how long", "week")) {
    return { text: `The Basic Plan is a one-week workshop.`, action: { label: "View plans", to: "/program" } };
  }

  if (mentions("enrol", "enroll", "register", "registration", "payment", "pay", "razorpay")) {
    return {
      text: "Review your Basic Plan and Salem venue, enter your details, apply your promo code if you have one, and review your total. Payment is temporarily on hold while the Razorpay fee is updated. Your registration is marked Paid only after Razorpay confirms the payment.",
      action: { label: "Start enrolment", to: "/enrol" },
    };
  }

  if (mentions("trainer", "akshay", "mentor")) {
    return { text: "Akshay V, co-founder of Squaroots Technology LLP, leads the practical hardware training. You can view his achievements and full trainer profile.", action: { label: "Meet the trainer", to: "/trainer" } };
  }

  if (mentions("contact", "phone", "call", "email", "human", "person")) {
    return {
      text: `You can email ${CONTACT_EMAIL} or call ${CONTACT_PHONES.join(" or ")}.`,
      action: { label: "Contact Embeddly", to: "/contact" },
    };
  }

  return {
    text: "I can answer basic questions about plans, prices, dates, locations, enrolment and promo discounts. For anything else, our team will be happy to help.",
    action: { label: "Talk to the team", to: "/contact" },
  };
}
