'use client';
import {useId,useState} from 'react';
import {Minus,Plus} from 'lucide-react';
import {Belt} from './belt';
import {beltOptions,beltPreset,beltCategoryKey,bjjBlackGrade,isBjj,isGrappling} from '@/lib/belts';
import {gradeFederationLabel,tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

export function BeltFields({locale,discipline,disciplines,grade='',degrees=0,color,federation,first=false}:{locale:Locale;discipline?:string;disciplines?:string[];grade?:string;degrees?:number;color?:string|null;federation?:string|null;first?:boolean}){
 const [sport,setSport]=useState(discipline||(disciplines?.length===1?disciplines[0]:''));
 return <div className="belt-fields">
  {disciplines&&<label>{first?tr(locale,'Primer deporte','First discipline','Primeira modalidade'):tr(locale,'Disciplina','Discipline','Modalidade')}<select name="discipline" required value={sport} onChange={e=>setSport(e.target.value)}><option value="" disabled>{tr(locale,'Elige un deporte','Choose a discipline','Escolha uma modalidade')}</option>{disciplines.map(d=><option key={d}>{d}</option>)}</select></label>}
  {sport&&<BeltSelection key={sport} locale={locale} sport={sport} grade={grade} degrees={degrees} color={color} federation={federation} first={first}/>}
 </div>;
}
function BeltSelection({locale,sport,grade,degrees,color,federation,first}:{locale:Locale;sport:string;grade:string;degrees:number;color?:string|null;federation?:string|null;first:boolean}){
 const options=beltOptions(sport),original=beltPreset(grade),validLegacy=original?.group!=='senior'||degrees>=original.min&&degrees<=original.max,known=validLegacy?options.find(b=>b.key===beltCategoryKey(grade,sport)):undefined;
 const [selected,setSelected]=useState(known?.key||(grade?'custom':'')),[custom,setCustom]=useState(known?'':grade),[paint,setPaint]=useState(color||'#64748b'),[count,setCount]=useState(String(degrees));
 const [accreditingFederation,setAccreditingFederation]=useState(federation||'');
 const preset=options.find(b=>b.key===selected),customKnown=selected==='custom'?(isBjj(sport)?beltPreset(custom):options.find(b=>b.key===beltPreset(custom)?.key)):undefined,rule=preset||customKnown;
 const value=selected==='custom'?custom:isBjj(sport)&&selected==='black'?bjjBlackGrade(Number(count)):preset?.value||'',min=rule?.min||0,max=value?(rule?.max??20):0,hint=useId(),degreeInput=useId();
 const choose=(key:string)=>{setSelected(key);const next=options.find(b=>b.key===key);setCount(String(next?.min||0));};
 const step=(amount:number)=>setCount(String(Math.max(min,Math.min(max,(Number(count)||0)+amount))));
 const editCustom=(name:string)=>{setCustom(name);const next=isBjj(sport)?beltPreset(name):options.find(b=>b.key===beltPreset(name)?.key);if(next)setCount(current=>String(Math.max(next.min,Math.min(next.max,Number(current)||0))));};
 return <>
  <label>{first?tr(locale,'Cinturón o nivel, si lo conoces','Belt or level, if known','Faixa ou nível, se o souber'):tr(locale,'Cinturón o nivel','Belt or level','Faixa ou nível')}<select value={selected} onChange={e=>choose(e.target.value)} aria-describedby={hint}>
   <option value="">{tr(locale,'Sin asignar','Unassigned','Por atribuir')}</option>
   {(['general','kids','senior'] as const).map(group=>options.some(b=>b.group===group)&&<optgroup key={group} label={group==='kids'?tr(locale,'Infantiles','Children','Infantis'):group==='senior'?tr(locale,'Grados superiores','Senior degrees','Graus superiores'):tr(locale,'Cinturones','Belts','Faixas')}>{options.filter(b=>b.group===group).map(b=><option key={b.key} value={b.key}>{b[locale]}</option>)}</optgroup>)}
   <option value="custom">{tr(locale,'Personalizado','Custom','Personalizado')}</option>
  </select></label>
  <input type="hidden" name="grade" value={value}/><input type="hidden" name="grade_color" value={selected==='custom'&&!customKnown?paint:''}/>
  {selected==='custom'&&<div className="form-row"><label>{tr(locale,'Nombre del cinturón o nivel','Custom belt or level name','Nome da faixa ou nível')}<input required maxLength={60} value={custom} onChange={e=>editCustom(e.target.value)}/></label><label>{tr(locale,'Color del cinturón','Belt colour','Cor da faixa')}<input type="color" value={paint} onChange={e=>setPaint(e.target.value)} disabled={Boolean(customKnown)}/></label></div>}
  {selected==='custom'&&grade&&!known&&<p className="field-hint">{tr(locale,'Hemos conservado el nivel escrito anteriormente. Si corresponde a un cinturón de la lista, selecciónalo para agruparlo correctamente.','The previous level has been preserved. If it matches a listed belt, select it to group it correctly.','O nível anterior foi mantido. Se corresponder a uma faixa da lista, selecione-a para o agrupar corretamente.')}</p>}
  {value&&<div className="degree-field"><label htmlFor={degreeInput}>{tr(locale,'Grados','Degrees','Graus')}</label><div className="degree-stepper">
   <button type="button" onClick={()=>step(-1)} disabled={!value||Number(count)<=min} aria-label={tr(locale,'Quitar un grado','Decrease degrees','Diminuir um grau')}><Minus size={18} aria-hidden/></button>
   <input id={degreeInput} name="degrees" type="number" inputMode="numeric" min={min} max={max} step={1} required value={count} onChange={e=>setCount(e.target.value)} aria-describedby={hint}/>
   <button type="button" onClick={()=>step(1)} disabled={!value||Number(count)>=max} aria-label={tr(locale,'Añadir un grado','Increase degrees','Aumentar um grau')}><Plus size={18} aria-hidden/></button>
  </div></div>}
  {!value&&<input type="hidden" name="degrees" value="0"/>}
  <p id={hint} className="field-hint">{isGrappling(sport)?tr(locale,'En Grappling puedes dejar el nivel sin asignar o usar el nivel propio de tu academia. Si también practica BJJ, añade ese deporte para registrar su cinturón y grados.','For Grappling, leave the level unassigned or use your academy’s own level. Add BJJ separately to record its belt and degrees.','No Grappling pode deixar o nível por atribuir ou usar o nível da academia. Se também pratica BJJ, adicione essa modalidade para registar a faixa e graus.'):isBjj(sport)?rule?.group==='kids'?tr(locale,'Sistema infantil: registra los grados que use tu academia.','Children’s system: record the degrees used by your academy.','Sistema infantil: registe os graus usados na academia.'):rule?.group==='senior'?tr(locale,min===max?`Este cinturón corresponde al grado ${min}.`:`Este cinturón corresponde a los grados ${min} y ${max}.`,min===max?`This belt corresponds to degree ${min}.`:`This belt corresponds to degrees ${min} and ${max}.`,min===max?`Esta faixa corresponde ao grau ${min}.`:`Esta faixa corresponde aos graus ${min} e ${max}.`):rule?.key==='black'?tr(locale,'De 0 a 10 grados.','From 0 to 10 degrees.','De 0 a 10 graus.'):tr(locale,'Hasta 4 grados.','Up to 4 degrees.','Até 4 graus.'):tr(locale,'Selecciona un cinturón o personaliza el nivel que utiliza tu academia.','Choose a belt or customise the level used by your academy.','Escolha uma faixa ou personalize o nível usado na academia.')}</p>
  {isBjj(sport)&&beltPreset(value)?.key==='red'&&Number(count)===10&&<label>{gradeFederationLabel(locale)}<input name="grade_federation" required maxLength={120} value={accreditingFederation} onChange={e=>setAccreditingFederation(e.target.value)}/></label>}
  {value&&<div className="belt-preview"><Belt grade={value} degrees={Number(count)||0} color={paint} discipline={sport} locale={locale}/></div>}
 </>;
}
