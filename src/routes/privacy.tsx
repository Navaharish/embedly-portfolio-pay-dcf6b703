import { createFileRoute } from "@tanstack/react-router";
import { LegalError, LegalNotFound, LegalPage, legalHead, loadLegalPage } from "@/components/legal";
import { PrivacyPolicySections } from "@/components/privacy-policy";
import { COMPANY, LEGAL_PAGES } from "@/lib/legal";
import { ComplaintForm } from "@/components/request-forms";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: LEGAL_PAGES.privacy.status === "approved" },
  head: () => legalHead("privacy", "How Embeddly collects, uses and protects student information, and how to contact the Grievance Officer."),
  loader: () => loadLegalPage("privacy"),
  component: Privacy,
  notFoundComponent: LegalNotFound,
  errorComponent: LegalError,
});

function Privacy() {
  const { internal } = Route.useLoaderData();
  return (
    <LegalPage page="privacy" internal={internal} intro={<>How {COMPANY.brand}, operated by {COMPANY.legalEntity}, handles the information you give us.</>}>
      <PrivacyPolicySections complaintForm={<ComplaintForm />} />
    </LegalPage>
  );
}
