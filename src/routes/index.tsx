import { createFileRoute, Link } from "@tanstack/react-router";
import { Cpu, CircuitBoard, Wrench, MapPin, CalendarDays, Award, Rocket, Satellite } from "lucide-react";
import trainer from "@/assets/trainer.png.asset.json";
import { CountUp } from "@/components/count-up";
import hero from "@/assets/hero-pcb.jpg";
import { RegisterButton, Section, CTA } from "@/components/site";
import { meta, LINKEDIN_URL } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => meta("Embeddly — Learn Hardware by Building It", "Hands-on electronics, embedded systems and PCB design internship training by Embeddly, an initiative of Squaroots Technology LLP."),
  component: Index,
});

const facts: { n?: number; suffix?: string; text?: string; label: string }[] = [
  { n: 2, suffix: " weeks", label: "Approx. duration" },
  { n: 24, label: "Seats only" },
  { n: 30, suffix: "+", label: "Component kit" },
  { text: "Offline", label: "Hands-on mode" },
];

const trainerStats = [
  { icon: Rocket, n: 7, suffix: "+", label: "Years in hardware" },
  { icon: Satellite, text: "World Record", label: "Smallest wooden femto satellite" },
  { icon: Award, text: "NASA", label: "Scientist for a Day 2020–21" },
];

function Index() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <img src={hero} alt="Soldering a circuit board" width={1600} height={1104} className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/20" />
        <div className="pointer-events-none absolute -right-20 top-10 h-80 w-80 animate-float-glow rounded-full bg-brand/30 blur-3xl" />
        <div className="relative mx-auto max-w-6xl animate-fade-up px-5 py-28 md:py-40">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Learn by Building. Build by Doing.</p>
          <h1 className="mt-5 max-w-3xl text-5xl font-bold leading-[1.05] md:text-7xl">Learn Hardware by <span className="text-gradient-brand">Building It.</span></h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">Get hands-on experience in electronics, embedded systems, PCB design, and hardware prototyping through Embeddly's practical internship training program.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <RegisterButton>Register Your Interest</RegisterButton>
            <Link to="/program" className="inline-flex items-center rounded-full border border-border px-6 py-3 text-sm font-semibold hover:bg-accent">Explore the Program</Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-brand" />Sai Foundation, Sona College of Technology, Salem, Tamil Nadu</span>
            <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-brand" />Late November 2026 (proposed)</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">An initiative by Squaroots Technology LLP.</p>
        </div>
      </section>

      <Section>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {facts.map((f, i) => (
            <div key={f.label} style={{ animationDelay: `${i * 120}ms` }} className="animate-fade-up rounded-xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-brand/60 hover:shadow-glow">
              <div className="font-display text-3xl font-bold text-gradient-brand">{f.n !== undefined ? <CountUp to={f.n} suffix={f.suffix} /> : f.text}</div>
              <div className="mt-1 text-sm text-muted-foreground">{f.label}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section className="pt-0">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-8 md:p-12">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 animate-float-glow rounded-full bg-brand/25 blur-3xl" />
          <div className="relative grid items-center gap-10 md:grid-cols-[280px_1fr]">
            <div className="relative">
              <div className="absolute -inset-1 rounded-2xl bg-[image:var(--gradient-brand)] opacity-70 blur-sm" />
              <img src={trainer.url} alt="Akshay V, Embeddly trainer" className="relative aspect-square w-full rounded-2xl object-cover" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Meet your trainer</p>
              <h2 className="mt-3 text-4xl font-bold">Akshay V</h2>
              <p className="mt-2 text-muted-foreground">Co-founder, Squaroots Technology LLP · Kalam's World Record holder for the world's smallest & lightest wooden femto-category satellite.</p>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {trainerStats.map(({ icon: I, n, suffix, text, label }) => (
                  <div key={label} className="rounded-xl border border-border bg-background/60 p-4">
                    <I className="h-5 w-5 text-brand" />
                    <div className="mt-3 font-display text-2xl font-bold">{n !== undefined ? <CountUp to={n} suffix={suffix} /> : text}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-6 text-sm">
                <Link to="/trainer" className="text-primary hover:underline">Full profile & achievements →</Link>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">LinkedIn →</a>
              </div>
            </div>
          </div>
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
              <div key={t as string} className="rounded-xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-brand/60">
                <I className="h-6 w-6 text-brand" />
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
      <CTA />
    </>
  );
}
