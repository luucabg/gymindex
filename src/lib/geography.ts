// Academy administration countries. Payment-provider eligibility is checked separately.
export const academyCountries = [
 'ES', 'IE', 'PT', 'DE', 'FR', 'PL', 'IT', 'NL', 'BR', 'GE', 'US', 'GB',
 'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU',
 'LV', 'LT', 'LU', 'MT', 'RO', 'SK', 'SI', 'SE', 'MX', 'CO', 'AR',
] as const;
export type AcademyCountry = typeof academyCountries[number];
export function isAcademyCountry(value: string): value is AcademyCountry {
 return academyCountries.some(country => country === value);
}

export const countryTimezones: Record<AcademyCountry, readonly string[]> = {
 ES: ['Europe/Madrid', 'Atlantic/Canary', 'Africa/Ceuta'],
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
 AT: ['Europe/Vienna'],
 BE: ['Europe/Brussels'],
 BG: ['Europe/Sofia'],
 HR: ['Europe/Zagreb'],
 CY: ['Asia/Nicosia', 'Asia/Famagusta'],
 CZ: ['Europe/Prague'],
 DK: ['Europe/Copenhagen'],
 EE: ['Europe/Tallinn'],
 FI: ['Europe/Helsinki', 'Europe/Mariehamn'],
 GR: ['Europe/Athens'],
 HU: ['Europe/Budapest'],
 LV: ['Europe/Riga'],
 LT: ['Europe/Vilnius'],
 LU: ['Europe/Luxembourg'],
 MT: ['Europe/Malta'],
 RO: ['Europe/Bucharest'],
 SK: ['Europe/Bratislava'],
 SI: ['Europe/Ljubljana'],
 SE: ['Europe/Stockholm'],
 MX: ['America/Mexico_City', 'America/Bahia_Banderas', 'America/Cancun', 'America/Chihuahua', 'America/Ciudad_Juarez', 'America/Hermosillo', 'America/Matamoros', 'America/Mazatlan', 'America/Merida', 'America/Monterrey', 'America/Ojinaga', 'America/Tijuana'],
 CO: ['America/Bogota'],
 AR: ['America/Argentina/Buenos_Aires', 'America/Argentina/Catamarca', 'America/Argentina/Cordoba', 'America/Argentina/Jujuy', 'America/Argentina/La_Rioja', 'America/Argentina/Mendoza', 'America/Argentina/Rio_Gallegos', 'America/Argentina/Salta', 'America/Argentina/San_Juan', 'America/Argentina/San_Luis', 'America/Argentina/Tucuman', 'America/Argentina/Ushuaia'],
};

export function isAcademyTimezone(country:string,timezone:string){
 return isAcademyCountry(country)&&countryTimezones[country].includes(timezone);
}

export function countriesByName(locale:string){
 const names=new Intl.DisplayNames([locale],{type:'region'});
 const order=new Intl.Collator(locale,{sensitivity:'base'});
 return [...academyCountries].sort((a,b)=>order.compare(names.of(a)??a,names.of(b)??b));
}

export const academyTimezones = [...new Set(Object.values(countryTimezones).flat())];
