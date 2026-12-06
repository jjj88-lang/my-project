import "server-only";

const isProd = process.env.NODE_ENV === "production";
const isPreviewBuild = (process.env.NEXT_PUBLIC_SITE_STAGE ?? "preview") !== "production";

function secret(): string {
  const s = process.env.APP_SECRET;
  if (s && s.length >= 32) return s;
  // A real deployment must set APP_SECRET. Local development and preview builds fall back to a fixed value.
  if (isProd && !isPreviewBuild) throw new Error("APP_SECRET must be set to a random string of at least 32 characters.");
  return "dev-only-secret-do-not-use-in-production-0000";
}

export const env = {
  isProd,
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
  /** For automated tests only. Ignored once the site is built as production (NEXT_PUBLIC_SITE_STAGE=production). */
  rateLimitsOff: process.env.DISABLE_RATE_LIMITS === "1" && isPreviewBuild,
  /** Seeds sample mentors, availability and a demo family on first start of the embedded database. */
  seedDemo: process.env.SEED_DEMO === "1",
  /** Public origin used in emails and payment redirects. SITE_URL is read when the server starts; NEXT_PUBLIC_SITE_URL is fixed at build time. */
  siteUrl: (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
};
