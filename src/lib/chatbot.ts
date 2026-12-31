import { CONTACT_EMAIL, CONTACT_PHONES } from "@/lib/site";
import { LOCATIONS, PLANS, START_DATE, WORKSHOP_NAME, inr } from "@/lib/plans";

export type ChatAnswer = {
  text: string;
  action?: { label: string; to: "/" | "/enrol" | "/program" | "/trainer" | "/contact" | "/kits" };
};

export function answerFor(question: string): ChatAnswer {
  const query = question.toLowerCase().trim();
  const mentions = (...words: string[]) => words.some((word) => query.includes(word));

  if (mentions("price", "prices", "cost", "fee", "fees", "plan", "promo", "discount", "classic")) {
    return {
      text: `We offer one program, the ${PLANS.basic.name}: one week for ${inr(PLANS.basic.price)}. No promotional discounts are available. Classic is no longer offered in standard enrolment.`,
      action: { label: "View the workshop", to: "/enrol" },
    };
  }

  if (mentions("location", "locations", "where", "venue", "chennai", "salem") && !mentions("kit", "compulsory", "mandatory", "components")) {
    return {
      text: `The workshop takes place in Salem at ${LOCATIONS.salem.address}. There is no location selection in standard enrolment.`,
      action: { label: "View the venue", to: "/enrol" },
    };
  }

  if (mentions("kit", "compulsory", "mandatory", "components")) {
    return {
      text: "The workshop fee does not include a kit to take home. You work with 30+ components and tools at the training office. Kits to own are sold separately under Embedded Kits and are never added to your enrolment.",
      action: { label: "View Embedded Kits", to: "/kits" },
    };
  }

  if (mentions("start", "starting", "date", "when", "december", "february")) {
    return { text: `${WORKSHOP_NAME}: ${START_DATE}.`, action: { label: "Enrol now", to: "/enrol" } };
  }

  if (mentions("duration", "how long", "week")) {
    return { text: `${PLANS.basic.name} runs for one week.`, action: { label: "View the program", to: "/program" } };
  }

  if (mentions("enrol", "enroll", "register", "registration", "payment", "pay", "razorpay")) {
    return {
      text: "Review the workshop and Salem venue, enter your details and review your total. Then continue to the secure Razorpay page to pay the fee. Your registration is marked Paid only after Razorpay confirms the payment.",
      action: { label: "Start enrolment", to: "/enrol" },
    };
  }

  if (mentions("trainer", "akshay", "mentor")) {
    return { text: "Akshay V, co-founder of Squaroots LLP, leads the practical hardware training. You can view his achievements and full trainer profile.", action: { label: "Meet the trainer", to: "/trainer" } };
  }

  if (mentions("contact", "phone", "call", "email", "human", "person")) {
    return {
      text: `You can email ${CONTACT_EMAIL} or call ${CONTACT_PHONES.join(" or ")}.`,
      action: { label: "Contact Embeddly", to: "/contact" },
    };
  }

  return {
    text: "I can answer basic questions about plans, prices, dates, locations, enrolment. For anything else, our team will be happy to help.",
    action: { label: "Talk to the team", to: "/contact" },
  };
}
