import { createFileRoute } from "@tanstack/react-router";
import { CohortVoices } from "@/components/cohort-journey";
import { HomeGallery, HomeHero } from "@/components/home-sections";
import { EnrolmentForm } from "@/components/enrolment-form";
import { Section } from "@/components/site";
import { TrainerProfile } from "@/components/trainer-profile";
import { HomeSyllabus, ProgramInformation } from "@/components/program-sections";
import { meta } from "@/lib/site";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => meta("Embeddly 2.0 — Register for Hands-on Hardware Learning", "Register for Embeddly 2.0 in Salem, explore Cohort 1’s real electronics and PCB work, and learn by building with Squaroots LLP."),
  component: Index,
});

function Index() {
  return (
    <>
      <HomeHero />

      <ProgramInformation />

      <HomeSyllabus />

      <HomeGallery />

      <Section className="pt-0">
        <TrainerProfile />
      </Section>

      <CohortVoices />

      <section id="home-registration" aria-labelledby="home-registration-title" className="scroll-mt-6 border-b border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-5 py-8 md:py-10">
          <div className="mb-5 max-w-3xl">
            <p className="eyebrow">Registration</p>
            <h2 id="home-registration-title" className="mt-3 text-2xl md:text-3xl">Start your registration.</h2>
            <p className="mt-3 text-sm text-muted-foreground">One week · Salem · ₹3,800. Complete your details and review your registration below.</p>
          </div>
          <EnrolmentForm />
        </div>
      </section>
    </>
  );
}
