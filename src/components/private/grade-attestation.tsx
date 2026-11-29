import {ActionForm} from './action-form';
import {ContextFields} from './fields';
import {GraduationDiplomaLink} from './graduation-diploma-link';
import {studentAccountAction} from '@/modules/student-account/actions';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

export function GradeAttestation({locale, student, id, date, confirmation, canConfirm}: {
  locale: Locale; student: string; id: number; date: string | null; confirmation?: {professor: string}; canConfirm: boolean;
}) {
  const t = (es: string, en: string, pt: string) => tr(locale, es, en, pt);
  const withdraw = t('Retirar confirmación', 'Withdraw confirmation', 'Retirar confirmação');
  if (confirmation) return <div className="grade-attestation">
    <p className="history-confirmed">{t('Graduación confirmada', 'Promotion confirmed', 'Graduação confirmada')}. {confirmation.professor}</p>
    {date && <GraduationDiplomaLink locale={locale} student={student} history={id}/>}
    {canConfirm && <details>
      <summary>{withdraw}</summary>
      <p>{t('Se conservará el nivel como anotación del historial.', 'The rank will remain in the history as a recorded entry.', 'O nível será conservado como registo no histórico.')}</p>
      <ActionForm action={studentAccountAction} locale={locale} label={withdraw}>
        <ContextFields locale={locale} operation="withdraw-attestation"/>
        <input type="hidden" name="history" value={id}/>
      </ActionForm>
    </details>}
  </div>;

  if (!canConfirm || !date) return <small>{t(
    'Registro sin confirmación de graduación',
    'Record without promotion confirmation',
    'Registo sem confirmação de graduação',
  )}</small>;

  const confirm = t('Confirmar graduación', 'Confirm promotion', 'Confirmar graduação');
  return <div className="grade-attestation">
    <details>
      <summary>{t('Confirmar para emitir diploma', 'Confirm to issue diploma', 'Confirmar para emitir diploma')}</summary>
      <ActionForm locale={locale} action={studentAccountAction} label={confirm}>
        <ContextFields locale={locale} operation="attest"/>
        <input type="hidden" name="history" value={id}/>
        <label>{t('Profesor que concedió el ascenso', 'Instructor who awarded the promotion', 'Professor que atribuiu a graduação')}
          <input name="professor" minLength={2} maxLength={120} required autoComplete="off"/>
        </label>
        <label className="choice"><input type="checkbox" name="confirmed" required/><span>{t(
          'Confirmo el nivel, la fecha y el profesor en nombre de la academia.',
          'I confirm the rank, date and instructor on behalf of the academy.',
          'Confirmo o nível, a data e o professor em nome da academia.',
        )}</span></label>
      </ActionForm>
    </details>
  </div>;
}
