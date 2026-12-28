import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, CalendarDays, CircuitBoard, Cpu, MapPin, Wrench } from "lucide-react";
import { CohortTimelinePreview, CohortVoices, PhotoGallery } from "@/components/cohort-journey";
import { EnrolmentForm } from "@/components/enrolment-form";
import { Section } from "@/components/site";
import { TrainerProfile } from "@/components/trainer-profile";
import { Button } from "@/components/ui/button";
import { cohortAllPhotos, cohortHeroPhotos } from "@/lib/cohort";
import { START_DATE, WORKSHOP_NAME } from "@/lib/plans";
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
      <section data-navigation-intro className="engineering-grid relative overflow-hidden border-b border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-5 py-7 sm:gap-10 sm:py-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-16">
          <div className="min-w-0">
            <p className="eyebrow">{WORKSHOP_NAME} / Hands-on engineering</p>
            <h1 className="mt-4 text-3xl leading-tight tracking-tight sm:text-5xl lg:text-6xl">Don't Just Learn Electronics.<br /><span className="text-primary">Build It.</span></h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-lg">Learn electronics, embedded systems, PCB design and hardware prototyping by building real projects.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => document.getElementById("home-registration")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" })}>
                Start registration <ArrowDown className="size-4" />
              </Button>
              <Button asChild variant="outline" size="lg" className="h-auto min-h-12 whitespace-normal"><Link to="/program">Explore the Program</Link></Button>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground sm:text-sm">
              <span className="flex items-center gap-2"><MapPin className="size-4 text-primary" />Salem, Tamil Nadu</span>
              <span className="flex items-center gap-2"><CalendarDays className="size-4 text-primary" />{START_DATE}</span>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">An initiative by Squaroots LLP.</p>
          </div>
          <div className="min-w-0 relative border border-border bg-card p-3">
            <div className="flex justify-between gap-4 px-2 py-3 text-xs uppercase tracking-widest text-muted-foreground"><span>Cohort 1 / Highlights</span><span className="text-primary">Real hardware</span></div>
            <PhotoGallery photos={cohortHeroPhotos} label="Cohort 1 workshop highlights" priority autoPlay slideClassName="basis-full" imageClassName="h-48 sm:h-72 lg:h-80" />
          </div>
        </div>
      </section>

      <section id="home-registration" aria-labelledby="home-registration-title" className="scroll-mt-6 border-b border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-5 py-8 md:py-10">
          <div className="mb-5 max-w-3xl">
            <p className="eyebrow">Registration</p>
            <h2 id="home-registration-title" className="mt-3 text-2xl md:text-3xl">Start your registration.</h2>
            <p className="mt-3 text-sm text-muted-foreground">One week · Salem · ₹3,800. Select “Show more” to complete your registration.</p>
          </div>
          <EnrolmentForm compact />
        </div>
      </section>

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

      <section aria-labelledby="cohort-work-title" className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="eyebrow">What Cohort 1 did</p>
          <h2 id="cohort-work-title" className="mt-5 text-3xl md:text-5xl">From first circuit to fabricated PCB.</h2>
          <p className="mt-5 max-w-2xl text-muted-foreground">Follow the real workshop journey through four stages, using the photographs and feedback shared by Cohort 1.</p>
          <CohortTimelinePreview />
        </div>
      </section>

      <section aria-labelledby="cohort-gallery-title" className="border-b border-border">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Inside the workshop</p>
              <h2 id="cohort-gallery-title" className="mt-5 text-3xl md:text-5xl">Cohort 1 in pictures</h2>
              <p className="mt-5 max-w-xl text-muted-foreground">The experiments, the prototypes and the people, without the long scroll.</p>
            </div>
            <Button asChild variant="outline"><Link to="/experience">Explore the full journey ↗</Link></Button>
          </div>
          <PhotoGallery photos={cohortAllPhotos} label="Cohort 1 photo gallery" autoPlay />
        </div>
      </section>

      <CohortVoices />

      <Section className="pt-0">
        <TrainerProfile />
      </Section>
    </>
  );
}
