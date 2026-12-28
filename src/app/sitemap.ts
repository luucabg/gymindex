import type { MetadataRoute } from "next";
import { isPublicProduction, publicSitemap } from "@/lib/public-search";

export default function sitemap(): MetadataRoute.Sitemap {
  return isPublicProduction() ? publicSitemap() : [];
}
