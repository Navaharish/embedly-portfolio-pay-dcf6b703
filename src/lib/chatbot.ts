import { CONTACT_EMAIL, CONTACT_PHONES } from "@/lib/site";
import { KIT_FEE, LOCATIONS, PLANS, SEATS, START_DATE, inr, totalFor } from "@/lib/plans";
import { KIT_SUMMARY } from "@/lib/kit";

export type ChatAnswer = {
  text: string;
  action?: { label: string; to: "/" | "/enrol" | "/program" | "/trainer" | "/contact" };
};

export function answerFor(question: string): ChatAnswer {
  const query = question.toLowerCase().trim();
  const mentions = (...words: string[]) => words.some((word) => query.includes(word));

  if (mentions("classic") && mentions("kit")) {
    return {
      text: `The Classic Plan with a personal kit costs ${inr(totalFor("classic", true))}: ${inr(PLANS.classic.price)} for two weeks of training plus ${inr(KIT_FEE)} for the kit.`,
      action: { label: "Choose Classic", to: "/enrol" },
    };
  }

  if (mentions("basic") && mentions("kit")) {
    return {
      text: `The Basic Plan with a personal kit costs ${inr(totalFor("basic", true))}: ${inr(PLANS.basic.price)} for one week of training plus ${inr(KIT_FEE)} for the kit.`,
      action: { label: "Choose Basic", to: "/enrol" },
    };
  }

  if (mentions("price", "prices", "cost", "fee", "fees", "plan")) {
    return {
      text: `Basic is ${inr(PLANS.basic.price)} for 1 week. Classic is ${inr(PLANS.classic.price)} for 2 weeks and adds the mentor session and KarthiKesh Robotics visit. A personal kit is optional at ${inr(KIT_FEE)}.`,
      action: { label: "Compare and enrol", to: "/enrol" },
    };
  }

  if (mentions("location", "locations", "where", "venue", "chennai", "salem") && !mentions("kit", "compulsory", "mandatory", "components")) {
    return {
      text: `Training is available in Salem at ${LOCATIONS.salem.address}, and Chennai at ${LOCATIONS.chennai.address}. The course fee is the same at both locations.`,
      action: { label: "Choose a location", to: "/enrol" },
    };
  }

  if (mentions("kit", "compulsory", "mandatory", "components")) {
    if (mentions("inside", "contents", "include", "includes", "list", "get", "receive", "what's", "whats")) {
      return {
        text: KIT_SUMMARY,
        action: { label: "See kit options", to: "/enrol" },
      };
    }
    return {
      text: `The personal kit is optional in both Salem and Chennai. It costs ${inr(KIT_FEE)} if you want your own kit for home practice; components and tools are available at the training office.`,
      action: { label: "See kit options", to: "/enrol" },
    };
  }

  if (mentions("start", "starting", "date", "when", "december")) {
    return { text: `The next Embeddly training batch starts ${START_DATE.replace(/^From /, "")}. There are ${SEATS} seats.`, action: { label: "Enrol now", to: "/enrol" } };
  }

  if (mentions("duration", "how long", "week")) {
    return { text: `The Basic Plan runs for 1 week, and the Classic Plan runs for 2 weeks.`, action: { label: "View plans", to: "/program" } };
  }

  if (mentions("enrol", "enroll", "register", "registration", "payment", "pay", "razorpay")) {
    return {
      text: "Select your plan, location and optional kit, enter your details, then continue to the matching secure Razorpay page. Your registration is marked Paid only after Razorpay confirms the payment.",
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
    text: "I can answer basic questions about plans, prices, dates, locations, the optional kit and enrolment. For anything else, our team will be happy to help.",
    action: { label: "Talk to the team", to: "/contact" },
  };
}
