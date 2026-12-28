import { createFileRoute } from "@tanstack/react-router";
import { EnrolmentForm } from "@/components/enrolment-form";
import { PageHero, Section } from "@/components/site";
import { START_DATE, WORKSHOP_NAME } from "@/lib/plans";
import { meta } from "@/lib/site";

export const Route = createFileRoute("/enrol")({
  staticData: { sitemap: true },
  head: () => meta("Enrol — Embeddly 2.0 Workshop", "Review Embeddly 2.0’s one-week Basic Plan in Salem for ₹3,800, planned for February 2027, and enter your details."),
  component: Enrol,
});

function Enrol() {
  return (
    <>
      <PageHero eyebrow={`Enrolment · ${START_DATE}`} title={`${WORKSHOP_NAME} — your one-week workshop.`}>Review your Basic Plan and Salem venue, enter your details and check the total before you pay.</PageHero>
      <Section className="pt-10">
        <EnrolmentForm />
      </Section>
    </>
  );
}
