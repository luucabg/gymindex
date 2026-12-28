import test from 'node:test';
import assert from 'node:assert/strict';
import {academyCountries, academyTimezones, countryTimezones, isAcademyCountry} from '../src/lib/geography.ts';
import {countryLegalNotes,legalCountries,isLegalCountry} from '../src/content/legal/countries.ts';
import {legalSections,legalSections20261031,legalTitles} from '../src/content/legal/documents.ts';
import {LEGAL_VERSION} from '../src/content/legal/version.ts';
import {legalSections20261019} from '../src/content/legal/2026-10-19.ts';

test('Every selectable country has local notes and valid timezones without conflating Georgia with a US state', () => {
 assert.equal(new Set(academyCountries).size, academyCountries.length);
 for (const country of academyCountries) {
  assert.ok(isAcademyCountry(country));
  assert.ok(countryTimezones[country].length > 0);
  const notes = countryLegalNotes[country];
  assert.ok(notes.language && notes.title && notes.paragraphs.length >= 2 && notes.sources.length);
  for (const paragraph of notes.paragraphs) assert.doesNotMatch(paragraph, /[\u2014\u00b7\u2192]/);
  for (const source of notes.sources) assert.equal(new URL(source.url).protocol, 'https:');
 }
 for (const zone of academyTimezones) assert.doesNotThrow(() => new Intl.DateTimeFormat('en', {timeZone: zone}).format(new Date()));
 assert.deepEqual(countryTimezones.GE, ['Asia/Tbilisi']);
 assert.equal(isAcademyCountry('__proto__'), false);
 assert.equal(isAcademyCountry('Georgia'), false);
 assert.equal(isAcademyCountry('US-CA'), false);
});

test('local notices are readable separately from commercial availability',()=>{
 assert.equal(isAcademyCountry('RU'),false);
 assert.ok(isLegalCountry('RU'));
 assert.equal(isLegalCountry('XX'),false);
 assert.equal(isLegalCountry(['ES','RU']),false);
 assert.equal(isLegalCountry('constructor'),false);
 assert.deepEqual(new Set(legalCountries),new Set([...academyCountries,'RU']));
 for(const [code,lang] of [['GE','ka'],['BR','pt-BR'],['ES','es'],['RU','ru']] as const){
  const note=countryLegalNotes[code];
  assert.equal(note.language,lang);
  assert.ok(note.paragraphs.length>=4);
  assert.ok(note.sources.length>=3);
  for(const item of note.sources)assert.equal(new URL(item.url).protocol,'https:');
 }
 assert.match(countryLegalNotes.RU.paragraphs.join(' '),/152-ФЗ/);
});

test('International contract updates retain the published 19 and 31 October versions', () => {
 assert.equal(LEGAL_VERSION,'2026-12-28');
 for (const locale of ['es', 'en', 'pt'] as const) {
  const current = JSON.stringify(legalSections(locale, 'terms'));
  const previous = JSON.stringify(legalSections20261019(locale, 'terms'));
  assert.notEqual(current, previous);
  assert.match(current, /EUR/);
  assert.match(current, /Brasil|Brazil/);
  assert.doesNotMatch(previous, /CDC/);
  assert.match(JSON.stringify(legalSections(locale, 'processing')), /LGPD/);
  assert.match(JSON.stringify(legalSections(locale, 'processing')), /California|Califórnia/);
  assert.equal(legalSections20261031(locale, 'privacy').length, legalSections20261019(locale, 'privacy').length);
  for(const doc of Object.keys(legalTitles) as (keyof typeof legalTitles)[]){
   const snapshot=legalSections20261031(locale,doc),latest=legalSections(locale,doc);
   assert.deepEqual(latest.slice(0,snapshot.length),snapshot);
   assert.ok(latest.length>snapshot.length);
  }
  assert.match(current,/Georgia|Geórgia/);
  assert.match(current,/Rusia|Russia|Rússia/);
  assert.match(JSON.stringify(legalSections(locale,'privacy')),/LGPD/);
 }
});
