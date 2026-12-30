import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EnrolmentForm } from "@/components/enrolment-form";
import { LEGAL_PAGES } from "@/lib/legal";

vi.mock("@tanstack/react-start", () => ({ useServerFn: () => vi.fn() }));
vi.mock("@tanstack/react-query", () => ({ useMutation: () => ({ isPending: false, isError: false, mutate: vi.fn() }), useQuery: () => ({ data: checkoutMode }) }));
vi.mock("@/lib/checkout.functions", () => ({ getCheckoutMode: vi.fn() }));
let checkoutMode: { test: boolean } | undefined;
vi.mock("@/lib/registration.functions", () => ({ createRegistration: vi.fn() }));
vi.mock("@/components/plan-cards", () => ({ PlanCard: () => null }));
vi.mock("@/components/turnstile-widget", () => ({ TurnstileWidget: () => null }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
}));
const original = LEGAL_PAGES.privacy.status;
afterEach(() => { cleanup(); checkoutMode = undefined; LEGAL_PAGES.privacy.status = original; });

describe("registration privacy availability", () => {
  it("blocks unreadable-policy consent and removes broken links until approval", () => {
    LEGAL_PAGES.privacy.status = "awaiting_company_information";
    render(<EnrolmentForm />);
    expect(screen.queryByRole("link", { name: "Privacy Policy" })).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Privacy consent is unavailable until the Privacy Policy is available." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Continue to Payment" })).toBeDisabled();
    expect(screen.getByText(/Please do not enter your details yet/)).toBeInTheDocument();
  });
  it("restores both policy links and the consent control after approval", () => {
    LEGAL_PAGES.privacy.status = "approved";
    render(<EnrolmentForm />);
    expect(screen.getAllByRole("link", { name: "Privacy Policy" })).toHaveLength(2);
    expect(screen.getByRole("checkbox", { name: /I have read the Privacy Policy/ })).toBeEnabled();
  });
  it("offers live payment without a test label or a pause notice", () => {
    render(<EnrolmentForm />);
    expect(screen.queryByText(/TEST MODE/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Payment is temporarily unavailable/)).not.toBeInTheDocument();
  });
  it("labels test checkout clearly when the host offers it", () => {
    checkoutMode = { test: true };
    render(<EnrolmentForm />);
    expect(screen.getByText(/TEST MODE — no real money/)).toBeInTheDocument();
    expect(screen.queryByText(/Payment is temporarily unavailable/)).not.toBeInTheDocument();
  });
});
