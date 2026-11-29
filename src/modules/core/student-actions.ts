'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {requireUser} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {gradeFederationErrors,tr} from '@/content/private-app';
import type {FormState} from '@/components/private/action-form';
import {studentListSearch} from '@/lib/academy-view';
export async function studentDisciplineAction(_:FormState,form:FormData):Promise<FormState>{
 const locale=isLocale(String(form.get('locale')))?String(form.get('locale')) as 'es'|'en'|'pt':'es';
 const {db}=await requireUser(locale),value=(key:string)=>String(form.get(key)||'');
 const result=await db.rpc('save_student_discipline',{p_student:value('student_id'),p_discipline:value('discipline'),p_grade:value('grade'),p_degrees:Number(value('degrees')),p_since:value('since')||null,p_active:value('active')!=='false',p_revision:Number(value('revision')),p_color:value('grade_color')||null,p_federation:form.get('grade_federation')?.toString().trim()??null});
 if(result.error){
  const message=result.error.message;
  const federation=Object.entries(gradeFederationErrors).find(([code])=>message.includes(code))?.[1];
  if(federation)return {error:tr(locale,...federation)};
  return {error:message.includes('stale_student_discipline')?tr(locale,'Otra persona ha actualizado este deporte. Recarga la ficha antes de guardar.','Someone else updated this discipline. Reload the profile before saving.','Outra pessoa atualizou esta modalidade. Recarregue a ficha antes de guardar.'):tr(locale,'No se ha podido guardar. Revisa el nivel, los grados y la fecha.','Could not save. Check the level, degrees and date.','Não foi possível guardar. Verifique o nível, os graus e a data.')};
 }
 revalidatePath(`/${locale}/app`,'layout');
 return {success:tr(locale,'Deporte y progreso actualizados.','Discipline and progress updated.','Modalidade e progresso atualizados.')};
}

export async function studentRemovalAction(_:FormState,form:FormData):Promise<FormState>{
 const locale=isLocale(String(form.get('locale')))?String(form.get('locale')) as 'es'|'en'|'pt':'es';
 const {db}=await requireUser(locale),value=(key:string)=>String(form.get(key)||'');
 const kind=value('kind');if(!['student','discipline'].includes(kind))return {error:tr(locale,'Acción no disponible.','Action unavailable.','Ação indisponível.')};
 const scope=await db.from('students').select('id,organization_id,location_id').eq('id',value('student_id')).maybeSingle();
 if(scope.error||!scope.data)return {error:tr(locale,'La ficha ya no está disponible. Vuelve a Alumnos y comprueba la lista.','This profile is no longer available. Return to Students and check the list.','A ficha já não está disponível. Volte a Alunos e consulte a lista.')};
 if(kind==='discipline'&&value('confirmed')!=='on')return {error:tr(locale,'Confirma que quieres quitar este deporte.','Confirm that you want to remove this discipline.','Confirme que pretende retirar esta modalidade.')};
 const result=kind==='student'?await db.rpc('delete_student',{p_student:scope.data.id,p_confirmation:value('confirmation')}):await db.rpc('remove_student_discipline',{p_student:scope.data.id,p_discipline:value('discipline_id'),p_revision:Number(value('revision'))});
 if(result.error){
  const messages:Record<string,[string,string,string]>={
   student_confirmation_required:['El nombre no coincide. Escríbelo como aparece en la ficha.','The name does not match. Enter it as shown in the profile.','O nome não coincide. Escreva-o como aparece na ficha.'],
   student_financial_history:['Este alumno tiene cuotas, saldos o ventas vinculadas. Desactiva su matrícula para conservar esos registros.','This student has linked memberships, balances or sales. Deactivate their enrolment to retain those records.','Este aluno tem quotas, saldos ou vendas associados. Desative a inscrição para conservar esses registos.'],
   student_consent_history:['Este alumno tiene permisos firmados que deben conservarse. Puedes desactivar su matrícula desde Datos personales.','This student has signed permissions that must be retained. You can deactivate their enrolment in Personal details.','Este aluno tem autorizações assinadas que devem ser conservadas. Pode desativar a inscrição em Dados pessoais.'],
   student_face_cleanup:['Retira primero su permiso facial y espera a que termine el borrado de su referencia.','Withdraw their facial permission first and wait for reference deletion to finish.','Retire primeiro a autorização facial e aguarde a eliminação da referência.'],
   stale_student_discipline:['El deporte ha cambiado. Recarga la ficha antes de quitarlo.','The discipline changed. Reload the profile before removing it.','A modalidade foi alterada. Recarregue a ficha antes de a retirar.'],
  };
  const matched=Object.entries(messages).find(([key])=>result.error!.message.includes(key));
  return {error:matched?tr(locale,...matched[1]):tr(locale,'No se ha podido completar. Actualiza la ficha y vuelve a intentarlo.','Could not complete the action. Refresh the profile and try again.','Não foi possível concluir. Atualize a ficha e tente novamente.')};
 }
 revalidatePath(`/${locale}/app`,'layout');
 const organization=await db.from('organizations').select('slug').eq('id',scope.data.organization_id).single();
 if(organization.error||!organization.data)return {success:tr(locale,'Cambio guardado. Vuelve a Alumnos.','Change saved. Return to Students.','Alteração guardada. Volte a Alunos.')};
 const list=studentListSearch(value('list')),base=`/${locale}/app/o/${organization.data.slug}/students`;
 redirect(kind==='student'?base+'?'+new URLSearchParams({...Object.fromEntries(new URLSearchParams(list)),deleted:'1'}):base+'/'+scope.data.id+'?'+new URLSearchParams({location:scope.data.location_id,list,removed_discipline:'1'})+'#progress');
}
