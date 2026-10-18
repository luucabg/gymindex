import type {CSSProperties} from 'react';
import {beltName,beltPaint,beltPreset,degreeText,isBjj} from '@/lib/belts';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
export function Belt({grade,degrees=0,color,discipline,locale,compact=false}:{grade:string;degrees?:number;color?:string|null;discipline:string;locale:Locale;compact?:boolean}){
 const preset=beltPreset(grade),bjj=isBjj(discipline),black=bjj&&preset?.key==='black',master=bjj&&preset?.group==='senior';
 return <span className={`belt-display ${compact?'compact':''}`}>
  {grade&&<span className={`belt-ribbon ${master&&preset.accent?'belt-segmented':''}`} style={{'--belt-color':beltPaint(grade,color),'--belt-accent':preset?.accent||'transparent','--belt-panel':master?'#f4f5f7':black?'#b93036':'#252c35','--belt-marker':master?'#b93036':'#fff','--belt-panel-edge':master?(preset.key==='red'?'#ca9d24':'#9b9fa6'):'#fff','--belt-stripes':master?Math.max(7,Math.min(10,degrees)):black?6:preset?.group==='kids'?Math.max(4,degrees):4} as CSSProperties} aria-hidden="true">
   {preset?.accent&&preset.group==='kids'&&<span className="belt-middle"/>}
   {bjj&&<span className={`belt-degree-panel ${black||master?'belt-panel-bounded':''} ${master?'belt-panel-master':''}`}>{Array.from({length:Math.min(black?6:master?10:12,Math.max(0,degrees))},(_,i)=><i key={i}/>)}</span>}
  </span>}
  <span className="belt-caption"><strong>{grade?beltName(grade,locale):tr(locale,'Sin nivel asignado','Level unassigned','Nível por atribuir')}</strong>{degrees>0&&<small>{degreeText(degrees,locale)}</small>}</span>
 </span>;
}
