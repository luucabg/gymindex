import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Brand} from '@/components/brand';
import {AppLanguages} from '@/components/private/app-languages';
import {ActionForm} from '@/components/private/action-form';
import {ContextFields} from '@/components/private/fields';
import {LEGAL_VERSION} from '@/content/legal/version';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {authConfigured,createClient} from '@/lib/auth/server';
import {studentAccountAction} from '@/modules/student-account/actions';
import {signOut} from '@/modules/auth/actions';
import '@/styles/private.css';
import '@/styles/student-account.css';
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{token?:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const {token}=await searchParams;
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt),valid=typeof token==='string'&&/^[a-f0-9]{64}$/.test(token);
 const db=valid&&authConfigured()?await createClient():null;
 const user=db?(await db.auth.getUser()).data.user:null;
 const next=`/${locale}/student-invite${valid?'?token='+token:''}`;
 const preview=valid&&db&&user?.email_confirmed_at?await db.rpc('student_invitation_preview',{p_token:token}):null;
 const invite=preview?.data?.[0];
 return <main className="student-invitation"><div className="student-invitation-top"><Brand/><AppLanguages locale={locale}/></div><h1>{t('Tu acceso como alumno','Your student access','O seu acesso como aluno')}</h1>
 {!valid?<><p role="alert">{t('El enlace no es válido. Pide una nueva invitación a tu academia.','Invalid link. Ask your academy for a new invitation.','Ligação inválida. Peça um novo convite à academia.')}</p><div className="student-actions"><Link className="button button-outline" href={`/${locale}/training`}>{t('Ir a mi área de alumno','Go to my student area','Ir para a minha área de aluno')}</Link></div></>:!user?.email_confirmed_at?<><p>{t('Entra con el correo que ha recibido esta invitación. Si ya utilizas gymindex para gestionar una academia, usa esa misma cuenta cuando el correo coincida.','Sign in with the email that received this invitation. If you already manage an academy with that email, use the same account.','Entre com o email que recebeu este convite. Se já gere uma academia com esse email, use a mesma conta.')}</p><div className="student-actions"><Link className="button button-blue" href={`/${locale}/login?next=${encodeURIComponent(next)}`}>{t('Ya tengo cuenta','I have an account','Já tenho conta')}</Link><Link className="button button-outline" href={`/${locale}/register?next=${encodeURIComponent(next)}`}>{t('Crear mi cuenta','Create my account','Criar a minha conta')}</Link></div><p className="field-hint">{t('Acceso personal sin suscripción para mayores de 18 años.','Personal access without a subscription for adults aged 18 or older.','Acesso pessoal sem subscrição para maiores de 18 anos.')}</p></>:<>
 <p className="field-hint">{user.email}</p>{preview?.error?<div className="app-notice" role="alert">
  <p>{t('No hemos podido consultar la invitación. Vuelve a intentarlo en unos instantes.','We could not load your invitation. Try again shortly.','Não foi possível consultar o convite. Tente novamente dentro de momentos.')}</p>
  <a className="button button-outline" href={next}>{t('Volver a intentar','Try again','Tentar novamente')}</a>
 </div>:invite?<><div className="student-academy-card"><h2>{invite.student_name}</h2><p>{invite.academy_name}</p><small>{invite.location_name}</small></div><p>{t('Tu historial queda en tu cuenta aunque cambies de academia o esta deje gymindex. Puedes compartirlo o borrarlo.','Your history stays in your account if you change academies or your academy leaves gymindex. You can share or delete it.','O histórico fica na sua conta se mudar de academia ou se esta deixar o gymindex. Pode partilhá-lo ou apagá-lo.')}</p><ActionForm locale={locale} action={studentAccountAction} label={t('Vincular mi ficha','Link my profile','Ligar a minha ficha')}><ContextFields locale={locale} operation="accept"/><input type="hidden" name="token" value={token}/><input type="hidden" name="version" value={LEGAL_VERSION}/><label className="choice"><input type="checkbox" name="confirmed" required/><span>{t('Esta ficha es mía, soy mayor de 18 años, quiero conservar mi copia personal y acepto las ','This profile is mine, I am 18 or older, want to keep a personal copy and accept the ','Esta ficha é minha, sou maior de 18 anos, quero conservar a minha cópia pessoal e aceito as ')}<Link href={`/${locale}/student-terms?version=${LEGAL_VERSION}`} target="_blank" rel="noreferrer">{t('condiciones del área de alumno','student area terms','condições da área de aluno')}</Link>.</span></label></ActionForm></>:<p role="alert" className="app-notice">{t('La invitación ha caducado, ya se ha usado o corresponde a otro correo. Revisa tu cuenta o pide un enlace nuevo.','The invitation has expired, was already used or belongs to another email. Check your account or request a new link.','O convite expirou, já foi usado ou pertence a outro email. Verifique a conta ou peça uma nova ligação.')}</p>}
 <div className="student-actions"><Link href={`/${locale}/training`}>{t('Ir a mi área de alumno','Go to my student area','Ir para a minha área de aluno')}</Link><form action={signOut}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="next" value={next}/><button className="button button-outline">{t('Usar otro correo','Use another email','Usar outro email')}</button></form></div></>}
 </main>;
}
