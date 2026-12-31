import { LegalPolicyLink } from "@/components/legal-policy-link";
import { useServerFn } from "@tanstack/react-start";
import { useId, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { PlanCard } from "@/components/plan-cards";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LOCATIONS, PLANS, checkoutReadyFor, inr, totalFor } from "@/lib/plans";
import { createRegistration } from "@/lib/registration.functions";
import { getCheckoutMode } from "@/lib/checkout.functions";
import { registrationSchema } from "@/lib/registration";
import { LEGAL_PAGES, GRIEVANCE_OFFICER } from "@/lib/legal";

const STEPS = ["Plan", "Venue", "Details", "Review and pay"];

export function EnrolmentForm({ compact = false }: { compact?: boolean }) {
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", college: "", department: "", year: "" });
  const [expanded, setExpanded] = useState(!compact);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [registrationConsent, setRegistrationConsent] = useState(false);
  const [courseCommunicationsConsent, setCourseCommunicationsConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileRound, setTurnstileRound] = useState(0);
  const detailsId = useId();
  const submit = useServerFn(createRegistration);
  const payment = useMutation({
    mutationFn: submit,
    onSuccess: (res) => { window.location.href = res.paymentUrl; },
    // Tokens are single-use, so a failed attempt needs a fresh check.
    onError: () => { setTurnstileToken(null); setTurnstileRound((n) => n + 1); },
  });
  const payload = { ...form, plan: "basic" as const, location: "salem" as const, withKit: false as const, ageConfirmed, confirmed, registrationConsent, courseCommunicationsConsent, marketingConsent };
  const privacyAvailable = LEGAL_PAGES.privacy.status === "approved";
  const valid = privacyAvailable && registrationSchema.safeParse(payload).success;
  const amount = totalFor("basic");
  const loadCheckoutMode = useServerFn(getCheckoutMode);
  // Browser-only lookup: test checkout exists only on preview addresses.
  const checkoutMode = useQuery({ queryKey: ["checkout-mode"], queryFn: () => loadCheckoutMode(), staleTime: Infinity });
  const testMode = checkoutMode.data?.test === true;
  const checkoutReady = testMode || checkoutReadyFor(amount);
  const detailsDone = Object.values(form).every((v) => v.trim());
  const stepDone = [true, true, detailsDone, valid];
  const current = stepDone.findIndex((d) => !d);
  const showAll = !compact || expanded;

  const field = (key: keyof typeof form, label: string, type = "text", placeholder = "") => (
    <div className="space-y-1.5">
      <Label htmlFor={key}>{label}</Label>
      <Input id={key} type={type} placeholder={placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required />
    </div>
  );

  return (
    <div>
      <p className={`${showAll ? "mb-8" : "mb-4"} rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground`}>
        {privacyAvailable ? <>Before you enter your details, please read our <LegalPolicyLink page="privacy" newTab />. It explains what we collect, why, and who receives it.</> : <>Registration cannot continue until our Privacy Policy is available. Please do not enter your details yet. For privacy questions, email <a href={`mailto:${GRIEVANCE_OFFICER.email}`} className="font-medium text-primary underline">{GRIEVANCE_OFFICER.email}</a>.</>}
      </p>
      {showAll && (
        <ol className="mb-10 flex flex-wrap gap-2 text-xs font-semibold">
          {STEPS.map((s, i) => (
            <li key={s} className={`rounded-full border px-3 py-1 ${stepDone[i] ? "border-primary bg-primary text-primary-foreground" : i === current ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{i + 1}. {s}</li>
          ))}
        </ol>
      )}
      <div className={showAll ? "space-y-12" : "space-y-5"}>
        <div className={showAll ? "space-y-12" : "space-y-5"}>
          <div>
            {showAll && <h2 className="text-2xl font-bold">1. Your workshop</h2>}
            <div className={`${showAll ? "mt-6" : ""} max-w-2xl`}>
              {showAll ? (
                <PlanCard id="basic" />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-5">
                  <div>
                    <p className="font-semibold">{PLANS.basic.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{PLANS.basic.duration} · Salem</p>
                  </div>
                  <p className="font-display text-2xl font-bold text-primary">{inr(amount)}</p>
                </div>
              )}
            </div>
          </div>
          {showAll && (
            <div>
              <h2 className="text-2xl font-bold">2. Your training venue</h2>
              <div className="mt-6 rounded-lg border border-border bg-card p-5">
                <div className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" />Salem</div>
                <p className="mt-2 text-sm text-muted-foreground">You will attend your workshop here:</p>
                <p className="mt-2 text-sm">{LOCATIONS.salem.address}</p>
              </div>
            </div>
          )}
          <div id={detailsId}>
            <h2 className={`${showAll ? "text-2xl" : "text-lg"} font-bold`}>{showAll ? "3. Your details" : "Your details"}</h2>
            <div className={`${showAll ? "mt-6 md:grid-cols-2" : "mt-3 sm:grid-cols-3"} grid gap-4`}>
              {field("fullName", "Full name")}
              {field("phone", "Mobile / WhatsApp number", "tel", "10-digit number")}
              {field("email", "Email address", "email")}
              {showAll && (
                <>
                  {field("college", "College name")}
                  {field("department", "Department / Branch")}
                  {field("year", "Current year of study", "text", "e.g. 2nd year")}
                </>
              )}
            </div>
            {compact && (
              <Button
                type="button"
                variant="outline"
                className="mt-6 w-full sm:w-auto"
                onClick={() => { setExpanded((value) => !value); setTurnstileToken(null); setTurnstileRound((value) => value + 1); }}
                aria-expanded={expanded}
                aria-controls={detailsId}
              >
                {expanded ? "Show less" : "Show more"}
              </Button>
            )}
          </div>
        </div>
        {showAll && (
          <aside className="rounded-lg border border-border bg-card p-6 md:p-8">
            <h2 className="text-2xl font-bold">4. Review and pay</h2>
            <h3 className="mt-4 text-lg font-semibold">Order summary</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <Row k="Program" v={PLANS.basic.name} />
              <Row k="Duration" v={PLANS.basic.duration} />
              <Row k="Location" v={LOCATIONS.salem.name} />
              <hr className="border-border" />
              <Row k="Training fee" v={inr(PLANS.basic.price)} />
              <div className="flex justify-between pt-2 text-base font-bold"><dt>Total payable</dt><dd className="text-primary">{inr(amount)}</dd></div>
            </dl>
            <div className="mt-6 space-y-3">
              <label className="flex gap-3 text-sm">
                <Checkbox checked={ageConfirmed} onCheckedChange={(c) => setAgeConfirmed(c === true)} className="mt-0.5" />
                I confirm that I am 18 years of age or older.
              </label>
              <label className="flex gap-3 text-sm">
                <Checkbox checked={confirmed} onCheckedChange={(c) => setConfirmed(c === true)} className="mt-0.5" />
                I have reviewed my plan, Salem training venue, and total fee.
              </label>
              <label className="flex gap-3 text-sm">
                <Checkbox disabled={!privacyAvailable} checked={registrationConsent} onCheckedChange={(c) => setRegistrationConsent(c === true)} className="mt-0.5" />
                <span>{privacyAvailable ? <>I have read the <LegalPolicyLink page="privacy" newTab /> and agree to my details being used to process my registration and payment.</> : "Privacy consent is unavailable until the Privacy Policy is available."}</span>
              </label>
              <label className="flex gap-3 text-sm">
                <Checkbox checked={courseCommunicationsConsent} onCheckedChange={(c) => setCourseCommunicationsConsent(c === true)} className="mt-0.5" />
                I agree to be contacted by email, phone or WhatsApp about this workshop, such as its schedule, venue and my payment.
              </label>
              <label className="flex gap-3 text-sm">
                <Checkbox checked={marketingConsent} onCheckedChange={(c) => setMarketingConsent(c === true)} className="mt-0.5" />
                Optional: I would like to hear about future Embeddly programs and offers.
              </label>
            </div>
            {testMode && <p role="status" className="mt-6 rounded-lg border border-primary bg-accent p-3 text-sm font-semibold text-accent-foreground">TEST MODE — no real money. This opens the Razorpay test payment page.</p>}
            <div className="mt-6 flex flex-col items-stretch gap-3 sm:items-end">
              <TurnstileWidget key={turnstileRound} onToken={setTurnstileToken} />
              <Button type="button" className="w-full sm:w-auto" size="lg" disabled={!valid || payment.isPending || !checkoutReady || !turnstileToken} onClick={() => { if (turnstileToken) payment.mutate({ data: { ...payload, turnstileToken } }); }}>{payment.isPending ? "Saving…" : "Continue to Payment"}</Button>
              {payment.isError && <p className="text-sm text-destructive sm:text-right" role="alert">{payment.error.message.startsWith("Human verification") ? "We couldn’t confirm the security check. Please complete it again." : "We couldn’t save your registration. Please try again."}</p>}
              {!checkoutReady && <p role="status" className="text-sm text-muted-foreground sm:text-right">Payment is temporarily unavailable while the Razorpay fee is updated to match your total.</p>}
              {privacyAvailable && !valid && <p className="text-xs text-muted-foreground sm:text-right">Complete every step, enter a valid phone and email, and tick every box except the optional one to continue.</p>}
              {valid && !turnstileToken && <p className="text-xs text-muted-foreground sm:text-right">Complete the security check to continue.</p>}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>;
}
