'use client';

import {useState} from 'react';
import Link from './academy-link';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {coreAction} from '@/modules/core/actions';
import {ActionForm} from './action-form';
import {ContextFields} from './fields';

export type SportUsage={discipline:string;schedules:number;upcoming:number;students:number;contracts:number};

export function OrganizationSports({locale,org,base,disciplines,usage}:{locale:Locale;org:string;base:string;disciplines:string[];usage:SportUsage[]}){
 const [selected,setSelected]=useState(disciplines);
 const [draft,setDraft]=useState('');
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const candidate=draft.trim();
 const existing=disciplines.find(sport=>sport.trim().toLowerCase()===candidate.toLowerCase());
 const duplicate=Boolean(existing&&selected.includes(existing));
 const next=candidate&&!duplicate?[...selected,existing??candidate]:selected;
 const removed=usage.filter(sport=>!next.includes(sport.discipline));
 const blocked=removed.filter(sport=>sport.schedules+sport.upcoming+sport.students+sport.contracts>0);
 const changed=next.length!==disciplines.length||disciplines.some(sport=>!next.includes(sport));
 return <ActionForm action={coreAction} locale={locale} className="organization-sports" label={t('Guardar deportes','Save sports','Guardar modalidades')} submitDisabled={!changed||!next.length||next.length>12||duplicate||blocked.length>0}>
  <ContextFields locale={locale} org={org} operation="organization-sports"/>
  {disciplines.map(sport=><input key={sport} type="hidden" name="expected_sports" value={sport}/>)}
  {next.map(sport=><input key={sport} type="hidden" name="disciplines" value={sport}/>)}
  <fieldset className="choice-group">
   <legend>{t('Deportes que enseña tu academia','Sports taught at your academy','Modalidades da academia')}</legend>
   {disciplines.map(sport=><label key={sport} className="choice"><input type="checkbox" checked={selected.includes(sport)} onChange={event=>setSelected(event.target.checked?[...selected,sport]:selected.filter(name=>name!==sport))}/>{sport}</label>)}
  </fieldset>
  <label>{t('Añadir un deporte','Add a sport','Adicionar uma modalidade')}<input value={draft} onChange={event=>setDraft(event.target.value)} maxLength={60} placeholder={t('Por ejemplo, Judo','For example, Judo','Por exemplo, Judo')}/></label>
  {!next.length&&<p role="status" className="field-hint">{t('Deja al menos un deporte seleccionado.','Keep at least one sport selected.','Mantenha pelo menos uma modalidade selecionada.')}</p>}
  {next.length>12&&<p role="status" className="field-hint">{t('Puedes guardar hasta 12 deportes.','You can save up to 12 sports.','Pode guardar até 12 modalidades.')}</p>}
  {duplicate&&<p role="status" className="field-hint">{t('Ese deporte ya está seleccionado.','That sport is already selected.','Essa modalidade já está selecionada.')}</p>}
  {blocked.length>0&&<div role="status" className="app-notice">
   <strong>{t('Estos deportes siguen en uso','These sports are still in use','Estas modalidades continuam em uso')}</strong>
   {blocked.map(sport=><div key={sport.discipline}>
    <p><strong>{sport.discipline}</strong></p>
    <ul>
     {sport.schedules>0&&<li>{sport.schedules===1?t('1 horario activo.','1 active schedule.','1 horário ativo.'):t(`${sport.schedules} horarios activos.`,`${sport.schedules} active schedules.`,`${sport.schedules} horários ativos.`)} <Link preserveLocation={false} href={`${base}/classes?view=week`}>{t('Revisar horarios','Review timetable','Ver horários')}</Link></li>}
     {sport.upcoming>0&&<li>{sport.upcoming===1?t('1 clase próxima.','1 upcoming class.','1 aula futura.'):t(`${sport.upcoming} clases próximas.`,`${sport.upcoming} upcoming classes.`,`${sport.upcoming} aulas futuras.`)} <Link preserveLocation={false} href={`${base}/classes?view=sessions`}>{t('Revisar clases','Review classes','Ver aulas')}</Link></li>}
     {sport.students>0&&<li>{sport.students===1?t('1 alumno activo.','1 active student.','1 aluno ativo.'):t(`${sport.students} alumnos activos.`,`${sport.students} active students.`,`${sport.students} alunos ativos.`)} <Link preserveLocation={false} href={`${base}/students`}>{t('Revisar alumnos','Review students','Ver alunos')}</Link></li>}
     {sport.contracts>0&&<li>{sport.contracts===1?t('1 cuota vinculada.','1 linked membership.','1 quota associada.'):t(`${sport.contracts} cuotas vinculadas.`,`${sport.contracts} linked memberships.`,`${sport.contracts} quotas associadas.`)} <Link preserveLocation={false} href={`${base}/payments`}>{t('Revisar cuotas','Review fees','Ver quotas')}</Link></li>}
    </ul>
   </div>)}
   <p>{t('Gestiona esas clases, alumnos o cuotas antes de quitar el deporte.','Review those classes, students or fees before removing the sport.','Trate das aulas, dos alunos ou das quotas antes de retirar a modalidade.')}</p>
  </div>}
  {removed.length>0&&<p className="field-hint">{t('Las clases pasadas y sus asistencias se conservan en el historial.','Past classes and attendance remain in your history.','As aulas anteriores e as presenças ficam no histórico.')}</p>}
 </ActionForm>;
}
