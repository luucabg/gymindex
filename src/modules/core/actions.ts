"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { isLocale } from "@/content/public-site";
import { gradeFederationErrors,privateCopy,tr } from "@/content/private-app";
import type { FormState } from "@/components/private/action-form";
import type { Json } from "@/lib/db/database.types";
import {studentListSearch,classListSearch} from '@/lib/academy-view';
import {LEGAL_VERSION} from '@/content/legal/version';
import {isAcademyCountry,isAcademyTimezone} from '@/lib/geography';
import {sendInvitation} from '@/lib/mail/runtime';

export async function coreAction(_:FormState, form:FormData):Promise<FormState> {
  const requested=String(form.get("locale")); const locale=isLocale(requested)?requested:"es";
  const t=privateCopy[locale]; const {db}=await requireUser(locale);
  const value=(key:string)=>String(form.get(key)||"");
  const operation=value("operation"); const org=value("organization_id");
  let result:{data:unknown;error:{message:string;code?:string}|null};
  let invitationStatus='';
  switch(operation) {
    case "organization": {
      if(!isAcademyCountry(value('country')))return {error:tr(locale,'El alta de academias no está disponible en este país.','Academy registration is unavailable in this country.','O registo de academias não está disponível neste país.')};
      if(!isAcademyTimezone(value('country'),value('timezone')))return {error:tr(locale,'Elige una zona horaria del país de la academia.','Choose a time zone in the academy’s country.','Escolha um fuso horário do país da academia.')};
      if(value('terms_accepted')!=='on'||value('terms_version')!==LEGAL_VERSION)return {error:tr(locale,'Acepta las condiciones y el acuerdo de tratamiento de datos para crear el equipo.','Accept the terms and data processing agreement to create the team.','Aceite as condições e o acordo de tratamento de dados para criar a equipa.')};
      const acceptance=await db.rpc('accept_academy_terms',{p_version:LEGAL_VERSION,p_locale:locale});
      if(acceptance.error)return {error:t.error};
      result=await db.rpc("create_organization",{p_name:value("name"),p_country:value("country"),p_timezone:value("timezone"),p_locale:locale,p_disciplines:form.getAll("disciplines").map(String)}); break;
    }
    case "organization-name": result=await db.rpc("save_organization_name",{p_org:org,p_name:value("name")}); break;
    case 'organization-sports': {
      result=await db.rpc('save_organization_sports',{
        p_org:org,
        p_expected:form.getAll('expected_sports').map(String),
        p_disciplines:form.getAll('disciplines').map(String),
      });
      const error=result.error?.message;
      if(error?.includes('sport_in_use'))return {error:tr(locale,'Un deporte sigue en uso. Actualiza la página y revisa sus clases, alumnos y cuotas.','A sport is still in use. Refresh the page and review its classes, students and fees.','Uma modalidade continua em uso. Atualize a página e verifique as aulas, os alunos e as quotas.')};
      if(error?.includes('sports_changed'))return {error:tr(locale,'Otro miembro ha cambiado los deportes. Actualiza la página antes de guardar.','Another member changed the sports. Refresh the page before saving.','Outro membro alterou as modalidades. Atualize a página antes de guardar.')};
      if(error?.includes('invalid_sports'))return {error:tr(locale,'Elige entre 1 y 12 deportes distintos, con un nombre de hasta 60 caracteres.','Choose 1 to 12 different sports, with names up to 60 characters.','Escolha 1 a 12 modalidades diferentes, com nomes até 60 caracteres.')};
      break;
    }
    case "onboarding": result=await db.rpc("save_onboarding",{p_org:org,p_step:Number(value("step")),p_team:value("team_size")||null,p_students:value("student_range")||null,p_priorities:form.getAll("priorities").map(String)}); break;
    case "location": result=await db.rpc("save_location_details",{p_org:org,p_id:value("id"),p_name:value("name"),p_timezone:value("timezone"),p_responsible:value('responsible_name')}); break;
    case "student": {
      const details={p_org:org,p_location:value('location_id'),p_id:value('id'),p_name:value('name'),p_discipline:value('discipline'),p_grade:value('grade'),p_birth_date:value('birth_date')||null,p_identity:value('identity_number'),p_color:value('grade_color')||null,p_degrees:Number(value('degrees')),p_federation:form.get('grade_federation')?.toString().trim()??null};
      if(value('open')==='true'){
        const created=await db.rpc('create_student_with_invitation',{...details,p_email:value('invite_email'),p_locale:locale});
        const saved=created.data as {student_id:string;invitation_id:string|null;invitation_status:string|null;invitation_sent:boolean}|null;
        result={data:saved?.student_id,error:created.error};
        if(!created.error&&saved?.invitation_id){
          const sent=saved.invitation_status==='accepted'||saved.invitation_sent||await sendInvitation(org,value('invite_email').trim(),saved.invitation_id);
          invitationStatus=saved.invitation_status==='accepted'?'linked':sent?'sent':'queued';
        }
      }else result=await db.rpc('save_student_details',{...details,p_active:value('active')!=='false'});
      break;
    }
    case "session": result=await db.rpc("save_session",{p_org:org,p_location:value("location_id"),p_id:value("id"),p_title:value("title"),p_discipline:value("discipline"),p_local_start:value("starts_at"),p_duration:Number(value("duration_minutes")),p_status:value("status")||"scheduled"}); break;
    case "attendance": result=await db.rpc("record_attendance",{p_session:value("session_id"),p_student:value("student_id"),p_present:value("present")==="true"}); break;
    case "attendance-register": {
      let changes:Json;
      try{changes=JSON.parse(value("changes"));}catch{return {error:t.error};}
      const revision=value("revision"),elapsed=value("elapsed_seconds");
      if(!/^\d{1,10}$/.test(revision)||Number(revision)>2147483647||!Array.isArray(changes))return {error:t.error};
      result=await db.rpc("confirm_attendance_register",{p_session:value("session_id"),p_revision:Number(revision),
        p_changes:changes,p_elapsed_seconds:/^\d{1,4}$/.test(elapsed)?Number(elapsed):null});
      if(result.error?.message.includes("attendance_changed"))return {error:tr(locale,
        "Otro profesor ha cambiado esta lista. Recarga la página para revisar tus marcas.",
        "Another instructor changed this register. Reload this page to review your marks.",
        "Outro professor alterou esta lista. Recarregue a página para rever as suas marcações.")};
      break;
    }
    case "class-program": {
      let slots;try{slots=JSON.parse(value('slots'));}catch{return {error:t.error};}
      result=await db.rpc('save_class_program',{p_org:org,p_location:value('location_id'),p_id:value('id'),p_title:value('title'),p_discipline:value('discipline'),p_color:value('color'),p_slots:slots,p_revision:Number(value('revision')),p_request:value('request')});break;
    }
    case "schedule": {
      const days=form.getAll("weekdays").map(Number),duration=Number(value("duration_minutes")),reminder=Number(value("reminder_minutes"));
      if(!days.length||days.some(day=>!Number.isInteger(day)||day<1||day>7)||!Number.isInteger(duration)||!Number.isInteger(reminder)||reminder>=duration)return {error:tr(locale,"Marca al menos un día y elige un aviso más corto que la duración de la clase.","Select at least one day and a reminder shorter than the class duration.","Selecione pelo menos um dia e um aviso inferior à duração da aula.")};
      result=await db.rpc("save_class_schedule",{p_org:org,p_location:value("location_id"),p_id:value("id"),p_title:value("title"),p_discipline:value("discipline"),p_weekdays:days,p_start:value("start_time"),p_duration:duration,p_reminder:reminder,p_active:value("active")!=="false"});break;
    }
    case "photo": result=await db.rpc("resolve_session_photo",{p_session:value("session_id"),p_resolution:value("resolution")});break;
    case "revoke": result=await db.rpc("revoke_membership",{p_org:org,p_user:value("user_id")}); break;
    default: return {error:t.accessDenied};
  }
  if(result.error){
    const errors:Record<string,[string,string,string]>={duplicate_schedule:['Esta clase tiene dos horarios a la misma hora y el mismo día. Quita el repetido o cambia sus días u hora.','This class has two slots at the same time on the same day. Remove the duplicate or change its days or time.','Esta aula tem dois horários à mesma hora no mesmo dia. Retire o repetido ou altere os dias ou a hora.'],class_exists:['Ya existe esta clase. Vuelve al horario y pulsa Editar horarios para añadirle otra hora.','This class already exists. Return to the timetable and choose Edit times to add another slot.','Esta aula já existe. Volte ao horário e escolha Editar horários para adicionar outra hora.'],schedule_changed:['El horario ha cambiado desde que lo abriste. Tus cambios siguen aquí; abre el horario en otra pestaña y comprueba la versión actual antes de volver a editar.','The timetable changed since you opened it. Your entries remain here; open the timetable in another tab and check the current version before editing again.','O horário mudou desde que o abriu. Os dados continuam aqui; abra o horário noutra janela e consulte a versão atual antes de voltar a editar.'],invalid_slots:['Revisa cada horario: marca al menos un día y elige un aviso más corto que la duración.','Check each time slot: select at least one day and a reminder shorter than its duration.','Reveja cada horário: selecione pelo menos um dia e um aviso inferior à duração.'],schedule_limit:['Esta sede ha alcanzado el límite de 100 horarios. Revisa los existentes antes de añadir más.','This location has reached the 100 time slot limit. Review existing slots before adding more.','Este local atingiu o limite de 100 horários. Reveja os existentes antes de adicionar mais.']};
    const message=Object.entries(errors).find(([code])=>result.error!.message.includes(code))?.[1];if(message)return {error:tr(locale,...message)};
  }
  if(result.error?.message.includes('invalid_birth_date'))return {error:tr(locale,'Revisa la fecha de nacimiento: debe estar entre 1900 y hoy. Puedes dejarla vacía si no la conoces.','Check the date of birth: it must be between 1900 and today. Leave it empty if unknown.','Verifique a data de nascimento: deve estar entre 1900 e hoje. Pode deixar em branco se não a souber.')};
  if(operation==='student'&&result.error){
    const errors:Record<string,[string,string,string]>={
      ...gradeFederationErrors,
      adult_birth_date_required:['Para invitar, indica una fecha de nacimiento de una persona de 18 años o más. Puedes dejar el correo vacío y guardar su ficha.','To invite, enter a date of birth for someone aged 18 or older. You can leave the email blank and save the profile.','Para convidar, indique uma data de nascimento de uma pessoa com 18 anos ou mais. Pode deixar o email vazio e guardar a ficha.'],
      invalid_email:['Revisa el correo del alumno.','Check the student email.','Verifique o email do aluno.'],
      rate_limited:['Se ha alcanzado el límite de invitaciones. Deja el correo vacío para guardar la ficha y envía la invitación más tarde.','The invitation limit has been reached. Leave the email blank to save the profile and send the invitation later.','Foi atingido o limite de convites. Deixe o email vazio para guardar a ficha e envie o convite mais tarde.'],
      student_creation_conflict:['Esta ficha ya está guardada. Vuelve a Alumnos para abrirla y revisar su invitación.','This profile is already saved. Return to Students to open it and review its invitation.','Esta ficha já está guardada. Volte a Alunos para a abrir e verificar o convite.'],
    };
    const matched=Object.entries(errors).find(([code])=>result.error!.message.includes(code));
    if(matched)return {error:tr(locale,...matched[1])};
  }
  if(result.error) return {error:result.error.message.includes("location_limit")?tr(locale,"Has alcanzado el número de sedes de tu suscripción. Revisa tu suscripción en Configuración antes de añadir otra.","You have reached your subscription's location limit. Review your subscription in Settings before adding another.","Atingiu o limite de locais da sua subscrição. Reveja a subscrição em Definições antes de adicionar outro."):result.error.message.includes("trial_expired")?t.expired:result.error.message.includes("invalid_dst_time")?tr(locale,"Esa hora no existe por el cambio de hora en esta sede. Elige otra hora.","That local time does not exist because the clocks change at this location. Choose another time.","Essa hora não existe devido à mudança de hora neste local. Escolha outra hora."):result.error.code==="42501"?t.accessDenied:t.error};
  revalidatePath(`/${locale}/app`,"layout");
  revalidatePath(`/${locale}/onboarding`);
  if(operation==='class-program'){
    if(value('onboarding')==='true')redirect(`/${locale}/onboarding?step=3&location=${value('location_id')}&saved=1`);
    const {data}=await db.from('organizations').select('slug').eq('id',org).single();
    if(data)redirect(`/${locale}/app/o/${data.slug}/classes?view=week&location=${value('location_id')}&saved=1`);
  }
  if(operation==="student"&&value("open")==="true"){
    const {data}=await db.from("organizations").select("slug").eq("id",org).single();
    if(data){
      const params=new URLSearchParams({location:value('location_id'),list:studentListSearch(value('list'))});
      if(invitationStatus)params.set('invitation',invitationStatus);
      redirect(`/${locale}/app/o/${data.slug}/students/${result.data}?${params}`);
    }
  }
  if(operation==='session'&&value('open')==='true'){
    const {data}=await db.from('organizations').select('slug').eq('id',org).single();
    if(data)redirect('/'+locale+'/app/o/'+data.slug+'/classes/'+result.data+'?'+new URLSearchParams({list:classListSearch(value('list'))}));
  }
  if(value("exit")==="true") {await db.auth.signOut();redirect(`/${locale}/login`);}
  if(operation==="organization"||(["location","organization-name"].includes(operation)&&value("onboarding")==="true"))redirect(`/${locale}/onboarding?step=2`);
  if(operation==="onboarding")redirect(Number(value("step"))===5?`/${locale}/app`:`/${locale}/onboarding?step=${Number(value("step"))===4?3:2}`);
  if(operation==="location"){
    const {data}=await db.from("organizations").select("slug").eq("id",org).single();
    if(data)redirect(`/${locale}/app/o/${data.slug}/team`);
  }
  return {success:t.saved};
}
