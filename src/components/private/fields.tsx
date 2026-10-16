import type { Locale } from "@/content/public-site";
import { privateCopy } from "@/content/private-app";
import type { Location } from "@/modules/core/data";
export function ContextFields({locale,org,operation,id}:{locale:Locale;org?:string;operation:string;id?:string}) {
  return <><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value={operation}/>{org&&<input type="hidden" name="organization_id" value={org}/>} {id&&<input type="hidden" name="id" value={id}/>}</>;
}
export function LocationField({locale,locations,value}:{locale:Locale;locations:Location[];value?:string}) {
  return <label>{privateCopy[locale].location}<select name="location_id" defaultValue={value} required>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>;
}
export function TimezoneField({locale,value="Europe/Madrid"}:{locale:Locale;value?:string}) {
  return <label>{privateCopy[locale].timezone}<select name="timezone" defaultValue={value}>{["Europe/Madrid","Europe/Dublin","Europe/Lisbon","Atlantic/Canary","America/Sao_Paulo","America/New_York","Europe/London"].map(zone=><option key={zone} value={zone}>{zone}</option>)}</select></label>;
}
