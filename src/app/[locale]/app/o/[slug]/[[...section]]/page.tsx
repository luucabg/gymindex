import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { organizationContext } from "@/modules/core/data";
import { Overview,Students,Classes,Settings,Team } from "@/components/private/academy-pages";
import { BillingPage } from "@/components/private/billing-page";
import {InventoryPage} from "@/components/private/inventory-page";
import {RecognitionPage} from "@/components/private/recognition-page";
import {ClassPhotosPage} from "@/components/private/class-photos-page";
import {ReportsPage} from "@/components/private/reports-page";
import {ConsentDocumentPage} from "@/components/private/biometric-consent";
import {uuid} from "@/lib/auth/api";
export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{locale:string;slug:string;section?:string[]}>;searchParams:Promise<Record<string,string|string[]|undefined>>}) {
 const {locale,slug,section=[]}=await params;if(!isLocale(locale)||section.length>2)notFound();
 const context=await organizationContext(locale,slug);const key=section[0]||"overview";
 const query:Record<string,string>=Object.fromEntries(Object.entries(await searchParams).map(([key,value])=>[key,Array.isArray(value)?value[0]:value]).filter(([,value])=>value!==undefined));
 const id=section[1];
 if(id&&!(key==="students"&&id==="import")&&(!["students","classes","consents"].includes(key)||!uuid(id)))notFound();
 if(key==="consents"&&!id)notFound();
 if(query.location&&(!uuid(query.location)||!context.locations.some(l=>l.id===query.location)))notFound();
 const props={locale,context,query,id};
 const pages={overview:Overview,students:Students,classes:Classes,photos:ClassPhotosPage,settings:Settings,team:Team,payments:BillingPage,inventory:InventoryPage,recognition:RecognitionPage,reports:ReportsPage,consents:ConsentDocumentPage};
 if(!Object.hasOwn(pages,key))notFound();
 const Page=pages[key as keyof typeof pages];
 return <Page {...props}/>;
}
