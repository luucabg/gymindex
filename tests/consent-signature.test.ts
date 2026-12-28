import {test} from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {MAX_SIGNATURE_LENGTH,normalizeConsentSignature} from '../src/modules/recognition/signature.ts';
import {biometricInvitationTemplate} from '../src/lib/mail/template.ts';
import {remoteConsentPdfInput,type RemoteConsentDocument} from '../src/modules/recognition/remote-consent-document.ts';
import {consentPdf} from '../src/modules/recognition/consent-pdf.ts';
import {PDFDocument} from 'pdf-lib';

test('both signature entry points accept pixels only and reject blank, malformed and oversized signatures',async()=>{
 const bytes=await sharp(Buffer.from('<svg width="600" height="260"><path d="M30 100L80 80L180 120L240 60" fill="none" stroke="black" stroke-width="3"/></svg>')).png().toBuffer();
 const normal=await normalizeConsentSignature('data:image/png;base64,'+bytes.toString('base64'));
 assert.match(normal,/^data:image\/png;base64,/);const meta=await sharp(Buffer.from(normal.slice(22),'base64')).metadata();assert.equal(meta.width,600);assert.equal(meta.height,260);
 for(const invalid of ['','data:image/svg+xml;base64,AAAA','data:image/png;base64,'+'A'.repeat(23000)])await assert.rejects(normalizeConsentSignature(invalid),/invalid_signature/);
 const blank=await sharp({create:{width:600,height:260,channels:4,background:'white'}}).png().toBuffer();await assert.rejects(normalizeConsentSignature('data:image/png;base64,'+blank.toString('base64')),/invalid_signature/);
});

test('browser-sized handwriting is losslessly compressed before storage with bounded input and dimensions',async()=>{
 const source=await sharp(Buffer.from('<svg width="600" height="260"><path d="M30 100L80 80L180 120L240 60L350 130L510 40" fill="none" stroke="#202a33" stroke-width="3"/></svg>')).png({compressionLevel:0}).toBuffer();
 const encoded='data:image/png;base64,'+source.toString('base64');
 // A real encoder with modest compression, not an artificially truncated image.
 const browserSized=await sharp(source).png({compressionLevel:1}).toBuffer();
 const padded=await sharp(browserSized).withMetadata({exif:{IFD0:{ImageDescription:'x'.repeat(30000)}}}).png().toBuffer();
 const input='data:image/png;base64,'+padded.toString('base64');
 assert.ok(input.length>22000);assert.ok(input.length<MAX_SIGNATURE_LENGTH);
 const result=await normalizeConsentSignature(input),bytes=Buffer.from(result.slice(22),'base64');
 assert.deepEqual(await sharp(bytes).raw().toBuffer(),await sharp(padded).raw().toBuffer());
 assert.ok(result.length<input.length);assert.ok(result.length<=MAX_SIGNATURE_LENGTH);
 await assert.rejects(normalizeConsentSignature(encoded),/signature_too_large/);
 const wide=await sharp(source).resize(601,260).png().toBuffer();await assert.rejects(normalizeConsentSignature('data:image/png;base64,'+wide.toString('base64')),/invalid_signature/);
});

test('remote consent emails are branded, escaped, personal and independent from administrative accounts',()=>{
 for(const locale of ['es','en','pt']){
  const token='a'.repeat(64),email=biometricInvitationTemplate(locale,`https://staging.gymindex.app/${locale}/consent#${token}`,'<Synthetic academy>','2026-11-01T12:00:00Z');
  assert.ok(email.html.includes('/images/email-signature.png'));assert.ok(email.html.includes('&lt;Synthetic academy&gt;'));assert.ok(!email.html.includes('<Synthetic academy>'));
  assert.ok(email.text.includes(`/consent#${token}`));assert.ok(!email.text.includes('/app/'));assert.ok(!email.text.includes('student_name'));assert.ok(!email.html.includes('<script'));
 }
});

test('remote PDF uses the frozen document and distinguishes pending signature from verified evidence',async()=>{
 const image=await sharp(Buffer.from('<svg width="600" height="260"><path d="M20 70L90 110L200 50" stroke="black" fill="none"/></svg>')).png().toBuffer();
 const data:RemoteConsentDocument={id:'synthetic-request',role:'guardian',status:'awaiting_review',signed_at:'2026-10-20T12:00:00Z',snapshot:{policy:{id:'synthetic-policy',version:1,locale:'es',controller_name:'Synthetic controller',controller_address:'Synthetic address 10',contact_email:'privacy@example.test',terms:'Frozen synthetic remote conditions, independent identity verification before biometric use.',evidence_months:12,validity_mode:'until_withdrawn'},student_name:'Synthetic child',student_birth_date:'2012-01-01',organization_name:'Synthetic academy',location_name:'Synthetic location',declaration:'Frozen explicit declaration.'},submission:{signer_name:'Synthetic guardian',identity_last4:'678Z',relationship:'Legal guardian',signature:'data:image/png;base64,'+image.toString('base64')}};
 const pending=remoteConsentPdfInput(data);assert.equal(pending.pendingReview,true);assert.equal(pending.declaration,data.snapshot.declaration);assert.equal(pending.record!.signature_method,'remote_pending');assert.equal(pending.record!.witness_name,'');assert.equal(pending.record!.record_hash,'');
 const bytes=await consentPdf(pending);assert.ok((await PDFDocument.load(bytes)).getPageCount()>=1);
 const verified=remoteConsentPdfInput({...data,record:{...pending.record!,record_hash:'a'.repeat(64),witness_name:'Synthetic verifier',snapshot:{signature_method:'remote_reviewed',verified_at:'2026-10-20T13:00:00Z',signer_relationship:'Legal guardian'}}});
 assert.equal(verified.pendingReview,false);assert.equal(verified.record!.signed_at,'2026-10-20T12:00:00Z');assert.equal(verified.record!.verified_at,'2026-10-20T13:00:00Z');assert.equal(verified.policy.terms,data.snapshot.policy.terms);assert.equal(verified.declaration,data.snapshot.declaration);
 assert.ok((await PDFDocument.load(await consentPdf(verified))).getPageCount()>=1);
});
