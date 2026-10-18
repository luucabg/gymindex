import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {consentPdf} from '../src/modules/recognition/consent-pdf.ts';
import {consentTemplate} from '../src/modules/recognition/consent-template.ts';
import {beltColor,trainingHours} from '../src/lib/student-progress.ts';

test('consent PDFs support ES EN PT and Georgian names, paginate and remain small without extra storage',async()=>{
 for(const locale of ['es','en','pt'] as const){
  const bytes=await consentPdf({policy:{id:'synthetic-policy',version:3,locale,controller_name:'Synthetic controller',controller_address:'Synthetic address 10',contact_email:'privacy@example.test',terms:consentTemplate(locale,{location:'Synthetic academy',provider:'Synthetic provider',countries:'EU, synthetic test only',templateRetention:'Synthetic retention for testing only.'}),evidence_months:12},studentName:'Alumno Ficticio ბენიძე',organizationName:'Synthetic team',locationName:'Synthetic academy'});
  assert.equal(Buffer.from(bytes).subarray(0,5).toString(),'%PDF-');assert.ok(bytes.length<150000);
  const pdf=await PDFDocument.load(bytes);assert.ok(pdf.getPageCount()>=2);assert.equal(pdf.getCreator(),'gymindex');assert.equal(pdf.getAuthor(),'Synthetic controller');
 }
 assert.equal(trainingHours(90,'es'),'1,5');assert.equal(trainingHours(45,'en'),'0.8');assert.equal(beltColor('Branca'),beltColor('Blanco'));
});
