import { createFileRoute, Link } from "@tanstack/react-router";
import { Cpu, CircuitBoard, Wrench, MapPin, CalendarDays } from "lucide-react";
import { CountUp } from "@/components/count-up";
import hero from "@/assets/hero-pcb.jpg";
import { RegisterButton, Section, CTA } from "@/components/site";
import { PlanCard } from "@/components/plan-cards";
import { LOCATIONS, START_DATE, WORKSHOP_NAME } from "@/lib/plans";
import { TrainerProfile } from "@/components/trainer-profile";
import { Collaborators } from "@/components/collaborators";
import { Button } from "@/components/ui/button";
import { meta } from "@/lib/site";
import { CohortVoices, PhotoGallery } from "@/components/cohort-journey";
import { cohortGroup, cohortMemories, cohortStages } from "@/lib/cohort";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => meta("Embeddly 2.0 — Hands-on Hardware Workshop", "Embeddly 2.0: a one-week electronics, embedded systems and PCB design workshop in Salem, planned for the first week of February 2027."),
  component: Index,
});

const facts: { n?: number; suffix?: string; text?: string; label: string }[] = [
  { text: "1 week", label: "Basic Plan" },
  { n: 24, label: "Seats only" },
  { text: "Salem", label: "Training venue" },
  { text: "Offline", label: "Hands-on mode" },
];

function Index() {
  return (
    <>
      <section data-navigation-intro className="engineering-grid relative overflow-hidden border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-24">
          <div>
            <p className="eyebrow">{WORKSHOP_NAME} / Hands-on engineering</p>
            <h1 className="editorial-title mt-8">Don't Just Learn Electronics.<br /><span className="text-primary">Build It.</span></h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">Get hands-on experience in electronics, embedded systems, PCB design, and hardware prototyping through Embeddly's practical internship training program.</p>
            <div className="mt-9 flex flex-wrap gap-4"><RegisterButton>Enrol Now</RegisterButton><Button asChild variant="outline" size="lg" className="h-auto min-h-12 whitespace-normal"><Link to="/program">Explore the Program</Link></Button></div>
            <div className="mt-8 space-y-3 text-sm text-muted-foreground"><span className="flex items-center gap-2"><MapPin className="size-4 text-primary" />Salem, Tamil Nadu</span><span className="flex items-center gap-2"><CalendarDays className="size-4 text-primary" />{START_DATE}</span></div>
            <p className="mt-6 text-xs text-muted-foreground">An initiative by Squaroots LLP.</p>
          </div>
          <div className="float-slow relative border border-border bg-card p-3">
            <div className="flex justify-between px-2 py-3 text-xs uppercase tracking-widest text-muted-foreground"><span>The workbench</span><span className="text-primary">01 / Build</span></div>
            <img src={hero} alt="Soldering a circuit board" width={1600} height={1104} fetchPriority="high" className="w-full object-contain" />
            <div className="flex items-center justify-between gap-4 px-2 py-6"><p className="text-sm text-muted-foreground">From curiosity to circuits.</p><Link to="/experience" className="text-sm text-primary">See the journey ↗</Link></div>
          </div>
        </div>
      </section>

      <CohortVoices />

      <section aria-labelledby="cohort-gallery-title" className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div><p className="eyebrow">Inside the workshop</p><h2 id="cohort-gallery-title" className="mt-5 text-3xl md:text-5xl">Cohort 1 in pictures</h2><p className="mt-5 max-w-xl text-muted-foreground">The experiments, the prototypes and the people. Explore every moment from our first cohort.</p></div>
            <Button asChild variant="outline"><Link to="/experience">Explore the full journey ↗</Link></Button>
          </div>
          <PhotoGallery photos={[cohortGroup, ...cohortStages.flatMap(stage => stage.photos), ...cohortMemories]} label="Cohort 1 photo gallery" />
        </div>
      </section>

      <Section>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="border border-border bg-card p-6">
              <div className="font-display text-3xl font-bold text-primary">{f.n !== undefined ? <CountUp to={f.n} suffix={f.suffix} /> : f.text}</div>
              <div className="mt-1 text-sm text-muted-foreground">{f.label}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section className="pt-0">
        <h2 className="max-w-2xl text-3xl font-bold md:text-4xl">Beyond Theory. Into Real Hardware.</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            [Wrench, "Learn by Doing", "Experiment, test and troubleshoot with your own hands."],
            [CircuitBoard, "Build Real Hardware", "Turn circuit ideas into physical boards and prototypes."],
            [Cpu, "Practical Engineering Skills", "Gain skills that go beyond the textbook."],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Cpu;
            return (
              <div key={t as string} className="border border-border bg-card p-6">
                <I className="h-6 w-6 text-secondary" />
                <h3 className="mt-4 text-lg font-semibold">{t as string}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d as string}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-8 flex gap-6 text-sm">
          <Link to="/about" className="text-primary hover:underline">About Embeddly →</Link>
          <Link to="/trainer" className="text-primary hover:underline">Meet the trainer →</Link>
        </div>
      </Section>
      <Section className="pt-0">
        <h2 className="text-3xl font-bold md:text-4xl">What you will learn</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {["Electronics", "Microcontrollers", "PCB design", "Fabrication", "Soldering", "Hardware assembly", "Testing", "Troubleshooting"].map((t) => (
            <span key={t} className="rounded-full border border-border bg-card px-4 py-2 text-sm">{t}</span>
          ))}
        </div>
      </Section>
      <Collaborators className="pt-0" />
      <Section className="pt-0">
        <h2 className="text-3xl font-bold md:text-4xl">Your plan</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <PlanCard id="basic" />
        </div>
      </Section>
      <Section className="pt-0">
        <div className="grid gap-6 md:grid-cols-2">
          {(["salem"] as const).map((id) => (
            <div key={id} className="border border-border bg-card p-6">
              <MapPin className="h-5 w-5 text-primary" />
              <h3 className="mt-3 text-lg font-semibold">{LOCATIONS[id].name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{LOCATIONS[id].address}</p>
            </div>
          ))}
        </div>
        <div className="mt-8"><RegisterButton>Enrol Now</RegisterButton></div>
      </Section>
      <Section className="pt-0">
        <TrainerProfile />
      </Section>
      <CTA />
    </>
  );
}
