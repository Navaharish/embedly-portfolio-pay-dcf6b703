import { NAV } from "@/lib/site";

export const AUTH_TARGET_KEY = "embeddly-auth-redirect";

export type AppPath = (typeof NAV)[number]["to"] | "/dashboard";

/**
 * Only ever returns a path this site actually serves on the same origin, so a
 * crafted `?redirect=` cannot send a signed-in user off to another website.
 */
export function sanitizeRedirect(raw: string | null | undefined): AppPath | null {
  if (!raw) return null;

  let pathname = raw;
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      if (typeof window !== "undefined" && url.origin !== window.location.origin) return null;
      pathname = url.pathname;
    } catch {
      return null;
    }
  } else if (!raw.startsWith("/") || raw.startsWith("//")) {
    return null;
  }

  const [cleanPath = ""] = pathname.split(/[?#]/);
  pathname = cleanPath;

  const navMatch = NAV.find((item) => item.to === pathname);
  if (navMatch) return navMatch.to;
  if (pathname === "/dashboard") return "/dashboard";
  return null;
}

export type PaymentRecord = {
  status: string;
  amount_paise: number | null;
  currency: string;
  method: string | null;
  paid_at: string;
};

const PAID_STATUSES = new Set(["captured", "succeeded", "processed", "paid", "completed"]);

export type PaymentSummary = {
  paid: boolean;
  totalPaise: number;
  method: string | null;
  lastPaidAt: string | null;
};

/**
 * A payment counts as paid only when the provider marked it captured — a
 * created-but-failed or refunded payment must never unlock a seat.
 */
export function summarizePayments(payments: PaymentRecord[]): PaymentSummary {
  const paidRows = payments.filter((payment) => PAID_STATUSES.has(payment.status.toLowerCase()));
  const totalPaise = paidRows.reduce((sum, payment) => sum + (payment.amount_paise ?? 0), 0);
  const newest = paidRows.reduce<PaymentRecord | null>(
    (latest, payment) =>
      !latest || new Date(payment.paid_at) > new Date(latest.paid_at) ? payment : latest,
    null,
  );

  return {
    paid: paidRows.length > 0,
    totalPaise,
    method: newest?.method ?? null,
    lastPaidAt: newest?.paid_at ?? null,
  };
}

export function formatRupees(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}

export type EnrollmentRecord = {
  course: string;
  status: string;
  seat_number: number | null;
};

export function enrollmentStatus(enrollments: EnrollmentRecord[]): "none" | "pending" | "confirmed" | "cancelled" {
  if (enrollments.some((e) => e.status.toLowerCase() === "confirmed")) return "confirmed";
  if (enrollments.some((e) => e.status.toLowerCase() === "pending")) return "pending";
  if (enrollments.some((e) => e.status.toLowerCase() === "cancelled")) return "cancelled";
  return "none";
}
