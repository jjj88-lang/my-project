/**
 * Single source of truth for the brand. Renaming the company, changing the
 * descriptor or swapping contact details happens here and nowhere else.
 *
 * "Trailmark Admissions" is the name the founders chose in December 2026. It has had a
 * preliminary web and .com screen only (see docs/BRAND_GUIDELINES.md): no trademark
 * clearance, no domain bought, no entity registered.
 */
export const brand = {
  name: "Trailmark",
  descriptor: "Admissions",
  /** Used in legal text until a legal entity exists. */
  legalName: "Trailmark Admissions",
  nameStatus: "founder-chosen-not-cleared" as const,
  /** Company inbox, once one exists. Until then the site lists the founders' own contact details (src/data/founders.ts). */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || undefined,
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  /** "preview" shows the preview ribbon and blocks indexing; "production" removes both. */
  stage: (process.env.NEXT_PUBLIC_SITE_STAGE === "production" ? "production" : "preview") as "preview" | "production",
  founded: 2026,
  social: {
    // Add real handles once the accounts exist. Empty entries are not rendered.
    instagram: "",
    tiktok: "",
    youtube: "",
    xiaohongshu: "",
    kakaoChannel: "",
    wechatId: "",
  },
  /** Blue Hour: night, bone and lamp. The same values as the tokens in src/app/globals.css, for places CSS cannot reach (the browser bar, share images). */
  theme: {
    paper: "#090c11",
    ink: "#efe9dd",
    muted: "#a9b0b8",
    lamp: "#f1b869",
    line: "#262d37",
  },
} as const;

export type Brand = typeof brand;
