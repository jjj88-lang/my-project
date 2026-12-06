import "server-only";

const isProd = process.env.NODE_ENV === "production";
const isPreviewBuild = (process.env.NEXT_PUBLIC_SITE_STAGE ?? "preview") !== "production";

function secret(): string {
  const s = process.env.APP_SECRET;
  if (s && s.length >= 32) return s;
  // A real deployment must set APP_SECRET. Local development and preview builds fall back to a fixed value.
  // Also required whenever a real database is attached, even if the stage flag was left on "preview".
  if (isProd && (!isPreviewBuild || process.env.DATABASE_URL)) throw new Error("APP_SECRET must be set to a random string of at least 32 characters.");
  return "dev-only-secret-do-not-use-in-production-0000";
}

/** Switches that exist for local previews and automated tests. They are ignored on a production-stage site and whenever a real database is attached. */
const sandbox = isPreviewBuild && !process.env.DATABASE_URL;

export const env = {
  isProd,
  /** True once the site is built for the public (NEXT_PUBLIC_SITE_STAGE=production). */
  isLiveSite: !isPreviewBuild,
  get appSecret() {
    return secret();
  },
  databaseUrl: process.env.DATABASE_URL || undefined,
  /** Folder for the embedded database used when DATABASE_URL is not set. "memory" keeps it in RAM. */
  pgliteDir: process.env.PGLITE_DIR || ".data/pglite",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || undefined,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || undefined,
  allowLivePayments: process.env.ALLOW_LIVE_PAYMENTS === "true",
  resendApiKey: process.env.RESEND_API_KEY || undefined,
  emailFrom: process.env.EMAIL_FROM || undefined,
  cronSecret: process.env.CRON_SECRET || undefined,
  /** For automated tests only. */
  rateLimitsOff: process.env.DISABLE_RATE_LIMITS === "1" && sandbox,
  /** Seeds sample mentors, availability and a demo family on first start of the embedded database. Demo accounts share a published password. */
  seedDemo: process.env.SEED_DEMO === "1" && sandbox,
  /** Lets session cookies travel over plain http://localhost in automated tests. */
  insecureCookies: process.env.INSECURE_COOKIES === "1" && sandbox,
  /** How many proxies sit in front of the app (see src/server/request.ts). */
  trustedProxyHops: Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS) || 1),
  /** Public origin used in emails and payment redirects. SITE_URL is read when the server starts; NEXT_PUBLIC_SITE_URL is fixed at build time. */
  siteUrl: (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
};
