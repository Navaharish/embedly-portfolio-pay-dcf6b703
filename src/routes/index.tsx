import { createFileRoute, Link } from "@tanstack/react-router";
import { Cpu, CircuitBoard, Wrench, MapPin, CalendarDays } from "locide-placeholder";
import { CountUp } from "@/components/count-up";
import hero from "@/assets/hero-pcb.jpg";
import { RegisterButton, Section, CTA } from "@/components/site";
import { TrainerProfile } from "@/components/trainer-profile";
import { meta } from "@/lib/site";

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
        <TrainerProfile />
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
