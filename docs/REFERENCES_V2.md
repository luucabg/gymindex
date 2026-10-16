# Referencias técnicas del encargo actualizado

Revisión: 16 de octubre de 2026. Las interfaces, cuotas y versiones cambian. Comprobar de nuevo lo relevante al implementar. Estos enlaces son referencias técnicas, no autorización para crear recursos, aceptar condiciones o gastar dinero.

## Supabase

- Tarifas y cuotas, incluyendo diferencia entre database y Storage: https://supabase.com/pricing
- Regiones: https://supabase.com/docs/guides/platform/regions
- API keys publishable/secret y acceso privilegiado: https://supabase.com/docs/guides/getting-started/api-keys
- Auth SSR para Next.js: https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs
- RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Invitación de usuario: https://supabase.com/docs/reference/javascript/auth-admin-inviteuserbyemail
- SMTP personalizado y restricciones del servicio predeterminado: https://supabase.com/docs/guides/auth/auth-smtp

## Stripe

- Modelo SaaS/Stripe-owned pricing: https://docs.stripe.com/connect/saas
- Pasos de integración: https://docs.stripe.com/connect/saas/essential-tasks
- Configuración de cuentas (Accounts v2): https://docs.stripe.com/connect/saas/tasks/create
- Guía alternativa Accounts v1: https://docs.stripe.com/connect/end-to-end-saas-platform
- Onboarding: https://docs.stripe.com/connect/hosted-onboarding
- Onboarding de Accounts v2: https://docs.stripe.com/connect/saas/tasks/onboard
- Cobros directos/Checkout: https://docs.stripe.com/connect/direct-charges?platform=web&ui=stripe-hosted
- Suscripciones y Connect: https://docs.stripe.com/connect/subscriptions
- Eventos Connect y contexto de cuenta: https://docs.stripe.com/connect/webhooks
- Firmas, eventos y pruebas locales: https://docs.stripe.com/webhooks
- Sandboxes: https://docs.stripe.com/sandboxes

Advertencia de integración: la guía SaaS actual utiliza Accounts v2 y algunos ejemplos fijan versiones `.preview`. No copiar esa versión sin evaluar disponibilidad y estabilidad. Escribir un adaptador coherente con la versión elegida; los eventos y campos de v1 y v2 no son intercambiables.

## Cloudflare R2

- Activación y facturación por uso: https://developers.cloudflare.com/r2/get-started/
- Cuotas y precio: https://developers.cloudflare.com/r2/pricing/
- Jurisdicción y endpoint UE: https://developers.cloudflare.com/r2/reference/data-location/
- Tokens limitados a buckets: https://developers.cloudflare.com/r2/api/tokens/
- URLs firmadas: https://developers.cloudflare.com/r2/api/s3/presigned-urls/

## Resend

- SMTP con Supabase: https://resend.com/docs/send-with-supabase-smtp
- Verificar dominio: https://resend.com/docs/dashboard/domains/introduction
- Restricciones de `resend.dev`: https://resend.com/docs/knowledge-base/403-error-resend-dev-domain
- Planes y límites diarios/mensuales: https://resend.com/pricing

## Otros

- Recuperación de contraseña y tokens de un solo uso (OWASP): https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
- Vercel Hobby, uso personal no comercial: https://vercel.com/docs/plans/hobby
- AWS Rekognition, colecciones/referencias: https://docs.aws.amazon.com/rekognition/latest/dg/collections.html
- Seguridad de Codex: https://developers.openai.com/codex/agent-approvals-security

## Base del diagnóstico

La descripción del estado del proyecto procede de la inspección estática del ZIP adjunto por el propietario, no de estas webs. Los esquemas, nombres de tablas, hitos, rutas y elecciones recomendadas de este paquete son propuestas de implementación; no son funciones que ya existan en la aplicación.


## Configuración y límites comprobados para la actualización

Consultados el 16 de octubre de 2026. Estas fuentes respaldan límites técnicos;
las cuentas, prioridades y autorización provienen del propietario. No confirman
que sus sesiones actuales funcionen ni que los recursos se hayan creado.

- Stripe, cuentas separadas: https://docs.stripe.com/get-started/account/multiple-accounts
- Stripe, sandboxes aislados: https://docs.stripe.com/sandboxes
- Supabase, límite de proyectos Free y facturación por organización:
  https://supabase.com/docs/guides/platform/billing-on-supabase
- Supabase, separar proyectos gratuitos de organización Pro:
  https://supabase.com/docs/guides/troubleshooting/keeping-free-projects-after-pro-upgrade-Kf9Xm2
- Cloudflare, activación de suscripción R2: https://developers.cloudflare.com/r2/get-started/
- Resend, limitación del remitente de pruebas:
  https://resend.com/docs/knowledge-base/403-error-resend-dev-domain
- Vercel, uso comercial: https://vercel.com/docs/limits/fair-use-guidelines
- Codex, carga de instrucciones:
  https://developers.openai.com/codex/agent-configuration/agents-md
- Codex, sandbox y aprobaciones:
  https://developers.openai.com/codex/agent-approvals-security

La especificación V2 conserva el contenido técnico del documento anterior y lo
amplía; los pasos de onboarding, número de preguntas, rangos de equipo y orden de
hitos son propuestas de diseño de esta entrega, no requisitos de estas fuentes.
