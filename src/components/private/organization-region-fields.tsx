'use client';

import {useState} from 'react';
import Link from 'next/link';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {LegalAcceptance} from './legal-acceptance';
import {countriesByName, countryTimezones, isAcademyCountry, type AcademyCountry} from '@/lib/geography';
import {timezoneLabel} from './fields';

export function OrganizationRegionFields({locale,pilot=false,children}: {locale: Locale;pilot?:boolean;children?:React.ReactNode}) {
 const [country, setCountry] = useState<AcademyCountry>('ES');
 const [timezone, setTimezone] = useState<string>(countryTimezones.ES[0]);
 const names = new Intl.DisplayNames([locale], {type: 'region'});
 return <>
  <div className="form-row">
   <label>{pilot?tr(locale,'País','Country','País'):tr(locale, 'País de la academia que contrata', 'Country of the subscribing academy', 'País da academia que contrata')}
    <select name="country" value={country} onChange={event => {
     const next = event.target.value;
     if (!isAcademyCountry(next)) return;
     setCountry(next);
     setTimezone(countryTimezones[next][0]);
    }}>{countriesByName(locale).map(code => <option key={code} value={code}>{names.of(code)}</option>)}</select>
   </label>
   <label>{pilot?tr(locale,'Zona horaria','Time zone','Fuso horário'):tr(locale, 'Tu hora local', 'Your local time', 'A sua hora local')}
    <select name="timezone" value={timezone} onChange={event => setTimezone(event.target.value)}>
     {countryTimezones[country].map(zone => <option key={zone} value={zone}>{timezoneLabel(locale, zone)}</option>)}
    </select>
   </label>
  </div>
  <p className="field-hint"><Link href={`/${locale}/legal/countries?country=${country}`} target="_blank" rel="noreferrer">{tr(locale, 'Contratación y datos en tu país', 'Subscriptions and data in your country', 'Contratação e dados no seu país')}</Link></p>
  {children}
  {!pilot&&<LegalAcceptance key={country} locale={locale} academy country={country}/>}
 </>;
}
