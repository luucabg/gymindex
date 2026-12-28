import Link from "next/link";
import { Brand } from "@/components/brand";
import { ActionForm } from "./action-form";
import { privateCopy, tr } from "@/content/private-app";
import type { Locale } from "@/content/public-site";
import { authAction } from "@/modules/auth/actions";
import { authConfigured } from "@/lib/auth/server";
import { safeReturnPath } from "@/lib/auth/redirect";
import { AppLanguages } from "./app-languages";
import { LegalAcceptance } from './legal-acceptance';
import "@/styles/private.css";

export function AuthPage({ locale, mode, next: destination, expired=false, passwordUpdated=false }: { locale: Locale; mode: "login" | "register" | "recover" | "set-password"; next?: string | string[]; expired?:boolean; passwordUpdated?:boolean }) {
  const t = privateCopy[locale];
  const next = safeReturnPath(destination, locale);
  const configured = authConfigured();
  const title = { login: t.login, register: t.register, recover: t.recover, "set-password": t.savePassword }[mode];
  const studentArea=/^\/(es|en|pt)\/(student-invite|training)(?:[/?]|$)/.test(next);
  const invited=!!next?.match(/^\/(es|en|pt)\/invite\?/);
  return <main className="auth-layout">
    <div className="auth-story"><Link prefetch={false} href={`/${locale}`} aria-label="gymindex"><Brand /></Link>
      <div><h2>{studentArea?tr(locale,"Tu progreso, contigo.","Your progress, with you.","O seu progresso, consigo."):tr(locale,"Tu academia, en orden.","Your academy, organised.","A sua academia, organizada.")}</h2><p>{studentArea?tr(locale,"Tus academias, cinturones e historial. Comparte solo cuando tú decidas.","Your academies, ranks and history. Share only when you choose.","As suas academias, cintos e histórico. Partilhe apenas quando decidir."):tr(locale,"Alumnos, clases y cuotas. Todo preparado para volver a lo que importa: enseñar.","Students, classes and payments. Everything in place so you can focus on teaching.","Alunos, aulas e pagamentos. Tudo organizado para se concentrar em ensinar.")}</p></div>
    </div>
    <div className="auth-content"><AppLanguages locale={locale}/>
      <section className="auth-panel"><h1>{title}</h1>
        {['login','register'].includes(mode)&&!invited&&!next.includes('/student-invite')&&<nav className="auth-area-choice" aria-label={tr(locale,'Tipo de acceso','Access type','Tipo de acesso')}>
          <Link href={`/${locale}/${mode}?next=${encodeURIComponent(`/${locale}/app?area=manage`)}`} aria-current={!studentArea?'page':undefined}>{tr(locale,'Gestiono una academia','I manage an academy','Giro uma academia')}</Link>
          <Link href={`/${locale}/${mode}?next=${encodeURIComponent(studentArea?next:`/${locale}/training`)}`} aria-current={studentArea?'page':undefined}>{tr(locale,'Soy alumno','I am a student','Sou aluno')}</Link>
        </nav>}
        {mode==='login'&&studentArea&&<p>{tr(locale,'Entra con tu cuenta personal para ver tus academias y tu progreso.','Sign in with your personal account to see your academies and progress.','Entre com a sua conta pessoal para ver as academias e o progresso.')}</p>}
        {expired&&<p role="alert" className="form-message error">{tr(locale,"El enlace ha caducado o ya se ha utilizado. Solicita uno nuevo.","This link has expired or was already used. Request a new one.","A liga\u00e7\u00e3o expirou ou j\u00e1 foi utilizada. Solicite uma nova.")}</p>}
        {passwordUpdated&&<p role="status" className="form-message success">{tr(locale,"Contraseña actualizada. Entra con tu nueva contraseña.","Password updated. Sign in with your new password.","Palavra-passe atualizada. Entre com a nova palavra-passe.")}</p>}
        {mode === "register" && <p>{studentArea?tr(locale,"Crea tu acceso personal con el correo de la invitación. No necesitas contratar un plan.","Create your personal access using the invitation email. No subscription is needed.","Crie o seu acesso pessoal com o email do convite. Não precisa de subscrever um plano."):invited?tr(locale,"Crea tu acceso con el correo de la invitación. Después te unirás a tu academia.","Create your account using the invitation email. Then join your academy.","Crie o seu acesso com o email do convite. Depois, entre na sua academia."):tr(locale,"7 días para conocer gymindex. Sin tarjeta.","Get to know gymindex for 7 days. No card required.","Conheça o gymindex durante 7 dias. Sem cartão.")}</p>}
        {mode==="recover"&&<p>{tr(locale,"Introduce el correo de tu cuenta y te enviaremos un enlace para elegir una nueva contraseña.","Enter your account email and we’ll send a link to choose a new password.","Introduza o email da sua conta e enviaremos uma ligação para escolher uma nova palavra-passe.")}</p>}
        {mode==="set-password"&&<p>{tr(locale,"Elige una nueva contraseña. Al guardarla, tendrás que volver a entrar en tus dispositivos.","Choose a new password. After saving, you’ll need to sign in again on your devices.","Escolha uma nova palavra-passe. Depois de guardar, terá de voltar a entrar nos seus dispositivos.")}</p>}
        {!configured && <p role="status" className="form-message">{t.configError}</p>}
        <ActionForm action={authAction} label={title} pendingLabel={mode==="login"?tr(locale,"Entrando…","Signing in…","A entrar…"):mode==="recover"?tr(locale,"Enviando enlace…","Sending link…","A enviar ligação…"):undefined} locale={locale} disabled={!configured}>
          <input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value={mode}/><input type="hidden" name="next" value={next || `/${locale}/app`}/>
          {mode!=="set-password" && <label>{t.email}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}
          {mode==='register'&&<small>{tr(locale,'Este será tu correo para iniciar sesión. Podrás cambiarlo después desde Mi cuenta.','This will be your sign-in email. You can change it later in My account.','Este será o email para entrar. Pode alterá-lo depois em A minha conta.')}</small>}{mode!=="recover" && <><label htmlFor="password">{t.password}<input id="password" name="password" type="password" minLength={10} maxLength={128} aria-describedby={mode!=="login"?"password-hint":undefined} autoComplete={mode==="login"?"current-password":"new-password"} required/></label>{mode!=="login"&&<small id="password-hint">{tr(locale,"Al menos 10 caracteres.","At least 10 characters.","Pelo menos 10 caracteres.")}</small>}</>}
          {mode==='register'&&<LegalAcceptance locale={locale} student={studentArea}/>}
        </ActionForm>
        <div className="auth-links">{mode==="login" ? <><Link prefetch={false} href={`/${locale}/forgot-password${next?`?next=${encodeURIComponent(next)}`:""}`}>{t.forgot}</Link><Link prefetch={false} href={`/${locale}/register${next?`?next=${encodeURIComponent(next)}`:""}`}>{t.register}</Link></> : <Link prefetch={false} href={`/${locale}/login${next?`?next=${encodeURIComponent(next)}`:""}`}>{t.login}</Link>}</div>
        {mode==="login" && <details className="app-details auth-help"><summary>{tr(locale,"¿No has recibido el correo de confirmación?","Didn’t receive your confirmation email?","Não recebeu o email de confirmação?")}</summary>
          {configured?<><p className="field-hint">{tr(locale,"Revisa la carpeta de spam o solicita otro enlace con el correo que usaste al registrarte.","Check your spam folder or request another link using the email you registered with.","Verifique a pasta de spam ou peça outra ligação com o email que utilizou no registo.")}</p><ActionForm action={authAction} label={tr(locale,"Reenviar enlace de confirmación","Resend confirmation link","Reenviar ligação de confirmação")} pendingLabel={tr(locale,"Enviando enlace…","Sending link…","A enviar ligação…")} locale={locale}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="resend"/><input type="hidden" name="next" value={next}/><label>{t.email}<input name="email" type="email" autoComplete="email" maxLength={254} required/></label></ActionForm></>:<>
            <p className="field-hint">{tr(locale,"Revisa la carpeta de spam. Ahora no podemos reenviar el correo.","Check your spam folder. We can’t resend the email right now.","Verifique a pasta de spam. De momento, não é possível reenviar o email.")}</p>
            <a className="button button-outline" href={`/${locale}/login?next=${encodeURIComponent(next)}`}>{tr(locale,"Volver a comprobar el acceso","Check availability again","Voltar a verificar o acesso")}</a>
          </>}
        </details>}
        {mode==="login"&&<Link prefetch={false} className="back-link install-link" href={`/${locale}/install?next=${encodeURIComponent(next)}`}>{tr(locale,"Instalar gymindex en mi móvil","Install gymindex on my phone","Instalar o gymindex no meu telemóvel")}</Link>}
      </section>
    </div>
  </main>;
}
