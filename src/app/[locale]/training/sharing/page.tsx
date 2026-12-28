import {notFound} from 'next/navigation';
import {ActionForm} from '@/components/private/action-form';
import {ContextFields} from '@/components/private/fields';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {requireUser} from '@/lib/auth/server';
import {ShareHistoryForm} from '@/components/private/share-history-form';
import {shareOptions,trainingHref} from '@/modules/student-account/navigation';
import {studentHome} from '@/modules/student-account/data';
import {studentAccountAction} from '@/modules/student-account/actions';
export default async function Page({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const {db}=await requireUser(locale,trainingHref(locale,'sharing')),home=await studentHome(db),t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const sources=[...home.academies,...home.archives];
 const available=shareOptions(home.academies,home.archives,home.shares);
 const name=(id:string)=>{const a=sources.find(a=>a.student_id===id);return a?`${a.academy}, ${a.location}`:'';};
 return <><div className="training-heading"><div><h1>{t('Tú decides qué compartir','You choose what to share','Decide o que partilhar')}</h1><p>{t('Tu historial es privado hasta que autorizas a otra academia.','Your history stays private until you authorise another academy.','O seu histórico é privado até autorizar outra academia.')}</p></div></div><div className="student-privacy-note"><h2>{t('Solo el historial deportivo','Sports history only','Apenas o histórico desportivo')}</h2><p>{t('Se podrán consultar deportes, cinturones, grados, fechas y profesores confirmados por la academia. No se comparten asistencias, cuotas, documentos de identidad, notas, fotos ni permisos biométricos.','Sports, belts, degrees, dates and instructors confirmed by the academy can be viewed. Attendance, fees, identity documents, notes, photos and biometric permissions are not shared.','Podem ser consultados desportos, cintos, graus, datas e professores confirmados pela academia. Não se partilham presenças, quotas, documentos de identificação, notas, fotos ou permissões biométricas.')}</p></div>
 <section className="student-share-list" aria-live="polite"><h2>{t('Permisos activos','Active permissions','Permissões ativas')}</h2>{!home.shares.length?<p>{t('No estás compartiendo tu historial con otras academias.','You are not sharing your history with other academies.','Não está a partilhar o histórico com outras academias.')}</p>:home.shares.map(s=><article className="student-academy-card" key={s.source+s.target}><h3>{name(s.source)}</h3><p>{t('Puede consultarlo','Visible to','Pode consultar')}: <strong>{name(s.target)}</strong></p><p>{t('Hasta el','Until','Até')} <time dateTime={s.expires}>{new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:'UTC'}).format(new Date(s.expires))} UTC</time></p><ActionForm locale={locale} action={studentAccountAction} label={t('Retirar permiso','Withdraw permission','Retirar permissão')}><ContextFields locale={locale} operation="unshare"/><input type="hidden" name="source" value={s.source}/><input type="hidden" name="target" value={s.target}/></ActionForm></article>)}</section>
 <section><h2>{t('Dar permiso a una academia','Give an academy permission','Dar permissão a uma academia')}</h2><p>{t('Elige el historial de origen y la academia que podrá consultarlo durante 30 días. Incluye los nuevos registros que se añadan durante ese plazo. Puedes retirarlo antes.','Choose the source history and the academy that can view it for 30 days. This includes new records added during that period. You can withdraw permission earlier.','Escolha o histórico de origem e a academia que o poderá consultar durante 30 dias. Inclui novos registos adicionados nesse prazo. Pode retirar a permissão antes.')}</p>
 {!available.length?<p className="app-notice">
  {home.shares.length?t('Ya tienes activos todos los permisos disponibles. Puedes retirarlos arriba.','All available permissions are active. You can withdraw them above.','Todas as permissões disponíveis estão ativas. Pode retirá-las acima.'):
   t('Vincula una ficha en otra academia para compartir tu historial con ella.','Link a profile at another academy to share your history with them.','Ligue uma ficha noutra academia para partilhar o seu histórico com ela.')}
 </p>:available.map(({source,targets})=><details className="app-details" key={source.student_id}>
  <summary>{t('Compartir el historial de','Share history from','Partilhar o histórico de')} {name(source.student_id)}</summary>
  <ShareHistoryForm key={targets.map(a=>a.student_id).join(',')} locale={locale} source={source.student_id}
   targets={targets.map(a=>({id:a.student_id,name:name(a.student_id)}))}/>
 </details>)}</section></>;
}
