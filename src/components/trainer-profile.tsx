import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Award, Linkedin, Rocket, Satellite } from "lucide-react";
import trainer from "@/assets/trainer.png.asset.json";
import navaharish from "@/assets/navaharish-venkatesh.jpg.asset.json";
import { CountUp } from "@/components/count-up";
import { Button } from "@/components/ui/button";
import { LINKEDIN_URL } from "@/lib/site";

const trainerStats = [
  { icon: Rocket, n: 7, suffix: "+", label: "Years in hardware" },
  { icon: Satellite, text: "World Record", label: "Smallest wooden femto satellite" },
  { icon: Award, text: "NASA", label: "Scientist for a Day 2020–21" },
];

export function TrainerProfile({ eyebrow = "Meet your trainer" }: { eyebrow?: string }) {
  return (
    <div>
    <div className="border-y border-border bg-muted py-10 md:py-12">
      <div className="relative grid items-center gap-10 md:grid-cols-[280px_1fr]">
        <div className="relative">
          <img src={trainer.url} alt="Akshay V, Embeddly trainer" loading="lazy" width={560} height={560} className="relative aspect-square w-full rounded-lg object-cover" />
        </div>
        <div>
          <p className="text-sm font-semibold text-primary">{eyebrow}</p>
          <h3 className="mt-3 text-4xl font-bold">Akshay V</h3>
          <p className="mt-2 text-muted-foreground">Co-founder, Squaroots LLP · Kalam's World Record holder for the world's smallest & lightest wooden femto-category satellite.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {trainerStats.map(({ icon: I, n, suffix, text, label }) => (
              <div key={label} className="border-l border-border pl-4 py-2">
                <I className="h-5 w-5 text-secondary" />
                <div className="mt-3 font-display text-2xl font-bold">{n !== undefined ? <CountUp to={n} suffix={suffix} /> : text}</div>
                <div className="mt-1 text-xs text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild size="lg" className="h-auto min-h-12 whitespace-normal text-center"><Link to="/trainer">
              Full profile & achievements <ArrowUpRight className="h-4 w-4" />
            </Link></Button>
            <Button asChild variant="outline" size="lg" className="h-auto min-h-12">
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="Open Akshay V on LinkedIn">
                <Linkedin className="h-4 w-4" /> Akshay V on LinkedIn
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
    <NavaharishProfile />
    </div>
  );
}

export function NavaharishProfile() {
  return <article aria-labelledby="navaharish-trainer-title" className="mt-6 rounded-lg border border-border bg-card p-5 md:p-8">
    <div className="grid items-start gap-6 md:grid-cols-[200px_minmax(0,1fr)]">
      <img src={navaharish.url} alt="Navaharish Venkatesh, PCB Design & Embedded Systems Trainer" width={576} height={576} loading="lazy" className="aspect-square w-40 rounded-lg object-cover md:w-full" />
      <div className="min-w-0">
        <p className="eyebrow">Meet your trainer</p>
        <h3 id="navaharish-trainer-title" className="mt-3 text-2xl md:text-3xl">Navaharish Venkatesh</h3>
        <p className="mt-2 font-medium text-primary">PCB Design &amp; Embedded Systems Trainer</p>
        <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>Teaching PCB designing fundamentals and practical circuit design.</li>
          <li>Guiding students through schematic creation and PCB layout.</li>
          <li>Hands-on training in PCB design tools.</li>
          <li>Explaining component selection, footprints, routing and PCB fabrication.</li>
          <li>Mentoring students to develop their own electronic hardware projects.</li>
        </ul>
      </div>
    </div>
  </article>;
}
