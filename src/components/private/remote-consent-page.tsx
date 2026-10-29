'use client';
import {useEffect,useRef,useState} from 'react';
import {Download,CheckCircle2} from 'lucide-react';
import {ConsentFlow} from './consent-flow';
import {SignaturePad} from './signature-pad';
import {ActionForm,type FormState} from './action-form';
import {isDocumentLanguage,documentText} from '@/modules/recognition/consent-jurisdiction';
import {consentDeclaration} from '@/modules/recognition/consent-text';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

type RemoteView={id:string;role:'adult'|'guardian';status:string;studentName:string;academyName:string;locationName:string;language:string;contact:string;reference:string};
export function RemoteConsentPage({locale}:{locale:Locale}){
 const [view,setView]=useState<RemoteView>(),[error,setError]=useState(''),[busy,setBusy]=useState(true),started=useRef(false),reference=useRef<string>(''),version=useRef(0),openingToken=useRef('');
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt),language=view&&isDocumentLanguage(view.language)?view.language:locale;
 async function call(action:string,values:Record<string,unknown>={}){
  const current=version.current;setBusy(true);setError('');
  try{
   const response=await fetch('/api/consent-signature',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,reference:reference.current,...values}),signal:AbortSignal.timeout(20000)});
   const result=await response.json();if(current!==version.current)return null;
   if(!response.ok)throw Error(result.error==='signature_already_received'?t('Ya se ha recibido una firma. Pulsa Consultar estado antes de volver a enviarla.','A signature has already been received. Select Check status before sending again.','Já foi recebida uma assinatura. Selecione Consultar estado antes de enviar novamente.'):result.error==='signature_too_large'?t('La firma ocupa demasiado. Bórrala y vuelve a firmar sin repasar los trazos.','The signature is too large. Clear it and sign again without retracing the strokes.','A assinatura ocupa demasiado espaço. Limpe-a e assine de novo sem repetir os traços.'):result.error==='invalid_signature'?t('La firma está vacía o no se puede leer. Dibuja tu firma de nuevo.','The signature is empty or unreadable. Draw your signature again.','A assinatura está vazia ou ilegível. Desenhe a assinatura de novo.'):t('El enlace no está disponible. Puede haber caducado o cambiado el documento. Pide a la academia que revise la solicitud.','The link is unavailable. It may have expired or the document changed. Ask your academy to review the request.','A ligação não está disponível. Pode ter expirado ou o documento mudado. Peça à academia para rever o pedido.'));
   if(result.reference){reference.current=result.reference;try{sessionStorage.setItem('gymindex_consent_reference',result.reference);}catch{}}
   if(action==='open')openingToken.current='';
   if(result.document)setView({...result.document,reference:result.reference});if(result.withdrawn)setView(previous=>previous?{...previous,status:'withdrawn'}:previous);return result;
  }catch(e){if(current===version.current)setError(e instanceof Error&&e.name!=='TimeoutError'&&e.name!=='TypeError'?e.message:t('No hemos podido confirmar la operación. Conservamos los datos en esta página. Comprueba la conexión y vuelve a consultar el estado antes de reenviar.','We could not confirm the operation. Your entries remain on this page. Check the connection and current status before sending again.','Não foi possível confirmar a operação. Os dados mantêm-se nesta página. Verifique a ligação e o estado antes de reenviar.'));return null;}
  finally{if(current===version.current)setBusy(false);}
 }
 useEffect(()=>{
  const open=()=>{const token=window.location.hash.slice(1);if(!token)return;openingToken.current=token;version.current++;setView(undefined);history.replaceState(null,'',location.pathname);void call('open',{token});};
  if(!started.current){started.current=true;try{reference.current=sessionStorage.getItem('gymindex_consent_reference')||'';}catch{}queueMicrotask(()=>{if(location.hash)open();else void call('view');});}
  window.addEventListener('hashchange',open);return()=>window.removeEventListener('hashchange',open);
 // Opening a link is an explicit lifecycle event, separate from form state.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 const pdf=`/api/consent-signature?reference=${view?.reference||''}&download=1`;
 async function sign(_:FormState,form:FormData):Promise<FormState>{
  if(!navigator.onLine)return{error:t('Sin conexión. Vuelve a enviarlo cuando recuperes la conexión.','Offline. Send again when connected.','Sem ligação. Envie novamente quando recuperar a ligação.')};
  const result=await call('sign',{signer:String(form.get('signer')||''),identity:String(form.get('identity')||''),relationship:String(form.get('relationship')||''),signature:String(form.get('signature')||''),explicit:form.get('explicit')==='on',read:true});
  return result?{success:t('Firma recibida.','Signature received.','Assinatura recebida.')}:{error:t('No se ha confirmado la firma. Revisa el aviso y vuelve a consultar el estado.','Signature not confirmed. Check the notice and current status.','Assinatura não confirmada. Verifique o aviso e o estado atual.')};
 }
 return <main className="payer-page remote-consent-page"><div className="payer-brand">gymindex</div><article className="app-section" aria-busy={busy}>
  <h1>{t('Permiso de reconocimiento facial','Facial recognition consent','Consentimento de reconhecimento facial')}</h1>
  {error&&<div role="alert" className="app-alert"><p>{error}</p><button type="button" className="button button-outline" disabled={busy} onClick={()=>void(openingToken.current?call('open',{token:openingToken.current}):call('view'))}>{t('Consultar estado','Check status','Consultar estado')}</button></div>}
  {!view?busy&&<p role="status">{t('Abriendo documento…','Opening document…','A abrir o documento…')}</p>:<>
   <h2>{view.studentName}</h2><p>{view.academyName} / {view.locationName}</p>
   <p>{t('Es opcional. Si no autorizas, la academia puede registrar la asistencia manualmente sin penalización.','This is optional. If you do not consent, the academy can record attendance manually without penalty.','É facultativo. Se não autorizar, a academia pode registar presenças manualmente sem penalização.')}</p>
   {view.status==='sent'?<ConsentFlow key={view.id} locale={locale} policyLocale={language} id={view.id} policyId="" studentId="" studentName={view.studentName} minor={view.role==='guardian'} documentUrl={pdf} remoteSigning={<ActionForm action={sign} locale={locale} label={documentText(language,'Firmar y enviar a la academia','Sign and send to the academy','Assinar e enviar à academia','Unterschreiben und an die Akademie senden','ხელმოწერა და აკადემიაში გაგზავნა')}>
    <h3>{documentText(language,'Quién firma','Who is signing','Quem assina','Wer unterschreibt','ვინ აწერს ხელს')}</h3>
    <p>{view.role==='guardian'?documentText(language,'Firma solo si eres su representante legal. La academia comprobará esa representación antes de habilitar el permiso.','Sign only if you are their legal guardian. The academy will verify your authority before enabling consent.','Assine apenas se for o representante legal. A academia verificará essa representação antes de ativar o consentimento.','Unterschreiben Sie nur als gesetzliche Vertretung. Die Akademie prüft Ihre Befugnis vor der Freigabe.','ხელი მოაწერეთ მხოლოდ როგორც კანონიერმა წარმომადგენელმა. აკადემია უფლებამოსილებას ნებართვის გააქტიურებამდე შეამოწმებს.'):documentText(language,'Debe firmar el alumno adulto de esta ficha.','The adult student in this profile must sign.','Deve assinar o aluno adulto desta ficha.','Das volljährige Mitglied dieses Profils muss unterschreiben.','ხელი ამ პროფილის სრულწლოვანმა მოსწავლემ უნდა მოაწეროს.')}</p>
    <label>{documentText(language,'Tu nombre completo','Your full name','O seu nome completo','Ihr vollständiger Name','თქვენი სრული სახელი')}<input name="signer" required minLength={2} maxLength={160} defaultValue={view.role==='adult'?view.studentName:''} readOnly={view.role==='adult'} autoComplete="name"/></label>
    {view.role==='guardian'&&<label>{documentText(language,'Relación legal con el alumno','Legal relationship to the student','Relação legal com o aluno','Gesetzliche Beziehung zum Mitglied','მოსწავლესთან სამართლებრივი კავშირი')}<input name="relationship" required minLength={2} maxLength={80}/></label>}
    <label>{documentText(language,'Últimos 4 caracteres de tu documento, incluida la letra','Last 4 characters of your ID, including any letter','Últimos 4 caracteres do documento, incluindo a letra','Letzte vier Zeichen Ihres Ausweises, einschließlich Buchstaben','თქვენი საბუთის ბოლო 4 სიმბოლო, ასოების ჩათვლით')}<input name="identity" required pattern="[A-Za-z0-9]{4}" minLength={4} maxLength={4} autoComplete="off"/></label>
    <label className="consent-check"><input name="explicit" type="checkbox" required/>{consentDeclaration(language)}</label><SignaturePad locale={language}/>
   </ActionForm>}/>:<div role="status" className="app-notice"><CheckCircle2 size={22} aria-hidden/><p>{view.status==='withdrawn'?t('Permiso retirado. La asistencia manual sigue disponible.','Consent withdrawn. Manual attendance remains available.','Consentimento retirado. O registo manual continua disponível.'):view.status==='approved'?t('La academia ha comprobado la firma y registrado el permiso.','The academy verified the signature and recorded consent.','A academia verificou a assinatura e registou o consentimento.'):t('Firma recibida. La academia debe comprobar la identidad y representación antes de utilizar el reconocimiento. No necesitas firmar de nuevo.','Signature received. The academy must verify identity and authority before using recognition. You do not need to sign again.','Assinatura recebida. A academia deve verificar identidade e representação antes de usar o reconhecimento. Não precisa de assinar novamente.')}</p></div>}
   {view.status!=='sent'&&view.status!=='withdrawn'&&<a className="button button-outline" href={pdf}><Download size={18} aria-hidden/>{t('Descargar tu documento','Download your document','Descarregar o documento')}</a>}
   {view.status!=='withdrawn'&&<details className="app-details"><summary>{view.status==='sent'?t('No quiero autorizar','I do not want to consent','Não quero autorizar'):t('Retirar mi permiso','Withdraw my consent','Retirar o meu consentimento')}</summary><p>{t('Se detendrá el uso biométrico. Los registros de asistencia y la conservación del justificante se gestionan por separado.','Biometric use will stop. Attendance records and evidence retention are managed separately.','O uso biométrico será interrompido. Os registos de presença e a conservação da prova são geridos separadamente.')}</p><button type="button" className="button button-outline" disabled={busy} onClick={()=>void call('withdraw')}>{t('Confirmar retirada','Confirm withdrawal','Confirmar retirada')}</button></details>}
   <p className="field-hint">{t('Para dudas o retirar el permiso cuando caduque el enlace, contacta con tu academia:','For questions or withdrawal after this link expires, contact your academy:','Para dúvidas ou retirar o consentimento após a ligação expirar, contacte a academia:')} <a href={`mailto:${view.contact}`}>{view.contact}</a></p>
  </>}
 </article></main>;
}
