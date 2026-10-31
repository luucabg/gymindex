import test from 'node:test';
import assert from 'node:assert/strict';
import {academyCountries, academyTimezones, countryTimezones, isAcademyCountry} from '../src/lib/geography.ts';
import {countryLegalNotes} from '../src/content/legal/countries.ts';
import {legalSections} from '../src/content/legal/documents.ts';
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

test('International contract updates retain the published 19 October version and distinguish mandatory consumer rules', () => {
 for (const locale of ['es', 'en', 'pt'] as const) {
  const current = JSON.stringify(legalSections(locale, 'terms'));
  const previous = JSON.stringify(legalSections20261019(locale, 'terms'));
  assert.notEqual(current, previous);
  assert.match(current, /EUR/);
  assert.match(current, /Brasil|Brazil/);
  assert.doesNotMatch(previous, /CDC/);
  assert.match(JSON.stringify(legalSections(locale, 'processing')), /LGPD/);
  assert.match(JSON.stringify(legalSections(locale, 'processing')), /California|Califórnia/);
  assert.equal(legalSections(locale, 'privacy').length, legalSections20261019(locale, 'privacy').length);
 }
});
