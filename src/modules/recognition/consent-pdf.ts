import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {PDFDocument,rgb,type PDFFont} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {consentDeclaration,consentDuration} from './consent-text.ts';
import {documentText as tr,isDocumentLanguage,documentCountryName} from './consent-jurisdiction.ts';
import {remoteSigningTitle} from './remote-signing-addendum.ts';


export type ConsentPdfPolicy={id:string;version:number;locale:string;controller_name:string;controller_address:string;contact_email:string;terms:string;evidence_months:number;validity_mode?:string;country_code?:string|null;country_name?:string|null;supervisory_authority?:string|null;remote_signing_addendum?:string|null};
export type ConsentPdfInput={policy:ConsentPdfPolicy;studentName:string;birthDate?:string|null;organizationName:string;locationName:string;declaration?:string;pendingReview?:boolean;remoteSigning?:boolean;record?:{id:string;signer_name:string;signer_role:string;identity_last4:string;witness_name:string;signed_at:string;expires_at:string|null;valid_until?:string|null;signature:string;record_hash:string;revoked_at:string|null;signature_method?:string;verified_at?:string;signer_relationship?:string}};
let fonts:Promise<Buffer[]>|undefined;

export async function consentPdf(input:ConsentPdfInput){
 const locale=isDocumentLanguage(input.policy.locale)?input.policy.locale:'es',p=input.policy,record=input.record;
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
 const title=tr(locale,'Consentimiento de reconocimiento facial','Facial recognition consent','Consentimento de reconhecimento facial', "Einwilligung zur Gesichtserkennung","თანხმობა სახის ამოცნობაზე");
 document.setTitle(title);document.setAuthor(p.controller_name);document.setSubject(record?record.id:`policy:${p.id}`);document.setCreator('gymindex');
 paragraph('gymindex',14,blue);y-=8;paragraph(title,21);
 paragraph(input.pendingReview?tr(locale,'Firma recibida, pendiente de comprobación','Signature received, awaiting verification','Assinatura recebida, aguarda verificação','Unterschrift eingegangen, Prüfung ausstehend','ხელმოწერა მიღებულია, შემოწმების მოლოდინშია'):record?tr(locale,'Documento firmado','Signed document','Documento assinado', "Unterschriebenes Dokument","ხელმოწერილი დოკუმენტი"):tr(locale,'Documento pendiente de firma','Document awaiting signature','Documento por assinar', "Dokument zur Unterschrift","ხელმოსაწერი დოკუმენტი"),10,blue);
 page.drawLine({start:{x:margin,y:y+2},end:{x:pageWidth-margin,y:y+2},thickness:1,color:line});y-=18;
 label(tr(locale,'Alumno','Student','Aluno', "Mitglied","მოსწავლე"),input.studentName);
 if(input.birthDate)label(tr(locale,'Fecha de nacimiento','Date of birth','Data de nascimento', "Geburtsdatum","დაბადების თარიღი"),new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(input.birthDate+'T12:00:00Z')));
 label(tr(locale,'Equipo y sede','Team and location','Equipa e unidade', "Team und Standort","გუნდი და ფილიალი"),`${input.organizationName} / ${input.locationName}`);
 label(tr(locale,'Responsable del tratamiento','Data controller','Responsável pelo tratamento', "Verantwortlicher","დამუშავებისთვის პასუხისმგებელი პირი","Controlador dos dados"),p.controller_name);
 label(tr(locale,'Dirección','Address','Morada', "Anschrift","მისამართი","Endereço"),p.controller_address);
 label(tr(locale,'Contacto de privacidad y retirada del permiso','Privacy and withdrawal contact','Contacto de privacidade e retirada', "Kontakt für Datenschutz und Widerruf","კონტაქტი მონაცემთა დაცვისა და თანხმობის გაწვევისთვის","Contato de privacidade e revogação"),p.contact_email);
 if(p.country_code)label(tr(locale,'País de la sede','Location country','País da unidade','Standortland',"ფილიალის ქვეყანა"),p.country_code==='OTHER'?p.country_name||'':documentCountryName(locale,p.country_code));
 if(p.supervisory_authority)label(tr(locale,'Autoridad de protección de datos','Data protection authority','Autoridade de proteção de dados','Datenschutzaufsichtsbehörde',"მონაცემთა დაცვის ორგანო"),p.supervisory_authority);
 paragraph(`${tr(locale,'Versión','Version','Versão', "Version","ვერსია")} ${p.version}`,9,muted);
 for(const block of p.terms.split(/\n\s*\n/)){
  const [first,...rest]=block.trim().split('\n');
  if(/^\d+[.)]\s/.test(first)){section(first);if(rest.length)paragraph(rest.join('\n'));}
  else paragraph(block);
 }
 if(p.remote_signing_addendum&&(input.remoteSigning||record?.signature_method?.startsWith('remote'))){
  ensure(160);section(remoteSigningTitle(locale));for(const block of p.remote_signing_addendum.split(/\n\s*\n/))paragraph(block);
 }
 section(tr(locale,'Declaración de consentimiento','Consent declaration','Declaração de consentimento', "Einwilligungserklärung","თანხმობის განცხადება"));
 paragraph(input.declaration||consentDeclaration(locale));
 if(p.validity_mode!=='until_withdrawn')paragraph(consentDuration(locale,p.validity_mode,p.evidence_months).retention);
 if(record){
  ensure(255);section(tr(locale,'Firma y registro','Signature and record','Assinatura e registo', "Unterschrift und Nachweis","ხელმოწერა და ჩანაწერი","Assinatura e registro"));
  label(tr(locale,'Firmante','Signatory','Signatário', "Unterzeichnende Person","ხელმომწერი"),`${record.signer_name} (${record.signer_role==='guardian'?tr(locale,'representante legal','legal guardian','representante legal', "Gesetzliche Vertretung","კანონიერი წარმომადგენელი"):tr(locale,'alumno mayor de edad','adult student','aluno maior de idade', "Volljähriges Mitglied","სრულწლოვანი მოსწავლე")})`);
  label(input.pendingReview?tr(locale,'Últimos 4 caracteres declarados, pendientes de comprobar','Stated last 4 characters, awaiting verification','Últimos 4 caracteres declarados, por verificar','Angegebene letzte vier Zeichen, noch zu prüfen','მითითებული ბოლო 4 სიმბოლო, შესამოწმებელი'):tr(locale,'Últimos 4 caracteres del documento comprobado','Last 4 characters of the checked document','Últimos 4 caracteres do documento verificado', "Letzte vier Zeichen des geprüften Ausweises","შემოწმებული საბუთის ბოლო 4 სიმბოლო"),record.identity_last4);
  if(record.signature_method?.startsWith('remote')){
   paragraph(input.pendingReview?tr(locale,'Firma recibida, pendiente de comprobar identidad y representación. Este documento todavía no habilita el uso biométrico.','Signature received, awaiting identity and authority checks. This document does not yet enable biometric use.','Assinatura recebida, aguarda verificação de identidade e representação. Este documento ainda não ativa o uso biométrico.','Unterschrift eingegangen. Identität und Vertretungsbefugnis sind noch zu prüfen. Dieses Dokument erlaubt noch keine biometrische Nutzung.','ხელმოწერა მიღებულია. ვინაობა და წარმომადგენლობა ჯერ შესამოწმებელია. ეს დოკუმენტი ჯერ არ იძლევა ბიომეტრიული გამოყენების უფლებას.'):tr(locale,'Firma recogida a distancia y comprobada después por la academia. La fecha de comprobación es independiente de la fecha de firma.','Signed remotely and later verified by the academy. Verification and signature dates are separate.','Assinatura recolhida à distância e verificada depois pela academia. A data de verificação é independente da assinatura.','Aus der Ferne unterschrieben und anschließend von der Akademie geprüft. Prüf- und Unterschriftsdatum sind getrennt.','ხელმოწერილია დისტანციურად და მოგვიანებით შემოწმებულია აკადემიის მიერ. შემოწმებისა და ხელმოწერის თარიღები ცალკეა.'));
   if(record.signer_relationship)label(tr(locale,'Relación declarada con el alumno','Declared relationship to the student','Relação declarada com o aluno','Angegebene Beziehung zum Mitglied','მოსწავლესთან მითითებული კავშირი'),record.signer_relationship);
   if(record.witness_name)label(tr(locale,'Responsable de la comprobación','Person who verified','Responsável pela verificação','Prüfende Person','შემმოწმებელი პირი'),record.witness_name);
   if(record.verified_at)label(tr(locale,'Fecha de comprobación','Verification date','Data de verificação','Prüfdatum','შემოწმების თარიღი'),date(record.verified_at));
  }else label(tr(locale,'Responsable presente','Staff witness','Responsável presente', "Anwesende bezeugende Person","დამსწრე პასუხისმგებელი პირი"),record.witness_name);
  const image=await document.embedPng(record.signature),size=image.scaleToFit(260,115);ensure(size.height+24);
  page.drawImage(image,{x:margin,y:y-size.height,width:size.width,height:size.height});y-=size.height+12;
  label(tr(locale,'Fecha de firma','Signature date','Data da assinatura', "Datum der Unterschrift","ხელმოწერის თარიღი"),date(record.signed_at));
  if(p.validity_mode==='until_withdrawn'&&record.valid_until)label(tr(locale,'Fin de la vigencia del permiso','Consent validity ends','Fim da vigência do consentimento','Ende der Einwilligung','თანხმობის მოქმედების დასასრული'),date(record.valid_until));
  if(record.expires_at)label(tr(locale,'Conservación hasta','Retained until','Conservação até', "Aufbewahrung bis","შენახვის ბოლო თარიღი"),date(record.expires_at));
  if(record.revoked_at)label(tr(locale,'Permiso retirado o sustituido','Consent withdrawn or superseded','Consentimento retirado ou substituído', "Einwilligung widerrufen oder ersetzt","თანხმობა გაწვეულია ან შეცვლილია","Consentimento revogado ou substituído"),date(record.revoked_at));
  section(tr(locale,'Datos de comprobación','Evidence details','Dados de verificação', "Angaben zum Nachweis","მტკიცებულების მონაცემები"));
  paragraph(record.signature_method?.startsWith('remote')?tr(locale,'Firma electrónica recogida a distancia. No es una firma cualificada ni un sello de tiempo certificado. El registro distingue la firma de su comprobación posterior y no certifica validez jurídica.','Electronic signature collected remotely. It is not a qualified signature or certified timestamp. The record separates signing from later verification and does not certify legal validity.','Assinatura eletrónica recolhida à distância. Não é uma assinatura qualificada nem um selo temporal certificado. O registo distingue a assinatura da verificação posterior e não certifica validade jurídica.','Aus der Ferne erfasste elektronische Unterschrift. Keine qualifizierte Signatur und kein zertifizierter Zeitstempel. Der Nachweis trennt Unterschrift und spätere Prüfung und bestätigt keine rechtliche Gültigkeit.','დისტანციურად მიღებული ელექტრონული ხელმოწერა. ის არ არის კვალიფიციური ხელმოწერა ან სერტიფიცირებული დროის შტამპი. ჩანაწერი ხელმოწერასა და შემდგომ შემოწმებას ცალ-ცალკე ასახავს და სამართლებრივ ნამდვილობას არ ადასტურებს.'):tr(locale,'Firma electrónica recogida presencialmente. No es una firma cualificada ni un sello de tiempo certificado. La huella identifica el registro conservado en gymindex; no es una certificación de validez jurídica.','Electronic signature collected in person. It is not a qualified signature or certified timestamp. The fingerprint identifies the evidence stored in gymindex; it does not certify legal validity.','Assinatura eletrónica recolhida presencialmente. Não é uma assinatura qualificada nem um selo temporal certificado. A impressão identifica o registo conservado no gymindex; não certifica validade jurídica.', "Persönlich erfasste elektronische Unterschrift. Keine qualifizierte Signatur und kein zertifizierter Zeitstempel. Der Hashwert kennzeichnet den in gymindex gespeicherten Nachweis; er bestätigt keine rechtliche Gültigkeit.","ელექტრონული ხელმოწერა მიღებულია პირადი დასწრებით. ის არ არის კვალიფიციური ხელმოწერა ან სერტიფიცირებული დროის შტამპი. ჰეში განსაზღვრავს gymindex-ში შენახულ ჩანაწერს და არ ადასტურებს სამართლებრივ ნამდვილობას."),9,muted);
  label(tr(locale,'Identificador del documento','Document identifier','Identificador do documento', "Dokumentkennung","დოკუმენტის იდენტიფიკატორი"),record.id);
  if(record.record_hash)paragraph('SHA-256: '+record.record_hash,8,muted);
 }else{
  section(tr(locale,'Cómo firmar','How to sign','Como assinar', "So unterschreiben Sie","როგორ მოვაწეროთ ხელი"));
  paragraph(input.remoteSigning?tr(locale,'Después de leer, vuelve a la web y pulsa Continuar a la firma. Firma tú si eres el alumno adulto o su representante legal. La academia recibirá la firma y comprobará después la identidad y representación antes de habilitar el permiso. No necesitas crear una cuenta.','After reading, return to the website and select Continue to signature. Sign yourself if you are the adult student or their legal guardian. The academy will receive the signature and then check identity and authority before enabling consent. No account is needed.','Depois de ler, volte à página e selecione Continuar para a assinatura. Assine se for o aluno adulto ou representante legal. A academia receberá a assinatura e verificará identidade e representação antes de ativar o consentimento. Não precisa de conta.','Kehren Sie nach dem Lesen zur Webseite zurück und wählen Sie Weiter zur Unterschrift. Unterschreiben Sie selbst als volljähriges Mitglied oder gesetzliche Vertretung. Die Akademie prüft danach Identität und Vertretungsbefugnis vor der Freigabe. Ein Konto ist nicht erforderlich.','წაკითხვის შემდეგ დაბრუნდით ვებგვერდზე და გადადით ხელმოწერაზე. ხელი თავად მოაწერეთ, როგორც სრულწლოვანმა მოსწავლემ ან კანონიერმა წარმომადგენელმა. აკადემია ნებართვის გააქტიურებამდე შემდგომ შეამოწმებს ვინაობასა და წარმომადგენლობას. ანგარიში საჭირო არ არის.'):tr(locale,'Después de leer el documento, vuelve a gymindex y pulsa «Continuar a la firma». Comprueba la identidad con el responsable presente y dibuja la firma en la pantalla. Se generará una nueva copia con la fecha y la firma.','After reading, return to gymindex and select “Continue to signature”. Check identity with the staff witness and draw the signature on screen. A new copy will include the date and signature.','Depois de ler, volte ao gymindex e selecione «Continuar para a assinatura». Verifique a identidade com o responsável presente e desenhe a assinatura no ecrã. Será gerada uma nova cópia com a data e a assinatura.', "Kehren Sie nach dem Lesen zu gymindex zurück und wählen Sie „Weiter zur Unterschrift“. Lassen Sie Ihre Identität von der anwesenden bezeugenden Person prüfen und zeichnen Sie Ihre Unterschrift auf dem Bildschirm. Eine neue Kopie enthält Datum und Unterschrift.","წაკითხვის შემდეგ დაბრუნდით gymindex-ში და აირჩიეთ „ხელმოწერაზე გადასვლა“. დამსწრე პასუხისმგებელ პირთან გადაამოწმეთ ვინაობა და ეკრანზე დახატეთ ხელმოწერა. ახალ ასლში თარიღი და ხელმოწერა იქნება.","Depois de ler, volte ao gymindex e selecione “Continuar para a assinatura”. Verifique sua identidade com o responsável presente e desenhe a assinatura na tela. Uma nova cópia terá a data e a assinatura."));
 }
 const pages=document.getPages();for(const [index,value] of pages.entries()){
  page=value;page.drawLine({start:{x:margin,y:43},end:{x:pageWidth-margin,y:43},thickness:.5,color:line});
  draw(`gymindex / ${tr(locale,'Versión','Version','Versão', "Version","ვერსია")} ${p.version}`,margin,28,8,muted);
  const text=`${index+1} / ${pages.length}`;draw(text,pageWidth-margin-width(text,8),28,8,muted);
 }
 return document.save();
}
