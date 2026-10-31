// Academy administration countries. Payment-provider eligibility is checked separately.
export const academyCountries = ['ES', 'IE', 'PT', 'DE', 'FR', 'PL', 'IT', 'NL', 'BR', 'GE', 'US', 'GB'] as const;
export type AcademyCountry = typeof academyCountries[number];
export function isAcademyCountry(value: string): value is AcademyCountry {
 return academyCountries.some(country => country === value);
}

export const countryTimezones: Record<AcademyCountry, readonly string[]> = {
 ES: ['Europe/Madrid', 'Atlantic/Canary'],
 IE: ['Europe/Dublin'],
 PT: ['Europe/Lisbon', 'Atlantic/Madeira', 'Atlantic/Azores'],
 DE: ['Europe/Berlin'],
 FR: ['Europe/Paris', 'America/Guadeloupe', 'America/Martinique', 'America/Cayenne', 'Indian/Reunion', 'Indian/Mayotte'],
 PL: ['Europe/Warsaw'],
 IT: ['Europe/Rome'],
 NL: ['Europe/Amsterdam'],
 BR: ['America/Sao_Paulo', 'America/Bahia', 'America/Fortaleza', 'America/Recife', 'America/Belem', 'America/Maceio', 'America/Araguaina', 'America/Santarem', 'America/Manaus', 'America/Cuiaba', 'America/Campo_Grande', 'America/Porto_Velho', 'America/Boa_Vista', 'America/Rio_Branco', 'America/Eirunepe', 'America/Noronha'],
 GE: ['Asia/Tbilisi'],
 US: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Phoenix', 'America/Los_Angeles', 'America/Anchorage', 'America/Adak', 'Pacific/Honolulu', 'America/Detroit', 'America/Indiana/Indianapolis', 'America/Indiana/Knox', 'America/Indiana/Marengo', 'America/Indiana/Petersburg', 'America/Indiana/Tell_City', 'America/Indiana/Vevay', 'America/Indiana/Vincennes', 'America/Indiana/Winamac', 'America/Kentucky/Louisville', 'America/Kentucky/Monticello', 'America/Menominee', 'America/North_Dakota/Beulah', 'America/North_Dakota/Center', 'America/North_Dakota/New_Salem', 'America/Boise', 'America/Juneau', 'America/Metlakatla', 'America/Nome', 'America/Sitka', 'America/Yakutat'],
 GB: ['Europe/London'],
};

export const academyTimezones = [...new Set(Object.values(countryTimezones).flat())];
