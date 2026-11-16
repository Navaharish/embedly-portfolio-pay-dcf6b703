import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Mail } from "lucide-react";
import { PageHero, Section } from "@/components/site";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL, CONTACT_PHONES, meta } from "@/lib/site";

export const Route = createFileRoute("/payment-complete")({
  staticData: { sitemap: false },
  head: () => meta("Welcome back — Embeddly", "Thanks for completing the Embeddly payment step. Your seat is confirmed once payment is verified."),
  component: PaymentComplete,
});

function PaymentComplete() {
  return (
    <>
      <PageHero eyebrow="Welcome back" title="Thanks for completing the payment step.">
        We confirm every payment with Razorpay before your seat is final. Watch your inbox for the confirmation.
      </PageHero>
      <Section>
        <div className="max-w-2xl rounded-lg border border-border bg-card p-6">
          <Mail className="h-6 w-6 text-primary" />
          <p className="mt-3 text-muted-foreground">Didn't hear from us? Reach us at <a className="text-primary hover:underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or {CONTACT_PHONES.join(" / ")}.</p>
          <Button asChild className="mt-6" size="lg"><Link to="/"><ArrowLeft className="h-4 w-4" /> Back to Embeddly</Link></Button>
        </div>
      </Section>
    </>
  );
}
