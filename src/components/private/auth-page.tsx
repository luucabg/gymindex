import Link from "next/link";
import { Brand } from "@/components/brand";
import { ActionForm } from "./action-form";
import { privateCopy, tr } from "@/content/private-app";
import type { Locale } from "@/content/public-site";
import { authAction } from "@/modules/auth/actions";
import { authConfigured } from "@/lib/auth/server";
import "@/styles/private.css";

export function AuthPage({ locale, mode, next,expired=false }: { locale: Locale; mode: "login" | "register" | "recover" | "set-password"; next?: string;expired?:boolean }) {
  const t = privateCopy[locale];
  const title = { login: t.login, register: t.register, recover: t.recover, "set-password": t.savePassword }[mode];
  const invited=!!next?.match(/^\/(es|en|pt)\/invite\?/);
  return <main className="auth-layout">
    <div className="auth-story"><Link href={`/${locale}`} aria-label="gymindex"><Brand /></Link>
      <div><h2>{tr(locale,"Tu academia, en orden.","Your academy, organised.","A sua academia, organizada.")}</h2><p>{tr(locale,"Alumnos, clases y cuotas. Todo preparado para volver a lo que importa: enseñar.","Students, classes and payments. Everything in place so you can focus on teaching.","Alunos, aulas e pagamentos. Tudo organizado para se concentrar em ensinar.")}</p></div>
      <p>{t.demoEnvironment}</p>
    </div>
    <div className="auth-content"><nav className="app-languages" aria-label="Language">{(["es","en","pt"] as const).map(l=><Link key={l} href={`/${l}/${mode === "recover" ? "forgot-password" : mode}${next?`?next=${encodeURIComponent(next.replace(/^\/(es|en|pt)(?=\/)/,`/${l}`))}`:""}`} scroll={false} aria-current={l===locale?"page":undefined}>{l.toUpperCase()}</Link>)}</nav>
      <section className="auth-panel"><h1>{title}</h1>
        {expired&&<p role="alert" className="form-message error">{tr(locale,"El enlace ha caducado o ya se ha utilizado. Solicita uno nuevo.","This link has expired or was already used. Request a new one.","A liga\u00e7\u00e3o expirou ou j\u00e1 foi utilizada. Solicite uma nova.")}</p>}
        {mode === "register" && <p>{invited?tr(locale,"Crea tu acceso con el correo de la invitación. Después te unirás a tu academia.","Create your account using the invitation email. Then join your academy.","Crie o seu acesso com o email do convite. Depois, entre na sua academia."):tr(locale,"7 días para conocer gymindex. Sin tarjeta.","Get to know gymindex for 7 days. No card required.","Conheça o gymindex durante 7 dias. Sem cartão.")}</p>}
        {!authConfigured() && <p role="status" className="form-message">{t.configError}</p>}
        <ActionForm action={authAction} label={title} locale={locale} disabled={!authConfigured()}>
          <input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value={mode}/><input type="hidden" name="next" value={next || `/${locale}/app`}/>
          {mode!=="set-password" && <label>{t.email}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}
          {mode!=="recover" && <><label htmlFor="password">{t.password}<input id="password" name="password" type="password" minLength={10} maxLength={128} aria-describedby="password-hint" autoComplete={mode==="login"?"current-password":"new-password"} required/></label><small id="password-hint">{tr(locale,"Al menos 10 caracteres.","At least 10 characters.","Pelo menos 10 caracteres.")}</small></>}
        </ActionForm>
        <div className="auth-links">{mode==="login" ? <><Link href={`/${locale}/forgot-password${next?`?next=${encodeURIComponent(next)}`:""}`}>{t.forgot}</Link><Link href={`/${locale}/register${next?`?next=${encodeURIComponent(next)}`:""}`}>{t.register}</Link></> : <Link href={`/${locale}/login${next?`?next=${encodeURIComponent(next)}`:""}`}>{t.login}</Link>}</div>
        {mode==="login" && <details className="app-details"><summary>{tr(locale,"Reenviar confirmación","Resend confirmation","Reenviar confirmação")}</summary><ActionForm action={authAction} label={tr(locale,"Enviar enlace","Send link","Enviar ligação")} locale={locale}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="resend"/><input type="hidden" name="next" value={next||`/${locale}/app`}/><label>{t.email}<input name="email" type="email" required/></label></ActionForm></details>}
      </section>
    </div>
  </main>;
}
