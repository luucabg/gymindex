import Link from 'next/link';
import {MailCheck} from 'lucide-react';
import {notFound,redirect} from 'next/navigation';
import {Brand} from '@/components/brand';
import {ActionForm} from '@/components/private/action-form';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {confirmEmail} from '@/modules/auth/actions';
import {safeReturnPath} from '@/lib/auth/redirect';
import '@/styles/private.css';

export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{token_hash?:string|string[];type?:string|string[];next?:string|string[]}>}){
 const {locale}=await params,query=await searchParams;
 if(!isLocale(locale))notFound();
 if(typeof query.token_hash!=='string'||!/^(?:pkce_)?[a-f0-9]{32,128}$/.test(query.token_hash)||typeof query.type!=='string'||!['email','recovery','invite','magiclink','email_change'].includes(query.type))redirect(`/${locale}/login?link=expired&next=${encodeURIComponent(safeReturnPath(query.next,locale))}`);
 return <main className="organization-picker auth-confirm"><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><section aria-labelledby="confirmation-title"><span className="confirmation-icon"><MailCheck size={28} aria-hidden/></span><h1 id="confirmation-title">{tr(locale,'Confirma tu correo','Confirm your email','Confirme o seu email')}</h1><p className="confirmation-description">{tr(locale,'Un último paso para acceder a tu cuenta de gymindex.','One last step to access your gymindex account.','Um último passo para aceder à sua conta gymindex.')}</p><ActionForm action={confirmEmail} locale={locale} label={tr(locale,'Confirmar y continuar','Confirm and continue','Confirmar e continuar')} pendingLabel={tr(locale,'Verificando tu correo…','Verifying your email…','A verificar o seu email…')}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="token_hash" value={query.token_hash}/><input type="hidden" name="type" value={query.type}/><input type="hidden" name="next" value={safeReturnPath(query.next,locale)}/></ActionForm>{query.type==='email_change'&&<Link className="confirmation-signin" href={`/${locale}/login`}>{tr(locale,'Iniciar sesión','Sign in','Iniciar sessão')}</Link>}</section></main>;
}
