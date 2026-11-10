import {StudentAccess} from './student-access';
import Form from 'next/form';
import {Fragment} from 'react';
import {GradeAttestation} from './grade-attestation';
import '@/styles/student-account.css';
import {storageConfigured} from '@/lib/storage/runtime';
import {Belt} from './belt';
import {BeltFields} from './belt-fields';
import {BjjPromotion} from './bjj-promotion';
import {beltName,degreeText,isBjj} from '@/lib/belts';
import {notFound} from 'next/navigation';
import {ChevronRight,Plus,Search,UserRound,Clock3,ArrowUpDown,ChevronUp,ChevronDown} from 'lucide-react';
import Link from './academy-link';
import {Heading,LocationRequired,type PageProps} from './academy-pages';
import {ActionForm} from './action-form';
import {ContextFields,LocationField} from './fields';
import {StudentCreate,StudentCreateButton,StudentCreateForm} from './student-create';
import {StudentRemoval} from './student-removal';
import {StudentSort} from './student-sort';
import {StudentImport} from './student-import';
import {StudentFaceEnrollment} from './student-face-enrollment';
import {StudentPhoto,StudentPhotoEditor} from './student-photo';
import {StudentBilling,AccessBadge} from './student-billing';
import {BiometricConsent} from './biometric-consent';
import {coreAction} from '@/modules/core/actions';
import {studentDisciplineAction} from '@/modules/core/student-actions';
import {checked,type Student} from '@/modules/core/data';
import {privateCopy,tr} from '@/content/private-app';
import {studentListSearch} from '@/lib/academy-view';
import {trainingHours} from '@/lib/student-progress';
import '@/styles/students.css';

export async function Students(props:PageProps){
 const {locale,context,query,id}=props,{db,org,locations,member,writable}=context,t=privateCopy[locale],base=`/${locale}/app/o/${org.slug}`,editable=member.role!=='instructor'&&writable;
 if(!locations.length&&!id)return <LocationRequired locale={locale} context={context} title={t.students}/>;
 const listSearch=studentListSearch(id?(query.list??{location:query.location||''}):query);
 const listHref=base+'/students'+(listSearch?'?'+listSearch:'');
 const profileHref=(studentId:string)=>base+'/students/'+studentId+'?'+new URLSearchParams({...((query.location)?{location:query.location}:{}),list:listSearch});
 const back=<Link className="back-link" preserveLocation={false} href={listHref}>{tr(locale,'Volver a alumnos','Back to students','Voltar aos alunos')}</Link>;
 if(id==='import'){
  if(member.role==='instructor')notFound();
  return <><Heading title={tr(locale,'Importar alumnos','Import students','Importar alunos')}/>{writable?<StudentImport key={query.location||'all'} locale={locale} slug={org.slug} locations={locations.map(l=>({id:l.id,name:l.name}))} disciplines={org.disciplines} location={query.location}/>:<p className="app-notice">{t.expired}</p>}{back}</>;
 }
 const page=id?0:Math.max(0,Math.min(Math.floor(Number(query.page)||0),10000)),status=['active','inactive'].includes(query.status||'')?query.status:'',sort=['name','sports','location','status'].includes(query.sort||'')?query.sort!:'name',direction=query.direction==='desc'?'desc':'asc';
 let request=db.from('students').select('*',{count:'exact'}).eq('organization_id',org.id);
 if(query.location)request=request.eq('location_id',query.location);
 const directory=id?null:checked(await db.rpc('student_directory',{p_org:org.id,p_location:query.location||null,p_query:query.q||'',p_status:status,p_discipline:query.discipline||'',p_sort:sort,p_desc:direction==='desc',p_page:page})) as unknown as {students:Student[];total:number};
 const response=id?await request.eq('id',id).returns<Student[]>():{data:directory!.students,count:directory!.total,error:null},students=checked(response),student=id?students[0]:undefined;
 if(id&&!student)notFound();
 const sportsRequest=students.length?db.from('student_disciplines').select('*').in('student_id',students.map(s=>s.id)).order('discipline').then(checked):Promise.resolve([]);
 const gradesRequest=student?sportsRequest.then(async disciplines=>disciplines.length?checked(await db.from('student_grade_history')
  .select('id,grade,degrees,effective_on,discipline_id').eq('organization_id',org.id).in('discipline_id',disciplines.map(d=>d.id))
  .order('recorded_at',{ascending:false}).order('id',{ascending:false}).limit(30)):[]):Promise.resolve([]);
 const [access,sports,profileResult,progress,history,grades,confirmations]=await Promise.all([
  students.length?db.rpc('student_access_status',{p_org:org.id,p_students:students.map(s=>s.id)}).then(checked):Promise.resolve([]),
  sportsRequest,
  student&&member.role!=='instructor'?db.from('student_profiles').select('birth_date,identity_number').eq('student_id',student.id).maybeSingle():Promise.resolve({data:null,error:null}),
  student?db.rpc('student_progress',{p_student:student.id}).then(checked):Promise.resolve([]),
  student?db.rpc('student_attendance_history',{p_student:student.id}).then(checked):Promise.resolve([]),
  gradesRequest,
  student?db.rpc('student_grade_confirmation',{p_student:student.id}).then(checked):Promise.resolve([]),
 ]);
 if(profileResult.error)throw new Error('student_profile_unavailable');const profile=profileResult.data;
 const date=(d:string)=>new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
 const filters=(patch:Record<string,string|undefined>)=>{const params=new URLSearchParams();for(const [key,value] of Object.entries({...Object.fromEntries(new URLSearchParams(listSearch)),...patch}))if(value&&key!=='page')params.set(key,value);return `${base}/students?${params}`;};
 const unused=org.disciplines.filter(d=>!sports.some(s=>s.discipline===d));
 const previous=progress.filter(d=>!d.active);
 const studentFields=<><ContextFields locale={locale} org={org.id} operation="student" id={student?.id||crypto.randomUUID()}/>{!student&&<><input type="hidden" name="open" value="true"/><input type="hidden" name="list" value={listSearch}/></>}<label>{tr(locale,'Nombre y apellidos','Full name','Nome completo')}<input name="name" required minLength={2} maxLength={120} autoComplete="off" defaultValue={student?.name}/></label>
   {student?<><input type="hidden" name="location_id" value={student.location_id}/><input type="hidden" name="discipline" value={student.discipline}/><input type="hidden" name="grade" value={student.grade}/></>:<><LocationField locale={locale} locations={locations} value={query.location}/><BeltFields locale={locale} discipline={org.disciplines.includes(query.discipline||'')?query.discipline:undefined} disciplines={org.disciplines} first/></>}
   {student&&<div className="form-row"><label>{tr(locale,'Fecha de nacimiento (opcional)','Date of birth (optional)','Data de nascimento (facultativa)')}<input type="date" name="birth_date" min="1900-01-01" defaultValue={profile?.birth_date||''} autoComplete="off"/></label><label>{tr(locale,'DNI, NIE o pasaporte (opcional)','National ID or passport (optional)','Documento de identificação (facultativo)')}<input name="identity_number" maxLength={32} defaultValue={profile?.identity_number||''} autoComplete="off" spellCheck={false}/></label></div>}
   <p className="field-hint">{tr(locale,'Guarda solo los datos necesarios para gestionar la matrícula. El documento y la fecha de nacimiento no aparecen en la lista ni se muestran a los profesores. No subas una foto del DNI.','Keep only details needed to manage enrolment. ID and date of birth are hidden from the list and instructors. Do not upload an ID photograph.','Guarde apenas os dados necessários para gerir a inscrição. O documento e a data de nascimento não aparecem na lista nem são mostrados aos professores. Não carregue uma fotografia do documento.')}</p>
   {student&&<label>{t.status}<select name="active" defaultValue={String(student.active)}><option value="true">{t.active}</option><option value="false">{t.inactive}</option></select></label>}
  </>;
 const editor=<section id="new" className="app-editor student-details-editor"><h2>{student?tr(locale,'Datos personales','Personal details','Dados pessoais'):t.addStudent}</h2>{student?<ActionForm action={coreAction} label={t.save} locale={locale}>{studentFields}</ActionForm>:<StudentCreateForm locale={locale}>{studentFields}</StudentCreateForm>}</section>;
 const content=<div className="students-page">
  {student&&back}
  <Heading title={student?.name||t.students} subtitle={student?locations.find(l=>l.id===student.location_id)?.name:response.count===1?tr(locale,'1 alumno en esta selección','1 student in this selection','1 aluno nesta seleção'):tr(locale,`${response.count??0} alumnos en esta selección`,`${response.count??0} students in this selection`,`${response.count??0} alunos nesta seleção`)}>
   {editable&&!student&&<div className="overview-heading-actions"><Link className="button button-outline" href={`${base}/students/import?${new URLSearchParams({list:listSearch})}`}>{tr(locale,'Importar CSV','Import CSV','Importar CSV')}</Link><StudentCreateButton locale={locale}/></div>}
   {student&&<span className={`status-pill ${student.active?'good':''}`}>{student.active?t.active:t.inactive}</span>}
  </Heading>
  {student&&['sent','queued','linked'].includes(query.invitation||'')&&<p role="status" className="form-message success">{query.invitation==='linked'?tr(locale,'Alumno guardado y cuenta vinculada.','Student saved and account linked.','Aluno guardado e conta associada.'):query.invitation==='sent'?tr(locale,'Alumno guardado. Invitación enviada a su correo.','Student saved. Invitation sent to their email.','Aluno guardado. Convite enviado para o email.'):tr(locale,'Alumno guardado. Su invitación está pendiente de envío.','Student saved. Their invitation is awaiting delivery.','Aluno guardado. O convite aguarda envio.')}</p>}
  {!student&&<>
   {query.deleted==='1'&&<p role="status" className="form-message success">{tr(locale,'Alumno eliminado.','Student deleted.','Aluno eliminado.')}</p>}
   <Form action={base+'/students'} className="students-filters" scroll={false}><Fragment key={listSearch}><label className="student-search"><span>{tr(locale,'Buscar alumno','Find a student','Procurar aluno')}</span><span><Search size={18} aria-hidden/><input name="q" type="search" defaultValue={query.q} maxLength={80} placeholder={tr(locale,'Escribe su nombre','Enter their name','Escreva o nome')}/></span></label>
    <label>{t.location}<select name="location" defaultValue={query.location||''}><option value="">{t.allLocations}</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
    <label>{t.discipline}<select name="discipline" defaultValue={query.discipline||''}><option value="">{tr(locale,'Todas','All','Todas')}</option>{org.disciplines.map(d=><option key={d}>{d}</option>)}</select></label>
    {status&&<input type="hidden" name="status" value={status}/>}<input type="hidden" name="sort" value={sort}/><input type="hidden" name="direction" value={direction}/><button className="button button-outline">{tr(locale,'Buscar','Search','Procurar')}</button>
   </Fragment></Form>
   {(query.q||query.discipline||status||page>0)&&<Link className="student-reset" preserveLocation={false} href={base+'/students?'+new URLSearchParams({location:query.location||''})}>{tr(locale,'Limpiar búsqueda y filtros','Clear search and filters','Limpar pesquisa e filtros')}</Link>}
   <nav className="student-status-tabs" aria-label={t.status}>{[['',tr(locale,'Todos','All','Todos')],['active',t.active],['inactive',t.inactive]].map(([value,label])=><Link key={value} href={filters({status:value})} aria-current={status===value?'page':undefined}>{label}</Link>)}</nav>
   <p className="field-hint">{tr(locale,'Activo se refiere a la matrícula. El aviso de acceso indica si hay que revisar su cobertura antes de la clase.','Active refers to enrolment. The access notice indicates whether coverage needs checking before class.','Ativo refere-se à inscrição. O aviso de acesso indica se é necessário verificar a cobertura antes da aula.')}</p>
   <StudentSort locale={locale} sort={sort} direction={direction}/>
   {students.length?<div className="app-table-wrap student-table-wrap"><table className="app-table student-table"><thead><tr>{[['name',t.name],['sports',tr(locale,'Deportes y nivel','Disciplines and level','Modalidades e nível')],['location',t.location],['status',tr(locale,'Matrícula y acceso','Enrolment and access','Inscrição e acesso')]].map(([key,label])=><th key={key} scope="col" aria-sort={sort===key?(direction==='asc'?'ascending':'descending'):undefined}><Link preserveLocation={false} className="student-sort-link" scroll={false} href={filters({sort:key,direction:sort===key&&direction==='asc'?'desc':'asc'})} aria-label={tr(locale,`Ordenar por ${label}, ${sort===key&&direction==='asc'?'descendente':'ascendente'}`,`Sort by ${label}, ${sort===key&&direction==='asc'?'descending':'ascending'}`,`Ordenar por ${label}, ${sort===key&&direction==='asc'?'decrescente':'crescente'}`)}>{label}{sort!==key?<ArrowUpDown size={14} aria-hidden/>:direction==='asc'?<ChevronUp size={16} aria-hidden/>:<ChevronDown size={16} aria-hidden/>}</Link></th>)}<th><span className="sr-only">{tr(locale,'Abrir ficha','Open profile','Abrir ficha')}</span></th></tr></thead><tbody>{students.map(s=><tr key={s.id}>
    <td><Link href={profileHref(s.id)} className="student-name"><StudentPhoto id={s.photo_id} name={s.name}/><strong>{s.name}</strong></Link></td>
    <td><div className="student-sports">{sports.filter(d=>d.student_id===s.id&&d.active).map(d=><span key={d.id}><span>{d.discipline}<Belt grade={d.grade} degrees={d.degrees} color={d.grade_color} discipline={d.discipline} locale={locale} compact/></span></span>)}{!sports.some(d=>d.student_id===s.id&&d.active)&&<span>{tr(locale,'Sin deporte','No discipline','Sem modalidade')}</span>}</div></td>
    <td className="student-location">{locations.find(l=>l.id===s.location_id)?.name}</td><td className="student-status"><span className={`status-pill ${s.active?'good':''}`}>{s.active?t.active:t.inactive}</span>{member.role==='instructor'?<AccessBadge locale={locale} status={access.find(a=>a.student_id===s.id)}/>:<Link href={profileHref(s.id)+'#billing'} aria-label={tr(locale,`Revisar cuota de ${s.name}`,`Review membership for ${s.name}`,`Rever quota de ${s.name}`)}><AccessBadge locale={locale} status={access.find(a=>a.student_id===s.id)}/></Link>}</td>
    <td className="student-open"><Link href={profileHref(s.id)} aria-label={`${tr(locale,'Abrir ficha de','Open profile for','Abrir ficha de')} ${s.name}`}><span>{tr(locale,'Ver ficha','View profile','Ver ficha')}</span><ChevronRight size={18} aria-hidden/></Link></td>
   </tr>)}</tbody></table></div>:<div className="student-empty"><UserRound size={32} aria-hidden/>
    <h2>{page>0?tr(locale,'Esta página ya no tiene alumnos','This page has no more students','Esta página já não tem alunos'):query.q||query.location||status||query.discipline?t.noResults:t.emptyStudents}</h2>
    <p>{page>0?tr(locale,'Vuelve a la primera página sin perder tus filtros.','Return to the first page without losing your filters.','Volte à primeira página sem perder os filtros.'):query.q||status||query.discipline?tr(locale,'Prueba otro nombre o cambia los filtros.','Try another name or change the filters.','Experimente outro nome ou altere os filtros.'):t.emptyStudentsBody}</p>
    {page>0?<Link className="button button-outline" href={filters({})}>{tr(locale,'Volver a la primera página','Back to the first page','Voltar à primeira página')}</Link>:editable&&<StudentCreateButton locale={locale}/>}
   </div>}
   {(page>0||(response.count??0)>(page+1)*25)&&<nav className="pagination" aria-label={tr(locale,'Páginas de alumnos','Student pages','Páginas de alunos')}>{page>0&&<Link href={`${filters({})}&page=${page-1}`}>{tr(locale,'Página anterior','Previous page','Página anterior')}</Link>}<span>{tr(locale,`Página ${page+1}`,`Page ${page+1}`,`Página ${page+1}`)}</span>{(response.count??0)>(page+1)*25&&<Link href={`${filters({})}&page=${page+1}`}>{tr(locale,'Página siguiente','Next page','Página seguinte')}</Link>}</nav>}
  </>}
  {student&&<>
   {query.removed_discipline==='1'&&<p role="status" className="form-message success">{tr(locale,'Deporte quitado del perfil. El historial se conserva.','Discipline removed from the profile. History is retained.','Modalidade retirada da ficha. O histórico mantém-se.')}</p>}
   <StudentPhotoEditor locale={locale} org={org.id} location={student.location_id} student={student.id} photo={student.photo_id} name={student.name} editable={member.role!=='instructor'} uploadEnabled={editable&&storageConfigured()}/>
   <section id="progress" className="student-progress"><div className="section-toolbar"><h2>{tr(locale,'Su progreso, por deporte','Progress in each discipline','O progresso em cada modalidade')}</h2>{editable&&(unused.length>0||previous.length>0)&&<Link href={unused.length?'#add-discipline':'#previous-disciplines'}><Plus size={16} aria-hidden/>{tr(locale,'Añadir deporte','Add discipline','Adicionar modalidade')}</Link>}</div>
    <p className="field-hint">{tr(locale,'Clases registradas en gymindex. Las horas corresponden a la duración de las clases a las que asistió; no incluyen ausencias ni clases canceladas.','Classes recorded in gymindex. Hours reflect the duration of attended classes and exclude absences and cancelled classes.','Aulas registadas no gymindex. As horas correspondem à duração das aulas frequentadas; não incluem faltas nem aulas canceladas.')}</p>
    {!progress.some(d=>d.active)&&<p>{tr(locale,'Sin deportes actuales.','No current disciplines.','Sem modalidades atuais.')}</p>}
    <div className="student-progress-grid">{progress.filter(d=>d.active).map(d=><article className="sport-progress" key={d.id}><div className="sport-progress-heading"><h3>{d.discipline}</h3></div>
     <div className="student-belt" aria-live="polite"><Belt grade={d.grade} degrees={d.degrees} color={sports.find(s=>s.id===d.id)?.grade_color} discipline={d.discipline} locale={locale}/></div>
     <dl className="training-totals"><div><dt>{tr(locale,'Clases en este deporte','Classes in this discipline','Aulas nesta modalidade')}</dt><dd>{d.classes}</dd></div><div><dt>{tr(locale,'Horas registradas','Recorded hours','Horas registadas')}</dt><dd>{trainingHours(d.minutes,locale)} <small>h</small></dd></div></dl>
     <div className="current-grade"><Clock3 size={16} aria-hidden/><div>{d.grade_since?<><p>{tr(locale,'En este cinturón y grado desde','In this belt and degree since','Nesta faixa e grau desde')} {date(d.grade_since)}</p><strong>{d.grade_classes===1?tr(locale,'1 clase','1 class','1 aula'):tr(locale,`${d.grade_classes} clases`,`${d.grade_classes} classes`,`${d.grade_classes} aulas`)} / {trainingHours(d.grade_minutes??0,locale)} h</strong></>:<p>{tr(locale,'Indica la fecha del cinturón y grado actual para contar su progreso desde entonces.','Enter the date of the current belt and degree to track progress since then.','Indique a data da faixa e grau atuais para contar o progresso desde essa data.')}</p>}</div></div>
     {editable&&d.active&&isBjj(d.discipline)&&<BjjPromotion key={d.revision} locale={locale} student={student.id} discipline={d.discipline} grade={d.grade} degrees={d.degrees} revision={d.revision} today={new Intl.DateTimeFormat('sv-SE',{timeZone:locations.find(l=>l.id===student.location_id)?.timezone||org.timezone}).format(new Date())}/>}
     {editable&&<details className="app-details sport-edit"><summary>{isBjj(d.discipline)?d.grade?tr(locale,'Corregir nivel actual','Correct current rank','Corrigir nível atual'):tr(locale,'Asignar nivel actual','Assign current rank','Atribuir nível atual'):tr(locale,'Actualizar cinturón o grado','Update belt or degree','Atualizar faixa ou grau')}</summary>{isBjj(d.discipline)&&<p className="field-hint">{tr(locale,'Para corregir un dato o registrar el nivel que ya tenía al incorporarse. Para un ascenso, utiliza el botón de siguiente grado o cinturón.','Correct a record or enter the rank held on joining. For a promotion, use the next degree or belt button.','Para corrigir um dado ou registar o nível que já tinha ao entrar. Para uma graduação, use o botão de próximo grau ou faixa.')}</p>}<ActionForm locale={locale} action={studentDisciplineAction} label={t.save} resetOnSuccess={false}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="student_id" value={student.id}/><input type="hidden" name="discipline" value={d.discipline}/><input type="hidden" name="revision" value={d.revision}/>
      <BeltFields key={d.revision} locale={locale} discipline={d.discipline} grade={d.grade} degrees={d.degrees} color={sports.find(s=>s.id===d.id)?.grade_color}/><label>{tr(locale,'Fecha de este cinturón y grado','Date of this belt and degree','Data desta faixa e grau')}<input name="since" type="date" min="1900-01-01" defaultValue={d.grade_since||''}/></label>
      <p className="field-hint">{tr(locale,'Usa la fecha real de la graduación. Si no la conoces, déjala vacía. Cada cambio queda en el historial.','Use the actual promotion date. Leave it empty if unknown. Each change is saved in the history.','Use a data real da graduação. Se não a souber, deixe em branco. Cada alteração fica no histórico.')}</p>
      <input type="hidden" name="active" value="true"/>
     </ActionForm></details>}{editable&&<div className="sport-remove"><StudentRemoval locale={locale} student={student.id} name={student.name} list={listSearch} discipline={{id:d.id,name:d.discipline,revision:d.revision}}/></div>}
    </article>)}</div>
    {editable&&unused.length>0&&<details id="add-discipline" className="app-details"><summary><Plus size={16} aria-hidden/>{tr(locale,'Añadir otro deporte a este alumno','Add another discipline for this student','Adicionar outra modalidade a este aluno')}</summary><ActionForm locale={locale} action={studentDisciplineAction} label={tr(locale,'Añadir deporte','Add discipline','Adicionar modalidade')}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="student_id" value={student.id}/><input type="hidden" name="revision" value="0"/><input type="hidden" name="active" value="true"/><BeltFields key={unused.join("|")} locale={locale} disciplines={unused}/><label>{tr(locale,'Fecha del nivel actual, si la conoces','Current level date, if known','Data do nível atual, se a souber')}<input name="since" type="date" min="1900-01-01"/></label></ActionForm></details>}
    {previous.length>0&&<details id="previous-disciplines" className="app-details"><summary>{tr(locale,'Deportes anteriores','Previous disciplines','Modalidades anteriores')}</summary>{previous.map(d=><div className="previous-discipline" key={d.id}><h3>{d.discipline}</h3><Belt grade={d.grade} degrees={d.degrees} color={sports.find(s=>s.id===d.id)?.grade_color} discipline={d.discipline} locale={locale}/>{editable&&<ActionForm locale={locale} action={studentDisciplineAction} label={tr(locale,'Volver a añadir','Add again','Voltar a adicionar')} resetOnSuccess={false}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="student_id" value={student.id}/><input type="hidden" name="discipline" value={d.discipline}/><input type="hidden" name="grade" value={d.grade}/><input type="hidden" name="grade_color" value={sports.find(s=>s.id===d.id)?.grade_color||''}/><input type="hidden" name="degrees" value={d.degrees}/><input type="hidden" name="since" value={d.grade_since||''}/><input type="hidden" name="revision" value={d.revision}/><input type="hidden" name="active" value="true"/></ActionForm>}</div>)}</details>}
    {grades.length>0&&<details className="app-details"><summary>{tr(locale,'Historial de niveles','Level history','Histórico de níveis')}</summary><ul className="grade-history">{grades.map(g=><li key={g.id}><strong>{sports.find(d=>d.id===g.discipline_id)?.discipline}</strong><span>{beltName(g.grade,locale)||tr(locale,'Sin nivel asignado','Level unassigned','Nível por atribuir')} ({degreeText(g.degrees,locale)})</span><small>{g.effective_on?date(g.effective_on):tr(locale,'Fecha del nivel no indicada','Level date not provided','Data do nível não indicada')}</small><GradeAttestation locale={locale} id={g.id} date={g.effective_on} confirmation={confirmations.find(c=>c.history_id===g.id)} canConfirm={editable&&['owner','admin'].includes(member.role)}/></li>)}</ul><p className="field-hint">{tr(locale,'Últimos 30 cambios registrados.','Last 30 recorded changes.','Últimas 30 alterações registadas.')}</p></details>}
   </section>
   <section className="student-attendance"><details className="app-details"><summary>{tr(locale,'Últimas asistencias','Recent attendance','Últimas presenças')}</summary><ul className="checklist">{history.map(a=><li key={a.session_id}><span className={`status-pill ${a.present?'good':''}`}>{a.present?t.present:t.absent}</span><Link href={`${base}/classes/${a.session_id}`}>{a.title}<small>{new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone:locations.find(l=>l.id===student.location_id)?.timezone||org.timezone}).format(new Date(a.starts_at))}</small></Link></li>)}</ul>{!history.length&&<p>{t.noData}</p>}<p className="field-hint">{tr(locale,'Últimos 30 registros. Los totales de progreso incluyen todo el historial.','Last 30 records. Progress totals include the complete history.','Últimos 30 registos. Os totais de progresso incluem todo o histórico.')}</p></details></section>
   <StudentAccess locale={locale} context={context} student={student} href={profileHref(student.id)} page={Math.max(0,Math.min(10000,Math.floor(Number(query.history_page)||0)))}/><StudentFaceEnrollment locale={locale} context={context} student={student}/><StudentBilling locale={locale} context={context} student={student}/><BiometricConsent locale={locale} context={context} student={student} birthDate={profile?.birth_date||null}/>
  </>}
  {editable&&student&&editor}
  {editable&&student&&<section className="student-remove"><StudentRemoval locale={locale} student={student.id} name={student.name} list={listSearch}/></section>}
  {student&&back}
 </div>;
 return editable&&!student?<StudentCreate locale={locale} form={editor}>{content}</StudentCreate>:content;
}
