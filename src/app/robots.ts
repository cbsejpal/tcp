import type { MetadataRoute } from "next";
import { siteUrl } from "@/site.config";

/**
 * /robots.txt. Disallow is a prefix match, so "/keystatic" covers
 * /keystatic* and "/api/keystatic" covers /api/keystatic*.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/keystatic", "/api/keystatic"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
