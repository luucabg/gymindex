'use server';
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import type {FormState} from '@/components/private/action-form';
export async function studentDisciplineAction(_:FormState,form:FormData):Promise<FormState>{
 const locale=isLocale(String(form.get('locale')))?String(form.get('locale')) as 'es'|'en'|'pt':'es';
 const {db}=await requireUser(locale),value=(key:string)=>String(form.get(key)||'');
 const result=await db.rpc('save_student_discipline',{p_student:value('student_id'),p_discipline:value('discipline'),p_grade:value('grade'),p_degrees:Number(value('degrees')),p_since:value('since')||null,p_active:value('active')!=='false',p_revision:Number(value('revision')),p_color:value('grade_color')||null});
 if(result.error)return {error:result.error.message.includes('stale_student_discipline')?tr(locale,'Otra persona ha actualizado este deporte. Recarga la ficha antes de guardar.','Someone else updated this discipline. Reload the profile before saving.','Outra pessoa atualizou esta modalidade. Recarregue a ficha antes de guardar.'):tr(locale,'No se ha podido guardar. Revisa el nivel, los grados y la fecha.','Could not save. Check the level, degrees and date.','Não foi possível guardar. Verifique o nível, os graus e a data.')};
 revalidatePath(`/${locale}/app`,'layout');
 return {success:tr(locale,'Deporte y progreso actualizados.','Discipline and progress updated.','Modalidade e progresso atualizados.')};
}
