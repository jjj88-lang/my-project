import raw from "@/data/colleges.generated.json";

export interface College {
  unitid: number;
  slug: string;
  name: string;
  shortName: string;
  ipedsName: string;
  city: string;
  state: string;
  lat: number | null;
  lon: number | null;
  regionId: number | null;
  localeCode: number | null;
  control: "public" | "private";
  kind: "university" | "liberal-arts";
  groups: string[];
  websiteUrl: string | null;
  netPriceCalculatorUrl: string | null;
  enrollment: { undergraduate: number | null; graduate: number | null; studentFacultyRatio: number | null; retentionRate: number | null };
  admissions: {
    rate: number | null;
    applied: number | null;
    admitted: number | null;
    enrolled: number | null;
    satRw25: number | null;
    satRw75: number | null;
    satMath25: number | null;
    satMath75: number | null;
    act25: number | null;
    act75: number | null;
    ipedsTestRequirementCode: number | null;
  };
  cost: {
    tuitionInState: number | null;
    tuitionOutOfState: number | null;
    costOfAttendance: number | null;
    avgNetPrice: number | null;
    netPriceByIncome: Record<string, number | null> | null;
  };
  aid: { pellRate: number | null; medianDebt: number | null };
  outcomes: { gradRate: number | null; medianEarnings10yr: number | null };
  fieldsOfStudy: { key: string; share: number; label: string }[];
}

interface Dataset {
  schemaVersion: number;
  retrieved: string;
  dataYears: Record<string, number | null>;
  sources: Record<string, { name: string; url: string; documentation?: string; ipeds?: string }>;
  warnings: string[];
  colleges: College[];
}

export const dataset = raw as unknown as Dataset;
export const colleges: College[] = dataset.colleges;
export const collegeBySlug = (slug: string) => colleges.find((c) => c.slug === slug);

/** Human labels for the data years detected at import time. */
export const dataLabels = {
  retrieved: dataset.retrieved,
  /** e.g. 2024 → entering class of fall 2024 */
  admissionsYear: dataset.dataYears.admissions,
  enrollmentYear: dataset.dataYears.enrollment,
  /** Scorecard cost year N means the N–(N+1) academic year. */
  costYear: dataset.dataYears.cost,
  costAcademicYear: dataset.dataYears.cost ? `${dataset.dataYears.cost}–${String(dataset.dataYears.cost + 1).slice(2)}` : null,
  netPriceYear: dataset.dataYears.netPrice,
  completionYear: dataset.dataYears.completion,
  programsYear: dataset.dataYears.programs,
  debtYear: dataset.dataYears.debt,
};

export const REGION_BY_STATE: Record<string, "northeast" | "midwest" | "south" | "west"> = {
  CT: "northeast", MA: "northeast", NH: "northeast", RI: "northeast", NJ: "northeast", NY: "northeast", PA: "northeast",
  IL: "midwest", IN: "midwest", MI: "midwest", MO: "midwest", OH: "midwest", WI: "midwest",
  DC: "south", FL: "south", GA: "south", MD: "south", NC: "south", TN: "south", TX: "south", VA: "south",
  CA: "west",
};

export function satTotalRange(c: College): { lo: number; hi: number } | null {
  const a = c.admissions;
  if (a.satRw25 === null || a.satRw75 === null || a.satMath25 === null || a.satMath75 === null) return null;
  // Sum of section percentiles: an approximation of the composite range, labelled as such in the UI.
  return { lo: a.satRw25 + a.satMath25, hi: a.satRw75 + a.satMath75 };
}

export const fmtPct = (v: number | null, digits = 1) => (v === null ? null : `${(v * 100).toFixed(digits)}%`);
export const fmtUsd = (v: number | null) => (v === null ? null : `$${Math.round(v).toLocaleString("en-US")}`);
export const fmtInt = (v: number | null) => (v === null ? null : v.toLocaleString("en-US"));
