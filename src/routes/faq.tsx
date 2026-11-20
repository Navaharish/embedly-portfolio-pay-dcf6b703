import { createFileRoute } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHero, Section, CTA } from "@/components/site";
import { meta } from "@/lib/site";

export const Route = createFileRoute("/faq")({
  staticData: { sitemap: true },
  head: () => meta("FAQ — Embeddly Hardware Internship", "Answers about duration, venue, seats and what you receive in the Embeddly hardware internship."),
  component: Faq,
});

const faqs = [
  ["How long is the program?", "The Basic Plan is 1 week (₹2,900). The Classic Plan is 2 weeks (₹5,500)."],
  ["When does it start?", "Training starts from 7 December 2026."],
  ["Where is it held?", "Choose Salem (Sai Foundation, Sona College of Technology) or Chennai (No. 19, 2nd Floor, Thiruneermalai Road, Pammal, Chennai – 600075). The fee is the same at both locations."],
  ["How many seats are there?", "The batch is limited to 24 students."],
  ["Do I get a certificate?", "Yes. Both plans include an internship and training certificate."],
  ["Do I have to buy the electronics kit?", "No. You can use the 30+ components and tools at the training office. The personal kit (+₹3,000) is optional, for owning it and practising at home. It includes Arduino UNO SMD, ESP32, breadboard and copper-clad board, soldering iron with stand and lead, digital multimeter, jumper wires, SG90 servo, DHT/LM35, DHT11, MQ-2, ultrasonic, LDR and PIR sensors, 5V relay, buzzer, LEDs, general-purpose PCB, resistors and resistor box, 10K potentiometer, female pin headers, and safety gloves, mask and protective glasses (2 sets)."],
  ["What are the mentor sessions?", "The Classic Plan includes a two-day mentoring session with Balajee Seshadri, who brings 40+ years of electronics expertise."],
  ["What is the KarthiKesh Robotics visit?", "The Classic Plan includes a two-day visit to KarthiKesh Robotics, Chennai, for drone technology exposure — including for students training in Salem. Travel, food and accommodation are not included unless confirmed separately."],
  ["How do I enrol?", "Use any \"Enrol Now\" button, choose your plan, location and kit, fill in your details and continue to the secure Razorpay payment page."],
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
