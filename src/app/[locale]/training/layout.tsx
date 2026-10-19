import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {Brand} from '@/components/brand';
import {AppLanguages} from '@/components/private/app-languages';
import {TrainingNavigation} from '@/components/private/training-navigation';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {createClient} from '@/lib/auth/server';
import '@/styles/private.css';
import '@/styles/students.css';
import '@/styles/student-account.css';
export const dynamic='force-dynamic';
export default async function Layout({params,children}:{params:Promise<{locale:string}>;children:React.ReactNode}){
 const {locale}=await params;if(!isLocale(locale))notFound();const db=await createClient(),{data:{user}}=await db.auth.getUser();
 if(!user?.email_confirmed_at)redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/training`)}`);
 return <div className="training-shell"><a className="skip-link" href="#training-main">{tr(locale,'Ir al contenido','Skip to content','Ir para o conteúdo')}</a><header className="training-header"><Link href={`/${locale}/training`} aria-label="gymindex"><Brand/></Link><AppLanguages locale={locale}/></header><TrainingNavigation locale={locale}/><main id="training-main" className="training-main">{children}</main></div>;
}
