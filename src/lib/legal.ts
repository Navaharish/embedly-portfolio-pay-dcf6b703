import { isPreviewHostname } from "./security-headers";
import { CONTACT_EMAIL, CONTACT_PHONES } from "./site";

export const COMPANY = {
  brand: "Embeddly",
  legalEntity: "Squaroots LLP",
  // Exactly as supplied by the owner; do not tidy without a corrected line from them.
  registeredOffice:
    "105/3A,SEENI PRESS Ist, STREET Chellakuttikadu, Kitchipalayam, Kitchipalayam Police Station, Salem, Salem- 636015, Tamil Nadu, India",
  emails: [CONTACT_EMAIL, "lead@embeddly.in"],
  phones: CONTACT_PHONES,
} as const;

export const GRIEVANCE_OFFICER = {
  name: "Navaharish",
  designation: "CEO",
  email: CONTACT_EMAIL,
  phone: "+91 82480 74812",
} as const;

export type ReviewStatus = "draft" | "awaiting_company_information" | "awaiting_legal_review" | "approved";

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  draft: "Draft",
  awaiting_company_information: "Awaiting company information",
  awaiting_legal_review: "Awaiting legal review",
  approved: "Approved for publication",
};

export const LEGAL_PAGE_IDS = ["privacy", "terms", "refund"] as const;
export type LegalPageId = (typeof LEGAL_PAGE_IDS)[number];

interface LegalPage {
  path: "/privacy" | "/terms" | "/refund";
  title: string;
  /** Internal only. Students never see it; only "approved" pages are served on public hosts. */
  status: ReviewStatus;
  /** Shown only in the preview review note. */
  pending: readonly string[];
}

export const LEGAL_PAGES: Record<LegalPageId, LegalPage> = {
  privacy: {
    path: "/privacy",
    title: "Privacy Policy",
    status: "awaiting_company_information",
    pending: [
      "Registered office address: confirm the wording as typed (\"SEENI PRESS Ist, STREET\", repeated \"Kitchipalayam\" and \"Salem\").",
      "Complaint acknowledgement and resolution timelines: none supplied.",
      "Which email is for what: admin@squaroots.com is used for complaints; lead@embeddly.in as a general contact.",
      "How long registration and payment records are kept.",
      "How a student asks for correction or deletion, and how consent is withdrawn.",
      "Legal review of the whole notice against the DPDP Act and IT Rules.",
    ],
  },
  terms: {
    path: "/terms",
    title: "Terms and Conditions",
    status: "draft",
    pending: [
      "No wording was supplied; this draft states only facts already on the website.",
      "Certificate conditions (attendance or completion requirements).",
      "Liability limits, governing law and jurisdiction.",
      "Rules of conduct and consequences, beyond the general statement.",
      "Exact workshop start date.",
    ],
  },
  refund: {
    path: "/refund",
    title: "Refund and Cancellation Policy",
    status: "awaiting_company_information",
    pending: [
      "Refund processing time (your document says 5–7 business days; shown as a placeholder).",
      "Administrative cancellation deduction: amount or percentage.",
      "Refund amount or percentage for cancellation before commencement.",
      "Refund eligibility rules after commencement.",
      "The official course commencement date (February 2027 day not fixed).",
      "Whether a refund applies when Embeddly postpones or reschedules.",
      "Statements kept from your document that still commit the company (for example refunding eligible fees if Embeddly cancels, and refunding confirmed duplicate payments) need management approval.",
      "Learning-kit refund section and kit mentions were left out because enrolment no longer sells a kit; confirm whether they are still needed.",
    ],
  },
};

export function isInternalHost(hostname: string) {
  const host = hostname.toLowerCase();
  return host === "localhost" || host === "127.0.0.1" || isPreviewHostname(host);
}

/** Unapproved legal pages are served only on preview hosts, never on the public site. */
export function isLegalPageVisible(status: ReviewStatus, hostname: string) {
  return status === "approved" || isInternalHost(hostname);
}

export const approvedLegalPages = () =>
  LEGAL_PAGE_IDS.map((id) => LEGAL_PAGES[id]).filter((page) => page.status === "approved");
