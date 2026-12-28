"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isLocale } from "@/content/public-site";
import { privateCopy,tr } from "@/content/private-app";
import { appOrigin, authConfigured, createClient,requireUser } from "@/lib/auth/server";
import { safeReturnPath } from "@/lib/auth/redirect";
import { authEmailAccepted } from "@/lib/auth/email-result";
import type { FormState } from "@/components/private/action-form";
import {LEGAL_VERSION} from '@/content/legal/version';

export async function authAction(_: FormState, form: FormData): Promise<FormState> {
  const selected = form.get("locale");
  const locale = isLocale(selected as string) ? selected as "es" | "en" | "pt" : "es";
  const text = privateCopy[locale];
  if (!authConfigured()) return { error: text.configError };
  const operation = form.get("operation");
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const next = safeReturnPath(form.get("next"), locale);
  if (operation !== "set-password" && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)) return { error: text.authError };
  if (["login", "register", "set-password"].includes(String(operation)) && (password.length < 10 || password.length > 128)) return { error: text.authError };
  if(operation==='register'&&(form.get('terms_accepted')!=='on'||form.get('terms_version')!==LEGAL_VERSION))return {error:tr(locale,'Lee y acepta las condiciones para crear tu cuenta.','Read and accept the terms to create your account.','Leia e aceite as condições para criar a conta.')};
  const db = await createClient();
  const callback = `${appOrigin()}/${locale}/auth/confirm?next=${encodeURIComponent(next)}${operation==='recover'?'&type=recovery':''}`;
  if (operation === "register" || operation === "recover" || operation === "resend") {
    const studentAccess=/^\/(es|en|pt)\/(student-invite|training)(?:[/?]|$)/.test(next);
    const {error}=operation==='register'
      ? await db.auth.signUp({ email, password, options: { emailRedirectTo: callback, data: {
        locale,student_access:studentAccess,terms_version:LEGAL_VERSION,
        terms_accepted:!studentAccess,student_terms_accepted:studentAccess,
      } } })
      : operation==='recover'
        ? await db.auth.resetPasswordForEmail(email, { redirectTo: callback })
        : await db.auth.resend({ type: "signup", email, options: { emailRedirectTo: callback } });
    return authEmailAccepted(error)?{success:text.checkEmail}:{error:text.authError};
  }
  if (operation === "set-password") {
    const { data } = await db.auth.getUser();
    if (!data.user?.email_confirmed_at) return { error: text.authError };
    const { error } = await db.auth.updateUser({ password });
    if (error) return { error: text.authError };
    await db.auth.signOut({ scope: "global" });
    redirect(`/${locale}/login?status=password-updated&next=${encodeURIComponent(next)}`);
  }
  if (operation !== "login") return { error: text.authError };
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user?.email_confirmed_at) return { error: text.loginError };
  revalidatePath(`/${locale}`, "layout");
  redirect(next);
}

export async function confirmEmail(_:FormState,form:FormData):Promise<FormState>{
 const selected=String(form.get('locale')),locale=isLocale(selected)?selected:'es';
 if(!authConfigured())return {error:privateCopy[locale].configError};
 const hash=String(form.get('token_hash')),type=String(form.get('type'));
 const next=safeReturnPath(form.get('next'),locale);
 if(!/^(?:pkce_)?[a-f0-9]{32,128}$/.test(hash)||!['email','recovery','invite','magiclink','email_change'].includes(type))return{error:privateCopy[locale].authError};
 const db=await createClient();
 const {error}=await db.auth.verifyOtp({token_hash:hash,type:type as 'email'|'recovery'|'invite'|'magiclink'|'email_change'});
 if(error)redirect(`/${locale}/login?link=expired&next=${encodeURIComponent(next)}`);
 if(type==='email_change')return{success:tr(locale,'Enlace confirmado. Confirma también el de la otra dirección si aún no lo has hecho. Después podrás iniciar sesión con tu nuevo correo.','Link confirmed. Confirm the link at the other address too if you have not already. You can then sign in with your new email.','Ligação confirmada. Confirme também a da outra direção se ainda não o fez. Depois pode entrar com o novo email.')};
 redirect(type==='recovery'||type==='invite'?`/${locale}/set-password?next=${encodeURIComponent(next)}`:next);
}

export async function changeEmail(_:FormState,form:FormData):Promise<FormState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es';
 const returnTo='/'+locale+(form.get('area')==='student'?'/training/account':'/app');
 const {db,user}=await requireUser(locale,returnTo);
 const email=String(form.get('email')||'').trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||email===user.email?.toLowerCase())return{error:tr(locale,'Introduce un correo válido distinto del actual.','Enter a valid email different from your current one.','Introduza um email válido diferente do atual.')};
 const assurance=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(assurance.error||assurance.data.nextLevel==='aal2'&&assurance.data.currentLevel!=='aal2')return{error:tr(locale,'Completa la verificación en dos pasos antes de cambiar el correo.','Complete two-step verification before changing your email.','Conclua a verificação em dois passos antes de alterar o email.')};
 const {error}=await db.auth.updateUser({email},{emailRedirectTo:`${appOrigin()}/${locale}/auth/confirm?next=${encodeURIComponent(returnTo)}`});
 if(error)return{error:tr(locale,'No se ha solicitado el cambio. Revisa el correo o inténtalo más tarde.','Could not request the change. Check the email or try again later.','Não foi possível pedir a alteração. Verifique o email ou tente mais tarde.')};
 return{success:tr(locale,'Revisa tu correo actual y el nuevo. Confirma ambos enlaces para cambiar tu acceso.','Check your current and new inboxes. Confirm both links to change your sign-in email.','Verifique o email atual e o novo. Confirme ambas as ligações para alterar o seu acesso.')};
}

export async function signOut(form: FormData) {
  const locale = isLocale(String(form.get("locale"))) ? String(form.get("locale")) : "es";
  const next = form.has("next") ? safeReturnPath(form.get("next"), locale) : null;
  const db = await createClient();
  await db.auth.signOut();
  revalidatePath(`/${locale}`, "layout");
  redirect(`/${locale}/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
}
