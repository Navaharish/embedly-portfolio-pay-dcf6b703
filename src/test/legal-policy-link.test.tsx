import { render, cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LegalPolicyLink } from "@/components/legal-policy-link";
import { LEGAL_PAGES, type ReviewStatus } from "@/lib/legal";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
}));
const original = LEGAL_PAGES.privacy.status;
afterEach(() => { cleanup(); LEGAL_PAGES.privacy.status = original; });

describe("student-facing policy links", () => {
  it.each<ReviewStatus>(["draft", "awaiting_company_information", "awaiting_legal_review"])("does not link to a %s policy", (status) => {
    LEGAL_PAGES.privacy.status = status;
    render(<LegalPolicyLink page="privacy" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Privacy Policy (not yet available)")).toBeInTheDocument();
  });
  it("links to an approved readable policy", () => {
    LEGAL_PAGES.privacy.status = "approved";
    render(<LegalPolicyLink page="privacy" />);
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
  });
});