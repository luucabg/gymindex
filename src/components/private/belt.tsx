import type {CSSProperties} from 'react';
import {beltName,beltPaint,beltPreset,degreeText,isBjj} from '@/lib/belts';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
export function Belt({grade,degrees=0,color,discipline,locale,compact=false}:{grade:string;degrees?:number;color?:string|null;discipline:string;locale:Locale;compact?:boolean}){
 const preset=beltPreset(grade),bjj=isBjj(discipline),senior=preset?.key==='black'||preset?.group==='senior';
 return <span className={`belt-display ${compact?'compact':''}`}>
  <span className={`belt-ribbon ${preset?.group==='senior'?'belt-segmented':''}`} style={{'--belt-color':beltPaint(grade,color),'--belt-accent':preset?.accent||'transparent','--belt-panel':senior?'#b93036':'#252c35'} as CSSProperties} aria-hidden="true">
   {preset?.accent&&preset.group==='kids'&&<span className="belt-middle"/>}
   {bjj&&<span className="belt-degree-panel">{Array.from({length:Math.min(12,Math.max(0,degrees))},(_,i)=><i key={i}/>)}</span>}
  </span>
  <span className="belt-caption"><strong>{grade?beltName(grade,locale):tr(locale,'Sin nivel asignado','Level unassigned','Nível por atribuir')}</strong>{degrees>0&&<small>{degreeText(degrees,locale)}</small>}</span>
 </span>;
}
