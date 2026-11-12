import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {billingAction} from '@/modules/billing/actions';
import {ActionForm} from './action-form';
import {ContextFields} from './fields';
import {TaskDialog} from './task-dialog';

export type StudentPause = {state:'available'|'scheduled'|'paused'|'resume_scheduled';date:string;id?:string;resume_on?:string|null};

export function StudentMembershipPause({locale,contract,pause,canManage}:{locale:Locale;contract:string;pause:StudentPause;canManage:boolean}){
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 const format=(day:string)=>new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
 const date=format(pause.date),actionDate=pause.state==='paused'?pause.resume_on:pause.date;
 const action=pause.state==='available'?'pause':pause.state==='scheduled'?'undo':pause.state==='paused'?'resume':null;
 const title=action==='pause'?t('Pausar cuota','Pause membership','Pausar quota'):action==='undo'?t('Anular pausa','Undo pause','Anular pausa'):t('Reanudar cuota','Resume membership','Retomar quota');
 const status=pause.state==='available'?t('Renovación activa','Renews monthly','Renovação ativa'):
  pause.state==='scheduled'?t(`Pausa desde el ${date}`,`Pauses on ${date}`,`Pausa a partir de ${date}`):
  pause.state==='paused'?t(`En pausa desde el ${date}`,`Paused since ${date}`,`Em pausa desde ${date}`):
  t(`En pausa. Se reanuda el ${date}`,`Paused. Resumes on ${date}`,`Em pausa. Retoma a ${date}`);
 const review=action==='pause'?t(`Se detienen las mensualidades desde el ${date}. Se conservan las cuotas emitidas y el acceso pagado.`,`Monthly fees stop on ${date}. Existing fees and paid access are kept.`,`As mensalidades param a partir de ${date}. Mantêm-se as quotas emitidas e o acesso pago.`):
  action==='undo'?t(`La cuota seguirá renovándose el ${date}.`,`The membership will still renew on ${date}.`,`A quota continuará a renovar a ${date}.`):
  actionDate?t(`La próxima mensualidad se genera el ${format(actionDate)}. Los meses en pausa quedan sin cuota.`,`The next monthly fee is issued on ${format(actionDate)}. Paused months stay free of fees.`,`A próxima mensalidade é emitida a ${format(actionDate)}. Os meses em pausa ficam sem quota.`):undefined;
 return <div className="membership-pause">
  <div role="status"><strong>{t('Mensualidad','Monthly membership','Mensalidade')}</strong><p>{status}</p></div>
  {canManage&&action&&actionDate&&<TaskDialog key={`${contract}:${action}:${pause.id??pause.date}`} locale={locale} title={title} description={review} closeLabel={t('Cancelar','Cancel','Cancelar')}>
   <ActionForm action={billingAction} locale={locale} label={action==='pause'?t('Programar pausa','Schedule pause','Agendar pausa'):action==='undo'?t('Confirmar anulación','Confirm undo','Confirmar anulação'):t('Programar reanudación','Schedule restart','Agendar retoma')}>
    <ContextFields locale={locale} operation="student-pause" id={pause.id??crypto.randomUUID()}/>
    <input type="hidden" name="contract_id" value={contract}/>
    <input type="hidden" name="pause_action" value={action}/>
    <input type="hidden" name="pause_on" value={actionDate}/>
   </ActionForm>
  </TaskDialog>}
 </div>;
}
