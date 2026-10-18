import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {consentPdf} from '../src/modules/recognition/consent-pdf.ts';
import {consentTemplate} from '../src/modules/recognition/consent-template.ts';
import {beltColor,trainingHours} from '../src/lib/student-progress.ts';

test('consent PDFs support ES EN PT and Georgian names, paginate and remain small without extra storage',async()=>{
 for(const locale of ['es','en','pt'] as const){
  const bytes=await consentPdf({policy:{id:'synthetic-policy',version:3,locale,controller_name:'Synthetic controller',controller_address:'Synthetic address 10',contact_email:'privacy@example.test',terms:consentTemplate(locale,{location:'Synthetic academy',provider:'Synthetic provider',countries:'EU, synthetic test only',templateRetention:'Synthetic retention for testing only.',recipients:'Synthetic recipients only.',transfers:'Synthetic safeguards. Request a copy from the test contact.',attendanceRetention:'Synthetic attendance retention.',backups:'Synthetic backup deletion.',privacyOfficer:'Synthetic test contact.'}),evidence_months:12},studentName:'Alumno Ficticio ბენიძე',organizationName:'Synthetic team',locationName:'Synthetic academy'});
  assert.equal(Buffer.from(bytes).subarray(0,5).toString(),'%PDF-');assert.ok(bytes.length<150000);
  const pdf=await PDFDocument.load(bytes);assert.ok(pdf.getPageCount()>=2);assert.equal(pdf.getCreator(),'gymindex');assert.equal(pdf.getAuthor(),'Synthetic controller');
 }
 assert.equal(trainingHours(90,'es'),'1,5');assert.equal(trainingHours(45,'en'),'0.8');assert.equal(beltColor('Branca'),beltColor('Blanco'));
});

test('generated consent requires real treatment details and distinguishes withdrawal, other faces and physical erasure',()=>{
 const details={location:'Synthetic academy',provider:'PROVIDER',countries:'COUNTRIES',templateRetention:'REFERENCES',recipients:'RECIPIENTS',transfers:'TRANSFER SAFEGUARDS',attendanceRetention:'ATTENDANCE RETENTION',backups:'BACKUP RESTORATION',privacyOfficer:'OFFICER'};
 for(const locale of ['es','en','pt'] as const){const terms=consentTemplate(locale,details);for(const value of Object.values(details))assert.ok(terms.includes(value));assert.ok(terms.length<16000);assert.throws(()=>consentTemplate(locale,{...details,transfers:''}),/incomplete_consent_details/);}
 const es=consentTemplate('es',details);assert.match(es,/9\.2\.a/);assert.match(es,/sin coste adicional/);assert.match(es,/caras sin autorización/);assert.match(es,/demoras por fallos/);assert.match(es,/no exime|ni exime/);assert.doesNotMatch(es,/después se eliminarán/);
});
