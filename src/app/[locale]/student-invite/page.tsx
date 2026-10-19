import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Brand} from '@/components/brand';
import {AppLanguages} from '@/components/private/app-languages';
import {ActionForm} from '@/components/private/action-form';
import {ContextFields} from '@/components/private/fields';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {createClient} from '@/lib/auth/server';
import {studentAccountAction} from '@/modules/student-account/actions';
import {signOut} from '@/modules/auth/actions';
import '@/styles/private.css';
import '@/styles/student-account.css';
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{token?:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();const {token}=await searchParams;
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt),valid=typeof token==='string'&&/^[a-f0-9]{64}$/.test(token);
 const db=await createClient(),{data:{user}}=await db.auth.getUser(),next=`/${locale}/student-invite${valid?'?token='+token:''}`;
 const preview=valid&&user?.email_confirmed_at?await db.rpc('student_invitation_preview',{p_token:token}):null;
 if(preview?.error)throw new Error('student_invitation_unavailable');const invite=preview?.data?.[0];
 return <main className="student-invitation"><div className="student-invitation-top"><Brand/><AppLanguages locale={locale}/></div><h1>{t('Tu acceso como alumno','Your student access','O seu acesso como aluno')}</h1>
 {!valid?<p role="alert">{t('El enlace no es válido. Pide una nueva invitación a tu academia.','Invalid link. Ask your academy for a new invitation.','Ligação inválida. Peça um novo convite à academia.')}</p>:!user?.email_confirmed_at?<><p>{t('Entra con el correo que ha recibido esta invitación. Si ya utilizas gymindex para gestionar una academia, usa esa misma cuenta cuando el correo coincida.','Sign in with the email that received this invitation. If you already manage an academy with that email, use the same account.','Entre com o email que recebeu este convite. Se já gere uma academia com esse email, use a mesma conta.')}</p><div className="student-actions"><Link className="button button-blue" href={`/${locale}/login?next=${encodeURIComponent(next)}`}>{t('Ya tengo cuenta','I have an account','Já tenho conta')}</Link><Link className="button button-outline" href={`/${locale}/register?next=${encodeURIComponent(next)}`}>{t('Crear mi cuenta','Create my account','Criar a minha conta')}</Link></div><p className="field-hint">{t('Acceso personal sin suscripción para mayores de 18 años.','Personal access without a subscription for adults aged 18 or older.','Acesso pessoal sem subscrição para maiores de 18 anos.')}</p></>:<>
 <p className="field-hint">{user.email}</p>{invite?<><div className="student-academy-card"><h2>{invite.student_name}</h2><p>{invite.academy_name}</p><small>{invite.location_name}</small></div><p>{t('Vincularás esta ficha a tu cuenta. Podrás consultar su historial y decidir si lo compartes con otra academia. No se comparte automáticamente.','You will link this student profile to your account. You can view its history and decide whether to share it with another academy. Sharing is never automatic.','Vai ligar esta ficha à sua conta. Pode consultar o histórico e decidir se o partilha com outra academia. A partilha não é automática.')}</p><ActionForm locale={locale} action={studentAccountAction} label={t('Vincular mi ficha','Link my profile','Ligar a minha ficha')}><ContextFields locale={locale} operation="accept"/><input type="hidden" name="token" value={token}/><input type="hidden" name="version" value="2026-10-19"/><label className="choice"><input type="checkbox" name="confirmed" required/><span>{t('Esta ficha es mía, soy mayor de 18 años y acepto las ','This profile is mine, I am 18 or older and accept the ','Esta ficha é minha, sou maior de 18 anos e aceito as ')}<Link href={`/${locale}/student-terms`} target="_blank" rel="noreferrer">{t('condiciones del área de alumno','student area terms','condições da área de aluno')}</Link>.</span></label></ActionForm></>:<p role="alert" className="app-notice">{t('La invitación ha caducado, ya se ha usado o corresponde a otro correo. Revisa tu cuenta o pide un enlace nuevo.','The invitation has expired, was already used or belongs to another email. Check your account or request a new link.','O convite expirou, já foi usado ou pertence a outro email. Verifique a conta ou peça uma nova ligação.')}</p>}
 <div className="student-actions"><Link href={`/${locale}/training`}>{t('Ir a mi área de alumno','Go to my student area','Ir para a minha área de aluno')}</Link><form action={signOut}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="next" value={next}/><button className="button button-outline">{t('Usar otro correo','Use another email','Usar outro email')}</button></form></div></>}
 </main>;
}
