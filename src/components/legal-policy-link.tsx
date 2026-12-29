import { Link } from "@tanstack/react-router";
import { LEGAL_PAGES, type LegalPageId } from "@/lib/legal";

/** Only advertise policies students can actually read on the public website. */
export function LegalPolicyLink({ page, newTab = false }: { page: LegalPageId; newTab?: boolean }) {
  const policy = LEGAL_PAGES[page];
  if (policy.status !== "approved") return <span>{policy.title} (not yet available)</span>;
  return <Link to={policy.path} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="font-medium text-primary underline">{policy.title}</Link>;
}