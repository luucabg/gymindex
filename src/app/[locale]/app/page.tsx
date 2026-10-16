import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import { requireUser } from "@/lib/auth/server";
import { memberOrganizations,optional,type Onboarding } from "@/modules/core/data";
import "@/styles/private.css";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{locale:string}>}) {
  const {locale}=await params; if(!isLocale(locale)) notFound();
  const {db,user}=await requireUser(locale);
  const orgs=await memberOrganizations(db,user.id);
  const progress=optional(await db.from("onboarding_progress").select("*").eq("user_id",user.id).maybeSingle<Onboarding>());
  if(progress&&!progress.completed_at&&orgs.length<=1) redirect(`/${locale}/onboarding`);
  if(!orgs.length) redirect(`/${locale}/onboarding`);
  if(orgs.length===1) redirect(`/${locale}/app/o/${orgs[0].slug}`);
  return <main className="organization-picker"><Brand/><h1>{privateCopy[locale].chooseOrg}</h1>{progress&&!progress.completed_at&&<Link className="back-link" href={`/${locale}/onboarding`}>{tr(locale,"Continuar configuración","Continue setup","Continuar configuração")}</Link>}<div>{orgs.map(org=><Link key={org.id} href={`/${locale}/app/o/${org.slug}`}><span className="org-monogram">{org.name.slice(0,2).toUpperCase()}</span><strong>{org.name}</strong></Link>)}</div></main>;
}
