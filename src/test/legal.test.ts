import { COMPANY, LEGAL_PAGE_IDS, LEGAL_PAGES, approvedLegalPages, isLegalPageVisible } from "@/lib/legal";

const PREVIEW = "id-preview--365d4904-1d73-4672-a8d8-d3c9dbb29d70.lovable.app";
const PUBLIC_HOSTS = ["embeddly.in", "www.embeddly.in", "embedly-portfolio-pay.lovable.app"];

describe("legal page publication gate", () => {
  it.each(["draft", "awaiting_company_information", "awaiting_legal_review"] as const)(
    "hides a %s page on every public host and shows it in the preview",
    (status) => {
      for (const host of PUBLIC_HOSTS) expect(isLegalPageVisible(status, host)).toBe(false);
      expect(isLegalPageVisible(status, PREVIEW)).toBe(true);
    },
  );

  it("shows an approved page everywhere", () => {
    for (const host of [...PUBLIC_HOSTS, PREVIEW]) expect(isLegalPageVisible("approved", host)).toBe(true);
  });

  it("makes all three owner-approved policies public", () => {
    expect(approvedLegalPages().map((page) => page.path)).toEqual(["/privacy", "/terms", "/refund"]);
    for (const id of LEGAL_PAGE_IDS) expect(isLegalPageVisible(LEGAL_PAGES[id].status, "embeddly.in")).toBe(true);
  });

  it("links from the footer only to approved pages", () => {
    const approved = LEGAL_PAGE_IDS.filter((id) => LEGAL_PAGES[id].status === "approved").map((id) => LEGAL_PAGES[id].path);
    expect(approvedLegalPages().map((page) => page.path)).toEqual(approved);
  });

  it("uses the owner-confirmed legal entity", () => {
    expect(COMPANY.legalEntity).toBe("Squaroots LLP");
  });
});
