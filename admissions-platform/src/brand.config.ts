/**
 * Single source of truth for the brand. Renaming the company, changing the
 * descriptor or swapping contact details happens here and nowhere else.
 *
 * "Proxima" is a WORKING NAME (see docs/BRAND_GUIDELINES.md). It has had a
 * preliminary .com screen only — no trademark clearance.
 */
export const brand = {
  name: "Proxima",
  descriptor: "Admissions Mentorship",
  /** Used in legal text until a legal entity exists. */
  legalName: "Proxima Admissions Mentorship",
  nameStatus: "working-name" as const,
  /** Public contact address. Leave undefined until a company inbox exists; the site then shows the contact form only. */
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
  theme: {
    night: "#0a0e18",
    paper: "#f7f4ee",
    ember: "#e4572e",
  },
} as const;

export type Brand = typeof brand;
