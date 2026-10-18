'use client';
import {useRef,useState} from 'react';
import {ChevronRight} from 'lucide-react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {beltName,beltCategoryKey,degreeText,nextBjjRank} from '@/lib/belts';
import {studentDisciplineAction} from '@/modules/core/student-actions';
import {ActionForm} from './action-form';
import {Belt} from './belt';

export function BjjPromotion({locale,student,discipline,grade,degrees,revision,today}:{locale:Locale;student:string;discipline:string;grade:string;degrees:number;revision:number;today:string}){
 const [open,setOpen]=useState(false),trigger=useRef<HTMLButtonElement>(null),next=nextBjjRank(grade,degrees);
 if(!next)return null;
 const label=beltCategoryKey(next.grade,discipline)===beltCategoryKey(grade,discipline)?tr(locale,'Siguiente grado','Next degree','Próximo grau'):tr(locale,'Siguiente cinturón','Next belt','Próxima faixa');
 return <div className="bjj-promotion">
  <button ref={trigger} type="button" className="button button-outline" aria-expanded={open} disabled={open} onClick={()=>setOpen(true)}>{label}<ChevronRight size={18} aria-hidden/></button>
  {open&&<div className="promotion-confirm" role="region" aria-label={tr(locale,'Registrar ascenso','Record promotion','Registar graduação')}>
   <h4>{tr(locale,'Registrar ascenso','Record promotion','Registar graduação')}</h4>
   <p>{beltName(grade,locale)} ({degreeText(degrees,locale)})</p>
   <div className="promotion-next"><span>{tr(locale,'Nuevo nivel','New rank','Novo nível')}</span><Belt grade={next.grade} degrees={next.degrees} discipline={discipline} locale={locale}/></div>
   {next.degrees===10&&<p className="field-hint">{tr(locale,'El 10.º grado es honorífico y la IBJJF lo reserva a los pioneros del BJJ. Registra únicamente un reconocimiento ya acreditado; gymindex no certifica graduaciones.','The 10th degree is honorary and reserved by the IBJJF for BJJ pioneers. Only record an existing, documented recognition; gymindex does not certify ranks.','O 10.º grau é honorífico e reservado pela IBJJF aos pioneiros do BJJ. Registe apenas um reconhecimento já comprovado; o gymindex não certifica graduações.')}</p>}
   <ActionForm locale={locale} action={studentDisciplineAction} label={tr(locale,'Confirmar ascenso','Confirm promotion','Confirmar graduação')}>
    <input type="hidden" name="locale" value={locale}/><input type="hidden" name="student_id" value={student}/><input type="hidden" name="discipline" value={discipline}/><input type="hidden" name="revision" value={revision}/><input type="hidden" name="grade" value={next.grade}/><input type="hidden" name="degrees" value={next.degrees}/><input type="hidden" name="active" value="true"/>
    <label>{tr(locale,'Fecha del ascenso','Promotion date','Data da graduação')}<input name="since" type="date" autoFocus required min="1900-01-01" max={today} defaultValue={today}/></label>
    <p className="field-hint">{tr(locale,'Las clases y horas de este nivel se cuentan desde esta fecha. El historial anterior se conserva.','Classes and hours at this rank are counted from this date. Previous history is retained.','As aulas e horas neste nível são contadas a partir desta data. O histórico anterior mantém-se.')}</p>
    <button type="button" className="button button-outline" onClick={()=>{setOpen(false);requestAnimationFrame(()=>trigger.current?.focus());}}>{tr(locale,'Cancelar','Cancel','Cancelar')}</button>
   </ActionForm>
  </div>}
 </div>;
}
