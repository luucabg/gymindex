import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {coreAction} from '@/modules/core/actions';
import {ActionForm} from './action-form';
import {ContextFields} from './fields';

export function OrganizationName({locale,id,name,onboarding=false}:{locale:Locale;id:string;name:string;onboarding?:boolean}){
 return <ActionForm action={coreAction} label={onboarding?tr(locale,'Guardar y continuar','Save and continue','Guardar e continuar'):tr(locale,'Guardar nombre','Save name','Guardar nome')} locale={locale} saveAndExit={onboarding}>
  <ContextFields locale={locale} org={id} operation="organization-name"/>
  {onboarding&&<input type="hidden" name="onboarding" value="true"/>}
  <label>{tr(locale,'Nombre del equipo','Team name','Nome da equipa')}<input name="name" defaultValue={name} minLength={2} maxLength={100} required autoComplete="organization"/></label>
  <p className="field-hint">{tr(locale,'Es el nombre que agrupa tus sedes. Cambiarlo conserva sus alumnos, clases y cuotas.','This name groups your locations. Changing it preserves their students, classes and fees.','Este nome agrupa os seus locais. Alterá-lo mantém os alunos, aulas e quotas.')}</p>
 </ActionForm>;
}
