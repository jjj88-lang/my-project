import { describe, expect, it } from "vitest";
import { en } from "@/content/en";
import { ko } from "@/content/ko";
import { zh } from "@/content/zh";
import { serviceMeta } from "@/content/en/services";
import { founders } from "@/data/founders";
import { packages, pricingStatus } from "@/data/pricing";
import { compareDictionaries } from "@/i18n/check";

describe("translations", () => {
  for (const [name, dict] of [["zh", zh], ["ko", ko]] as const) {
    const r = compareDictionaries(en, dict);
    it(`${name}: no unknown keys, broken placeholders, list mismatches or changed ids`, () => {
      expect(r.extra).toEqual([]);
      expect(r.placeholders).toEqual([]);
      expect(r.arrays).toEqual([]);
      expect(r.changedIds).toEqual([]);
    });
    it(`${name}: everything outside the legal documents is translated`, () => {
      // Legal text deliberately stays in English (the English version governs) until a lawyer-reviewed translation exists.
      expect(r.missing.filter((k) => !k.startsWith("legal.docs."))).toEqual([]);
    });
    it(`${name}: founder names and the brand stay in Latin script`, () => {
      const text = JSON.stringify(dict);
      for (const f of founders) expect(text.includes(f.firstName)).toBe(true);
      expect(text.includes("Trailmark")).toBe(true);
    });
  }

  it("never promises admission in any language", () => {
    const banned = [/guaranteed admission/i, /guarantee (you|your child|admission|acceptance)/i, /保录/, /包录取/, /保证录取(?!的)/, /합격\s*보장(?!하지|할 수 없|은 없|을 드리지|하는 곳)/];
    const hits: string[] = [];
    const scan = (node: unknown, path: string) => {
      if (typeof node === "string") {
        // A promise is a problem; a question about promises ("Do you guarantee…?") or a denial is not.
        const question = /[?？]\s*$/.test(node.trim());
        const denial = /(\bno\b|\bnot\b|never|cannot|can't|don't|doesn't|nobody|no one|anyone who|without|不|没有|无法|않|없|아닙|못)/i.test(node);
        for (const re of banned) if (re.test(node) && !question && !denial) hits.push(`${path}: ${node.slice(0, 80)}`);
      } else if (Array.isArray(node)) node.forEach((x, i) => scan(x, `${path}[${i}]`));
      else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) scan(v, path ? `${path}.${k}` : k);
    };
    scan(en, "en");
    scan(zh, "zh");
    scan(ko, "ko");
    expect(hits).toEqual([]);
  });
});

describe("pricing and services", () => {
  it("has copy for every package and a positive price for everything purchasable", () => {
    const items = en.pricing.items as Record<string, unknown>;
    for (const p of packages) {
      expect(items[p.slug], p.slug).toBeTruthy();
      if (p.purchasable) expect(p.priceCents).toBeGreaterThan(0);
      else expect(p.priceCents).toBe(0);
      expect(Number.isInteger(p.priceCents)).toBe(true);
    }
    expect(new Set(packages.map((p) => p.slug)).size).toBe(packages.length);
  });

  it("keeps prices marked as proposed until the founders approve them", () => {
    // Flip only after founder sign-off; checkout refuses live keys while this is false.
    expect(pricingStatus.approved).toBe(false);
  });

  it("links every service to real packages and real mentors", () => {
    const slugs = new Set(packages.map((p) => p.slug));
    const people = new Set<string>(founders.map((f) => f.slug));
    const items = en.services.items as Record<string, unknown>;
    for (const [slug, meta] of Object.entries(serviceMeta)) {
      expect(items[slug], slug).toBeTruthy();
      for (const p of meta.packages) expect(slugs.has(p), `${slug} → ${p}`).toBe(true);
      for (const m of meta.mentors) expect(people.has(m), `${slug} → ${m}`).toBe(true);
    }
  });
});
