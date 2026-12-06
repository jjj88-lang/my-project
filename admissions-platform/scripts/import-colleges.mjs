#!/usr/bin/env node
/**
 * Imports institution data for the College Explorer.
 *
 * Sources (both are redistributions of official federal statistics):
 *   1. U.S. Department of Education College Scorecard API  (api.data.gov)
 *   2. IPEDS Admissions survey via the Urban Institute Education Data Portal
 *      (application / admit / enrollment counts — Scorecard does not carry these)
 *
 * Rules enforced here (see docs/DATA_METHODOLOGY.md):
 *   - Every metric keeps the data year it belongs to. Years are detected, not assumed.
 *   - A missing value stays null. Nothing is estimated or back-filled.
 *   - The institution name returned by the API must match the curated list.
 *   - Values outside plausible ranges fail the import.
 *
 * Usage:
 *   SCORECARD_API_KEY=xxxx node scripts/import-colleges.mjs
 *   (falls back to the heavily rate-limited DEMO_KEY: one run uses 1 request)
 *   --offline   re-run validation + transformation from the cached raw responses only
 *   --refresh   ignore the local cache and download everything again
 *   (default)   reuse cached responses in .cache/college-import, download what is missing
 *
 * Behind an HTTP proxy, run with NODE_USE_ENV_PROXY=1 (Node >= 22.21).
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COLLEGES } from "./college-list.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CACHE_DIR = path.join(ROOT, ".cache", "college-import");
const OUT_FILE = path.join(ROOT, "src", "data", "colleges.generated.json");
const API_KEY = process.env.SCORECARD_API_KEY || "DEMO_KEY";
const OFFLINE = process.argv.includes("--offline");
const REFRESH = process.argv.includes("--refresh");
const TODAY = new Date().toISOString().slice(0, 10);

const SCORECARD_BASE = "https://api.data.gov/ed/collegescorecard/v1/schools.json";
const URBAN_BASE = "https://educationdata.urban.org/api/v1/college-university/ipeds/admissions-enrollment";

/** Metrics pulled from `latest.*`; each one is year-detected against the probe years. */
const METRICS = {
  admissionRate: "admissions.admission_rate.overall",
  satRw25: "admissions.sat_scores.25th_percentile.critical_reading",
  satRw75: "admissions.sat_scores.75th_percentile.critical_reading",
  satMath25: "admissions.sat_scores.25th_percentile.math",
  satMath75: "admissions.sat_scores.75th_percentile.math",
  act25: "admissions.act_scores.25th_percentile.cumulative",
  act75: "admissions.act_scores.75th_percentile.cumulative",
  testRequirement: "admissions.test_requirements",
  undergradEnrollment: "student.size",
  gradEnrollment: "student.grad_students",
  retentionRate: "student.retention_rate.four_year.full_time",
  studentFacultyRatio: "student.demographics.student_faculty_ratio",
  tuitionInState: "cost.tuition.in_state",
  tuitionOutOfState: "cost.tuition.out_of_state",
  costOfAttendance: "cost.attendance.academic_year",
  avgNetPrice: "cost.avg_net_price.overall",
  pellRate: "aid.pell_grant_rate",
  medianDebt: "aid.median_debt.completers.overall",
  gradRate: "completion.completion_rate_4yr_150nt",
  medianEarnings10yr: "earnings.10_yrs_after_entry.median",
};
/** One representative metric per group is enough to pin the group's data year. */
const YEAR_GROUPS = {
  admissions: ["admissionRate", "satRw25", "satRw75", "satMath25", "satMath75", "act25", "act75", "testRequirement"],
  enrollment: ["undergradEnrollment", "gradEnrollment", "retentionRate", "studentFacultyRatio"],
  cost: ["tuitionInState", "tuitionOutOfState", "costOfAttendance"],
  netPrice: ["avgNetPrice"],
  aid: ["pellRate"],
  debt: ["medianDebt"],
  completion: ["gradRate"],
  programs: [],
};
const YEAR_PROBES = {
  admissions: "admissionRate",
  enrollment: "undergradEnrollment",
  cost: "costOfAttendance",
  netPrice: "avgNetPrice",
  aid: "pellRate",
  debt: "medianDebt",
  completion: "gradRate",
  programs: null, // probed with academics.program_percentage.computer
};
const PROBE_YEARS = [2026, 2025, 2024, 2023];
const NET_PRICE_BANDS = ["0-30000", "30001-48000", "48001-75000", "75001-110000", "110001-plus"];

function buildFields() {
  const f = [
    "id", "school.name", "school.city", "school.state", "school.school_url", "school.price_calculator_url",
    "school.ownership", "school.locale", "school.region_id", "location.lat", "location.lon",
    "latest.academics.program_percentage",
  ];
  for (const p of Object.values(METRICS)) f.push(`latest.${p}`);
  for (const sector of ["public", "private"]) f.push(`latest.cost.net_price.${sector}.by_income_level`);
  for (const [group, metricKey] of Object.entries(YEAR_PROBES)) {
    const p = metricKey ? METRICS[metricKey] : "academics.program_percentage.computer";
    for (const y of PROBE_YEARS) f.push(`${y}.${p}`);
    void group;
  }
  return f;
}

async function fetchJson(url, label, attempt = 1) {
  // A descriptive User-Agent: the IPEDS portal rejects requests that send none.
  const res = await fetch(url, {
    headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (compatible; college-data-import/1.0)" },
  });
  const type = res.headers.get("content-type") || "";
  if (!res.ok || !type.includes("json")) {
    if (attempt < 3 && (res.status >= 500 || res.status === 429 || !type.includes("json"))) {
      await new Promise((r) => setTimeout(r, 1500 * attempt));
      return fetchJson(url, label, attempt + 1);
    }
    const body = await res.text().catch(() => "");
    throw new Error(`${label}: HTTP ${res.status} (${type || "no content-type"}) ${body.replace(/\s+/g, " ").slice(0, 160)}`);
  }
  const remaining = res.headers.get("x-ratelimit-remaining");
  if (remaining !== null) console.log(`  ${label}: rate-limit remaining ${remaining}`);
  return res.json();
}

async function cached(name, loader) {
  const file = path.join(CACHE_DIR, name);
  if (OFFLINE || (!REFRESH && existsSync(file))) {
    if (!existsSync(file)) throw new Error(`--offline: no cached file ${file}`);
    console.log(`  using cached ${name}`);
    return JSON.parse(await readFile(file, "utf8"));
  }
  const data = await loader();
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(data));
  return data;
}

function detectYear(rows, path_) {
  // Majority vote across institutions: which probe year equals `latest`?
  const votes = new Map();
  let comparable = 0;
  for (const r of rows) {
    const latest = r[`latest.${path_}`];
    if (latest === null || latest === undefined) continue;
    comparable++;
    for (const y of PROBE_YEARS) {
      if (r[`${y}.${path_}`] === latest) { votes.set(y, (votes.get(y) || 0) + 1); break; }
    }
  }
  let best = null;
  for (const [y, n] of votes) if (!best || n > best.n) best = { y, n };
  if (!best || comparable === 0) return { year: null, agreement: 0 };
  return { year: best.y, agreement: best.n / comparable };
}

const problems = [];
const warn = (m) => { problems.push(m); console.warn("  ! " + m); };
function inRange(v, lo, hi, label) {
  if (v === null || v === undefined) return null;
  if (typeof v !== "number" || Number.isNaN(v) || v < lo || v > hi) {
    throw new Error(`Validation failed: ${label} = ${v} (expected ${lo}–${hi})`);
  }
  return v;
}

const FIELD_LABELS = {
  agriculture: "Agriculture", resources: "Natural resources & conservation", architecture: "Architecture",
  ethnic_cultural_gender: "Area, ethnic & gender studies", communication: "Communication & journalism",
  communications_technology: "Communications technology", computer: "Computer & information sciences",
  personal_culinary: "Culinary & personal services", education: "Education", engineering: "Engineering",
  engineering_technology: "Engineering technology", language: "Foreign languages & linguistics",
  family_consumer_science: "Family & consumer sciences", legal: "Legal studies", english: "English language & literature",
  humanities: "Liberal arts & humanities", library: "Library science", biological: "Biological & biomedical sciences",
  mathematics: "Mathematics & statistics", military: "Military technologies", multidiscipline: "Interdisciplinary studies",
  parks_recreation_fitness: "Parks, recreation & fitness", philosophy_religious: "Philosophy & religious studies",
  theology_religious_vocation: "Theology", physical_science: "Physical sciences", science_technology: "Science technologies",
  psychology: "Psychology", security_law_enforcement: "Homeland security & law enforcement",
  public_administration_social_service: "Public administration & social service", social_science: "Social sciences",
  construction: "Construction trades", mechanic_repair_technology: "Mechanic & repair technologies",
  precision_production: "Precision production", transportation: "Transportation", visual_performing: "Visual & performing arts",
  health: "Health professions", business_marketing: "Business, management & marketing", history: "History",
};

async function main() {
  console.log(`Importing ${COLLEGES.length} institutions (${OFFLINE ? "offline, from cache" : "live"})`);
  const ids = COLLEGES.map((c) => c.unitid).join(",");
  const fields = buildFields().join(",");

  const sc = await cached("scorecard.json", () =>
    fetchJson(`${SCORECARD_BASE}?api_key=${API_KEY}&id=${ids}&per_page=100&fields=${fields}`, "College Scorecard"));
  if (!Array.isArray(sc.results)) throw new Error("College Scorecard: unexpected response shape");
  if (sc.metadata?.total !== COLLEGES.length) {
    throw new Error(`College Scorecard returned ${sc.metadata?.total} institutions, expected ${COLLEGES.length}`);
  }
  const byId = new Map(sc.results.map((r) => [r.id, r]));

  // Data year for each metric group.
  const years = {};
  for (const [group, metricKey] of Object.entries(YEAR_PROBES)) {
    const p = metricKey ? METRICS[metricKey] : "academics.program_percentage.computer";
    const d = detectYear(sc.results, p);
    years[group] = d.year;
    console.log(`  data year · ${group.padEnd(11)} ${d.year ?? "undetermined"} (${Math.round(d.agreement * 100)}% of institutions agree)`);
    if (d.year === null) warn(`Could not determine the data year for "${group}"`);
    else if (d.agreement < 0.8) warn(`Only ${Math.round(d.agreement * 100)}% agreement on data year for "${group}"`);
  }

  // IPEDS application counts for the same year as the Scorecard admissions fields.
  const admYear = years.admissions;
  let counts = new Map();
  if (admYear) {
    const urban = await cached(`ipeds-adm-${admYear}.json`, async () => {
      const all = [];
      // The portal filters by one unitid at a time reliably; 44 small requests, no key needed.
      for (const c of COLLEGES) {
        const j = await fetchJson(`${URBAN_BASE}/${admYear}/?unitid=${c.unitid}&sex=99`, `IPEDS ADM ${c.short}`);
        all.push(...(j.results || []));
      }
      return { results: all };
    });
    counts = new Map(urban.results.map((r) => [r.unitid, r]));
  }

  const out = [];
  for (const c of COLLEGES) {
    const r = byId.get(c.unitid);
    if (!r) throw new Error(`No Scorecard record for ${c.name} (${c.unitid})`);
    if (!c.match.test(r["school.name"])) {
      throw new Error(`Name mismatch for ${c.unitid}: expected ${c.match}, API returned "${r["school.name"]}"`);
    }
    if (r["school.state"] !== c.state) throw new Error(`State mismatch for ${c.name}: ${r["school.state"]} vs ${c.state}`);
    const g = (k) => { const v = r[`latest.${METRICS[k]}`]; return v === undefined ? null : v; };

    const ownership = r["school.ownership"];
    const control = ownership === 1 ? "public" : ownership === 2 ? "private" : null;
    if (!control) throw new Error(`Unexpected ownership code ${ownership} for ${c.name}`);

    const adm = counts.get(c.unitid);
    const pos = (v) => (typeof v === "number" && v > 0 ? v : null); // IPEDS uses negative codes for "not applicable/not reported"
    const applied = pos(adm?.number_applied);
    const admitted = pos(adm?.number_admitted);
    const enrolled = pos(adm?.number_enrolled_total);
    const rate = inRange(g("admissionRate"), 0.01, 1, `${c.name} admission rate`);
    if (rate !== null && applied && admitted) {
      const derived = admitted / applied;
      if (Math.abs(derived - rate) > 0.002) {
        warn(`${c.name}: IPEDS counts imply ${(derived * 100).toFixed(2)}% but Scorecard rate is ${(rate * 100).toFixed(2)}%`);
      }
    }

    const sector = control === "public" ? "public" : "private";
    const byIncome = {};
    let anyBand = false;
    for (const band of NET_PRICE_BANDS) {
      const v = r[`latest.cost.net_price.${sector}.by_income_level.${band}`];
      byIncome[band] = typeof v === "number" ? v : null;
      if (typeof v === "number") anyBand = true;
    }

    const fieldsOfStudy = Object.entries(r)
      .filter(([k, v]) => k.startsWith("latest.academics.program_percentage.") && typeof v === "number" && v > 0)
      .map(([k, v]) => ({ key: k.split(".").pop(), share: v }))
      .sort((a, b) => b.share - a.share)
      .slice(0, 6)
      .map((f) => ({ ...f, label: FIELD_LABELS[f.key] || f.key }));

    const url = (u) => (u ? (u.startsWith("http") ? u : `https://${u}`) : null);

    out.push({
      unitid: c.unitid,
      slug: c.slug,
      name: c.name,
      shortName: c.short,
      ipedsName: r["school.name"],
      city: r["school.city"],
      state: r["school.state"],
      lat: r["location.lat"] ?? null,
      lon: r["location.lon"] ?? null,
      regionId: r["school.region_id"] ?? null,
      localeCode: r["school.locale"] ?? null,
      control,
      kind: c.kind,
      groups: c.groups,
      websiteUrl: url(r["school.school_url"]),
      netPriceCalculatorUrl: url(r["school.price_calculator_url"]),
      enrollment: {
        undergraduate: inRange(g("undergradEnrollment"), 100, 100000, `${c.name} undergrad enrollment`),
        graduate: inRange(g("gradEnrollment"), 0, 100000, `${c.name} grad enrollment`),
        studentFacultyRatio: inRange(g("studentFacultyRatio"), 1, 40, `${c.name} student-faculty ratio`),
        retentionRate: inRange(g("retentionRate"), 0.3, 1, `${c.name} retention`),
      },
      admissions: {
        rate,
        applied,
        admitted,
        enrolled,
        satRw25: inRange(g("satRw25"), 200, 800, `${c.name} SAT RW 25`),
        satRw75: inRange(g("satRw75"), 200, 800, `${c.name} SAT RW 75`),
        satMath25: inRange(g("satMath25"), 200, 800, `${c.name} SAT Math 25`),
        satMath75: inRange(g("satMath75"), 200, 800, `${c.name} SAT Math 75`),
        act25: inRange(g("act25"), 1, 36, `${c.name} ACT 25`),
        act75: inRange(g("act75"), 1, 36, `${c.name} ACT 75`),
        ipedsTestRequirementCode: g("testRequirement"),
      },
      cost: {
        tuitionInState: inRange(g("tuitionInState"), 1000, 120000, `${c.name} in-state tuition`),
        tuitionOutOfState: inRange(g("tuitionOutOfState"), 1000, 120000, `${c.name} out-of-state tuition`),
        costOfAttendance: inRange(g("costOfAttendance"), 5000, 150000, `${c.name} cost of attendance`),
        avgNetPrice: inRange(g("avgNetPrice"), -5000, 120000, `${c.name} net price`),
        netPriceByIncome: anyBand ? byIncome : null,
      },
      aid: {
        pellRate: inRange(g("pellRate"), 0, 1, `${c.name} Pell rate`),
        medianDebt: inRange(g("medianDebt"), 0, 100000, `${c.name} median debt`),
      },
      outcomes: {
        gradRate: inRange(g("gradRate"), 0.3, 1, `${c.name} graduation rate`),
        medianEarnings10yr: inRange(g("medianEarnings10yr"), 10000, 400000, `${c.name} earnings`),
      },
      fieldsOfStudy,
    });
  }

  // Cross-record sanity checks.
  const slugs = new Set(out.map((c) => c.slug));
  if (slugs.size !== out.length) throw new Error("Duplicate slugs in college list");
  for (const c of out) {
    const a = c.admissions;
    for (const [lo, hi, label] of [[a.satRw25, a.satRw75, "SAT RW"], [a.satMath25, a.satMath75, "SAT Math"], [a.act25, a.act75, "ACT"]]) {
      if (lo !== null && hi !== null && lo > hi) throw new Error(`${c.name}: ${label} 25th percentile exceeds 75th`);
    }
    if (a.applied && a.admitted && a.admitted > a.applied) throw new Error(`${c.name}: admitted exceeds applied`);
  }

  const payload = {
    schemaVersion: 1,
    // The date the Scorecard response was actually downloaded (cache file time), not the date this script ran.
    retrieved: (await stat(path.join(CACHE_DIR, "scorecard.json"))).mtime.toISOString().slice(0, 10),
    dataYears: years,
    sources: {
      scorecard: {
        name: "U.S. Department of Education, College Scorecard",
        url: "https://collegescorecard.ed.gov/data/",
        documentation: "https://collegescorecard.ed.gov/data/data-documentation/",
      },
      ipedsAdmissions: {
        name: "NCES IPEDS Admissions survey, accessed through the Urban Institute Education Data Portal",
        url: "https://educationdata.urban.org/documentation/colleges.html",
        ipeds: "https://nces.ed.gov/ipeds/",
      },
    },
    warnings: problems,
    colleges: out,
  };
  await writeFile(OUT_FILE, JSON.stringify(payload, null, 1) + "\n");
  console.log(`\nWrote ${out.length} institutions → ${path.relative(ROOT, OUT_FILE)}`);
  console.log(problems.length ? `${problems.length} warning(s) recorded in the file.` : "No warnings.");
}

main().catch((e) => { console.error("\nIMPORT FAILED:", e.message); process.exit(1); });
