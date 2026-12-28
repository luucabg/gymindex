import { mkdir, writeFile } from "node:fs/promises";
import { emailLayout } from "../src/lib/mail/layout.ts";
import { buildEmailArt } from "./email-art.mjs";

// The first item is the configured subject. A separate inbox preview keeps the
// actionable sentence visible without exposing a link or verification code.
const copy = {
  confirmation: {
    es: ["Confirma tu correo", "Para terminar de crear tu cuenta de gymindex, confirma que esta dirección es tuya.", "Confirmar mi correo", "Solo queda un paso para completar tu registro."],
    en: ["Confirm your email", "To finish setting up your gymindex account, confirm that this email address belongs to you.", "Confirm my email", "One last step to finish signing up."],
    pt: ["Confirme o seu email", "Para concluir a criação da sua conta gymindex, confirme que este endereço de email é seu.", "Confirmar o meu email", "Falta apenas um passo para concluir o registo."],
  },
  recovery: {
    es: ["Elige una nueva contraseña", "Puedes recuperar el acceso a tu cuenta de gymindex con este enlace de un solo uso.", "Restablecer contraseña", "Si no has pedido este cambio, tu contraseña seguirá siendo la misma."],
    en: ["Choose a new password", "Use this one-time link to regain access to your gymindex account.", "Reset password", "If you didn’t request a reset, your password will stay the same."],
    pt: ["Escolha uma nova palavra-passe", "Use este link de utilização única para recuperar o acesso à sua conta gymindex.", "Redefinir palavra-passe", "Se não pediu esta alteração, a sua palavra-passe mantém-se."],
  },
  invite: {
    es: ["Tu acceso a gymindex", "Te han invitado a gymindex. Para activar tu cuenta, confirma esta dirección de correo y crea una contraseña.", "Activar mi cuenta", "Tu invitación está lista. Activa tu cuenta para empezar."],
    en: ["Your gymindex account", "You’ve been invited to gymindex. To activate your account, confirm this email address and create a password.", "Activate my account", "Your invitation is ready. Activate your account to get started."],
    pt: ["O seu acesso ao gymindex", "Recebeu um convite para o gymindex. Para ativar a sua conta, confirme este email e escolha uma palavra-passe.", "Ativar a minha conta", "O seu convite está pronto. Ative a sua conta para começar."],
  },
  magic_link: {
    es: ["Tu enlace para entrar", "Puedes acceder a tu cuenta de gymindex directamente desde este correo. No tendrás que escribir tu contraseña.", "Entrar en gymindex", "Accede con tu enlace personal de un solo uso."],
    en: ["Your sign-in link", "Sign in to your gymindex account directly from this email. You won’t need your password.", "Sign in to gymindex", "Use your personal, single-use link to sign in."],
    pt: ["O seu link de acesso", "Entre na sua conta gymindex diretamente a partir deste email. Não precisa de introduzir a palavra-passe.", "Entrar no gymindex", "Aceda com o seu link pessoal de utilização única."],
  },
  email_change: {
    es: ["Confirma el cambio de correo", "Se ha solicitado cambiar la dirección de correo de tu cuenta de gymindex. Confirma el cambio solo si lo has solicitado tú.", "Confirmar cambio", "Revisa la solicitud de cambio de correo de tu cuenta."],
    en: ["Confirm your email change", "We received a request to change the email address on your gymindex account. Only confirm this change if you requested it.", "Confirm change", "Review the request to update your account email."],
    pt: ["Confirme a alteração de email", "Recebemos um pedido para alterar o email da sua conta gymindex. Confirme a alteração apenas se a tiver solicitado.", "Confirmar alteração", "Reveja o pedido de alteração do email da sua conta."],
  },
  reauthentication: {
    es: ["Confirma que eres tú", "Vuelve a gymindex e introduce este código donde lo solicitaste.", "", "Tu código de verificación es personal y de un solo uso."],
    en: ["Confirm it is you", "Enter this code on the gymindex screen where you requested it to continue.", "", "Your verification code is personal and can only be used once."],
    pt: ["Confirme a sua identidade", "Para continuar, introduza este código no ecrã do gymindex onde o pediu.", "", "O seu código de verificação é pessoal e de utilização única."],
  },
};
const personalLink = {
  es: "Este enlace es personal y de un solo uso. No lo compartas. Si no esperabas este correo, puedes ignorarlo.",
  en: "This link is for you only and works once. Don’t share it. If you weren’t expecting this email, you can ignore it.",
  pt: "Este link é pessoal e de utilização única. Não o partilhe. Se não esperava este email, pode ignorá-lo.",
};
const recoveryNote = {
  es: "No compartas este enlace. Si no has solicitado el cambio, ignora este correo y tu contraseña seguirá siendo la misma.",
  en: "Don’t share this link. If you didn’t request a reset, ignore this email. Your password won’t change.",
  pt: "Não partilhe este link. Se não pediu a alteração, ignore este email. A sua palavra-passe mantém-se.",
};
const personalCode = {
  es: "No compartas este código con nadie. Si no lo has pedido, ignora este correo.",
  en: "Never share this code with anyone. If you didn’t request it, ignore this email.",
  pt: "Não partilhe este código com ninguém. Se não o pediu, ignore este email.",
};

await mkdir("supabase/templates", { recursive: true });
await mkdir("public/images", { recursive: true });
await buildEmailArt();
let config = "";
for (const [kind, translations] of Object.entries(copy)) {
  const html = ["en", "pt", "es"].map((locale, i) => {
    const [title, body, button, preview] = translations[locale];
    const byCode = kind === "reauthentication";
    const rendered = emailLayout({
      locale, title, body, button, preview, origin: "https://gymindex.app",
      code: byCode ? "TOKEN_PLACEHOLDER" : undefined,
      link: byCode ? undefined : "LINK_PLACEHOLDER",
      footer: (byCode ? personalCode : kind === "recovery" ? recoveryNote : personalLink)[locale],
    });
    const condition = ['{{ if eq .Data.locale "en" }}', '{{ else if eq .Data.locale "pt" }}', "{{ else }}"][i];
    return condition + rendered;
  }).join("") + "{{ end }}";

  // Resolve the fallback outside href. Otherwise Go's contextual HTML escaper
  // can reject TokenHash as an ambiguous URL context.
  const type = kind === "confirmation" ? "email" : kind === "magic_link" ? "magiclink" : kind;
  // Invitations sent from the dashboard can fall back to the site root.
  // Preserve the localized callback (including next) when supplied by the app.
  const redirect = '{{ $redirect := .RedirectTo }}{{ if or (not $redirect) (eq $redirect .SiteURL) (eq $redirect (printf "%s/" .SiteURL)) }}{{ $redirect = printf "%s/es/auth/confirm?next=/es/app" .SiteURL }}{{ end }}';
  const content = kind === "reauthentication"
    ? html.replaceAll("TOKEN_PLACEHOLDER", "{{ .Token }}")
    : kind === "email_change"
      ? html.replaceAll("LINK_PLACEHOLDER", "{{ .ConfirmationURL }}")
      : redirect + html.replaceAll("LINK_PLACEHOLDER", `{{ $redirect }}&token_hash={{ .TokenHash }}&type=${type}`);
  await writeFile(`supabase/templates/${kind}.html`, content + "\n");

  const subject = `{{ if eq .Data.locale "en" }}${translations.en[0]}{{ else if eq .Data.locale "pt" }}${translations.pt[0]}{{ else }}${translations.es[0]}{{ end }} | gymindex`;
  config += `\n[auth.email.template.${kind}]\nsubject = '${subject}'\ncontent_path = "./supabase/templates/${kind}.html"\n`;
}
await writeFile("supabase/templates/config.snippet.toml", config);
console.log("Generated six multilingual Auth templates and their email artwork.");
