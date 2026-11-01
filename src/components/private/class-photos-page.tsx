import {notFound} from 'next/navigation';
import {Camera,CalendarDays} from 'lucide-react';
import Link from './academy-link';
import {Heading,LocationRequired,type PageProps} from './academy-pages';
import {PrivateFiles} from './private-files';
import {SessionPhoto} from './session-photo';
import {checked,type Session} from '@/modules/core/data';
import {privateCopy,tr} from '@/content/private-app';
import {facialConfig} from '@/modules/recognition/config';
import {uuid} from '@/lib/auth/api';

export async function ClassPhotosPage({locale,context,query}:PageProps){
 const {db,org,locations,writable}=context,t=privateCopy[locale],base=`/${locale}/app/o/${org.slug}`;
 const title=tr(locale,'Fotos de clase','Class photos','Fotografias de aula');
 if(!locations.length)return <LocationRequired locale={locale} context={context} title={title}/>;
 const sessionId=query.session;
 if(sessionId&&!uuid(sessionId))notFound();
 const view=query.view==='all'?'all':'pending',page=Math.max(0,Math.min(10000,Math.floor(Number(query.page)||0)));
 const params=(values:Record<string,string>)=>'?'+new URLSearchParams({...(query.location?{location:query.location}:{}),...(query.q?{q:query.q}:{}),...(query.page?{page:query.page}:{}),view,...values});
 let request=db.from('class_sessions').select('*',{count:'exact'}).eq('organization_id',org.id).in('location_id',query.location?[query.location]:locations.map(l=>l.id));
 if(sessionId)request=request.eq('id',sessionId);
 else if(view==='pending')request=request.eq('photo_status','pending').eq('status','scheduled').lte('starts_at',new Date().toISOString());
 if(!sessionId&&query.q)request=request.ilike('title','%'+query.q.slice(0,80).replace(/[%_]/g,'')+'%');
 const response=await request.order('starts_at',{ascending:view==='all'}).order('id').range(sessionId?0:page*20,sessionId?0:page*20+19).returns<Session[]>();
 const sessions=checked(response),session=sessionId?sessions[0]:undefined;
 if(sessionId&&!session)notFound();
 if(session)return <>
  <Link className="photo-back-link" href={params({})}>{tr(locale,'Volver a fotos de clase','Back to class photos','Voltar às fotografias de aula')}</Link>
  <Heading title={session.title} subtitle={`${locations.find(l=>l.id===session.location_id)?.name} / ${new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone:locations.find(l=>l.id===session.location_id)?.timezone||org.timezone}).format(new Date(session.starts_at))}`}/>
  <PrivateFiles locale={locale} context={context} sessionId={session.id} locationId={session.location_id} cancelled={session.status==='cancelled'} attendanceHref={base+'/classes/'+session.id+'#attendance'}/>
  <details className="photo-other-options"><summary>{tr(locale,'Otras opciones de esta clase','Other class options','Outras opções desta aula')}</summary><SessionPhoto locale={locale} session={session} writable={writable} zone={locations.find(l=>l.id===session.location_id)?.timezone||org.timezone} attendanceHref={base+'/classes/'+session.id+'#attendance'}/></details>
 </>;
 return <><Heading title={title} subtitle={tr(locale,'Elige la clase, haz la foto y revisa quién ha venido.','Choose a class, take a photo and check who attended.','Escolha a aula, tire a fotografia e confirme quem esteve presente.')}><Link className="button button-outline" href={base+'/classes?view=sessions'}><CalendarDays size={18} aria-hidden/>{writable?tr(locale,'Pasar lista','Take attendance','Registar presenças'):tr(locale,'Consultar clases','View classes','Consultar aulas')}</Link></Heading>
 <Link className="photo-permissions-link" href={base+'/recognition#consent-policies'}>{tr(locale,'Permisos y reconocimiento','Consent and recognition','Consentimentos e reconhecimento')}</Link>
 {!facialConfig()&&<p className="photo-availability">{tr(locale,'Guarda la foto y pasa lista. El reconocimiento automático aún no está activado.','Save the photo and take attendance. Automatic recognition is not enabled yet.','Guarde a fotografia e registe presenças. O reconhecimento automático ainda não está ativo.')}</p>}
 <nav className="app-tab-links" aria-label={title}><Link href={params({view:'pending',page:'0'})} aria-current={view==='pending'?'page':undefined}>{tr(locale,'Fotos pendientes','Pending photos','Fotografias pendentes')}</Link><Link href={params({view:'all',page:'0'})} aria-current={view==='all'?'page':undefined}>{tr(locale,'Buscar una clase','Find a class','Procurar uma aula')}</Link></nav>
 {view==='all'&&<p className="field-hint">{tr(locale,'De más antiguas a más recientes. Busca por nombre o sede para acotar la lista.','Oldest first. Search by name or location to narrow the list.','Da mais antiga à mais recente. Pesquise por nome ou local para filtrar a lista.')}</p>}{view==='all'&&<form className="filter-form photo-search"><input type="hidden" name="view" value={view}/><label>{tr(locale,'Nombre de la clase','Class name','Nome da aula')}<input type="search" name="q" defaultValue={query.q} maxLength={80}/></label><label>{t.location}<select name="location" defaultValue={query.location||''}><option value="">{t.allLocations}</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label><button className="button button-outline">{tr(locale,'Buscar','Search','Procurar')}</button></form>}
 {sessions.length?<ul className="photo-class-list">{sessions.map(s=><li key={s.id}><div className="photo-class-icon"><Camera size={24} aria-hidden/></div><div><h2>{s.title}</h2><p>{locations.find(l=>l.id===s.location_id)?.name}</p><p>{new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone:locations.find(l=>l.id===s.location_id)?.timezone||org.timezone}).format(new Date(s.starts_at))}</p><span className={'status-pill '+(s.photo_status==='uploaded'?'good':'')}>{s.status==='cancelled'?t.cancelled:s.photo_status==='uploaded'?tr(locale,'Foto recibida','Photo received','Fotografia recebida'):s.photo_status==='manual'?tr(locale,'Lista manual completada','Manual register completed','Lista manual concluída'):s.photo_status==='skipped'?tr(locale,'Sin foto','No photo','Sem fotografia'):tr(locale,'Foto pendiente','Photo pending','Fotografia pendente')}</span></div><Link className={'button '+(s.photo_status==='pending'&&s.status!=='cancelled'?'button-blue':'button-outline')} href={params({session:s.id})}>{s.photo_status==='pending'&&s.status!=='cancelled'&&writable?tr(locale,'Tomar o subir foto','Take or upload a photo','Tirar ou carregar fotografia'):tr(locale,'Ver clase y fotos','View class and photos','Ver aula e fotografias')}</Link></li>)}</ul>:<section className="operation-empty"><Camera size={32} aria-hidden/><h2>{query.q?tr(locale,'No encontramos esa clase','No matching class','Não encontrámos essa aula'):view==='pending'?tr(locale,'No hay fotos pendientes','No pending photos','Não há fotografias pendentes'):tr(locale,'Todavía no hay clases','No classes yet','Ainda não há aulas')}</h2><p>{view==='pending'?tr(locale,'Aquí aparecerán las clases que hayan comenzado y aún no tengan foto. También puedes buscar una clase anterior.','Classes appear here once they start if a photo is still pending. You can also find a previous class.','As aulas aparecem aqui depois de começarem, se a fotografia ainda estiver pendente. Também pode procurar uma aula anterior.'):tr(locale,'Revisa la búsqueda o prepara tus clases en Horario semanal.','Check your search or set up your classes in Weekly timetable.','Reveja a pesquisa ou prepare as aulas em Horário semanal.')}</p><Link className="button button-outline" href={view==='pending'?params({view:'all',page:'0'}):base+'/classes?view=week'}>{view==='pending'?tr(locale,'Buscar una clase','Find a class','Procurar uma aula'):tr(locale,'Configurar horario semanal','Set up weekly timetable','Configurar horário semanal')}</Link></section>}
 <nav className="pagination" aria-label={tr(locale,'Páginas de clases','Class pages','Páginas de aulas')}>{page>0&&<Link href={params({page:String(page-1),q:query.q||''})}>{t.back}</Link>}{(response.count||0)>(page+1)*20&&<Link href={params({page:String(page+1),q:query.q||''})}>{t.next}</Link>}</nav>
 </>;
}
