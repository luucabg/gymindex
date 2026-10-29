import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {consentPdf} from '../src/modules/recognition/consent-pdf.ts';
import {consentTemplate} from '../src/modules/recognition/consent-template.ts';
import {beltColor,trainingHours} from '../src/lib/student-progress.ts';
import {jurisdictionText,defaultDocumentLanguage,isDocumentLanguage} from '../src/modules/recognition/consent-jurisdiction.ts';
import {consentCountry,defaultConsentDetails} from '../src/modules/recognition/consent-defaults.ts';
import {consentDuration,consentTerms,editableConsentTerms} from '../src/modules/recognition/consent-text.ts';
import {remoteSigningAddendum,remoteSigningTitle} from '../src/modules/recognition/remote-signing-addendum.ts';

test('remote annex is included in future remote PDFs only, in all six document languages',async()=>{
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const text=async(bytes:Uint8Array)=>{const task=getDocument({data:bytes,useSystemFonts:true}),doc=await task.promise;try{let value='';for(let i=1;i<=doc.numPages;i++)value+=(await(await doc.getPage(i)).getTextContent()).items.filter(item=>'str'in item&&item.transform[5]>50).map(item=>'str'in item?item.str:'').join(' ')+' ';return value;}finally{await task.destroy();}};
 for(const locale of ['es','en','pt','pt-BR','de','ka'] as const){
  const annex=remoteSigningAddendum(locale);assert.ok(annex.length>=100&&annex.length<=5000);assert.doesNotMatch(annex,/[\u2014\u00b7\u2192]/);
  const input={policy:{id:'synthetic-annex',version:1,locale,controller_name:'Synthetic controller',controller_address:'Synthetic address 10',contact_email:'privacy@example.test',terms:'Synthetic base terms retained.',evidence_months:1,remote_signing_addendum:annex},studentName:'Synthetic adult',organizationName:'Synthetic team',locationName:'Synthetic location'};
  const remote=await text(await consentPdf({...input,remoteSigning:true})),compact=(value:string)=>value.replace(/\s+/g,'');assert.ok(compact(remote).includes(compact(remoteSigningTitle(locale))),locale);assert.ok(compact(remote).includes(compact(annex)),locale+' retains every annex paragraph');assert.ok(remote.includes('Resend'));assert.ok(remote.includes('https://resend.com/legal/dpa'));assert.ok(remote.includes('Synthetic base terms retained.'));
  const witnessed=await text(await consentPdf(input));assert.ok(!witnessed.includes(remoteSigningTitle(locale)));assert.ok(!witnessed.includes('Resend'));
 }
});

test('continuing consent separates withdrawal from evidence retention in all document languages',async()=>{
 for(const language of ['es','en','pt','pt-BR','de','ka'] as const){
  const duration=consentDuration(language,'until_withdrawn',2),fixed=consentDuration(language,undefined,12);
  assert.ok(duration.validity.length>200);assert.doesNotMatch(duration.validity,/\d/);assert.match(duration.retention,/2/);assert.equal(fixed.validity,'');assert.match(fixed.retention,/12/);
  const terms=consentTerms(language,'Synthetic conditions only.','until_withdrawn',2);
  assert.equal(consentTerms(language,terms,'until_withdrawn',2),terms);assert.equal(editableConsentTerms(language,terms,'until_withdrawn',2),'Synthetic conditions only.');assert.equal(editableConsentTerms(language,'Custom text.','until_withdrawn',2),'Custom text.');assert.ok(terms.includes(duration.validity));assert.ok(terms.includes(duration.retention));
  assert.equal(consentTerms(language,terms.replaceAll('\n','\r\n'),'until_withdrawn',2),terms);assert.equal(editableConsentTerms(language,terms.replaceAll('\n','\r\n'),'until_withdrawn',2),'Synthetic conditions only.');
  const bytes=await consentPdf({policy:{id:'synthetic-continuing',version:1,locale:language,controller_name:'Synthetic controller',controller_address:'Synthetic address 10',contact_email:'privacy@example.test',terms,evidence_months:2,validity_mode:'until_withdrawn'},studentName:'Synthetic student',organizationName:'Synthetic team',locationName:'Synthetic location'});
  assert.ok(bytes.length<150000);assert.ok((await PDFDocument.load(bytes)).getPageCount()>=1);
 }
 const es=consentDuration('es','until_withdrawn',2);assert.match(es.validity,/representante legal.*cualquier momento/);assert.match(es.validity,/nuevo permiso/);assert.match(es.retention,/después de que finalice/);
});

test('platform consent defaults are complete, localised and make missing deployment facts explicit',async()=>{
 assert.equal(consentCountry('es'),'ES');assert.equal(consentCountry('IE'),'IE');assert.equal(consentCountry('FR'),'OTHER');assert.equal(consentCountry(''),'OTHER');
 for(const language of ['es','en','pt','pt-BR','de','ka'] as const){
  const details=defaultConsentDetails(language,'Synthetic academy','eu-central-1');
  assert.ok(Object.values(details).every(value=>value.trim()));assert.match(details.provider,/Rekognition/);
  for(const country of ['ES','IE','DE','PT','BR','GE'] as const){
   const terms=consentTemplate(language,details,{country,authority:'Synthetic state authority'});
   assert.ok(terms.length<16000);assert.ok(terms.includes('Synthetic academy'));assert.ok(terms.includes('Cloudflare R2'));
  }
  const terms=consentTemplate(language,details,{country:'ES'});
  const bytes=await consentPdf({policy:{id:'synthetic-default',version:1,locale:language,controller_name:'Synthetic controller',controller_address:'Synthetic address 10',contact_email:'privacy@example.test',terms,evidence_months:12},studentName:'Synthetic student',organizationName:'Synthetic team',locationName:details.location});
  assert.ok(bytes.length<150000);assert.ok((await PDFDocument.load(bytes)).getPageCount()>=2);
 }
 assert.match(defaultConsentDetails('es','Synthetic').countries,/todavía no está configurada/);
 assert.match(defaultConsentDetails('es','Synthetic','eu-central-1').countries,/Frankfurt, Alemania/);
 assert.match(defaultConsentDetails('en','Synthetic','eu-west-1').countries,/Dublin, Ireland/);
 assert.doesNotMatch(defaultConsentDetails('es','Synthetic','us-east-1').countries,/Frankfurt|Dublín/);
 const es=consentTemplate('es',defaultConsentDetails('es','Synthetic'),{country:'ES'});
 assert.match(es,/72 horas/);assert.match(es,/demoras/);assert.match(es,/no exime|ni exime/);
 assert.doesNotMatch(es,/legalmente aprobado|validez universal|no nos hacemos responsables|región europea garantizada/);
});

test('consent PDFs support six document languages and Georgian names, paginate and remain small without extra storage',async()=>{
 for(const locale of ['es','en','pt','pt-BR','de','ka'] as const){
  const bytes=await consentPdf({policy:{id:'synthetic-policy',version:3,locale,controller_name:'Synthetic controller',controller_address:'Synthetic address 10',contact_email:'privacy@example.test',terms:consentTemplate(locale,{location:'Synthetic academy',provider:'Synthetic provider',countries:'EU, synthetic test only',templateRetention:'Synthetic retention for testing only.',recipients:'Synthetic recipients only.',transfers:'Synthetic safeguards. Request a copy from the test contact.',attendanceRetention:'Synthetic attendance retention.',backups:'Synthetic backup deletion.',privacyOfficer:'Synthetic test contact.'},{country:'DE',authority:'Synthetic state authority, https://example.test'}),evidence_months:12},studentName:'Alumno Ficticio ბენიძე',organizationName:'Synthetic team',locationName:'Synthetic academy'});
  assert.equal(Buffer.from(bytes).subarray(0,5).toString(),'%PDF-');assert.ok(bytes.length<150000);
  const pdf=await PDFDocument.load(bytes);assert.ok(pdf.getPageCount()>=2);assert.equal(pdf.getCreator(),'gymindex');assert.equal(pdf.getAuthor(),'Synthetic controller');
 }
 assert.equal(trainingHours(90,'es'),'1,5');assert.equal(trainingHours(45,'en'),'0.8');assert.equal(beltColor('Branca'),beltColor('Blanco'));
});

test('Portugal Brazil and Georgia use local law and deadlines regardless of document language',()=>{
 const details={location:'Synthetic location',provider:'Synthetic provider',countries:'Synthetic region',templateRetention:'Synthetic reference retention',recipients:'Synthetic recipients',transfers:'Synthetic transfer safeguards',attendanceRetention:'Synthetic attendance retention',backups:'Synthetic backups',privacyOfficer:'Synthetic privacy contact'};
 assert.equal(defaultDocumentLanguage.PT,'pt');assert.equal(defaultDocumentLanguage.BR,'pt-BR');assert.equal(defaultDocumentLanguage.GE,'ka');assert.equal(isDocumentLanguage('ka'),true);assert.equal(isDocumentLanguage('pt-BR'),true);assert.equal(isDocumentLanguage('fr'),false);
 for(const language of ['es','en','pt','pt-BR','de','ka'] as const){
  const pt=consentTemplate(language,details,{country:'PT'}),br=consentTemplate(language,details,{country:'BR'}),ge=consentTemplate(language,details,{country:'GE'});
  assert.match(pt,/Lei n.º 58\/2019/);assert.match(pt,/CNPD/);
  assert.match(br,/LGPD/);assert.match(br,/ANPD/);assert.match(br,/15/);
  assert.match(ge,/State Audit Office of Georgia/);assert.match(ge,/10/);
  for(const doc of [br,ge]){assert.doesNotMatch(doc,/GDPR|RGPD|DSGVO|AEPD|CNPD|one month|un mes|num mês|num mês|um mês|einem Monat|ერთი თვე/);assert.equal(doc.split(/\n\n(?=\d\.)/).length,8);assert.ok(doc.length<16000);for(const value of Object.values(details))assert.ok(doc.includes(value));}
 }
 assert.match(consentTemplate('en',details,{country:'GE'}),/manual list.*must not be activated/);
 assert.match(jurisdictionText('ka',{country:'GE'}),/ფილიალის ქვეყანა: საქართველო/);
 assert.match(consentTemplate('pt-BR',details,{country:'BR'}),/Você pode revogar/);
});

test('country and document language are independent, with no universal or federal-authority fallback',()=>{
 assert.match(jurisdictionText('es',{country:'IE'}),/Data Protection Act 2018/);
 assert.doesNotMatch(jurisdictionText('es',{country:'IE'}),/AEPD|LOPDGDD/);
 assert.match(jurisdictionText('en',{country:'ES'}),/LOPDGDD/);
 assert.match(jurisdictionText('de',{country:'DE',authority:'Synthetic Land authority'}),/Synthetic Land authority/);
 assert.throws(()=>jurisdictionText('de',{country:'DE'}),/local_authority_required/);
 assert.throws(()=>jurisdictionText('en',{country:'OTHER',countryName:'Brazil'}),/local_legal_text_required/);
});

test('generated consent requires real treatment details and distinguishes withdrawal, other faces and physical erasure',()=>{
 const details={location:'Synthetic academy',provider:'PROVIDER',countries:'COUNTRIES',templateRetention:'REFERENCES',recipients:'RECIPIENTS',transfers:'TRANSFER SAFEGUARDS',attendanceRetention:'ATTENDANCE RETENTION',backups:'BACKUP RESTORATION',privacyOfficer:'OFFICER'};
 for(const locale of ['es','en','pt','de'] as const){const terms=consentTemplate(locale,details,{country:'IE'});for(const value of Object.values(details))assert.ok(terms.includes(value));assert.ok(terms.length<16000);assert.throws(()=>consentTemplate(locale,{...details,transfers:''},{country:'ES'}),/incomplete_consent_details/);}
 const es=consentTemplate('es',details,{country:'ES'});assert.match(es,/9\.2\.a/);assert.match(es,/sin coste adicional/);assert.match(es,/caras sin autorización/);assert.match(es,/demoras por fallos/);assert.match(es,/no exime|ni exime/);assert.doesNotMatch(es,/después se eliminarán/);
});
