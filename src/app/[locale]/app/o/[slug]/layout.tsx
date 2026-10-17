import {notFound} from 'next/navigation';
import {isLocale} from '@/content/public-site';
import {organizationContext} from '@/modules/core/data';
import {AppShell} from '@/components/private/app-shell';
export default async function Layout({params,children}:{params:Promise<{locale:string;slug:string}>;children:React.ReactNode}){
 const {locale,slug}=await params;if(!isLocale(locale))notFound();
 const context=await organizationContext(locale,slug);
 return <AppShell locale={locale} context={context}>{children}</AppShell>;
}
