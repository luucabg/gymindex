"use server";
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {privateCopy} from '@/content/private-app';
import type {FormState} from '@/components/private/action-form';
export async function reviewRecognition(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es';const {db}=await requireUser(locale);
 let assignments;try{const raw=String(form.get('assignments')||'');if(raw.length>40000)throw Error('invalid');assignments=JSON.parse(raw);}catch{return{error:privateCopy[locale].error};}
 const {error}=await db.rpc('review_recognition_faces',{p_job:String(form.get('job_id')),p_assignments:assignments});
 if(error)return{error:privateCopy[locale].error};
 revalidatePath(`/${locale}/app`,'layout');return{success:privateCopy[locale].saved};
}
