"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isLocale } from "@/content/public-site";
import { privateCopy } from "@/content/private-app";
import { appOrigin, authConfigured, createClient } from "@/lib/auth/server";
import { safeReturnPath } from "@/lib/auth/redirect";
import { authEmailAccepted } from "@/lib/auth/email-result";
import type { FormState } from "@/components/private/action-form";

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
  const db = await createClient();
  const callback = `${appOrigin()}/${locale}/auth/confirm?next=${encodeURIComponent(next)}`;
  if (operation === "register" || operation === "recover" || operation === "resend") {
    const {error}=operation==='register'
      ? await db.auth.signUp({ email, password, options: { emailRedirectTo: callback, data: { locale } } })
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
 const hash=String(form.get('token_hash')),type=String(form.get('type'));
 const next=safeReturnPath(form.get('next'),locale);
 if(!/^(?:pkce_)?[a-f0-9]{32,128}$/.test(hash)||!['email','recovery','invite','magiclink'].includes(type))return{error:privateCopy[locale].authError};
 const db=await createClient();
 const {error}=await db.auth.verifyOtp({token_hash:hash,type:type as 'email'|'recovery'|'invite'|'magiclink'});
 if(error)redirect(`/${locale}/login?link=expired&next=${encodeURIComponent(next)}`);
 redirect(type==='recovery'||type==='invite'?`/${locale}/set-password?next=${encodeURIComponent(next)}`:next);
}

export async function signOut(form: FormData) {
  const locale = isLocale(String(form.get("locale"))) ? String(form.get("locale")) : "es";
  const next = form.has("next") ? safeReturnPath(form.get("next"), locale) : null;
  const db = await createClient();
  await db.auth.signOut();
  revalidatePath(`/${locale}`, "layout");
  redirect(`/${locale}/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
}
