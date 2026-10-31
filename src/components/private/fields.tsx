import type { Locale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import type { Location } from "@/modules/core/data";
import {academyTimezones} from '@/lib/geography';
export function ContextFields({locale,org,operation,id}:{locale:Locale;org?:string;operation:string;id?:string}) {
  return <><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value={operation}/>{org&&<input type="hidden" name="organization_id" value={org}/>} {id&&<input type="hidden" name="id" value={id}/>}</>;
}
export function LocationField({locale,locations,value}:{locale:Locale;locations:Location[];value?:string}) {
  const selected=locations.some(l=>l.id===value)?value:locations.length===1?locations[0].id:'';
  return <label>{privateCopy[locale].location}<select name="location_id" defaultValue={selected} required>{locations.length!==1&&<option value="" disabled>{tr(locale,'Elige una sede','Choose a location','Escolha uma unidade')}</option>}{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>;
}
const timezones:Record<string,[string,string,string]>={
 "Europe/Madrid":["España peninsular (Madrid)","Mainland Spain (Madrid)","Espanha continental (Madrid)"],
 "Europe/Dublin":["Irlanda (Cork y Dublín)","Ireland (Cork and Dublin)","Irlanda (Cork e Dublin)"],
 "Europe/Lisbon":["Portugal continental (Lisboa)","Mainland Portugal (Lisbon)","Portugal continental (Lisboa)"],
 "Atlantic/Canary":["Islas Canarias","Canary Islands","Ilhas Canárias"],
 "America/Sao_Paulo":["Brasil (São Paulo)","Brazil (São Paulo)","Brasil (São Paulo)"],
 "America/New_York":["Estados Unidos (Nueva York)","United States (New York)","Estados Unidos (Nova Iorque)"],
 "Europe/London":["Reino Unido (Londres)","United Kingdom (London)","Reino Unido (Londres)"],
 "Europe/Berlin":["Alemania (Berlín)","Germany (Berlin)","Alemanha (Berlim)"],
 "Europe/Paris":["Francia (París)","France (Paris)","França (Paris)"],
 "Europe/Warsaw":["Polonia (Varsovia)","Poland (Warsaw)","Polónia (Varsóvia)"],
 "Europe/Rome":["Italia (Roma)","Italy (Rome)","Itália (Roma)"],
 "Europe/Amsterdam":["Países Bajos (Ámsterdam)","Netherlands (Amsterdam)","Países Baixos (Amesterdão)"],
 "Asia/Tbilisi":["Georgia (Tiflis)","Georgia (Tbilisi)","Geórgia (Tbilisi)"],
};
export function timezoneLabel(locale:Locale,zone:string){return timezones[zone]?tr(locale,...timezones[zone]):zone.split('/').at(-1)!.replaceAll('_',' ');}
export function TimezoneField({locale,value="Europe/Madrid",label}:{locale:Locale;value?:string;label?:string}) {
 const zones=academyTimezones.includes(value)?academyTimezones:[value,...academyTimezones];
  return <label>{label||privateCopy[locale].timezone}<select name="timezone" defaultValue={value}>{zones.map(zone=><option key={zone} value={zone}>{timezoneLabel(locale,zone)}</option>)}</select></label>;
}
