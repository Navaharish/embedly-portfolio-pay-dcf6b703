import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, Package } from "lucide-react";
import { PageHero, Section } from "@/components/site";
import { Button } from "@/components/ui/button";
import { KIT_PRODUCTS, KIT_SELLER, PLANNED_KIT_CATEGORIES, type KitProduct } from "@/lib/kits";
import { PLANS, inr } from "@/lib/plans";
import { meta } from "@/lib/site";

export const Route = createFileRoute("/kits")({
  staticData: { sitemap: true },
  head: () => meta("Embedded Kits — Electronics Learning Kits by Squaroots", "Electronics learning kits from Squaroots, starting with the Basic Embedded Electronics Kit. Sold separately from the Embeddly workshop."),
  component: Kits,
});

function KitCard({ kit }: { kit: KitProduct }) {
  return (
    <article aria-labelledby={`kit-${kit.id}`} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      {kit.image
        ? <img src={kit.image.url} alt={kit.image.alt} loading="lazy" className="aspect-[4/3] w-full bg-muted object-cover" />
        : <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 bg-muted text-muted-foreground"><Package className="size-10" aria-hidden="true" /><span className="text-sm">Product photo coming soon</span></div>}
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Product · sold separately</p>
        <h3 id={`kit-${kit.id}`} className="mt-2 text-xl font-bold">{kit.name}</h3>
        <p className="mt-2 font-display text-2xl font-bold text-primary">{kit.priceInr === null ? "Price to be announced" : inr(kit.priceInr)}</p>
        <p className="mt-3 text-sm text-muted-foreground">{kit.description}</p>
        {kit.contents.length > 0 && (
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            {kit.contents.map(item => <li key={item} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{item}</li>)}
          </ul>
        )}
        <div className="mt-6">
          {kit.purchaseUrl
            ? <Button asChild size="lg"><a href={kit.purchaseUrl} target="_blank" rel="noopener noreferrer">Buy this kit <ArrowUpRight /></a></Button>
            : <Button asChild size="lg" variant="outline"><Link to="/contact">Ask about this kit <ArrowUpRight /></Link></Button>}
        </div>
      </div>
    </article>
  );
}

function Kits() {
  return (
    <>
      <PageHero eyebrow={`Products by ${KIT_SELLER}`} title="Embedded Kits">
        Electronics learning kits to own and build with, offered by {KIT_SELLER}. Kits are products, separate from the Embeddly training.
      </PageHero>
      <Section>
        <aside aria-label="Kits and the workshop are separate" className="mb-10 rounded-lg border border-primary/40 bg-accent p-5 text-sm">
          <p className="font-semibold text-foreground">A kit and the workshop are two separate purchases.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>The {PLANS.basic.name} fee ({inr(PLANS.basic.price)}) does not include a kit to take home.</li>
            <li>You do not need to buy a kit to attend: components and tools are provided at the training office.</li>
            <li>A kit is never added to your workshop enrolment or its payment.</li>
          </ul>
        </aside>
        <h2 className="text-3xl font-bold text-primary md:text-4xl">Available kits</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {KIT_PRODUCTS.map(kit => <KitCard key={kit.id} kit={kit} />)}
        </div>
        <h2 className="mt-16 text-2xl font-bold">More kits planned</h2>
        <p className="mt-2 text-sm text-muted-foreground">These categories are planned and not yet available.</p>
        <ul className="mt-5 flex flex-wrap gap-2 text-sm">
          {PLANNED_KIT_CATEGORIES.map(category => <li key={category} className="rounded-full border border-border bg-card px-4 py-2 text-muted-foreground">{category}</li>)}
        </ul>
        <p className="mt-12 text-sm text-muted-foreground">Looking for the training instead? <Link to="/program" className="font-medium text-primary underline">See the {PLANS.basic.name}</Link>.</p>
      </Section>
    </>
  );
}
