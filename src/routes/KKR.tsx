import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, MapPin, Package, Cpu, CircuitBoard, Bot, Plane, Wrench, Radio } from "lucide-react";
import { Section } from "@/components/site";
import { KitContents } from "@/components/kit-contents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { inr } from "@/lib/plans";
import { KKR_DURATION, KKR_FEE, KKR_START } from "@/lib/kkr";
import { createKkrRegistration, kkrSchema } from "@/lib/kkr-registration.functions";
import { meta, CONTACT_EMAIL, CONTACT_PHONES } from "@/lib/site";
import kkrLogo from "@/assets/karthikesh-robotics-logo.png.asset.json";
import ceoImg from "@/assets/kkr-ceo-karthikesh.jpg.asset.json";
import sparkyImg from "@/assets/kkr-sparky-amr.jpg.asset.json";
import bumpyImg from "@/assets/kkr-bumpy-robot.png.asset.json";

export const Route = createFileRoute("/KKR")({
  staticData: { sitemap: true },
  head: () => {
    const h = meta("Embeddly × KKR Robotics — Salem & Chennai Program (₹8,500)", "A 2-week program by Embeddly and KarthiKesh Robotics in Salem or Chennai: electronics, embedded systems, PCB design and robotics exposure, with your own 30+ component kit included for ₹8,500.");
    return { ...h, links: [{ rel: "canonical", href: "https://embeddly.in/KKR" }] };
  },
  component: KkrPage,
});

const STATS = [["4500+", "Students trained"], ["65+", "Trainings conducted"], ["40+", "Partner institutions"], ["15+", "Robots delivered"]] as const;

const PORTFOLIO = [
  { name: "Sparky AMR", img: sparkyImg.url, alt: "Sparky 100, 250, 500 and 1000 autonomous mobile robots", desc: "A family of autonomous mobile robots for material handling on factory and warehouse floors, in 100, 250, 500 and 1000 kg payload classes that run as one managed fleet.", tech: "ROS 2 · Nav2 · 2D LiDAR SLAM · Fleet management · Autonomous docking" },
  { name: "Bumpy", img: bumpyImg.url, alt: "Bumpy ROS 2 learning robot", desc: "A fully open, ROS 2 native learning robot for teaching SLAM, navigation and perception. Ships as a DIY kit with source and curriculum, and scales into a swarm.", tech: "Raspberry Pi 4 · 2D LiDAR · 5 MP camera · 9-DOF IMU · ROS 2 Humble · OpenCV" },
];

const SERVICES = [
  ["Centres of Excellence", "Spark, Surge and Apex Hub labs designed, equipped and commissioned inside engineering institutions."],
  ["ICUP career program", "Training on real robots, a live-project internship and placement-focused preparation."],
  ["ROS 2 & robotics masterclasses", "From nodes and transforms through SLAM, Nav2 and live deployment."],
  ["Deployment & fleet management", "Site survey, mapping, commissioning and support for AMR fleets."],
  ["Community", "ROS Tamil Nadu chapter and the Rookies Community of 2500+ members."],
] as const;

const LEARN = [
  [CircuitBoard, "Practical electronics", "Components, circuits and safe soldering."],
  [Cpu, "Embedded systems", "Arduino UNO and ESP32 microcontrollers."],
  [Radio, "Sensors & interfacing", "Temperature, gas, ultrasonic, PIR, relays and servos."],
  [Wrench, "PCB design & printing", "From layout to a printed board you made."],
  [Bot, "Robotics exposure", "See how electronics and code drive real robots at KKR."],
  [Plane, "Drone technology", "Exposure to drone technology."],
] as const;

const FAQ = [
  ["What is the Embeddly × KKR Robotics program?", "A program where Embeddly teaches practical electronics and embedded systems, and KarthiKesh Robotics gives you exposure to real robotics technology."],
  ["Who can register?", "Engineering students who want to attend the KKR Robotics collaboration program in Salem or Chennai."],
  ["Where does the training happen?", "In Salem or Chennai — you choose your preferred location in the registration form."],
  ["What is the program duration?", `${KKR_DURATION}, ${KKR_START.toLowerCase()}.`],
  ["What does the ₹8,500 fee include?", "Program training and practical learning, the KKR Robotics collaboration experience and your own personal electronics kit. There are no other charges."],
  ["Is the electronics kit compulsory?", "Yes, for this program the kit is mandatory and already included in ₹8,500."],
  ["Will students receive their own kit?", "Yes. You keep your kit for continued practice after the program."],
  ["What technologies will students explore?", "Electronics, Arduino and ESP32, sensors, PCB design and printing, robotics and drone technology exposure."],
  ["How can students register?", "Fill in the registration form on this page and continue to the secure Razorpay payment page."],
  ["How does payment confirmation work?", "Your registration is saved as Pending. It is marked Paid only after Razorpay confirms your payment, and then you receive a confirmation."],
] as const;

const EMPTY = { fullName: "", whatsapp: "", email: "", college: "", department: "", year: "", city: "", preferredLocation: "Chennai", state: "Tamil Nadu", interest: "", experience: "" };

function KkrPage() {
  const [form, setForm] = useState(EMPTY);
  const [checks, setChecks] = useState({ c1: false, c2: false, c3: false, c4: false, ageConfirmed: false });
  const [showKit, setShowKit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"" | "saved" | "error">("");
  const submit = useServerFn(createKkrRegistration);
  const payload = { ...form, ...checks };
  const valid = kkrSchema.safeParse(payload).success;

  async function pay() {
    if (!valid) return;
    setBusy(true); setStatus("");
    try {
      const res = await submit({ data: payload });
      setStatus("saved");
      window.location.href = res.paymentUrl;
    } catch { setStatus("error"); setBusy(false); }
  }

  const f = (k: keyof typeof EMPTY, label: string, type = "text", optional = false) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}{optional ? " (optional)" : ""}</Label>
      <Input id={k} type={type} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} required={!optional} />
    </div>
  );
  const box = (k: keyof typeof checks, text: string) => (
    <label className="flex gap-3 text-sm"><Checkbox checked={checks[k]} onCheckedChange={(c) => setChecks({ ...checks, [k]: c === true })} className="mt-0.5" />{text}</label>
  );

  return (
    <>
      <section className="border-b border-border bg-muted">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-20">
          <div>
            <p className="text-sm font-semibold text-secondary">Salem & Chennai program · {KKR_START}</p>
            <h1 className="mt-4 text-4xl font-bold text-primary md:text-6xl">Embeddly × KKR Robotics</h1>
            <p className="mt-5 text-lg text-muted-foreground">Learn Electronics. Explore Robotics. Build Real-World Technology.</p>
            <p className="mt-4 text-muted-foreground">Embeddly teaches practical electronics and embedded systems. KarthiKesh Robotics shows you how that knowledge powers real robots. {KKR_DURATION}, in Salem or Chennai, with your own kit included.</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button asChild size="lg"><a href="#register">Register for {inr(KKR_FEE)}</a></Button>
              <span className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4 text-primary" />Salem · Chennai</span>
            </div>
          </div>
          <img src={sparkyImg.url} alt="KKR Sparky autonomous mobile robots" className="w-full rounded-lg border border-border bg-card" />
        </div>
      </section>

      <Section>
        <div className="grid gap-10 md:grid-cols-[1fr_2fr] md:items-start">
          <img src={kkrLogo.url} alt="KarthiKesh Robotics" className="w-full max-w-xs rounded-lg border border-border bg-card p-6" />
          <div>
            <h2 className="text-3xl font-bold">About KKR Robotics</h2>
            <p className="mt-4 text-muted-foreground">Karthikesh Robotics Private Limited works across the full robotics stack — from classroom learning kits to industrial autonomous mobile robots. They design and deploy AMRs for material handling, build Centres of Excellence inside engineering institutions, and run the ROS 2 training that connects the two.</p>
            <p className="mt-3 text-sm"><span className="font-semibold">Mission:</span> <span className="text-muted-foreground">To make robotics education and real-world automation accessible, hands-on and industry-relevant.</span></p>
            <dl className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              {STATS.map(([n, l]) => <div key={l} className="rounded-lg border border-border bg-card p-4"><dt className="text-2xl font-bold text-primary">{n}</dt><dd className="text-xs text-muted-foreground">{l}</dd></div>)}
            </dl>
            <p className="mt-2 text-xs text-muted-foreground">Figures from the KKR brochure, as of October 2025.</p>
            <div className="mt-8 flex items-center gap-4 rounded-lg border border-border bg-card p-4">
              <img src={ceoImg.url} alt="Karthikesh J G, Founder and CEO of KarthiKesh Robotics" className="h-16 w-16 rounded-full border border-border object-cover" />
              <div>
                <div className="font-semibold">Karthikesh J G</div>
                <div className="text-sm text-secondary">Founder & CEO, KarthiKesh Robotics</div>
                <p className="mt-1 text-sm text-muted-foreground">Leads KKR's robotics products, training and industry deployments — and hosts this program's robotics exposure.</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section className="pt-0">
        <h2 className="text-3xl font-bold">KKR products & portfolio</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {PORTFOLIO.map((p) => (
            <article key={p.name} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
              <div className="flex h-64 items-center justify-center bg-muted p-4"><img src={p.img} alt={p.alt} className="max-h-full object-contain" loading="lazy" /></div>
              <div className="p-6"><h3 className="text-xl font-bold">{p.name}</h3><p className="mt-2 text-sm text-muted-foreground">{p.desc}</p><p className="mt-3 text-xs font-semibold text-secondary">{p.tech}</p></div>
            </article>
          ))}
        </div>
        <h3 className="mt-12 text-xl font-bold">Services & capabilities</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {SERVICES.map(([t, d]) => <li key={t} className="rounded-lg border border-border bg-card p-5"><div className="font-semibold">{t}</div><p className="mt-1 text-sm text-muted-foreground">{d}</p></li>)}
        </ul>
      </Section>

      <section className="border-y border-border bg-muted">
        <Section>
          <h2 className="text-3xl font-bold">What you will experience</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">Every robot is electronics plus embedded code. You'll build the electronics and program the microcontrollers with Embeddly, then see how the same ideas run real robots at KKR.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {LEARN.map(([Icon, t, d]) => <div key={t} className="rounded-lg border border-border bg-card p-5"><Icon className="h-5 w-5 text-primary" /><div className="mt-3 font-semibold">{t}</div><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>)}
          </div>
        </Section>
      </section>

      <Section>
        <div className="flex items-center gap-2 text-sm font-semibold text-secondary"><Package className="h-4 w-4" />Mandatory · included</div>
        <h2 className="mt-2 text-3xl font-bold">30+ electronic components — included in your program package</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">You receive your own electronics kit for practical learning and continued practice at home. It is already part of the {inr(KKR_FEE)} fee — no extra charge.</p>
        <Button type="button" variant="outline" className="mt-5" aria-expanded={showKit} onClick={() => setShowKit(!showKit)}>{showKit ? "Hide kit contents" : "See every component in the kit"}</Button>
        {showKit && <div className="mt-5"><KitContents /></div>}
      </Section>

      <Section className="pt-0" >
        <div id="register" className="scroll-mt-24 grid gap-8 md:grid-cols-[1fr_2fr]">
          <aside className="h-fit rounded-lg border-2 border-primary bg-card p-6">
            <p className="text-sm font-semibold text-secondary">Total program fee</p>
            <div className="mt-1 text-5xl font-bold text-primary">{inr(KKR_FEE)}</div>
            <p className="mt-1 text-xs text-muted-foreground">Fixed · one package · no add-ons</p>
            <ul className="mt-5 space-y-2 text-sm">
              {[`${KKR_DURATION} training, ${KKR_START.toLowerCase()}`, "Practical electronics & embedded learning", "KKR Robotics collaboration experience", "Your own 30+ component kit (mandatory)", "Training in Salem or Chennai"].map((i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{i}</li>)}
            </ul>
          </aside>
          <div className="rounded-lg border border-border bg-card p-6 md:p-8">
            <h2 className="text-2xl font-bold">Student registration</h2>
            <h3 className="mt-6 font-semibold">Personal details</h3>
            <div className="mt-3 grid gap-4 md:grid-cols-2">{f("fullName", "Full name")}{f("email", "Email address", "email")}{f("whatsapp", "WhatsApp number", "tel")}</div>
            <h3 className="mt-6 font-semibold">Academic details</h3>
            <div className="mt-3 grid gap-4 md:grid-cols-3">{f("college", "College name")}{f("department", "Department / Branch")}{f("year", "Current year of study")}</div>
            <h3 className="mt-6 font-semibold">Location details</h3>
            <div className="mt-3 grid gap-4 md:grid-cols-3">
              {f("city", "City")}
              <div className="space-y-1.5">
                <Label htmlFor="preferredLocation">Preferred training location</Label>
                <select id="preferredLocation" value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="Chennai">Chennai</option>
                  <option value="Salem">Salem</option>
                </select>
              </div>
              {f("state", "State")}
            </div>
            <h3 className="mt-6 font-semibold">Additional details</h3>
            <div className="mt-3 space-y-4">
              <div className="space-y-1.5"><Label htmlFor="interest">Why are you interested in this program?</Label><Textarea id="interest" value={form.interest} onChange={(e) => setForm({ ...form, interest: e.target.value })} /></div>
              <div className="space-y-1.5"><Label htmlFor="experience">Previous electronics or robotics experience (optional)</Label><Textarea id="experience" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} /></div>
            </div>
            <div className="mt-6 space-y-3">
              {box("c1", "I understand that this is a KKR Robotics collaboration program held in Salem or Chennai.")}
              {box("c2", `I understand that the personal electronics kit is mandatory and included in the ${inr(KKR_FEE)} fee.`)}
              {box("c3", "I have reviewed the program details and applicable terms and conditions.")}
              {box("c4", "I consent to the use of my information for registration and program communication.")}
              {box("ageConfirmed", "I confirm that I am 18 years of age or older.")}
            </div>
            <div className="mt-8 flex flex-col items-stretch gap-2 sm:items-end">
              <Button size="lg" disabled={!valid || busy} onClick={pay}>{busy ? "Saving…" : `Continue to Payment · ${inr(KKR_FEE)}`}</Button>
              {status === "saved" && <p className="text-sm text-primary" role="status">Registration submitted. Taking you to Razorpay…</p>}
              {status === "error" && <p className="text-sm text-destructive" role="alert">We couldn't save your registration. Please check your details and try again.</p>}
              {!valid && <p className="text-xs text-muted-foreground">Fill every required field with a valid phone and email, and tick all five boxes.</p>}
            </div>
          </div>
        </div>
      </Section>

      <Section className="pt-0">
        <h2 className="text-3xl font-bold">Frequently asked questions</h2>
        <Accordion type="single" collapsible className="mt-6">
          {FAQ.map(([q, a]) => <AccordionItem key={q} value={q}><AccordionTrigger className="text-left">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>)}
        </Accordion>
        <p className="mt-10 text-sm text-muted-foreground">Questions? Email <a className="text-primary underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or call {CONTACT_PHONES.join(" / ")}.</p>
      </Section>
    </>
  );
}
