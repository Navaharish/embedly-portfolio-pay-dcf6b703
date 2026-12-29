import { createFileRoute } from "@tanstack/react-router";
import { CohortVoices } from "@/components/cohort-journey";
import { ProgramInformation, LearningOutcomes } from "@/components/program-sections";
import { TrainerProfile } from "@/components/trainer-profile";
import { Button } from "@/components/ui/button";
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
      <PageHero eyebrow={`Enrolment · ${START_DATE}`} title={`${WORKSHOP_NAME} — your one-week workshop.`}>Review your Basic Plan and Salem venue, enter your details and check the total before you pay.<div className="mt-6"><Button onClick={() => document.getElementById("enrol-registration")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>Enrol Now</Button></div></PageHero>
      <ProgramInformation />
      <LearningOutcomes />
      <Section><TrainerProfile /></Section>
      <CohortVoices />
      <Section className="pt-10">
        <div id="enrol-registration" className="scroll-mt-24"><h2 className="mb-8 text-3xl">Complete your registration</h2><EnrolmentForm /></div>
      </Section>
    </>
  );
}
