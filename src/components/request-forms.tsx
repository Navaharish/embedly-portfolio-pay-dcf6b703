import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { WORKSHOP_NAME, PLANS } from "@/lib/plans";
import { COMPLAINT_CATEGORIES, REFUND_REASONS, complaintSchema, refundRequestSchema } from "@/lib/requests";
import { createComplaint, createRefundRequest } from "@/lib/requests.functions";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

function Choice({ id, label, options, value, onChange }: { id: string; label: string; options: readonly string[]; value: string; onChange: (value: string) => void }) {
  return (
    <Field id={id} label={label}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id}><SelectValue placeholder="Choose one" /></SelectTrigger>
        <SelectContent>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
      </Select>
    </Field>
  );
}

function Received({ kind, reference }: { kind: string; reference: string }) {
  return (
    <div role="status" className="rounded-lg border border-primary bg-card p-5 text-foreground">
      <p className="font-semibold">Your {kind} has been received.</p>
      <p className="mt-2">Reference number: <strong className="text-primary">{reference}</strong></p>
      <p className="mt-2 text-sm text-muted-foreground">Please keep this number and quote it whenever you contact us about this {kind}.</p>
    </div>
  );
}

/** Shared submit row: a fresh security check after every failed attempt, since tokens are single-use. */
function useRequestSubmit<T>(send: (input: { data: T & { turnstileToken: string } }) => Promise<{ reference: string }>) {
  const [token, setToken] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const mutation = useMutation({
    mutationFn: send,
    onError: () => { setToken(null); setRound((n) => n + 1); },
  });
  return { token, setToken, round, mutation };
}

function SubmitRow({ label, valid, hint, state }: { label: string; valid: boolean; hint: string; state: { token: string | null; setToken: (t: string | null) => void; round: number; pending: boolean; error: Error | null; submit: () => void } }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <TurnstileWidget key={state.round} onToken={state.setToken} />
      <Button type="button" disabled={!valid || !state.token || state.pending} onClick={state.submit}>{state.pending ? "Sending…" : label}</Button>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error.message.startsWith("Human verification") ? "We couldn’t confirm the security check. Please complete it again." : "We couldn’t save your request. Please try again."}</p>}
      {!valid && <p className="text-xs text-muted-foreground">{hint}</p>}
      {valid && !state.token && <p className="text-xs text-muted-foreground">Complete the security check to continue.</p>}
    </div>
  );
}

export function ComplaintForm() {
  const [form, setForm] = useState({ fullName: "", email: "", category: "", description: "" });
  const { token, setToken, round, mutation } = useRequestSubmit(useServerFn(createComplaint));
  const parsed = complaintSchema.safeParse(form);
  if (mutation.data) return <Received kind="complaint" reference={mutation.data.reference} />;
  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-5 text-foreground">
      <div className="grid gap-4 md:grid-cols-2">
        <Field id="complaint-name" label="Full name"><Input id="complaint-name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></Field>
        <Field id="complaint-email" label="Registered email address"><Input id="complaint-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
      </div>
      <Choice id="complaint-category" label="What is the complaint about?" options={COMPLAINT_CATEGORIES} value={form.category} onChange={(category) => setForm({ ...form, category })} />
      <Field id="complaint-description" label="Describe the complaint"><Textarea id="complaint-description" rows={5} maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
      <SubmitRow
        label="Submit complaint"
        valid={parsed.success}
        hint="Enter your name, a valid email, choose a topic and describe the complaint in at least 20 characters."
        state={{ token, setToken, round, pending: mutation.isPending, error: mutation.error, submit: () => { if (parsed.success && token) mutation.mutate({ data: { ...parsed.data, turnstileToken: token } }); } }}
      />
    </div>
  );
}

export function RefundRequestForm() {
  const [form, setForm] = useState({ fullName: "", email: "", courseName: `${WORKSHOP_NAME} — ${PLANS.basic.name}`, paymentReference: "", reason: "", explanation: "" });
  const { token, setToken, round, mutation } = useRequestSubmit(useServerFn(createRefundRequest));
  const parsed = refundRequestSchema.safeParse(form);
  if (mutation.data) return <Received kind="refund request" reference={mutation.data.reference} />;
  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-5 text-foreground">
      <div className="grid gap-4 md:grid-cols-2">
        <Field id="refund-name" label="Full name"><Input id="refund-name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></Field>
        <Field id="refund-email" label="Registered email address"><Input id="refund-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field id="refund-course" label="Program and plan"><Input id="refund-course" value={form.courseName} onChange={(e) => setForm({ ...form, courseName: e.target.value })} /></Field>
        <Field id="refund-payment" label="Payment transaction ID"><Input id="refund-payment" placeholder="e.g. pay_XXXXXXXXXXXXXX" value={form.paymentReference} onChange={(e) => setForm({ ...form, paymentReference: e.target.value })} /></Field>
      </div>
      <Choice id="refund-reason" label="Reason for the request" options={REFUND_REASONS} value={form.reason} onChange={(reason) => setForm({ ...form, reason })} />
      <Field id="refund-explanation" label="Anything else we should know (optional)"><Textarea id="refund-explanation" rows={4} maxLength={2000} value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} /></Field>
      <p className="text-sm text-muted-foreground">Submitting this form does not guarantee a refund. Every request is verified against this policy.</p>
      <SubmitRow
        label="Submit refund request"
        valid={parsed.success}
        hint="Enter your name, a valid email, the program, your payment transaction ID and a reason."
        state={{ token, setToken, round, pending: mutation.isPending, error: mutation.error, submit: () => { if (parsed.success && token) mutation.mutate({ data: { ...parsed.data, turnstileToken: token } }); } }}
      />
    </div>
  );
}
