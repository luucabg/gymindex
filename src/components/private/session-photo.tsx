import Link from "next/link";
import { Camera, Check } from "lucide-react";
import { privateCopy,tr } from "@/content/private-app";
import type { Locale } from "@/content/public-site";
import type { Session } from "@/modules/core/data";
import { coreAction } from "@/modules/core/actions";
import { ActionForm } from "./action-form";
import { ContextFields } from "./fields";

export function SessionPhoto({locale,session,writable,zone,attendanceHref='#attendance'}:{locale:Locale;session:Session;writable:boolean;zone:string;attendanceHref?:string}) {
 const t=privateCopy[locale],labels={pending:tr(locale,"Foto pendiente","Photo pending","Fotografia pendente"),uploaded:tr(locale,"Foto recibida","Photo received","Fotografia recebida"),skipped:tr(locale,"Sin foto","No photo","Sem fotografia"),manual:tr(locale,"Lista completada manualmente","Register completed manually","Lista concluída manualmente")};
 const reminder=new Date(new Date(session.starts_at).getTime()+Math.max(0,session.duration_minutes-session.reminder_minutes)*60000);
 const form=(resolution:string,label:string)=><ActionForm action={coreAction} label={label} locale={locale}><ContextFields locale={locale} org={session.organization_id} operation="photo"/><input type="hidden" name="session_id" value={session.id}/><input type="hidden" name="resolution" value={resolution}/></ActionForm>;
 return <section className="session-photo" aria-label={tr(locale,"Foto y asistencia","Photo and attendance","Fotografia e presenças")}><div><Camera size={24}/><div><h2>{session.status==="cancelled"?t.cancelled:labels[session.photo_status]}</h2>{session.status==="scheduled"&&session.photo_status==="pending"&&<p>{tr(locale,"Aviso en la aplicación","In-app reminder","Aviso na aplicação")}: {new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short",timeZone:zone}).format(reminder)}</p>}</div></div>
 {writable&&session.status!=="cancelled"&&<><div className="photo-actions">{session.photo_status==="pending"&&<><Link className="button button-blue" href="#class-photos">{tr(locale,"Tomar o subir foto","Take or upload a photo","Tirar ou carregar fotografia")}</Link>{form("skipped",tr(locale,"No hice foto","I didn't take a photo","Não tirei fotografia"))}</>}<Link className="button button-outline" href={attendanceHref}>{tr(locale,"Pasar lista","Take attendance","Registar presenças")}</Link>{session.photo_status==="skipped"&&form("pending",tr(locale,"Volver a pedir foto","Request a photo again","Voltar a pedir fotografia"))}</div></>}
 {session.photo_status==="uploaded"&&<p className="field-hint">{tr(locale,"Comprueba la lista antes de dar la asistencia por terminada.","Check the register before completing attendance.","Verifique a lista antes de concluir o registo de presenças.")}</p>}
 {session.status==="completed"&&<p className="field-hint"><Check size={14}/> {t.completed}</p>}
 </section>;
}
