import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { COLLABORATORS } from "@/lib/collaborators";

describe("industry collaborators", () => {
  it("links Balajee Seshadri to his own LinkedIn profile", () => {
    const c = COLLABORATORS.find((x) => x.name === "Balajee Seshadri");
    expect(c?.linkedin).toBe("https://www.linkedin.com/in/balajeeseshadri/");
    expect(c?.logo).toContain("etalvis-logo.png");
  });

  it("links KarthiKesh Robotics to its own LinkedIn company page", () => {
    const c = COLLABORATORS.find((x) => x.name === "KarthiKesh Robotics Private Limited");
    expect(c?.linkedin).toBe("https://www.linkedin.com/company/89769577/");
    expect(c?.website).toBe("https://www.karthikeshrobotics.in/");
    expect(c?.logo).toContain("karthikesh-robotics-logo.png");
  });

  it("never uses the wrong mentor spelling across the site", () => {
    for (const f of ["src/lib/plans.ts", "src/routes/faq.tsx", "src/routes/enrol.tsx", "src/lib/collaborators.ts"]) {
      expect(readFileSync(f, "utf8")).not.toMatch(/Balaji Shastri/i);
    }
  });
});
