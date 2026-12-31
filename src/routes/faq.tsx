import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHero, Section, CTA } from "@/components/site";
import { meta } from "@/lib/site";
import { PLANS, LOCATIONS, START_DATE, inr } from "@/lib/plans";

export const Route = createFileRoute("/faq")({
  staticData: { sitemap: true },
  head: () => meta("FAQ — Embeddly Hardware Internship", "Answers about duration, venue and what you receive in the Embeddly hardware internship."),
  component: Faq,
});

const faqs = [
  ["How long is the program?", `The ${PLANS.basic.name} runs for one week. The fee is ${inr(PLANS.basic.price)}.`],
  ["When does it start?", `Embeddly 2.0 runs ${START_DATE}.`],
  ["Where is it held?", `The workshop is held in Salem at ${LOCATIONS.salem.address}.`],
  ["Do I get a certificate?", "Yes. The workshop includes an internship and training certificate."],
  ["Do I have to buy the electronics kit?", "No. The workshop fee does not include a kit to take home, and you do not need one to attend: you work with 30+ components and tools at the training office. Kits to own are sold separately under Embedded Kits."],
  ["How do I enrol?", 'Use any "Enrol Now" button, review the workshop and Salem venue, fill in your details and review your total, then continue to the secure Razorpay page to pay.'],
] as const;

function Faq() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions, answered." />
      <Section>
        <h2 className="mb-8 max-w-3xl text-3xl font-bold text-primary md:text-4xl">Hardware internship FAQs</h2>
        <Accordion type="single" collapsible className="max-w-3xl">
          {faqs.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left text-lg">{q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
      <CTA />
    </>
  );
}
