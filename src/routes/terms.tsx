import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalError, LegalNotFound, LegalPage, LegalSection, Pending, legalHead, loadLegalPage } from "@/components/legal";
import { COMPANY, LEGAL_PAGES } from "@/lib/legal";
import { LOCATIONS, PLANS, START_DATE, WORKSHOP_NAME, inr } from "@/lib/plans";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: LEGAL_PAGES.terms.status === "approved" },
  head: () => legalHead("terms", "The terms that apply to enrolling in and attending Embeddly training programs."),
  loader: () => loadLegalPage("terms"),
  component: Terms,
  notFoundComponent: LegalNotFound,
  errorComponent: LegalError,
});

function Terms() {
  const { internal } = Route.useLoaderData();
  return (
    <LegalPage page="terms" internal={internal} intro={<>The terms for enrolling in and attending {COMPANY.brand} programs.</>}>
      <LegalSection title="1. Who operates Embeddly">
        <p>{COMPANY.brand} is a training brand operated by {COMPANY.legalEntity}. By enrolling, you agree to these terms.</p>
      </LegalSection>

      <LegalSection title="2. Eligibility">
        <p>Enrolment is open only to people aged 18 or older. You confirm this on the enrolment form and are responsible for giving accurate details.</p>
      </LegalSection>

      <LegalSection title="3. The program">
        <ul>
          <li><strong>Program:</strong> {WORKSHOP_NAME} — {PLANS.basic.name}, {PLANS.basic.duration.toLowerCase()}, offline.</li>
          <li><strong>Venue:</strong> {LOCATIONS.salem.address}.</li>
          <li><strong>Timing:</strong> {START_DATE}. The exact start day will be confirmed to enrolled students.</li>
          <li><strong>Seats:</strong> the batch is limited.</li>
        </ul>
        <p>What the plan includes is listed on the <Link to="/program">Training Program</Link> page.</p>
      </LegalSection>

      <LegalSection title="4. Fees and payment">
        <p>The standard fee for the {PLANS.basic.name} is {inr(PLANS.basic.price)}. Any valid promo code is applied before payment and the final amount is shown for your review.</p>
        <p>Payment is made on a page hosted by Razorpay. Your registration is confirmed once your payment is verified, and a confirmation is sent to your registered email address.</p>
      </LegalSection>

      <LegalSection title="5. Cancellations and refunds">
        <p>Cancellations and refunds are covered by the <Link to="/refund">Refund and Cancellation Policy</Link>.</p>
      </LegalSection>

      <LegalSection title="6. Certificate">
        <p>The {PLANS.basic.name} includes an internship and training certificate.</p>
        <p><Pending>attendance or completion conditions for the certificate</Pending></p>
      </LegalSection>

      <LegalSection title="7. Conduct and safety">
        <p>Students are expected to follow trainer instructions, handle tools and components safely, and treat trainers, staff and other students with respect.</p>
        <p><Pending>specific rules of conduct and what happens if they are broken</Pending></p>
      </LegalSection>

      <LegalSection title="8. Changes to the program">
        <p>{COMPANY.brand} may postpone or reschedule a program. Enrolled students are informed through their registered contact details; see the Refund and Cancellation Policy for your options.</p>
      </LegalSection>

      <LegalSection title="9. Liability, governing law and disputes">
        <p><Pending by="legal review">limits of liability</Pending></p>
        <p><Pending by="legal review">governing law and jurisdiction</Pending></p>
      </LegalSection>

      <LegalSection title="10. Privacy and complaints">
        <p>How we handle your information, and how to reach the Grievance Officer, is set out in the <Link to="/privacy">Privacy Policy</Link>.</p>
      </LegalSection>
    </LegalPage>
  );
}
