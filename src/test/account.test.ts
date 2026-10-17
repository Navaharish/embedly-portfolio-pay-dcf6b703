import { describe, expect, it } from "vitest";

import {
  enrollmentStatus,
  formatRupees,
  sanitizeRedirect,
  summarizePayments,
} from "@/lib/account";

const payment = (over: Partial<Parameters<typeof summarizePayments>[0][number]>) => ({
  status: "captured",
  amount_paise: 499000,
  currency: "INR",
  method: "upi",
  paid_at: "2026-10-05T09:00:00Z",
  ...over,
});

describe("Payment tracking", () => {
  it("does not treat failed or refunded payments as paid", () => {
    const summary = summarizePayments([
      payment({ status: "failed", paid_at: "2026-10-01T09:00:00Z" }),
      payment({ status: "refunded", paid_at: "2026-10-02T09:00:00Z" }),
    ]);

    expect(summary.paid).toBe(false);
    expect(summary.totalPaise).toBe(0);
    expect(summary.method).toBeNull();
  });

  it("counts captured payments, totals them and reports the newest method", () => {
    const summary = summarizePayments([
      payment({ status: "captured", amount_paise: 499000, method: "upi", paid_at: "2026-10-05T09:00:00Z" }),
      payment({ status: "captured", amount_paise: 10000, method: "card", paid_at: "2026-10-06T09:00:00Z" }),
    ]);

    expect(summary.paid).toBe(true);
    expect(summary.totalPaise).toBe(509000);
    expect(summary.method).toBe("card");
    expect(summary.lastPaidAt).toBe("2026-10-06T09:00:00Z");
  });

  it("shows amounts in rupees", () => {
    expect(formatRupees(499000)).toBe("₹4,990");
    expect(formatRupees(499050)).toBe("₹4,990.50");
  });

  it("prefers a confirmed seat over a pending one", () => {
    expect(
      enrollmentStatus([
        { course: "Hardware Internship (2 weeks)", status: "pending", seat_number: null },
        { course: "Hardware Internship (2 weeks)", status: "confirmed", seat_number: 7 },
      ]),
    ).toBe("confirmed");

    expect(enrollmentStatus([])).toBe("none");
  });
});

describe("Post-sign-in redirects", () => {
  it("only allows pages this site serves", () => {
    expect(sanitizeRedirect("/dashboard")).toBe("/dashboard");
    expect(sanitizeRedirect("/program")).toBe("/program");
    expect(sanitizeRedirect(`${window.location.origin}/faq?x=1`)).toBe("/faq");
  });

  it("rejects off-site and malformed targets", () => {
    expect(sanitizeRedirect("https://evil.example.com/dashboard")).toBeNull();
    expect(sanitizeRedirect("//evil.example.com/dashboard")).toBeNull();
    expect(sanitizeRedirect("/nowhere")).toBeNull();
    expect(sanitizeRedirect(null)).toBeNull();
  });
});
