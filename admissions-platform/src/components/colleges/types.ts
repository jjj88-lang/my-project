import type { College } from "@/lib/colleges";
import type { Dictionary } from "@/content/en";

/** The subset of a college record the interactive explorer needs in the browser. */
export interface SlimCollege {
  slug: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  region: string | null;
  control: "public" | "private";
  kind: "university" | "liberal-arts";
  ivy: boolean;
  rate: number | null;
  satLo: number | null;
  satHi: number | null;
  act25: number | null;
  act75: number | null;
  cost: number | null;
  net: number | null;
  earnings: number | null;
}

export type ExplorerLabels = Dictionary["colleges"]["explorer"] & { notPublished: string; tags: Dictionary["colleges"]["detail"]["tags"] };

export const tierOf = (rate: number | null): "t1" | "t2" | "t3" | "t4" | null =>
  rate === null ? null : rate < 0.1 ? "t1" : rate < 0.25 ? "t2" : rate < 0.5 ? "t3" : "t4";

export const pct = (v: number | null) => (v === null ? null : `${(v * 100).toFixed(1)}%`);
export const usd = (v: number | null) => (v === null ? null : `$${Math.round(v).toLocaleString("en-US")}`);

export function slim(c: College, region: string | null): SlimCollege {
  const a = c.admissions;
  const hasSat = a.satRw25 !== null && a.satRw75 !== null && a.satMath25 !== null && a.satMath75 !== null;
  return {
    slug: c.slug,
    name: c.name,
    shortName: c.shortName,
    city: c.city,
    state: c.state,
    region,
    control: c.control,
    kind: c.kind,
    ivy: c.groups.includes("ivy"),
    rate: a.rate,
    satLo: hasSat ? (a.satRw25 as number) + (a.satMath25 as number) : null,
    satHi: hasSat ? (a.satRw75 as number) + (a.satMath75 as number) : null,
    act25: a.act25,
    act75: a.act75,
    cost: c.cost.costOfAttendance,
    net: c.cost.avgNetPrice,
    earnings: c.outcomes.medianEarnings10yr,
  };
}
