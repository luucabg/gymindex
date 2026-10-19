import {test} from 'node:test';
import assert from 'node:assert/strict';
import {legalSections,legalTitles,isLegalDocument} from '../src/content/legal/documents.ts';
import {billingTemplate} from '../src/lib/mail/template.ts';

test('All public legal documents have complete translated sections and use ordinary product language',()=>{
 for(const locale of ['es','en','pt'] as const)for(const document of Object.keys(legalTitles)){
  assert.ok(isLegalDocument(document));const sections=legalSections(locale,document);assert.ok(sections.length>=3);
  for(const section of sections){assert.ok(section.title.length>3);for(const p of section.paragraphs){assert.ok(p.length>50);assert.doesNotMatch(p,/[\u2014\u00b7\u2192]/);}}
 }
 assert.equal(isLegalDocument('__proto__'),false);
});
test('Retention email derives 14 or 30 days from the stored deadline in every language',()=>{
 for(const days of [14,30])for(const locale of ['es','en','pt']){
  const trial=new Date('2026-10-19T10:00:00Z');
  const mail=billingTemplate('trial_notice',{academy:'Academia ficticia',trial_ends_at:trial.toISOString(),delete_after:new Date(+trial+days*86400000).toISOString(),locale,stage:'ended'},'https://gymindex.app');
  assert.match(mail.text,new RegExp(String(days)));assert.doesNotMatch(mail.text,new RegExp((days===14?'30':'14')+'[- ](day|día|dia)'));
 }
});
