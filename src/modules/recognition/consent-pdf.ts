import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {PDFDocument,rgb,type PDFFont} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {consentDeclaration} from './consent-text.ts';
import {tr} from '../../content/private-app.ts';
import {isLocale} from '../../content/public-site.ts';

export type ConsentPdfPolicy={id:string;version:number;locale:string;controller_name:string;controller_address:string;contact_email:string;terms:string;evidence_months:number};
export type ConsentPdfInput={policy:ConsentPdfPolicy;studentName:string;birthDate?:string|null;organizationName:string;locationName:string;declaration?:string;record?:{id:string;signer_name:string;signer_role:string;identity_last4:string;witness_name:string;signed_at:string;expires_at:string;signature:string;record_hash:string;revoked_at:string|null}};
let fonts:Promise<Buffer[]>|undefined;

export async function consentPdf(input:ConsentPdfInput){
 const locale=isLocale(input.policy.locale)?input.policy.locale:'es',p=input.policy,record=input.record;
 const document=await PDFDocument.create();document.registerFontkit(fontkit);
 fonts??=Promise.all(['NotoSans-Regular.ttf','NotoSansGeorgian-Regular.ttf'].map(name=>readFile(join(process.cwd(),'src/assets/fonts',name))));
 const embedded=await Promise.all((await fonts).map(bytes=>document.embedFont(bytes,{subset:true})));
 const alphabets=embedded.map(f=>new Set(f.getCharacterSet()));
 const fontFor=(character:string)=>{const i=alphabets.findIndex(set=>set.has(character.codePointAt(0)!));if(i<0)throw new Error('unsupported_document_character');return embedded[i];};
 const runs=(text:string)=>{const result:{font:PDFFont;text:string}[]=[];for(const character of text){const font=fontFor(character),last=result.at(-1);if(last?.font===font)last.text+=character;else result.push({font,text:character});}return result;};
 const width=(text:string,size:number)=>runs(text).reduce((n,r)=>n+r.font.widthOfTextAtSize(r.text,size),0);
 const blue=rgb(.16,.25,.73),ink=rgb(.12,.16,.21),muted=rgb(.36,.41,.47),line=rgb(.85,.88,.92),margin=50,pageWidth=595.28,pageHeight=841.89,maxWidth=pageWidth-2*margin;
 let page=document.addPage([pageWidth,pageHeight]),y=pageHeight-60;
 const draw=(text:string,x:number,at:number,size:number,color=ink)=>{for(const r of runs(text)){page.drawText(r.text,{x,y:at,size,font:r.font,color});x+=r.font.widthOfTextAtSize(r.text,size);}};
 const newPage=()=>{page=document.addPage([pageWidth,pageHeight]);y=pageHeight-58;};
 const ensure=(height:number)=>{if(y-height<64)newPage();};
 const wrap=(text:string,size:number)=>{const lines:string[]=[];let current='';for(const word of text.split(/\s+/).filter(Boolean)){
  const next=current?`${current} ${word}`:word;
  if(width(next,size)<=maxWidth){current=next;continue;}
  if(current)lines.push(current);current='';
  for(const char of word){if(width(current+char,size)>maxWidth){lines.push(current);current='';}current+=char;}
 }if(current)lines.push(current);return lines;};
 const paragraph=(text:string,size=10.5,color=ink)=>{const lines=wrap(text.replace(/[\u0000-\u001f]/g,' '),size);for(const value of lines){ensure(size*1.55);draw(value,margin,y,size,color);y-=size*1.55;}y-=9;};
 const label=(name:string,value:string)=>{ensure(42);paragraph(name,9,muted);y+=6;paragraph(value,10.5);};
 const section=(text:string)=>{ensure(68);y-=10;paragraph(text,13,blue);};
 const date=(value:string)=>new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:'UTC'}).format(new Date(value))+' UTC';
 const title=tr(locale,'Consentimiento de reconocimiento facial','Facial recognition consent','Consentimento de reconhecimento facial');
 document.setTitle(title);document.setAuthor(p.controller_name);document.setSubject(record?record.id:`policy:${p.id}`);document.setCreator('gymindex');
 paragraph('gymindex',14,blue);y-=8;paragraph(title,21);
 paragraph(record?tr(locale,'Documento firmado','Signed document','Documento assinado'):tr(locale,'Documento pendiente de firma','Document awaiting signature','Documento por assinar'),10,blue);
 page.drawLine({start:{x:margin,y:y+2},end:{x:pageWidth-margin,y:y+2},thickness:1,color:line});y-=18;
 label(tr(locale,'Alumno','Student','Aluno'),input.studentName);
 if(input.birthDate)label(tr(locale,'Fecha de nacimiento','Date of birth','Data de nascimento'),new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(input.birthDate+'T12:00:00Z')));
 label(tr(locale,'Equipo y sede','Team and location','Equipa e unidade'),`${input.organizationName} / ${input.locationName}`);
 label(tr(locale,'Responsable del tratamiento','Data controller','Responsável pelo tratamento'),p.controller_name);
 label(tr(locale,'Dirección','Address','Morada'),p.controller_address);
 label(tr(locale,'Contacto de privacidad y retirada del permiso','Privacy and withdrawal contact','Contacto de privacidade e retirada'),p.contact_email);
 paragraph(`${tr(locale,'Versión','Version','Versão')} ${p.version}`,9,muted);
 for(const block of p.terms.split(/\n\s*\n/)){
  const [first,...rest]=block.trim().split('\n');
  if(/^\d+[.)]\s/.test(first)){section(first);if(rest.length)paragraph(rest.join('\n'));}
  else paragraph(block);
 }
 section(tr(locale,'Declaración de consentimiento','Consent declaration','Declaração de consentimento'));
 paragraph(input.declaration||consentDeclaration(locale));
 paragraph(tr(locale,`Este justificante se conserva ${p.evidence_months} meses desde la firma. Al finalizar, se elimina y el permiso caduca.`,`This evidence is retained for ${p.evidence_months} months after signing. It is then deleted and consent expires.`,`Este comprovativo é conservado durante ${p.evidence_months} meses após a assinatura. No final é eliminado e o consentimento caduca.`));
 if(record){
  ensure(255);section(tr(locale,'Firma y registro','Signature and record','Assinatura e registo'));
  label(tr(locale,'Firmante','Signatory','Signatário'),`${record.signer_name} (${record.signer_role==='guardian'?tr(locale,'representante legal','legal guardian','representante legal'):tr(locale,'alumno mayor de edad','adult student','aluno maior de idade')})`);
  label(tr(locale,'Últimos 4 caracteres del documento comprobado','Last 4 characters of the checked document','Últimos 4 caracteres do documento verificado'),record.identity_last4);
  label(tr(locale,'Responsable presente','Staff witness','Responsável presente'),record.witness_name);
  const image=await document.embedPng(record.signature),size=image.scaleToFit(260,115);ensure(size.height+24);
  page.drawImage(image,{x:margin,y:y-size.height,width:size.width,height:size.height});y-=size.height+12;
  label(tr(locale,'Fecha de firma','Signature date','Data da assinatura'),date(record.signed_at));
  label(tr(locale,'Conservación hasta','Retained until','Conservação até'),date(record.expires_at));
  if(record.revoked_at)label(tr(locale,'Permiso retirado o sustituido','Consent withdrawn or superseded','Consentimento retirado ou substituído'),date(record.revoked_at));
  section(tr(locale,'Datos de comprobación','Evidence details','Dados de verificação'));
  paragraph(tr(locale,'Firma electrónica recogida presencialmente. No es una firma cualificada ni un sello de tiempo certificado. La huella identifica el registro conservado en gymindex; no es una certificación de validez jurídica.','Electronic signature collected in person. It is not a qualified signature or certified timestamp. The fingerprint identifies the evidence stored in gymindex; it does not certify legal validity.','Assinatura eletrónica recolhida presencialmente. Não é uma assinatura qualificada nem um selo temporal certificado. A impressão identifica o registo conservado no gymindex; não certifica validade jurídica.'),9,muted);
  label(tr(locale,'Identificador del documento','Document identifier','Identificador do documento'),record.id);
  paragraph('SHA-256: '+record.record_hash,8,muted);
 }else{
  section(tr(locale,'Cómo firmar','How to sign','Como assinar'));
  paragraph(tr(locale,'Después de leer el documento, vuelve a gymindex y pulsa «Continuar a la firma». Comprueba la identidad con el responsable presente y dibuja la firma en la pantalla. Se generará una nueva copia con la fecha y la firma.','After reading, return to gymindex and select “Continue to signature”. Check identity with the staff witness and draw the signature on screen. A new copy will include the date and signature.','Depois de ler, volte ao gymindex e selecione «Continuar para a assinatura». Verifique a identidade com o responsável presente e desenhe a assinatura no ecrã. Será gerada uma nova cópia com a data e a assinatura.'));
 }
 const pages=document.getPages();for(const [index,value] of pages.entries()){
  page=value;page.drawLine({start:{x:margin,y:43},end:{x:pageWidth-margin,y:43},thickness:.5,color:line});
  draw(`gymindex / ${tr(locale,'Versión','Version','Versão')} ${p.version}`,margin,28,8,muted);
  const text=`${index+1} / ${pages.length}`;draw(text,pageWidth-margin-width(text,8),28,8,muted);
 }
 return document.save();
}
