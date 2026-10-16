import type { MetadataRoute } from "next";
import { isLocale } from "@/content/public-site";

export const dynamic = "force-static";
export function generateStaticParams() { return ["es", "en", "pt"].map(locale => ({ locale })); }

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response(null, { status: 404 });
  const manifest: MetadataRoute.Manifest = {
    id: "/", name: "gymindex", short_name: "gymindex", lang: locale,
    start_url: `/${locale}/app`, scope: "/", display: "standalone",
    background_color: "#fafaf7", theme_color: "#fafaf7",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } });
}
