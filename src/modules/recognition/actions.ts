"use server";
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {privateCopy} from '@/content/private-app';
import type {FormState} from '@/components/private/action-form';
export async function reviewRecognition(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es';const {db}=await requireUser(locale);
 const {error}=await db.rpc('review_recognition',{p_job:String(form.get('job_id')),p_students:form.getAll('student_id').map(String)});
 if(error)return{error:privateCopy[locale].error};
 revalidatePath(`/${locale}/app`,'layout');return{success:privateCopy[locale].saved};
}
