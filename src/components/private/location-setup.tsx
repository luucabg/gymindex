import Link from "./academy-link";
import { Plus } from "lucide-react";
import {LocationPhoto,LocationPhotoEditor} from "./location-photo";
import {storageConfigured} from "@/lib/storage/runtime";
import type { Locale } from "@/content/public-site";
import { tr } from "@/content/private-app";
import type { Location, Organization } from "@/modules/core/data";
import { coreAction } from "@/modules/core/actions";
import { ActionForm } from "./action-form";
import { ContextFields, TimezoneField, timezoneLabel } from "./fields";

export function LocationSetup({locale,org,locations,href,editId,limit,writable=true,onboarding=false,upgrade,children}:{locale:Locale;org:Organization;locations:Location[];href:string;editId?:string;limit:number;writable?:boolean;onboarding?:boolean;upgrade?:React.ReactNode;children?:React.ReactNode}) {
 const editing=locations.find(location=>location.id===editId);
 const adding=locations.length<limit&&(editId==="new"||locations.length===0);
 const showEditor=writable&&(Boolean(editing)||adding);
 const number=editing?locations.indexOf(editing)+1:locations.length+1;
 const label=tr(locale,"Sede","Location","Local");
 const editHref=(id:string)=>`${href}${href.includes("?")?"&":"?"}edit=${id}#location-editor`;
 return <div className="location-setup">
  <ol className="location-list" aria-label={tr(locale,"Sedes guardadas","Saved locations","Locais guardados")}>
   {locations.map((location,index)=><li key={location.id}>
    <LocationPhoto id={location.profile_photo_id} name={location.name}/>
    <div><span>{label} {index+1}</span><h3>{location.name}</h3>{location.responsible_name&&<p>{tr(locale,'Persona encargada','Person in charge','Pessoa responsável')}: {location.responsible_name}</p>}<p>{timezoneLabel(locale,location.timezone)}</p></div>
    {writable&&<Link href={editHref(location.id)} aria-label={`${tr(locale,"Editar sede","Edit location","Editar local")} ${index+1}`}>{tr(locale,"Editar","Edit","Editar")}</Link>}
   </li>)}
  </ol>
  {showEditor?<section className="location-editor" id="location-editor" key={editing?.id||"new"}>
   <h3>{editing?tr(locale,`Editar sede ${number}`,`Edit location ${number}`,`Editar local ${number}`):tr(locale,`Añadir sede ${number}`,`Add location ${number}`,`Adicionar local ${number}`)}</h3>
   <ActionForm action={coreAction} label={tr(locale,`Guardar sede ${number}`,`Save location ${number}`,`Guardar local ${number}`)} locale={locale} saveAndExit={onboarding}>
    <ContextFields locale={locale} org={org.id} operation="location" id={editing?.id||crypto.randomUUID()}/>
    {onboarding&&<input type="hidden" name="onboarding" value="true"/>}
    <label>{tr(locale,"Nombre de la sede","Location name","Nome do local")}<input name="name" defaultValue={editing?.name??(onboarding&&locations.length===0?org.name:"")} placeholder={number===1?"Academia Horizonte Norte":"Academia Horizonte Centro"} required minLength={2} maxLength={100}/></label>
    <label>{tr(locale,'Persona encargada (opcional)','Person in charge (optional)','Pessoa responsável (facultativo)')}<input name="responsible_name" defaultValue={editing?.responsible_name||''} maxLength={120} autoComplete="off"/></label>
    <TimezoneField locale={locale} value={editing?.timezone||org.timezone} label={tr(locale,"Hora local de esta sede","This location’s local time","Hora local deste local")}/>
    <p className="field-hint">{tr(locale,"Las clases y avisos usan esta hora local.","Classes and reminders use this local time.","As aulas e os avisos usam esta hora local.")}</p>
   </ActionForm>
   {editing&&storageConfigured()&&<LocationPhotoEditor locale={locale} organizationId={org.id} locationId={editing.id} photoId={editing.profile_photo_id} name={editing.name}/>}
   {locations.length>0&&<Link className="back-link" href={href}>{editing?tr(locale,"Volver a sedes","Back to locations","Voltar aos locais"):tr(locale,"Cancelar","Cancel","Cancelar")}</Link>}
  </section>:<>
   {children}
   {writable&&locations.length<limit&&<Link className="button button-outline add-location" href={editHref("new")}><Plus size={18}/>{tr(locale,`Añadir sede ${locations.length+1}`,`Add location ${locations.length+1}`,`Adicionar local ${locations.length+1}`)}</Link>}
   {writable&&locations.length>=limit&&(upgrade||<><p className="field-hint">{limit>=10?tr(locale,'Has alcanzado el máximo de 10 sedes de este plan.','You have reached this plan’s limit of 10 locations.','Atingiu o limite de 10 locais deste plano.'):tr(locale,'Para añadir otra sede, revisa primero la suscripción de tu equipo.','To add another location, first review your team’s subscription.','Para adicionar outro local, consulte primeiro a subscrição da equipa.')}</p>{!onboarding&&<Link className="button button-outline" href={`/${locale}/app/o/${org.slug}/settings#subscription`}>{tr(locale,'Ver suscripción','View subscription','Ver subscrição')}</Link>}</>)}
  </>}
 </div>;
}
