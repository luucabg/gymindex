import { notFound } from "next/navigation";
import { isLocale } from "@/content/public-site";
import { organizationContext } from "@/modules/core/data";
import { AppShell } from "@/components/private/app-shell";
import { Overview,Students,Classes,Settings,Team } from "@/components/private/academy-pages";
import { BillingPage } from "@/components/private/billing-page";
import {InventoryPage} from "@/components/private/inventory-page";
import {RecognitionPage} from "@/components/private/recognition-page";
import {ReportsPage} from "@/components/private/reports-page";
export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{locale:string;slug:string;section?:string[]}>;searchParams:Promise<Record<string,string|undefined>>}) {
 const {locale,slug,section=[]}=await params;if(!isLocale(locale)||section.length>2)notFound();
 const context=await organizationContext(locale,slug);const key=section[0]||"overview";
 const props={locale,context,query:await searchParams,id:section[1]};
 const Page={overview:Overview,students:Students,classes:Classes,settings:Settings,team:Team,payments:BillingPage,inventory:InventoryPage,recognition:RecognitionPage,reports:ReportsPage}[key];
 if(!Page)notFound();
 return <AppShell locale={locale} context={context} section={key}><Page {...props}/></AppShell>;
}
