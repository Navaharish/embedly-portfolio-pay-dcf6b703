import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  IndianRupee,
  Info,
  Mail,
  MessageCircle,
  Video,
} from "lucide-react";
import { Section } from "@/components/site";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL, CONTACT_PHONES, SITE_URL } from "@/lib/site";
import { PCB_WORKSHOP, PCB_WORKSHOP_DESCRIPTION } from "@/lib/pcb-workshop";
import pcbLayout from "@/assets/pcb-layout.png.asset.json";

const title = "Online PCB Workshop — 17 January 2027 | Embeddly";

export const Route = createFileRoute("/pcbworkshop")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: PCB_WORKSHOP_DESCRIPTION },
      { property: "og:title", content: title },
      { property: "og:description", content: PCB_WORKSHOP_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}${PCB_WORKSHOP.path}` }],
  }),
  component: PcbWorkshopPage,
});

const EVENT_FACTS = [
  { icon: CalendarDays, label: "Date", value: PCB_WORKSHOP.date },
  { icon: Clock3, label: "Time", value: PCB_WORKSHOP.time },
  { icon: Video, label: "Mode", value: PCB_WORKSHOP.mode },
  { icon: IndianRupee, label: "Fee per person", value: `₹${PCB_WORKSHOP.feeInr}` },
] as const;

function PcbWorkshopPage() {
  return (
    <>
      <section className="border-b border-border bg-muted">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[1.05fr_0.95fr] md:py-20">
          <div>
            <p className="text-sm font-semibold text-secondary">
              Live online workshop · {PCB_WORKSHOP.duration}
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight text-primary md:text-6xl">
              Embeddly PCB Workshop
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              A focused three-hour session exploring the practical world of printed circuit boards, presented online by Embeddly.
            </p>
            <dl className="mt-8 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-6">
              <div>
                <dt className="text-sm text-muted-foreground">Date</dt>
                <dd className="mt-1 font-semibold">{PCB_WORKSHOP.date}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Time</dt>
                <dd className="mt-1 font-semibold">{PCB_WORKSHOP.time}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Mode</dt>
                <dd className="mt-1 font-semibold">{PCB_WORKSHOP.mode}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Workshop fee</dt>
                <dd className="mt-1 text-2xl font-semibold text-primary">₹{PCB_WORKSHOP.feeInr} <span className="text-sm font-normal text-muted-foreground">per person</span></dd>
              </div>
            </dl>
            <div className="mt-6 flex max-w-xl gap-3 rounded-lg border border-border bg-card p-4" role="status">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
              <div>
                <p className="font-semibold">{PCB_WORKSHOP.paymentLabel}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  The ₹25 payment option is not available yet. This page currently shares event information only; visiting it does not register you for the workshop.
                </p>
              </div>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border border-border bg-card p-3">
            <img
              src={pcbLayout.url}
              alt="Detailed printed circuit board layout"
              className="aspect-[4/3] w-full rounded-md object-cover"
            />
          </div>
        </div>
      </section>

      <Section>
        <h2 className="text-3xl font-bold text-primary">PCB workshop at a glance</h2>
        <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EVENT_FACTS.map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-lg border border-border bg-card p-5">
              <Icon className="h-5 w-5 text-secondary" aria-hidden="true" />
              <dt className="mt-4 text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <section className="border-y border-border bg-muted">
        <Section>
          <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr] md:items-start">
            <div>
              <p className="text-sm font-semibold text-secondary">Learn by Building. Build by Doing.</p>
              <h2 className="mt-3 text-3xl font-bold text-primary">A dedicated session for PCB learning</h2>
              <p className="mt-5 max-w-2xl text-muted-foreground">
                Embeddly is bringing its hardware-learning focus to a dedicated online PCB workshop. The three-hour session is scheduled for 17 January 2027, from 10:00 am to 1:00 pm.
              </p>
              <p className="mt-4 max-w-2xl text-muted-foreground">
                This independent workshop page brings the confirmed event information and community updates together in one place. Further workshop updates will be shared through the Embeddly WhatsApp community.
              </p>
            </div>
            <aside className="rounded-lg border border-border bg-card p-6">
              <h3 className="text-xl font-semibold">Event information</h3>
              <ul className="mt-5 space-y-4 text-sm">
                <li className="flex items-start gap-3"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{PCB_WORKSHOP.date}</span></li>
                <li className="flex items-start gap-3"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{PCB_WORKSHOP.time} · {PCB_WORKSHOP.duration}</span></li>
                <li className="flex items-start gap-3"><Video className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>Online workshop</span></li>
                <li className="flex items-start gap-3"><IndianRupee className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>₹{PCB_WORKSHOP.feeInr} per person</span></li>
              </ul>
              <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
                Registration and payment are not open yet.
              </p>
            </aside>
          </div>
        </Section>
      </section>

      <Section>
        <div className="rounded-lg border border-border bg-accent p-6 md:p-10">
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
            <div className="max-w-2xl">
              <MessageCircle className="h-7 w-7 text-secondary" aria-hidden="true" />
              <h2 className="mt-4 text-3xl font-bold text-primary">Join the Embeddly WhatsApp community</h2>
              <p className="mt-3 text-muted-foreground">
                Join the community to receive further updates about the PCB workshop and other Embeddly learning opportunities. Joining the community is optional and is not a workshop registration.
              </p>
            </div>
            <Button asChild variant="outline" size="lg" className="h-auto min-h-12 w-full whitespace-normal md:w-auto">
              <a href={PCB_WORKSHOP.communityUrl} target="_blank" rel="noopener noreferrer">
                Join Community <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />Questions about the workshop?</p>
          <p>
            Email <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a>
            <span className="mx-2" aria-hidden="true">·</span>
            {CONTACT_PHONES.join(" / ")}
          </p>
        </div>
      </Section>
    </>
  );
}
