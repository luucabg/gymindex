export type SaasOffer = {
  version: string;
  month: {base: number; additional: number};
  year: {base: number; additional: number};
};

export const legacySaasOffer = {
  version: 'launch-eur-2026',
  month: {base: 4900, additional: 2900},
  year: {base: 49000, additional: 29000},
} satisfies SaasOffer;
export const publicSaasOffer: SaasOffer = legacySaasOffer;
export const saasLimits = {locations: 10, studentsPerLocation: 500} as const;

export function estimatePlan(locations: number, annual: boolean, offer = publicSaasOffer) {
  if (!Number.isInteger(locations) || locations < 1 || locations > saasLimits.locations) {
    throw new RangeError("Locations must be an integer between 1 and 10");
  }
  const price = offer[annual ? 'year' : 'month'];
  const first = price.base;
  const additional = (locations - 1) * price.additional;
  return { first, additional, total: first + additional, members: locations * saasLimits.studentsPerLocation };
}

export function formatMoney(cents: number, locale: "es" | "en" | "pt") {
  return new Intl.NumberFormat({ es: "es-ES", en: "en-IE", pt: "pt-PT" }[locale], {
    style: "currency", currency: "EUR", maximumFractionDigits: 0,
  }).format(cents / 100);
}
