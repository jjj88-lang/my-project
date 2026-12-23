import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// A static Content-Security-Policy keeps marketing pages statically rendered.
// Trade-off (documented in docs/SECURITY.md): inline scripts are allowed because Next.js
// injects them for hydration; a nonce-based policy would force every page to render dynamically.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  // Classic rendering model: marketing pages are prerendered per locale, dashboards render per request.
  // (Cache Components is intentionally off — see docs/DECISION_LOG.md.)
  poweredByHeader: false,
  images: {
    // AVIF first, WebP for browsers without it. The campus photographs are shown darkened and under type,
    // so they are also served at a lower quality (60) than the portraits (75): about half the bytes, no visible loss.
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
  },
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
