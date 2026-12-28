import { readFileSync } from "node:fs";
import {
  biometricInvitationTemplate, billingTemplate, invitationTemplate, studentInvitationTemplate,
} from "../../src/lib/mail/template.ts";

const origin = "https://gymindex.app";
const academy = "Team Atlas";
const expires = "2027-01-19T17:00:00Z";
const authNames = {
  confirmation: "Confirmar el correo", invite: "Activar el acceso", recovery: "Recuperar la contraseña",
  magic_link: "Enlace de acceso", email_change: "Cambiar el correo", reauthentication: "Verificar la identidad",
};

// Preview the actual generated documents without executing Auth or sending mail.
function authHtml(kind: string, locale: string) {
  const template = readFileSync(`supabase/templates/${kind}.html`, "utf8");
  const document = template.match(/<!doctype html>[\s\S]*?<\/html>/g)?.find(html => html.includes(`lang="${locale}"`));
  if (!document) throw new Error(`Missing ${kind} translation for ${locale}`);
  return document.replaceAll("{{ .Token }}", "028415")
    .replaceAll("{{ .ConfirmationURL }}", "https://example.test/confirm")
    .replaceAll("{{ $redirect }}", `https://example.test/${locale}/auth/confirm?next=/${locale}/app`)
    .replaceAll("{{ .TokenHash }}", "synthetic");
}

export function emailExamples(locale: string) {
  const base = { locale, academy, slug: "0123456789abcdef", timezone: "Europe/Madrid" };
  const notices = { ...base, trial_ends_at: "2027-01-15T12:00:00Z", delete_after: "2027-02-14T12:00:00Z" };
  const url = `${origin}/${locale}`;
  const subscription = (state: string, extra = {}) => billingTemplate("saas_notice", {
    ...base, state, period_end: "2027-02-01T10:00:00Z", ...extra,
  }, origin).html;
  const grace = (stage: string) => subscription("past_due", { grace_stage: stage, grace_ends_at: "2027-01-14T09:30:00Z" });
  return [
    { id: "team", name: "Invitación al equipo", html: invitationTemplate(locale, url + "/invite?token=synthetic", academy, "instructor", expires).html },
    { id: "student", name: "Invitación de alumno", html: studentInvitationTemplate(locale, url + "/student-invite?token=synthetic", academy, expires).html },
    { id: "consent", name: "Permiso de asistencia", html: biometricInvitationTemplate(locale, url + "/consent#synthetic", academy, expires).html },
    ...Object.entries(authNames).map(([id, name]) => ({ id, name, html: authHtml(id, locale) })),
    { id: "code", name: "Código de cuota", html: billingTemplate("payer_code", { ...base, code: "051923" }, origin).html },
    { id: "receipt", name: "Justificante de baja", html: billingTemplate("cancellation_receipt", {
      locale, received_at: "2027-01-12T10:00:00Z", effective_on: "2027-02-01", notice_id: "019104b1-29da-71dd-8201-024601c3a45d",
    }, origin).html },
    { id: "digest", name: "Cobros pendientes", html: billingTemplate("billing_digest", { locale }, origin).html },
    ...["ending", "expired", "final"].map((stage, i) => ({
      id: `trial-${stage}`, name: ["Fin de prueba próximo", "Prueba finalizada", "Último aviso de exportación"][i],
      html: billingTemplate("trial_notice", { ...notices, stage }, origin).html,
    })),
    { id: "trialing", name: "Suscripción preparada", html: subscription("trialing") },
    { id: "active", name: "Suscripción activa", html: subscription("active") },
    { id: "past-due", name: "Pago sin confirmar", html: subscription("past_due") },
    { id: "grace", name: "Inicio de cortesía", html: grace("started") },
    { id: "ending", name: "Fin de cortesía próximo", html: grace("ending") },
    { id: "expired", name: "Modo consulta", html: grace("expired") },
    { id: "scheduled", name: "Baja programada", html: subscription("active", { cancel: true }) },
    { id: "cancelled", name: "Suscripción cancelada", html: subscription("cancelled") },
  ];
}
