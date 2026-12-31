import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LegalPolicyLink } from "@/components/legal-policy-link";
import { LegalSection } from "@/components/legal";
import { CompanyDetails } from "@/components/company-details";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { COMPANY, COMPLAINT_ACKNOWLEDGEMENT, COMPLAINT_RESOLUTION, GRIEVANCE_OFFICER, LEGAL_PAGES } from "@/lib/legal";
import { PLANS } from "@/lib/plans";

/** The whole policy text, shared by the /privacy page and the footer popup. */
export function PrivacyPolicySections({ complaintForm }: { complaintForm: ReactNode }) {
  const tel = `tel:${GRIEVANCE_OFFICER.phone.replace(/\s/g, "")}`;
  return (
    <>
      <LegalSection title="1. Who we are">
        <p>{COMPANY.brand} is a training brand operated by {COMPANY.legalEntity}. This notice applies to this website and to enrolment in {COMPANY.brand} programs.</p>
      </LegalSection>

      <LegalSection title="2. Information we collect">
        <p>When you enrol, we ask for:</p>
        <ul>
          <li>Full name, phone number and email address.</li>
          <li>College, department and year of study.</li>
          <li>The plan and training venue you chose, and the fee shown to you.</li>
          <li>Your confirmation that you are 18 years of age or older. We do not ask for identity documents.</li>
        </ul>
        <p>Payment is made on a page hosted by Razorpay. We do not receive or store your card, UPI or bank details. Razorpay tells us the payment reference, amount, status and the email address used to pay.</p>
      </LegalSection>

      <LegalSection title="3. Why we use it">
        <ul>
          <li>To record your registration and confirm your seat.</li>
          <li>To match your payment to your registration and send your payment confirmation.</li>
          <li>To contact you about the program you enrolled in.</li>
          <li>To respond to your questions, complaints and refund requests.</li>
          <li>Only if you separately choose it on the enrolment form, to tell you about future {COMPANY.brand} programs and offers. Enrolment does not depend on this choice.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Who receives your information">
        <ul>
          <li><strong>Razorpay</strong> — payment processing. Your name, email address and phone number are passed to the payment page so you do not have to type them again.</li>
          <li><strong>Cloudflare Turnstile</strong> — a check on the enrolment form that confirms a person, not an automated program, is submitting it. Cloudflare's own privacy policy explains how it handles the data it processes for this check.</li>
          <li><strong>Lovable</strong> — hosts this website, stores registration records and sends our payment confirmation emails.</li>
          <li><strong>Google Fonts</strong> — the website's typeface is loaded from Google's servers, so your browser contacts Google when a page loads.</li>
        </ul>
        <p>We do not sell your information.</p>
      </LegalSection>

      <LegalSection title="5. Cookies and visit statistics">
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
        <p>We use Lovable's visitor analytics. It uses no cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify visitors. Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">Lovable's privacy policy</a> explains how it handles it.</p>
        <p>It records the pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and which buttons and links are clicked. Detailed data is kept for 90 days and daily summaries for a year.</p>
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
      </LegalSection>

      <LegalSection title="6. Age">
        <p>Enrolment is open only to people aged 18 or older. You confirm this yourself on the enrolment form.</p>
      </LegalSection>

      <LegalSection title="7. How long we keep it, and your choices">
        <p>Contact the Grievance Officer below to ask about retention of your registration and payment records, request correction or deletion of your information, or withdraw consent.</p>
      </LegalSection>

      <LegalSection title="8. Grievance Officer and privacy contact">
        <ul>
          <li><strong>Name:</strong> {GRIEVANCE_OFFICER.name}</li>
          <li><strong>Designation:</strong> {GRIEVANCE_OFFICER.designation}, {COMPANY.legalEntity}</li>
          <li><strong>Email:</strong> <a href={`mailto:${GRIEVANCE_OFFICER.email}`}>{GRIEVANCE_OFFICER.email}</a></li>
          <li><strong>Phone:</strong> <a href={tel}>{GRIEVANCE_OFFICER.phone}</a></li>
        </ul>
      </LegalSection>

      <LegalSection title="9. How to submit a complaint">
        <p>You may raise a complaint about how your information is handled, or about training quality or delivery, trainer or staff conduct, schedules and attendance, learning materials or equipment, registration and payment, internship or certificate matters, training facilities, or any other issue related to the {COMPANY.brand} program.</p>
        <p>Use the form below, or email or call the Grievance Officer, and include:</p>
        <ul>
          <li>Full name.</li>
          <li>Registered mobile number.</li>
          <li>Registered email address.</li>
          <li>Selected course ({PLANS.basic.name}).</li>
          <li>Training location (Salem).</li>
          <li>Description of the complaint.</li>
          <li>Supporting documents or screenshots, if applicable. The form does not accept attachments; email them to the Grievance Officer with your reference number.</li>
        </ul>
        {complaintForm}
        <p>When you submit the form we store your name, email address and complaint, and give you a reference number.</p>
      </LegalSection>

      <LegalSection title="10. Acknowledgement and resolution">
        <p>After receiving a complaint:</p>
        <ul>
          <li>We acknowledge receipt through your registered email address or contact number within {COMPLAINT_ACKNOWLEDGEMENT}.</li>
          <li>We review the information submitted and may ask for additional details.</li>
          <li>The complaint is forwarded to the relevant team for investigation.</li>
        </ul>
        <p>Complaints are reviewed fairly and handled according to their nature. Resolution may involve:</p>
        <ol>
          <li>Reviewing the complaint and supporting documents.</li>
          <li>Discussing the issue with the relevant trainer or team.</li>
          <li>Identifying the cause of the concern.</li>
          <li>Determining an appropriate solution or corrective action.</li>
          <li>Communicating the outcome to you.</li>
        </ol>
        <p>You will be informed of the outcome through your registered contact details. If additional time is required, we will communicate relevant updates. Complaints are normally resolved within {COMPLAINT_RESOLUTION}; a complex complaint may take longer, and we will tell you if it does.</p>
        <p>Please report concerns as early as possible, preferably during the training period. All complaints are treated respectfully and reviewed case by case. Refund requests follow the <LegalPolicyLink page="refund" />.</p>
      </LegalSection>
    </>
  );
}

/** Footer link that opens the complete policy without leaving the page. */
export function PrivacyPolicyDialog({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const { path, title } = LEGAL_PAGES.privacy;
  return (
    <>
      <Link
        to={path}
        className={className}
        aria-haspopup="dialog"
        onClick={(event) => {
          // Keep "open in new tab" working; a plain click opens the popup.
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        {title}
      </Link>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[88svh] w-[calc(100%-1.5rem)] max-w-3xl flex-col gap-0 p-0">
          <div className="border-b border-border px-5 py-4 pr-12 sm:px-8">
            <DialogTitle className="text-xl sm:text-2xl">{title}</DialogTitle>
            <DialogDescription className="mt-1">How {COMPANY.brand}, operated by {COMPANY.legalEntity}, handles the information you give us.</DialogDescription>
          </div>
          <div data-testid="privacy-popup-text" tabIndex={0} className="min-h-0 flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-8">
            <PrivacyPolicySections complaintForm={<p>The complaint form is on the <a href={path} target="_blank" rel="noopener noreferrer">full Privacy Policy page</a> (opens in a new tab).</p>} />
            <LegalSection title="Company information"><CompanyDetails /></LegalSection>
          </div>
          <div className="flex justify-end border-t border-border px-5 py-3 sm:px-8">
            <Button type="button" onClick={() => setOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
