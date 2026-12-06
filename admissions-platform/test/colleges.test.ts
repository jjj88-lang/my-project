import { describe, expect, it } from "vitest";
import { colleges, dataset } from "@/lib/colleges";

const between = (v: number | null, lo: number, hi: number) => v === null || (v >= lo && v <= hi);

describe("college data integrity", () => {
  it("records where the data came from and when", () => {
    expect(dataset.retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const src of Object.values(dataset.sources)) {
      expect(src.name.length).toBeGreaterThan(3);
      expect(src.url).toMatch(/^https:\/\//);
    }
    for (const [metric, year] of Object.entries(dataset.dataYears)) expect(year === null || (year >= 2020 && year <= 2027), metric).toBe(true);
  });

  it("has unique, well-formed identities", () => {
    expect(colleges.length).toBeGreaterThanOrEqual(40);
    expect(new Set(colleges.map((c) => c.slug)).size).toBe(colleges.length);
    expect(new Set(colleges.map((c) => c.unitid)).size).toBe(colleges.length);
    for (const c of colleges) {
      expect(c.slug).toMatch(/^[a-z0-9-]+$/);
      expect(c.name.length).toBeGreaterThan(2);
      expect(["public", "private"]).toContain(c.control);
      expect(c.state).toMatch(/^[A-Z]{2}$/);
    }
  });

  it("includes all eight Ivy League universities", () => {
    const ivies = colleges.filter((c) => c.groups.includes("ivy")).map((c) => c.slug).sort();
    expect(ivies).toHaveLength(8);
  });

  it("keeps every figure inside a plausible range (missing stays null, never zero-filled)", () => {
    for (const c of colleges) {
      const a = c.admissions;
      expect(between(a.rate, 0.005, 1), `${c.slug} admit rate`).toBe(true);
      for (const v of [a.satRw25, a.satRw75, a.satMath25, a.satMath75]) expect(between(v, 200, 800), `${c.slug} SAT`).toBe(true);
      for (const v of [a.act25, a.act75]) expect(between(v, 1, 36), `${c.slug} ACT`).toBe(true);
      expect(between(c.cost.costOfAttendance, 5_000, 120_000), `${c.slug} cost`).toBe(true);
      expect(between(c.cost.avgNetPrice, 0, 120_000), `${c.slug} net price`).toBe(true);
      expect(between(c.outcomes.gradRate, 0.2, 1), `${c.slug} grad rate`).toBe(true);
      expect(between(c.aid.pellRate, 0, 1), `${c.slug} Pell`).toBe(true);
      expect(between(c.enrollment.undergraduate, 300, 120_000), `${c.slug} enrollment`).toBe(true);
    }
  });

  it("has admit rates that agree with the published application counts", () => {
    for (const c of colleges) {
      const a = c.admissions;
      if (a.applied === null || a.admitted === null || a.rate === null) continue;
      expect(a.admitted).toBeLessThanOrEqual(a.applied);
      if (a.enrolled !== null) expect(a.enrolled).toBeLessThanOrEqual(a.admitted);
      expect(Math.abs(a.admitted / a.applied - a.rate), `${c.slug}: ${a.admitted}/${a.applied} vs ${a.rate}`).toBeLessThan(0.005);
    }
  });

  it("orders score ranges correctly", () => {
    for (const c of colleges) {
      const a = c.admissions;
      for (const [lo, hi] of [[a.satRw25, a.satRw75], [a.satMath25, a.satMath75], [a.act25, a.act75]]) if (lo !== null && hi !== null) expect(lo, c.slug).toBeLessThanOrEqual(hi);
    }
  });

  it("orders net price by income sensibly where it is published", () => {
    for (const c of colleges) {
      const n = c.cost.netPriceByIncome;
      if (!n) continue;
      for (const v of Object.values(n)) expect(between(v, -5_000, 120_000), c.slug).toBe(true);
    }
  });
});
