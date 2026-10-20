import {notFound} from 'next/navigation';
import {isLocale} from '@/content/public-site';
import {RemoteConsentPage} from '@/components/private/remote-consent-page';
import '@/styles/private.css';
import '@/styles/consent.css';
export const dynamic='force-dynamic';
export const metadata={title:'gymindex | Consentimiento',robots:{index:false,follow:false},referrer:'no-referrer' as const};
export default async function Page({params}:{params:Promise<{locale:string}>}){const{locale}=await params;if(!isLocale(locale))notFound();return <RemoteConsentPage locale={locale}/>;}
