import type { MetadataRoute } from "next";
import { isPublicProduction, origin } from "@/lib/public-search";

export default function robots(): MetadataRoute.Robots {
  if (!isPublicProduction()) return { rules: { userAgent: "*", disallow: "/" } };
  // Allow crawlers to read noindex on the public-facing sign-in and account pages.
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: origin + "/sitemap.xml",
  };
}
