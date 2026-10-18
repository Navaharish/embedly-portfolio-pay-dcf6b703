import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RegisterButton } from "@/components/site";
import {
  enrollmentStatus,
  formatRupees,
  summarizePayments,
  type EnrollmentRecord,
  type PaymentRecord,
} from "@/lib/account";
import {
  getAccount,
  reserveSeat,
  updateProfile,
  type AccountSnapshot,
} from "@/lib/account.functions";
import { accountQueryOptions } from "@/lib/account-queries";
import { meta, REGISTRATION_URL } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/dashboard")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQueryOptions),
  head: () =>
    meta(
      "Your account — Embeddly",
      "Track your Embeddly seat, payment status and program details.",
    ),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(accountQueryOptions);
  const payment = summarizePayments(data.payments);
  const status = enrollmentStatus(data.enrollments);

  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <p className="text-sm text-primary">Embeddly account</p>
      <h1 className="mt-1 font-heading text-3xl font-bold text-foreground">
        {data.profile.full_name || "Welcome"}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{data.profile.email}</p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <PaymentCard payment={payment} payments={data.payments} />
        <EnrollmentCard enrollments={data.enrollments} status={status} paid={payment.paid} />
      </div>

      <DetailsCard profile={data.profile} />
    </div>
  );
}

function PaymentCard({
  payment,
  payments,
}: {
  payment: ReturnType<typeof summarizePayments>;
  payments: AccountSnapshot["payments"];
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h2 className="font-heading text-lg font-bold text-foreground">Payment</h2>

      {payment.paid ? (
        <>
          <div className="mt-3 flex items-center gap-2 text-primary">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-semibold">Payment confirmed</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {formatRupees(payment.totalPaise)}
            {payment.method ? ` · paid by ${payment.method}` : ""}
            {payment.lastPaidAt
              ? ` · ${new Date(payment.lastPaidAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}`
              : ""}
          </p>
          {payments.length > 1 && (
            <p className="mt-3 text-xs text-muted-foreground">
              {payments.length} payment records on this account.
            </p>
          )}
        </>
      ) : (
        <>
          <div className="mt-3 flex items-center gap-2 text-muted-foreground">
            <Clock className="h-5 w-5" />
            <span className="font-semibold">No payment recorded yet</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Once your payment on the registration link goes through, it appears here automatically.
          </p>
          <div className="mt-5">
            <RegisterButton>Register Your Interest</RegisterButton>
          </div>
        </>
      )}
    </section>
  );
}

function EnrollmentCard({
  enrollments,
  status,
  paid,
}: {
  enrollments: EnrollmentRecord[];
  status: ReturnType<typeof enrollmentStatus>;
  paid: boolean;
}) {
  const seat = enrollments.find((entry) => entry.seat_number != null)?.seat_number;
  const reserve = useServerFn(reserveSeat);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReserve() {
    setBusy(true);
    setError(null);
    try {
      await reserve();
      await queryClient.invalidateQueries({ queryKey: ["account"] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your place.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h2 className="font-heading text-lg font-bold text-foreground">Seat</h2>

      {status === "confirmed" ? (
        <div className="mt-3 flex items-center gap-2 text-primary">
          <CheckCircle2 className="h-5 w-5" />
          <span className="font-semibold">Seat confirmed</span>
        </div>
      ) : status === "pending" ? (
        <div className="mt-3 flex items-center gap-2 text-muted-foreground">
          <Clock className="h-5 w-5" />
          <span className="font-semibold">Place reserved — awaiting payment</span>
        </div>
      ) : status === "cancelled" ? (
        <div className="mt-3 flex items-center gap-2 text-destructive">
          <XCircle className="h-5 w-5" />
          <span className="font-semibold">Place released</span>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          You have not reserved a place for this cohort yet.
        </p>
      )}

      {seat != null && (
        <p className="mt-2 text-sm text-muted-foreground">Seat number: {seat}</p>
      )}

      {status === "none" && (
        <div className="mt-5">
          <Button variant="outline" disabled={busy} onClick={handleReserve}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reserve my place"}
          </Button>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
          {!paid && (
            <p className="mt-3 text-xs text-muted-foreground">
              Reserving a place does not complete payment — use the payment link for that.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function DetailsCard({ profile }: { profile: AccountSnapshot["profile"] }) {
  const save = useServerFn(updateProfile);
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await save({ data: { full_name: fullName, phone } });
      await queryClient.invalidateQueries({ queryKey: ["account"] });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your details.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-border bg-card p-6">
      <h2 className="font-heading text-lg font-bold text-foreground">Your details</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Used on your attendance record and internship certificate.
      </p>

      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 ..."
          />
        </div>

        <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save details"}
          </Button>
          {saved && <span className="text-sm text-primary">Saved</span>}
          {error && <span className="text-sm text-destructive">{error}</span>}
          <a
            href={REGISTRATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Open registration form
          </a>
        </div>
      </form>
    </section>
  );
}
