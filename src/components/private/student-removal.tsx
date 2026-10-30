'use client';
import {useState} from 'react';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {studentRemovalAction} from '@/modules/core/student-actions';
import {ActionForm} from './action-form';
import {TaskDialog} from './task-dialog';

export function StudentRemoval({locale,student,name,list,discipline}:{locale:Locale;student:string;name:string;list:string;discipline?:{id:string;name:string;revision:number}}){
 const [confirmation,setConfirmation]=useState(''),[confirmed,setConfirmed]=useState(false);
 const title=discipline?tr(locale,`Quitar ${discipline.name}`,`Remove ${discipline.name}`,`Retirar ${discipline.name}`):tr(locale,'Eliminar alumno','Delete student','Eliminar aluno');
 return <TaskDialog locale={locale} title={title} destructive onClose={()=>{setConfirmation('');setConfirmed(false);}} description={discipline?tr(locale,'Se quitará de sus deportes actuales. Conservamos los ascensos y asistencias. Su cuota no cambia.','This removes it from current disciplines. Promotions and attendance are retained. The membership is unchanged.','Será retirada das modalidades atuais. As graduações e presenças mantêm-se. A quota não muda.'):tr(locale,'Se eliminarán su ficha y sus asistencias en esta academia. No se puede deshacer. El historial guardado en su cuenta personal se conserva.','Their profile and attendance at this academy will be deleted. This cannot be undone. History saved in their personal account is retained.','A ficha e as presenças nesta academia serão eliminadas. Não é possível anular. O histórico guardado na conta pessoal mantém-se.')}>
  <p><strong>{name}</strong></p>
  <ActionForm locale={locale} action={studentRemovalAction} label={discipline?tr(locale,'Confirmar y quitar deporte','Confirm and remove discipline','Confirmar e retirar modalidade'):tr(locale,'Eliminar definitivamente','Delete permanently','Eliminar definitivamente')} pendingLabel={tr(locale,'Confirmando…','Confirming…','A confirmar…')} className="destructive-form" submitDisabled={discipline?!confirmed:confirmation.trim()!==name} resetOnSuccess={false}>
   <input type="hidden" name="locale" value={locale}/><input type="hidden" name="student_id" value={student}/><input type="hidden" name="list" value={list}/><input type="hidden" name="kind" value={discipline?'discipline':'student'}/>
   {discipline?<><input type="hidden" name="discipline_id" value={discipline.id}/><input type="hidden" name="revision" value={discipline.revision}/><label className="checkbox-label"><input type="checkbox" name="confirmed" required checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/><span>{tr(locale,`Quiero quitar ${discipline.name} de sus deportes actuales.`,`I want to remove ${discipline.name} from current disciplines.`,`Quero retirar ${discipline.name} das modalidades atuais.`)}</span></label></>:<label>{tr(locale,'Escribe su nombre completo para confirmar','Enter their full name to confirm','Escreva o nome completo para confirmar')}<input name="confirmation" required maxLength={120} autoComplete="off" spellCheck={false} value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label>}
  </ActionForm>
 </TaskDialog>;
}
