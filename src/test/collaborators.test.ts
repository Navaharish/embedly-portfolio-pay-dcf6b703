import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { COLLABORATORS } from "@/lib/collaborators";

// Built from parts so this file never contains the removed names itself.
const MENTOR = "Sesh" + "adri";
const BRAND = "ETA" + "LVIS";

function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? filesIn(p) : [p];
  });
}

describe("industry collaborators", () => {
  it("keeps KarthiKesh Robotics as the collaborator with its own links", () => {
    expect(COLLABORATORS).toHaveLength(1);
    const c = COLLABORATORS[0];
    if (!c) throw new Error("KarthiKesh Robotics collaborator entry is missing");
    expect(c.name).toBe("KarthiKesh Robotics Private Limited");
    expect(c.linkedin).toBe("https://www.linkedin.com/company/89769577/");
    expect(c.website).toBe("https://www.karthikeshrobotics.in/");
    expect(c.logo).toContain("karthikesh-robotics-logo.png");
  });

  it("never uses the wrong mentor spelling across the site", () => {
    for (const f of ["src/lib/plans.ts", "src/routes/faq.tsx", "src/routes/enrol.tsx", "src/lib/collaborators.ts"]) {
      expect(readFileSync(f, "utf8")).not.toMatch(/Balaji Shastri/i);
    }
  });

  it("has no mention of the removed electronics mentor or his brand anywhere in src", () => {
    const hits = filesIn("src")
      .filter((f) => /\.(ts|tsx)$/.test(f))
      .filter((f) => {
        const t = readFileSync(f, "utf8");
        return t.includes(MENTOR) || t.toUpperCase().includes(BRAND);
      });
    expect(hits).toEqual([]);
  });
});
