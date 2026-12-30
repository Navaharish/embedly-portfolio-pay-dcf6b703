import { CalendarDays, Clock, Hand, MapPin } from "lucide-react";
import { CohortTimelinePreview, PhotoGallery } from "@/components/cohort-journey";
import { RegisterButton, Section } from "@/components/site";
import { cohortStages } from "@/lib/cohort";
import { LOCATIONS, PLANS, START_DATE } from "@/lib/plans";

export function ProgramInformation() {
  return <Section>
    <p className="eyebrow">Program information</p>
    <h2 className="mt-4 text-3xl md:text-4xl">Your week at the workbench.</h2>
    <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2">
      {[[Clock, "Duration", `${PLANS.basic.duration} (${PLANS.basic.name})`], [CalendarDays, "Start date", START_DATE], [Hand, "Mode", "Offline, hands-on learning"], [MapPin, "Venue", LOCATIONS.salem.address]].map(([icon, label, value]) => {
        const Icon = icon as typeof Clock;
        return <div key={label as string} className="flex gap-4 bg-card p-6"><Icon className="mt-1 size-5 shrink-0 text-primary" /><div className="min-w-0"><p className="text-xs uppercase tracking-wider text-muted-foreground">{label as string}</p><p className="mt-2 font-medium">{value as string}</p></div></div>;
      })}
    </div>
    <div className="mt-6"><RegisterButton /></div>
  </Section>;
}

export function LearningOutcomes() {
  const pcb = cohortStages.find(stage => stage.id === "pcb");
  return <section aria-labelledby="cohort-work-title" className="border-y border-border bg-muted/40">
    <div className="mx-auto max-w-6xl px-5 py-16">
      <p className="eyebrow">What you will get · What Cohort 1 did</p>
      <h2 id="cohort-work-title" className="mt-5 text-3xl md:text-5xl">From first circuit to fabricated PCB.</h2>
      <p className="mt-5 max-w-2xl text-muted-foreground">Build foundations in electronics, connect and interface sensors, develop prototypes, and explore PCB design and fabrication.</p>
      <div className="mt-8 grid grid-cols-1 gap-8 rounded-lg border border-primary/30 bg-card p-5 md:grid-cols-2 md:p-8">
        <div><p className="eyebrow">Make your own board</p><h3 className="mt-4 text-2xl">PCB fabrication</h3><p className="mt-3 text-muted-foreground">Follow a circuit from design to a physical PCB, with hands-on assembly and testing.</p><h3 className="mt-6 font-semibold">An internship certificate</h3><p className="mt-2 text-sm text-muted-foreground">Guaranteed for everyone who completes the workshop.</p><div className="mt-6"><RegisterButton /></div></div>
        <div className="min-w-0">{pcb && <PhotoGallery photos={pcb.photos} label="PCB fabrication learning outcomes" />}</div>
      </div>
      <CohortTimelinePreview />
    </div>
  </section>;
}

/** Home presents every syllabus topic at once, with one relevant workshop photo. */
export function HomeSyllabus() {
  const planningPhoto = cohortStages.find(stage => stage.id === "pcb")?.photos.find(photo => photo.caption === "Planning the circuit.");
  return <section aria-labelledby="home-syllabus-title" className="border-y border-border bg-muted/40">
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <p className="eyebrow">Workshop syllabus</p>
      <h2 id="home-syllabus-title" className="mt-4 text-3xl md:text-5xl">What you will learn and build.</h2>
      <p className="mt-5 max-w-2xl text-muted-foreground">Four practical topics, from your first circuit to a working prototype and a fabricated PCB. Photos show work from Cohort 1.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {cohortStages.map(stage => {
          const photo = stage.photos[0] ?? planningPhoto;
          return <article key={stage.id} aria-labelledby={`syllabus-${stage.id}`} className="overflow-hidden rounded-xl border border-border bg-card">
            {photo && <div className="border-b border-border bg-muted/40 p-4"><PhotoGallery photos={[photo]} label={`${stage.title} workshop photo`} imageClassName="aspect-[4/3] max-h-64" /></div>}
            <div className="p-5 md:p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">Topic {stage.number}</p>
              <h3 id={`syllabus-${stage.id}`} className="mt-3 text-xl md:text-2xl">{stage.title}</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                {stage.activities.map(activity => <li key={activity}>{activity}</li>)}
              </ul>
              <div className="mt-5 border-t border-border pt-4"><p className="font-semibold">What you get</p><ul className="mt-2 list-disc pl-5 text-sm leading-relaxed text-muted-foreground"><li>{stage.outcome}</li></ul></div>
            </div>
          </article>;
        })}
      </div>
      <div className="mt-6 rounded-lg border border-primary/30 bg-card p-5"><h3 className="font-semibold">An internship certificate</h3><ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground"><li>Guaranteed for everyone who completes the workshop.</li></ul></div>
    </div>
  </section>;
}
