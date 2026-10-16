import {notFound} from 'next/navigation';
import {isLocale} from '@/content/public-site';
import {PayerPage} from '@/components/private/payer-page';
import '@/styles/private.css';
export const dynamic='force-dynamic';
export const metadata={title:'gymindex | Cuota',robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{locale:string}>}){const{locale}=await params;if(!isLocale(locale))notFound();return <PayerPage locale={locale}/>;}
