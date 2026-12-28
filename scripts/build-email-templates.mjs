import { mkdir, writeFile } from "node:fs/promises";
import { emailLayout } from "../src/lib/mail/layout.ts";
import { buildEmailArt } from "./email-art.mjs";

// The first item is also the subject configured in supabase/config.toml.
const copy = {
  confirmation: {
    es: ["Confirma tu correo", "Te damos la bienvenida a gymindex. Confirma tu dirección de correo para terminar el registro y continuar donde lo dejaste.", "Confirmar correo"],
    en: ["Confirm your email", "Welcome to gymindex. Confirm your email address to finish signing up and pick up where you left off.", "Confirm email"],
    pt: ["Confirme o seu email", "Boas-vindas ao gymindex. Confirme o endereço de email para concluir o registo e continuar de onde ficou.", "Confirmar email"],
  },
  recovery: {
    es: ["Elige una nueva contraseña", "Has solicitado recuperar el acceso a tu cuenta de gymindex. Abre el enlace y elige una contraseña que solo tú conozcas.", "Cambiar contraseña"],
    en: ["Choose a new password", "You asked to recover your gymindex account. Open the link and choose a password only you know.", "Reset password"],
    pt: ["Escolha uma nova palavra-passe", "Pediu para recuperar o acesso à sua conta gymindex. Abra o link e escolha uma palavra-passe que só você conheça.", "Alterar palavra-passe"],
  },
  invite: {
    es: ["Tu acceso a gymindex", "Has recibido una invitación a gymindex. Confirma tu correo y elige una contraseña para empezar.", "Activar mi acceso"],
    en: ["Your gymindex account", "You’ve been invited to gymindex. Confirm your email and choose a password to get started.", "Activate my account"],
    pt: ["O seu acesso ao gymindex", "Recebeu um convite para o gymindex. Confirme o email e escolha uma palavra-passe para começar.", "Ativar o meu acesso"],
  },
  magic_link: {
    es: ["Tu enlace para entrar", "Usa este enlace para entrar en tu cuenta de gymindex sin escribir la contraseña.", "Entrar en gymindex"],
    en: ["Your sign-in link", "Use this link to sign in to your gymindex account without entering a password.", "Sign in to gymindex"],
    pt: ["O seu link de acesso", "Use este link para entrar na sua conta gymindex sem introduzir a palavra-passe.", "Entrar no gymindex"],
  },
  email_change: {
    es: ["Confirma el cambio de correo", "Has solicitado cambiar la dirección de correo de tu cuenta de gymindex. Confirma el cambio para continuar.", "Confirmar cambio"],
    en: ["Confirm your email change", "You asked to change the email address on your gymindex account. Confirm the change to continue.", "Confirm change"],
    pt: ["Confirme a alteração de email", "Pediu para alterar o endereço de email da sua conta gymindex. Confirme a alteração para continuar.", "Confirmar alteração"],
  },
  reauthentication: {
    es: ["Confirma que eres tú", "Vuelve a la ventana de gymindex donde solicitaste el código e introdúcelo allí para continuar."],
    en: ["Confirm it is you", "Go back to the gymindex window where you requested this code and enter it there to continue."],
    pt: ["Confirme a sua identidade", "Volte à janela do gymindex onde pediu o código e introduza-o para continuar."],
  },
};
const illustration = {
  confirmation: "letter", recovery: "access", invite: "team", magic_link: "access",
  email_change: "letter", reauthentication: "access",
};
const personalLink = {
  es: "El enlace es personal y de un solo uso. No lo compartas. Si no reconoces la solicitud, ignora este correo.",
  en: "This personal link works once. Don’t share it. If you weren’t expecting this email, you can ignore it.",
  pt: "Este link é pessoal e só pode ser usado uma vez. Não o partilhe. Se não reconhece o pedido, ignore este email.",
};
const personalCode = {
  es: "Este código es de un solo uso. No lo compartas. Si no lo has pedido, ignora este correo.",
  en: "This code works once. Don’t share it. If you didn’t request it, ignore this email.",
  pt: "Este código só pode ser utilizado uma vez. Não o partilhe. Se não o pediu, ignore este email.",
};

await mkdir("supabase/templates", { recursive: true });
await mkdir("public/images", { recursive: true });
await buildEmailArt();
let config = "";
for (const [kind, translations] of Object.entries(copy)) {
  const html = ["en", "pt", "es"].map((locale, i) => {
    const [title, body, button] = translations[locale];
    const byCode = kind === "reauthentication";
    const rendered = emailLayout({
      locale, title, body, button, preview: body,
      illustration: illustration[kind], origin: "https://gymindex.app",
      code: byCode ? "TOKEN_PLACEHOLDER" : undefined,
      link: byCode ? undefined : "LINK_PLACEHOLDER",
      footer: (byCode ? personalCode : personalLink)[locale],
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
