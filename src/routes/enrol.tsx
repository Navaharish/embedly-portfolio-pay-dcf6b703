import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { MapPin, Package, Info } from "lucide-react";
import { PageHero, Section } from "@/components/site";
import { PlanCard } from "@/components/plan-cards";
import { KitContents } from "@/components/kit-contents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { LOCATIONS, PLANS, KIT_FEE, START_DATE, inr, totalFor, type LocationId, type PlanId } from "@/lib/plans";
import { createRegistration, registrationSchema } from "@/lib/registration.functions";
import { meta } from "@/lib/site";

export const Route = createFileRoute("/enrol")({
  staticData: { sitemap: true },
  head: () => meta("Enrol — Embeddly Hardware Training", "Choose the Basic or Classic plan, pick Salem or Chennai, add an optional kit and continue to secure payment."),
  component: Enrol,
});

const STEPS = ["Plan", "Location", "Kit", "Review", "Details", "Pay"];

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={`rounded-lg border bg-card p-5 text-left transition-colors hover:border-primary ${selected ? "border-primary ring-2 ring-primary" : "border-border"}`}>
      {children}
    </button>
  );
}

function Enrol() {
  const [plan, setPlan] = useState<PlanId | null>(null);
  const [location, setLocation] = useState<LocationId | null>(null);
  const [withKit, setWithKit] = useState(false);
  const [showKit, setShowKit] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", college: "", department: "", year: "" });
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = useServerFn(createRegistration);

  const payload = { ...form, plan, location, withKit, confirmed };
  const valid = registrationSchema.safeParse(payload).success;
  const detailsDone = Object.values(form).every((v) => v.trim());
  const stepDone = [!!plan, !!location, !!plan && !!location, !!plan && !!location, detailsDone, valid];
  const current = stepDone.findIndex((d) => !d);

  async function pay() {
    if (!valid) return;
    setBusy(true);
    setError("");
    try {
      const res = await submit({ data: payload });
      window.location.href = res.paymentUrl;
    } catch {
      setError("We couldn't save your registration. Please check your details and try again.");
      setBusy(false);
    }
  }

  const field = (key: keyof typeof form, label: string, type = "text", placeholder = "") => (
    <div className="space-y-1.5">
      <Label htmlFor={key}>{label}</Label>
      <Input id={key} type={type} placeholder={placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required />
    </div>
  );

  return (
    <>
      <PageHero eyebrow={`Enrolment · ${START_DATE}`} title="Choose your training.">Pick a plan, a location and whether you want your own kit. You'll see the total before you pay.</PageHero>
      <Section className="pt-10">
        <ol className="mb-10 flex flex-wrap gap-2 text-xs font-semibold">
          {STEPS.map((s, i) => (
            <li key={s} className={`rounded-full border px-3 py-1 ${stepDone[i] ? "border-primary bg-primary text-primary-foreground" : i === current ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{i + 1}. {s}</li>
          ))}
        </ol>
        <div className="space-y-12">
          <div className="space-y-12">
            <div>
              <h2 className="text-2xl font-bold">1. Choose your plan</h2>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {(["basic", "classic"] as const).map((id) => <PlanCard key={id} id={id} selected={plan === id} onSelect={() => setPlan(id)} />)}
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold">2. Where would you like to attend your training?</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {(["salem", "chennai"] as const).map((id) => (
                  <Choice key={id} selected={location === id} onClick={() => setLocation(id)}>
                    <div className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" />{LOCATIONS[id].name}</div>
                    <p className="mt-2 text-sm text-muted-foreground">{LOCATIONS[id].address}</p>
                    <ul className="mt-2 space-y-1 text-sm">{LOCATIONS[id].points.map((p) => <li key={p}>{p}</li>)}</ul>
                  </Choice>
                ))}
              </div>
              {plan === "classic" && location === "salem" && (
                <p className="mt-4 flex gap-2 rounded-lg border border-border bg-muted p-4 text-sm"><Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Your Classic Plan also includes the two-day KarthiKesh Robotics visit in Chennai.</p>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold">3. Would you like to purchase your own electronics kit?</h2>
              <p className="mt-2 text-sm text-muted-foreground">You can use the components and tools at the training office during training. The kit is optional, for personal ownership and home practice.</p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Choice selected={!withKit} onClick={() => setWithKit(false)}><div className="font-semibold">No, thanks</div><p className="mt-1 text-sm text-muted-foreground">I will use the components available at the training office.</p></Choice>
                <Choice selected={withKit} onClick={() => setWithKit(true)}><div className="flex items-center gap-2 font-semibold"><Package className="h-4 w-4 text-primary" />Yes, add my own kit (+{inr(KIT_FEE)})</div><p className="mt-1 text-sm text-muted-foreground">I want my own electronics kit to practise at home.</p></Choice>
              </div>
              <Button type="button" variant="outline" className="mt-4" aria-expanded={showKit} aria-controls="kit-contents" onClick={() => setShowKit(!showKit)}>
                {showKit ? "Hide what's in the kit" : "See what's in the kit"}
              </Button>
              {showKit && <div id="kit-contents" className="mt-4"><KitContents /></div>}
            </div>
            <div>
              <h2 className="text-2xl font-bold">4. Your details</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {field("fullName", "Full name")}
                {field("phone", "Mobile / WhatsApp number", "tel", "10-digit number")}
                {field("email", "Email address", "email")}
                {field("college", "College name")}
                {field("department", "Department / Branch")}
                {field("year", "Current year of study", "text", "e.g. 2nd year")}
              </div>
            </div>
          </div>
          <aside className="rounded-lg border border-border bg-card p-6 md:p-8">
            <h2 className="text-2xl font-bold">5. Review and pay</h2>
            <h3 className="mt-4 text-lg font-semibold">Order summary</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <Row k="Plan" v={plan ? PLANS[plan].name : "—"} />
              <Row k="Duration" v={plan ? PLANS[plan].duration : "—"} />
              <Row k="Location" v={location ? LOCATIONS[location].name : "—"} />
              <Row k="Personal kit" v={withKit ? "Yes" : "No"} />
              <hr className="border-border" />
              <Row k="Training fee" v={plan ? inr(PLANS[plan].price) : "—"} />
              {withKit && <Row k="Optional kit fee" v={inr(KIT_FEE)} />}
              <div className="flex justify-between pt-2 text-base font-bold"><dt>Total payable</dt><dd className="text-primary">{plan ? inr(totalFor(plan, withKit)) : "—"}</dd></div>
            </dl>
            <label className="mt-6 flex gap-3 text-sm">
              <Checkbox checked={confirmed} onCheckedChange={(c) => setConfirmed(c === true)} className="mt-0.5" />
              I have reviewed my course selection, training location, kit preference, and total fee.
            </label>
            <div className="mt-6 flex flex-col items-stretch gap-3 sm:items-end">
              <Button className="w-full sm:w-auto" size="lg" disabled={!valid || busy} onClick={pay}>{busy ? "Saving…" : "Continue to Payment"}</Button>
              {error && <p className="text-sm text-destructive sm:text-right" role="alert">{error}</p>}
              {!valid && <p className="text-xs text-muted-foreground sm:text-right">Complete every step, enter a valid phone and email, and tick the box to continue.</p>}
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>;
}
