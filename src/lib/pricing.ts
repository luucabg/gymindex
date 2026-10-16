export function estimatePlan(locations: number, annual: boolean) {
  if (!Number.isInteger(locations) || locations < 1 || locations > 10) {
    throw new RangeError("Locations must be an integer between 1 and 10");
  }
  const first = annual ? 49000 : 4900;
  const additional = (locations - 1) * (annual ? 29000 : 2900);
  return { first, additional, total: first + additional, members: locations * 500 };
}

export function formatMoney(cents: number, locale: "es" | "en" | "pt") {
  return new Intl.NumberFormat({ es: "es-ES", en: "en-IE", pt: "pt-PT" }[locale], {
    style: "currency", currency: "EUR", maximumFractionDigits: 0,
  }).format(cents / 100);
}
