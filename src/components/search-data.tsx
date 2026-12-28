import type { Locale } from "@/content/public-site";
import type { Solution } from "@/content/solutions";
import { isPublicProduction, searchGraph } from "@/lib/public-search";

export function SearchData({ locale, solution }: { locale: Locale; solution?: Solution }) {
  if (!isPublicProduction()) return null;
  const data = JSON.stringify(searchGraph(locale, solution)).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }}/>;
}
