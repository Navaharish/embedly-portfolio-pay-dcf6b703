import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, CircuitBoard, Cpu, Wrench } from "lucide-react";
import { CohortVoices } from "@/components/cohort-journey";
import { HomeGallery, HomeHero } from "@/components/home-sections";
import { EnrolmentForm } from "@/components/enrolment-form";
import { Section } from "@/components/site";
import { TrainerProfile } from "@/components/trainer-profile";
import { LearningOutcomes, ProgramInformation } from "@/components/program-sections";
import { meta } from "@/lib/site";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => meta("Embeddly 2.0 — Register for Hands-on Hardware Learning", "Register for Embeddly 2.0 in Salem, explore Cohort 1’s real electronics and PCB work, and learn by building with Squaroots LLP."),
  component: Index,
});

const principles = [
  { icon: Wrench, title: "Learn by doing", description: "Experiment, test and troubleshoot with your own hands." },
  { icon: CircuitBoard, title: "Build real hardware", description: "Turn circuit ideas into physical boards and prototypes." },
  { icon: Cpu, title: "Practical engineering", description: "Develop skills that go beyond the textbook." },
];

function Index() {
  return (
    <>
      <HomeHero />

      <ProgramInformation />

      <Section>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">Who we are</p>
            <h2 className="mt-5 text-3xl md:text-5xl">Practical engineering, built by doing.</h2>
          </div>
          <div>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">Embeddly is the hands-on hardware learning initiative of Squaroots LLP. We help students move beyond theory by experimenting, designing and building real electronic hardware.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {principles.map((principle) => {
                const Icon = principle.icon;
                return <div key={principle.title} className="rounded-lg border border-border bg-card p-5">
                  <Icon className="size-5 text-secondary" />
                  <h3 className="mt-4 font-semibold">{principle.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{principle.description}</p>
                </div>;
              })}
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm">
              <Link to="/about" className="flex items-center gap-1 text-primary hover:underline">About Embeddly <ArrowUpRight className="size-4" /></Link>
              <Link to="/program" className="flex items-center gap-1 text-primary hover:underline">Training Program <ArrowUpRight className="size-4" /></Link>
            </div>
          </div>
        </div>
      </Section>

      <LearningOutcomes />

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
