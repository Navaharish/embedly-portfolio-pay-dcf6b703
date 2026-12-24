import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHero, Section, CTA } from "@/components/site";
import { meta } from "@/lib/site";
import { PLANS, LOCATIONS, inr } from "@/lib/plans";

export const Route = createFileRoute("/faq")({
  staticData: { sitemap: true },
  head: () => meta("FAQ — Embeddly Hardware Internship", "Answers about duration, venue, seats and what you receive in the Embeddly hardware internship."),
  component: Faq,
});

const faqs = [
  ["How long is the program?", `The ${PLANS.basic.name} is a one-week workshop. The standard fee is ${inr(PLANS.basic.price)}. A valid 10% promo code reduces it to ₹3,600.`],
  ["When does it start?", "Training starts from 7 December 2026."],
  ["Where is it held?", `The workshop is held in Salem at ${LOCATIONS.salem.address}.`],
  ["How many seats are there?", "The batch is limited to 24 students."],
  ["Do I get a certificate?", "Yes. The Basic Plan includes an internship and training certificate."],
  ["Do I have to buy the electronics kit?", "There is no personal-kit purchase option in standard enrolment. Components and tools are available at the training office."],
  ["How do I enrol?", 'Use any "Enrol Now" button, review your Basic Plan and Salem venue, fill in your details, apply your promo code if you have one, and review your total. Payment will reopen once the Razorpay fee is updated.'],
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
