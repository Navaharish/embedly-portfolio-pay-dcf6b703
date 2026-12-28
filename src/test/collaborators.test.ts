import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Built from parts so this file never contains the removed names itself.
const MENTOR = "Sesh" + "adri";
const BRAND = "ETA" + "LVIS";
const ROBOTICS_COLLABORATOR = "Karthi" + "Kesh";

function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? filesIn(p) : [p];
  });
}

function sourceFiles() {
  return filesIn("src").filter((f) => /\.(ts|tsx)$/.test(f));
}

describe("removed industry collaborators", () => {
  it("has no mention of the removed robotics collaborator anywhere in source", () => {
    const name = new RegExp(ROBOTICS_COLLABORATOR, "i");
    const hits = sourceFiles().filter((f) => name.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });

  it("never uses the wrong mentor spelling across the site", () => {
    for (const f of ["src/lib/plans.ts", "src/routes/faq.tsx", "src/routes/enrol.tsx"]) {
      expect(readFileSync(f, "utf8")).not.toMatch(/Balaji Shastri/i);
    }
  });

  it("has no mention of the removed electronics mentor or his brand anywhere in src", () => {
    const hits = sourceFiles().filter((f) => {
      const t = readFileSync(f, "utf8");
      return t.includes(MENTOR) || t.toUpperCase().includes(BRAND);
    });
    expect(hits).toEqual([]);
  });
});
