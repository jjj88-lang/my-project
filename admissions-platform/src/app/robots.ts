import type { MetadataRoute } from "next";
import { brand } from "@/brand.config";

export default function robots(): MetadataRoute.Robots {
  // A preview build must never be indexed.
  if (brand.stage !== "production") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/*/dashboard", "/*/checkout", "/*/login", "/*/signup", "/*/forgot-password", "/*/reset-password", "/*/book/manage"] }],
    sitemap: `${brand.siteUrl}/sitemap.xml`,
    host: brand.siteUrl,
  };
}
