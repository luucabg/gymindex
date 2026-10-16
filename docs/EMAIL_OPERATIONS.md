# Correo de gymindex

## Recorrido

El propietario invita desde Sedes y equipo. La transacción guarda la invitación y el correo antes del envío. La persona recibe el nombre de la academia, su rol y un enlace personal con caducidad. Una cuenta existente inicia sesión; una nueva elige su contraseña y confirma su correo. La aceptación exige el mismo correo verificado y no crea otra academia.

Administración permite revisar y reenviar la invitación del propietario de un piloto sin crear otra academia. El reenvío emite otro enlace e invalida el anterior. Hay un minuto mínimo entre reenvíos, además de los límites por academia. Recuperar la contraseña o reenviar la confirmación conserva la invitación pendiente.

La confirmación y recuperación de Auth usan una pantalla intermedia. Visitar o previsualizar el enlace no consume el token. Se verifica al pulsar Confirmar y continuar. Los enlaces con hash normal y con prefijo pkce_ están admitidos. Los callbacks anteriores con código PKCE siguen admitidos por compatibilidad.

## Envío y operación

- Supabase Auth usa Resend por SMTP. No se duplica la confirmación mediante la API.
- Las invitaciones usan la API de Resend desde el servidor, con remitente gymindex y dominio verificado.
- `email_outbox` conserva los trabajos si hay un fallo. Se intenta enviar inmediatamente después de guardar la invitación. Los reintentos programados procesan lotes de tres, con cinco intentos como máximo.
- Una clave de idempotencia estable evita duplicados. No se reintenta una entrega incierta después de 22 horas, dentro de las 24 horas de retención del proveedor.
- El contenido comercial de la invitación se fija al crearla. Los tokens se borran de la cola después de enviarla, cancelarla o aceptarla.
- El webhook verifica la firma y antigüedad mediante Standard Webhooks. Se guardan identificadores y estados, sin cuerpos de correo ni tokens. Rechazos y quejas bloquean nuevos envíos de invitación a ese destinatario.
- El panel distingue enviado de entregado. El webhook está configurado y ya se han guardado eventos reales de envío y entrega.
- El programador de Supabase comprueba la cola cada cinco minutos y solo llama a Vercel si hay trabajo elegible. Su secreto está en Vault. Se conservan siete días de historial de esas tareas.
- Máximo de 80 nuevos intentos de entrega por 24 horas para la cola. Auth comparte la cuota de Resend, por lo que se debe vigilar el consumo total antes del piloto.

## Configuración

Servidor: `MAIL_PROVIDER=resend`, `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `CRON_SECRET` y credencial de servicio de Supabase. En staging es obligatoria `MAIL_ALLOWED_RECIPIENTS`; las cuentas sintéticas no salen por SMTP desde la cola. No hay fallback a disco en Vercel.

Las plantillas versionadas de Auth están en `supabase/templates`. Se generan con `node scripts/build-email-templates.mjs` y se aplican mediante la configuración de Supabase. Usan ES/EN/PT según el idioma guardado del usuario y un logo PNG estático, sin píxeles de seguimiento.

Para aprovisionar el programador del proyecto de desarrollo expresamente seleccionado: `node scripts/provision-mail-cron.mjs https://gymindex.app`. Lee secretos del archivo local excluido y elimina el SQL temporal al terminar. No usar en otro proyecto sin revisar las identidades y el entorno.

## Contratación en Stripe

Decisión: cuenta verificada, prueba de siete días y Checkout asociado a la academia existente. El correo que alguien escribe en Stripe no demuestra su identidad y no concede acceso a una academia por coincidencia de dirección. No se envían contraseñas temporales.

Si posteriormente se ofrece contratar antes de registrarse, se necesita un alta pendiente ligada a un intento interno, un pago confirmado por webhook y un enlace de activación de un solo uso. Un cliente existente debe iniciar sesión; no se debe recrear su cuenta ni cambiar su contraseña.

Stripe permanece desactivado. No se ha comprobado un pago externo ni el correo posterior al pago. Faltan la cuenta independiente de gymindex, su sandbox y las credenciales correspondientes. Aimos queda fuera de alcance.

## Evidencia de esta implementación

Pruebas locales ejecutadas: 17 unitarias, 12 de PostgreSQL y tres recorridos de navegador con Supabase real, todos correctos. Lint, tipos y build correctos. Vista de correo inspeccionada a 390 px, sin desbordamiento y con logo cargado. La regresión final alojada pasó diez pruebas en escritorio/móvil y una comprobación adicional del estado Entregado en el panel. La verificación alojada y de proveedor está en `HANDOFF_LATEST.md`: invitaciones API y recuperación SMTP entregadas, avisos firmados guardados y una invitación enviada por el programador real. Auth limita a diez correos por hora y un minuto por usuario. Rebotes y quejas se prueban de forma sintética, no contra buzones humanos.
