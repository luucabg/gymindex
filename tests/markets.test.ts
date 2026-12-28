import test from 'node:test';
import assert from 'node:assert/strict';
import {academyCountries,countryTimezones,isAcademyTimezone,isAcademyCountry} from '../src/lib/geography.ts';
import {legalCountries,countryLegalNotes,isLegalCountry} from '../src/content/legal/countries.ts';
import {consentCountry,defaultConsentDetails} from '../src/modules/recognition/consent-defaults.ts';
import {defaultDocumentLanguage,jurisdictionText} from '../src/modules/recognition/consent-jurisdiction.ts';
import {consentTemplate} from '../src/modules/recognition/consent-template.ts';
import {legalSections,legalSections20261228} from '../src/content/legal/documents.ts';
import {markets,marketAdvice} from '../src/content/legal/markets.ts';

test('market, legal country, biometric venue and timezone catalogues stay aligned',()=>{
 assert.equal(isAcademyTimezone('MX','Europe/Madrid'),false);
 assert.equal(isAcademyTimezone('US','America/Phoenix'),true);
 assert.equal(isAcademyTimezone('RU','Europe/Moscow'),false);
 assert.equal(academyCountries.length,34);
 assert.equal(academyCountries.filter(code=>markets[code].region==='EU').length,27);
 assert.deepEqual(legalCountries,academyCountries);
 for(const code of ['RU','ru','ZZ','OTHER','constructor','__proto__']) {
  assert.equal(isAcademyCountry(code),false);
  assert.equal(isLegalCountry(code),false);
 }
 for(const code of academyCountries){
  assert.equal(consentCountry(code),code);
  const market=markets[code];
  assert.equal(new URL(market.url).protocol,'https:');
  assert.ok(countryTimezones[code].length);
  assert.ok(countryLegalNotes[code].sources.length);
  for(const locale of ['es','pt','en'] as const){
   const advice=marketAdvice(locale,code);
   for(const text of [advice.contract,advice.biometric,advice.transfers])assert.ok(text.length>35);
  }
  const language=defaultDocumentLanguage[code],authority='Regional privacy office https://example.test';
  const notice=jurisdictionText(language,{country:code,authority});
  assert.ok(notice.includes(code==='DE'||code==='US'?authority:market.authority));
  if(code==='US')continue;
  const text=consentTemplate(language,defaultConsentDetails(language,'Centro'),{country:code,authority});
  assert.ok(text.includes(notice));
  assert.doesNotMatch(text,/undefined|\[object Object\]/);
  if(['AR','MX','CO','BR','GE'].includes(code))assert.doesNotMatch(text,/RGPD|GDPR|2016\/679/);
 }
});

test('jurisdiction is independent of language and US states require specific review',()=>{
 assert.throws(()=>jurisdictionText('en',{country:'US'}),/local_authority_required/);
 assert.throws(()=>consentTemplate('es',defaultConsentDetails('es','Local'),{country:'US',authority:'State office'}),/local_legal_text_required/);
 assert.match(consentTemplate('es',defaultConsentDetails('es','Local'),{country:'CO'}),/1581/);
 assert.match(consentTemplate('es',defaultConsentDetails('es','Local'),{country:'MX'}),/ARCO/);
 assert.match(consentTemplate('es',defaultConsentDetails('es','Local'),{country:'AR'}),/25\.326/);
 assert.match(consentTemplate('en',defaultConsentDetails('en','Local'),{country:'GB'}),/UK GDPR/);
});

test('versioned acceptance retains the old restriction and presents the new regional schedules',()=>{
 for(const lang of ['es','en','pt'] as const) {
  const prior=JSON.stringify(legalSections20261228(lang,'terms'));
  const current=JSON.stringify(legalSections(lang,'terms'));
  assert.match(prior,/Rusia|Russia|Rússia/);
  assert.doesNotMatch(current,/Rusia|Russia|Rússia/);
  for(const doc of ['terms','privacy','processing'] as const) {
   const text=JSON.stringify(legalSections(lang,doc));
   assert.match(text,/M[eé]xico/);assert.match(text,/Col[oô]mbia/);assert.match(text,/Argentina/);
  }
 }
});
