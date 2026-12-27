import { createFileRoute } from "@tanstack/react-router";
import { LegalError, LegalNotFound, LegalPage, LegalSection, Pending, legalHead, loadLegalPage } from "@/components/legal";
import { COMPANY, GRIEVANCE_OFFICER, LEGAL_PAGES, REFUND_PROCESSING } from "@/lib/legal";
import { RefundRequestForm } from "@/components/request-forms";

export const Route = createFileRoute("/refund")({
  staticData: { sitemap: LEGAL_PAGES.refund.status === "approved" },
  head: () => legalHead("refund", "How cancellations, refunds, duplicate payments and unconfirmed payments are handled for Embeddly programs."),
  loader: () => loadLegalPage("refund"),
  component: Refund,
  notFoundComponent: LegalNotFound,
  errorComponent: LegalError,
});

function Refund() {
  const { internal } = Route.useLoaderData();
  const tel = `tel:${GRIEVANCE_OFFICER.phone.replace(/\s/g, "")}`;
  return (
    <LegalPage
      page="refund"
      internal={internal}
      intro={<>This policy applies to registrations and payments for {COMPANY.brand} training and internship programs conducted by {COMPANY.legalEntity}. Please read it before completing your registration and payment.</>}
    >
      <LegalSection title="1. Student-initiated cancellation">
        <p>Students who wish to cancel their registration must submit a cancellation request through {COMPANY.brand}'s official communication channels. The request must include:</p>
        <ul>
          <li>Student's full name.</li>
          <li>Registered mobile number.</li>
          <li>Registered email address.</li>
          <li>Selected program and plan.</li>
          <li>Training location.</li>
          <li>Payment transaction ID.</li>
          <li>Reason for cancellation.</li>
        </ul>
        <p>All cancellation requests are reviewed according to the conditions in this policy.</p>
      </LegalSection>

      <LegalSection title="2. Cancellation before course commencement">
        <p>Students who request cancellation before the training program begins may be eligible for a refund. The request must be submitted before the official course commencement date.</p>
        <ul>
          <li><Pending>official course commencement date</Pending></li>
          <li>The fee paid is refunded in full. No cancellation deduction applies.</li>
        </ul>
        <p>Any eligible amount is refunded after verification.</p>
      </LegalSection>

      <LegalSection title="3. Cancellation after course commencement">
        <p>If a student requests cancellation after the training program has started, the request is reviewed individually. Submitting a cancellation request after commencement does not guarantee a refund.</p>
        <p>No fixed refund amount applies after commencement; each request is decided case by case.</p>
      </LegalSection>

      <LegalSection title="4. Course cancellation by Embeddly">
        <p>If {COMPANY.brand} cancels a program and cannot provide the advertised training:</p>
        <ul>
          <li>Registered students are notified through their registered contact details.</li>
          <li>Students are informed about the available alternatives.</li>
          <li>Where the program is cancelled without an alternative arrangement, eligible course fees are refunded.</li>
          <li>Refunds are initiated through the original payment method wherever possible.</li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Course postponement or rescheduling">
        <p>{COMPANY.brand} may postpone or reschedule a program due to operational requirements, trainer availability or unforeseen circumstances. In such cases:</p>
        <ul>
          <li>Students are informed about the revised schedule.</li>
          <li>Students may choose to attend the rescheduled program.</li>
          <li>Students who cannot attend the revised schedule may request cancellation.</li>
        </ul>
        <p><Pending>refund entitlement when a student cannot attend the revised schedule</Pending></p>
      </LegalSection>

      <LegalSection title="6. Duplicate payments">
        <p>If a student accidentally makes multiple payments for the same registration:</p>
        <ul>
          <li>The student must contact {COMPANY.brand} with the relevant transaction IDs.</li>
          <li>The payment records are verified.</li>
          <li>Once the duplicate payment is confirmed, the additional payment is eligible for a refund.</li>
          <li>The refund is initiated through the appropriate payment channel.</li>
        </ul>
        <p>Please avoid making another payment while an earlier transaction is still being verified.</p>
      </LegalSection>

      <LegalSection title="7. Payment deducted but registration not confirmed">
        <p>If the payment amount is deducted from your bank account but you do not receive a registration confirmation:</p>
        <ol>
          <li>Contact {COMPANY.brand} through the official support channels.</li>
          <li>Provide your registered mobile number and email address.</li>
          <li>Share the transaction ID or payment reference.</li>
          <li>{COMPANY.brand} verifies the payment with the payment gateway.</li>
          <li>If the payment is successful but the registration is not recorded, the team reviews the registration status.</li>
        </ol>
        <p>If the payment is confirmed but the registration cannot be completed, you will be informed about the next steps. An eligible refund is initiated where applicable.</p>
      </LegalSection>

      <LegalSection title="8. How to submit a refund request">
        <p>Refund requests must be submitted through the form below or {COMPANY.brand}'s official communication channels, and should include:</p>
        <ul>
          <li>Full name.</li>
          <li>Registered mobile number.</li>
          <li>Registered email address.</li>
          <li>Program and selected plan.</li>
          <li>Training location.</li>
          <li>Payment transaction ID.</li>
          <li>Reason for requesting a refund.</li>
          <li>Relevant supporting documents, if applicable.</li>
        </ul>
        <RefundRequestForm />
        <p>The form does not accept attachments; email supporting documents with your reference number.</p>
        <p><strong>Refund request email:</strong> <a href={`mailto:${GRIEVANCE_OFFICER.email}`}>{GRIEVANCE_OFFICER.email}</a></p>
        <p><strong>Contact / WhatsApp:</strong> <a href={tel}>{GRIEVANCE_OFFICER.phone}</a></p>
        <p>Please use the same contact details you provided during registration wherever possible.</p>
      </LegalSection>

      <LegalSection title="9. Refund verification and processing">
        <p>After receiving a refund request:</p>
        <ol>
          <li>{COMPANY.brand} verifies the student's registration details.</li>
          <li>The payment transaction is checked against the payment gateway records.</li>
          <li>Refund eligibility is evaluated according to this policy.</li>
          <li>The student is informed about the refund decision.</li>
          <li>Approved refunds are initiated through the original payment method wherever possible.</li>
        </ol>
        <p><strong>Refund processing timeline:</strong> approved refunds are initiated within {REFUND_PROCESSING}.</p>
        <p>The time taken for the amount to appear in your bank account may additionally depend on the bank or payment service provider.</p>
      </LegalSection>

      <LegalSection title="10. Refund communication">
        <p>All refund-related updates are communicated through your registered email address or mobile number. You may contact {COMPANY.brand} for clarification or updates on your refund request.</p>
      </LegalSection>

      <LegalSection title="11. Important conditions">
        <ul>
          <li>Submitting a refund request does not automatically guarantee approval.</li>
          <li>All refund requests are subject to verification and the applicable policy conditions.</li>
          <li>Refunds are not approved solely on the basis of an unverified payment screenshot.</li>
          <li>Students must provide accurate registration and payment details.</li>
        </ul>
      </LegalSection>
    </LegalPage>
  );
}
