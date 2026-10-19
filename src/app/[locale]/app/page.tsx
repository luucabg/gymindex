import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import { requireUser } from "@/lib/auth/server";
import { memberOrganizations,optional,type Onboarding } from "@/modules/core/data";
import "@/styles/private.css";
export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{area?:string}>}) {
  const {locale}=await params; if(!isLocale(locale)) notFound();
  const {db,user}=await requireUser(locale);
  const orgs=await memberOrganizations(db,user.id);
  const personal=await db.from('student_accounts').select('user_id').eq('user_id',user.id).maybeSingle();
  if(personal.error)throw new Error('student_account_unavailable');
  if((personal.data||user.user_metadata?.student_access===true)&&!orgs.length)redirect(`/${locale}/training`);
  if(personal.data&&(await searchParams).area!=='manage')return <main className="organization-picker"><Brand/><h1>{tr(locale,'¿Qué quieres hacer?','What would you like to do?','O que pretende fazer?')}</h1><div><Link href={`/${locale}/training`}><strong>{tr(locale,'Mi progreso como alumno','My progress as a student','O meu progresso como aluno')}</strong></Link><Link href={`/${locale}/app?area=manage`}><strong>{tr(locale,'Gestionar mis equipos','Manage my teams','Gerir as minhas equipas')}</strong></Link></div></main>;
  const progress=optional(await db.from("onboarding_progress").select("*").eq("user_id",user.id).maybeSingle<Onboarding>());
  if(progress&&!progress.completed_at&&orgs.length<=1) redirect(`/${locale}/onboarding`);
  if(!orgs.length) redirect(`/${locale}/onboarding`);
  if(orgs.length===1) redirect(`/${locale}/app/o/${orgs[0].slug}`);
  return <main className="organization-picker"><Brand/><h1>{privateCopy[locale].chooseOrg}</h1>{progress&&!progress.completed_at&&<Link className="back-link" href={`/${locale}/onboarding`}>{tr(locale,"Continuar configuración","Continue setup","Continuar configuração")}</Link>}<div>{orgs.map(org=><Link key={org.id} href={`/${locale}/app/o/${org.slug}`}><span className="org-monogram">{org.name.slice(0,2).toUpperCase()}</span><strong>{org.name}</strong></Link>)}</div></main>;
}
