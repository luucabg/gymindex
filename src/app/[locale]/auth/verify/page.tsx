import Link from 'next/link';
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
 return <main className="organization-picker"><Link href={`/${locale}`} aria-label="gymindex"><Brand/></Link><h1>{tr(locale,'Confirma tu acceso','Confirm your access','Confirme o seu acesso')}</h1><p>{tr(locale,'Continúa para verificar tu correo y abrir gymindex.','Continue to verify your email and open gymindex.','Continue para verificar o seu email e abrir o gymindex.')}</p><ActionForm action={confirmEmail} locale={locale} label={tr(locale,'Confirmar y continuar','Confirm and continue','Confirmar e continuar')}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="token_hash" value={query.token_hash}/><input type="hidden" name="type" value={query.type}/><input type="hidden" name="next" value={safeReturnPath(query.next,locale)}/></ActionForm>{query.type==='email_change'&&<Link href={`/${locale}/login`}>{tr(locale,'Iniciar sesión','Sign in','Iniciar sessão')}</Link>}</main>;
}
