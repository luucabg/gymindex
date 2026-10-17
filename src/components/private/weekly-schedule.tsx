import Link from "./academy-link";
import { CalendarDays, Clock3 } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db/database.types";
import type { Locale } from "@/content/public-site";
import { privateCopy, tr } from "@/content/private-app";
import { checked, type Location, type Organization } from "@/modules/core/data";
import { coreAction } from "@/modules/core/actions";
import { ActionForm } from "./action-form";
import { ContextFields, timezoneLabel } from "./fields";

type Props = { locale:Locale; org:Organization; locations:Location[]; db:SupabaseClient<Database>; canManage:boolean; href:string; locationId?:string; editId?:string; onboarding?:boolean };
export async function WeeklySchedule({locale,org,locations,db,canManage,href,locationId,editId,onboarding=false}:Props) {
 const t=privateCopy[locale],location=locations.find(l=>l.id===locationId)||locations[0];
 if(!location)return null;
 const rules=checked(await db.from("class_schedules").select("*").eq("organization_id",org.id).eq("location_id",location.id).order("start_time"));
 const edit=rules.find(r=>r.id===editId);
 const weekdays=Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(locale,{weekday:"long",timeZone:"UTC"}).format(new Date(Date.UTC(2026,0,5+i))));
 const url=(id?:string)=>`${href}${href.includes("?")?"&":"?"}location=${location.id}${id?`&schedule=${id}#schedule-editor`:""}`;
 const endTime=(start:string,duration:number)=>{const [h,m]=start.split(":").map(Number),end=h*60+m+duration;return `${String(Math.floor(end/60)%24).padStart(2,"0")}:${String(end%60).padStart(2,"0")}${end>=1440?" (+1)":""}`;};
 return <section className="weekly-schedule" aria-label={tr(locale,"Horario semanal","Weekly timetable","Horário semanal")}>
  <p className="schedule-intro">{tr(locale,"Añade tus clases habituales una vez. Cada semana tendrán su propia lista y un aviso para la foto.","Add your regular classes once. Each week gets its own register and photo reminder.","Adicione as aulas habituais uma vez. Cada semana terá a sua lista de presenças e um aviso para a fotografia.")}</p>
  {locations.length>1&&<nav className="app-tab-links" aria-label={t.location}>{locations.map(l=><Link key={l.id} aria-current={l.id===location.id?"page":undefined} href={`${href}${href.includes("?")?"&":"?"}location=${l.id}`}>{l.name}</Link>)}</nav>}
  <div className="section-toolbar"><h3>{location.name}</h3><span className="field-hint">{timezoneLabel(locale,location.timezone)}</span></div>
  {rules.some(r=>r.active)?<div className="week-grid">{weekdays.map((day,i)=><section className="week-day" key={day}><h4>{day}</h4>{rules.filter(r=>r.active&&r.weekdays.includes(i+1)).map(r=><div className="week-class" key={r.id}>
   <span><Clock3 size={14}/><time>{r.start_time.slice(0,5)} {tr(locale,"a","to","às")} {endTime(r.start_time,r.duration_minutes)}</time></span>
   {canManage?<Link href={url(r.id)}>{r.title}</Link>:<strong>{r.title}</strong>}<small>{r.discipline}</small>
   <small>{tr(locale,"Aviso","Reminder","Aviso")}: {r.reminder_minutes} {tr(locale,"min antes de acabar","min before the end","min antes de terminar")}</small>
  </div>)}{!rules.some(r=>r.active&&r.weekdays.includes(i+1))&&<p className="week-free">{tr(locale,"Sin clases","No classes","Sem aulas")}</p>}</section>)}</div>:<div className="schedule-empty"><CalendarDays size={24}/><p>{tr(locale,"Empieza por una clase y marca los días en los que se repite.","Start with one class and select the days it repeats.","Comece por uma aula e selecione os dias em que se repete.")}</p></div>}
  {rules.some(r=>!r.active)&&<details className="app-section"><summary>{tr(locale,"Clases pausadas","Paused classes","Aulas em pausa")}</summary><ul className="checklist">{rules.filter(r=>!r.active).map(r=><li key={r.id}>{canManage?<Link href={url(r.id)}>{r.title}</Link>:r.title}</li>)}</ul></details>}
  {canManage&&<section id="schedule-editor" className="app-editor" key={edit?.id||"new"}><h3>{edit?tr(locale,"Editar clase semanal","Edit weekly class","Editar aula semanal"):tr(locale,"Añadir clase semanal","Add weekly class","Adicionar aula semanal")}</h3>
   <ActionForm action={coreAction} locale={locale} label={edit?t.save:tr(locale,"Añadir al horario","Add to timetable","Adicionar ao horário")}>
    <ContextFields locale={locale} org={org.id} operation="schedule" id={edit?.id||crypto.randomUUID()}/><input type="hidden" name="location_id" value={location.id}/>
    <label>{t.sessionTitle}<input name="title" required minLength={2} maxLength={120} defaultValue={edit?.title} placeholder={tr(locale,"Por ejemplo, BJJ con kimono","For example, BJJ Gi","Por exemplo, BJJ com kimono")}/></label>
    <fieldset className="choice-group"><legend>{tr(locale,"Se repite los","Repeats on","Repete-se à")}</legend>{weekdays.map((day,i)=><label key={day} className="choice"><input type="checkbox" name="weekdays" value={i+1} defaultChecked={edit?.weekdays.includes(i+1)??i===0}/>{day}</label>)}</fieldset>
    <div className="form-row"><label>{tr(locale,"Hora de inicio","Start time","Hora de início")}<input type="time" name="start_time" required defaultValue={edit?.start_time.slice(0,5)||"19:00"}/></label><label>{t.duration}<input type="number" name="duration_minutes" min={15} max={360} required defaultValue={edit?.duration_minutes||60}/></label></div>
    <div className="form-row"><label>{t.discipline}<select name="discipline" defaultValue={edit?.discipline}>{org.disciplines.map(d=><option key={d}>{d}</option>)}</select></label><label>{tr(locale,"Avisar antes de terminar","Remind before the end","Avisar antes de terminar")}<select name="reminder_minutes" defaultValue={edit?.reminder_minutes??10}>{[0,5,10,15,20,30].map(m=><option key={m} value={m}>{m===0?tr(locale,"Al terminar","At the end","Ao terminar"):`${m} min`}</option>)}</select></label></div>
    {edit&&<><label>{t.status}<select name="active" defaultValue={String(edit.active)}><option value="true">{t.active}</option><option value="false">{tr(locale,"Pausada","Paused","Em pausa")}</option></select></label><p className="field-hint">{tr(locale,"Se actualizarán las próximas clases. Se conservan las clases empezadas y las que tengan cambios, asistencia o fotos.","Upcoming classes will be updated. Classes already started or with individual changes, attendance or photos are kept.","As próximas aulas serão atualizadas. As aulas iniciadas ou com alterações individuais, presenças ou fotografias são mantidas.")}</p></>}
   </ActionForm>{edit&&<Link className="back-link" href={url()}>{tr(locale,"Añadir otra clase","Add another class","Adicionar outra aula")}</Link>}
  </section>}
  {!onboarding&&<p className="field-hint app-section">{tr(locale,"Para un festivo o un cambio puntual, abre la clase en la agenda. El resto de semanas se mantiene igual.","For a holiday or a one-off change, open the class in the agenda. Other weeks stay unchanged.","Para um feriado ou uma alteração pontual, abra a aula na agenda. As restantes semanas mantêm-se iguais.")}</p>}
  <details className="schedule-timezone"><summary>{tr(locale,"Zona horaria y cambios de hora","Time zone and clock changes","Fuso horário e mudanças de hora")}</summary><p>{tr(locale,"El horario conserva la hora local de la sede. Si una hora no existe por el cambio de hora, ese día no se creará esa clase. Puedes añadirla a otra hora desde la agenda.","The timetable keeps the location’s local time. If a time does not exist when clocks change, that class will not be created on that date. You can add it at another time in the agenda.","O horário mantém a hora local. Se uma hora não existir devido à mudança de hora, essa aula não será criada nesse dia. Pode adicioná-la a outra hora na agenda.")}</p></details>
 </section>;
}
