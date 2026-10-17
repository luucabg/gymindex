# Entorno aislado de pagos

Actualizado el 18 de octubre de 2026. Autorización expresa para staging.gymindex.app, recursos separados y credenciales Sandbox. El dominio funciona con el DNS y navegador normales, certificado válido y HTTPS 200. No hay cobros reales, datos reales de alumnos ni cambios en Aimos.

## Recursos y límites

- Supabase gymindex-staging, qvwxeownfajlfqtkrdtr, Frankfurt, organización gymindex Free. Base nueva con 54 migraciones. Altas públicas desactivadas.
- Vercel gymindex-staging, prj_4sC4HDsINiYC3ZegclHRmZjXsZ8o, equipo lucabenidze10-6756s-projects, Node 24 y repositorio privado luucabg/gymindex. Variables protegidas en su destino Production, que sirve este entorno de pruebas.
- Stripe Sandbox gymindex-dev, acct_1URcU7LTwBWJk28b. Cuatro precios comprobados y webhook independiente we_1URfjXLTwBWJk28bYDVUctDZ para /api/stripe/webhook.
- Square Sandbox gymindex, sandbox-sq0idb-NY44OGDcO1cYfW3mFKs-dw. Vendedores ficticios ES e IE. Callback https://staging.gymindex.app/api/square/oauth/callback. Webhook permanente Enabled con 15 eventos. El callback local anterior era http://127.0.0.1:3001/api/square/oauth/callback; nuevas conexiones locales requieren restaurarlo expresamente. No se alteraron sus contratos existentes.
- Resend: clave gymindex-staging-send con Sending access limitado a gymindex.app. Webhook 83d9ac36-9326-4e77-b5f5-3e0c61b54a68 para /api/mail/webhook, siete eventos. Solo las dos direcciones del titular autorizadas; las credenciales de producción se conservaron.

La política de src/lib/payments/staging-policy.mjs fija proyecto, origen, base e identidades de proveedor. APP_ENV por sí sola no habilita pagos. Se rechazan previews, gymindex.app, la base principal, otras cuentas y claves live. Square mantiene además su restricción de pagadores @example.test. El correo de staging exige una lista explícita de destinatarios y rechaza direcciones .test. No retirar esos controles para completar un ensayo combinado.

Claves en .env.payment-staging.local y Vercel gymindex-staging. Contraseña de base en .local/payment-staging/database.local.json, nunca en Vercel. Tokens administrativos, credenciales de fixtures, enlaces privados y capturas se conservan fuera de Git. Tres propietarios sintéticos y un instructor de prueba, cuatro identidades en tres organizaciones. El instructor usa una dirección autorizada del titular y una contraseña generada exclusivamente para este entorno, no enviada por correo. R2 permanece desactivado.

## DNS

El CNAME staging apunta a 898479965cf7ca71.vercel-dns-017.com. Namecheap y Vercel estaban bien configurados. Los dos resolutores del proveedor de Internet conservaron una respuesta NXDOMAIN con serial SOA antiguo. Tras caducar y vaciar la caché local, a las 23:25 UTC del 17 de octubre se comprobó resolución normal, HTTPS 200 con validación TLS y carga en el navegador habitual. No se cambiaron hosts, DNS del sistema ni protecciones.

Las primeras pruebas de Stripe, España y correo usaron el registro público en un navegador QA aislado y conservaron TLS. No se presentan como retorno automático normal. La conexión OAuth y cobertura de Irlanda se comprobaron después del arreglo desde el navegador normal, sin esa configuración.

## Procesos y código publicado

Código d6713bee9a5738142cd1e212e3ac12b02f96f742. Staging Ready dpl_ES1QRMWP6EvKP2XntFwhn6YB8YpU; gymindex.app Ready dpl_wPcMLTjJ8TmG4MpEYG6YaDzrL9Zg. No se aplicaron migraciones nuevas en esta continuación. Producción conserva pagos desactivados.

scripts/provision-payment-staging.mjs valida el proyecto y la autenticación del cron antes de programar. Conciliación 2-59/5 y correo */5 en pg_cron; generación de horarios horaria. Solo se envía correo si hay trabajo elegible para las direcciones autorizadas. Secretos de cron en Vault, sin contraseña DB en Vercel. El programa se ejecutó realmente y no rota credenciales existentes.

Resend añade gymindex_environment a los mensajes. Cada webhook verifica la firma y filtra la instalación antes de persistir entregas o supresiones. Su identificador depende de APP_URL, porque ambos proyectos conservan APP_ENV=staging para restringir envíos. Solo gymindex.app admite mensajes antiguos sin etiqueta. Un cambio de APP_ENV no permite envíos abiertos desde staging.gymindex.app. La regresión reprodujo la colisión anterior de identificadores y comprobó su corrección. Seis eventos previos de envío/entrega de staging llegaron a la base principal, sin rebotes; se conservan sin borrar auditoría. Los avisos artificiales de aislamiento se distinguen de entregas externas.

## Resultados externos

Stripe: mensual de 49 EUR y anual de 490 EUR, Checkout y tarjetas ficticias. API confirma livemode false, sesiones complete/paid, una suscripción por cliente y ocho eventos conciliados automáticamente. Paneles activos. El retorno se abrió en QA durante el bloqueo DNS; repetir la vuelta automática normal sigue pendiente.

Square España: OAuth, credenciales cifradas, sede y preferencia guardadas. Una mensualidad con SDK real y desafío 3DS, otra mensualidad del mismo correo de pagador y un mes suelto mediante nonce público Sandbox. Cada contrato conserva su propio cliente, suscripción cuando procede y un pago. Reintentos sin duplicados, pestañas de hermanos independientes y móvil emulado 390 por 844. El simulador 3DS emitió un TypeError propio aunque completó el pago. No es una prueba en teléfono físico.

Baja de España desde la academia ficticia: sincronizada automáticamente a las 22:57 UTC, renews false y cancellation_sync_pending false. Pago conservado y proveedor con cancelación programada. Regla de asistencia consultada con p_at: 17 de noviembre cubierto y 18 finalizado. No se aceleró el calendario del proveedor.

Square Irlanda: OAuth y retorno automático en navegador normal, mismo consentimiento existente; local LJRZJB0K988R7, país IE, EUR y vendedor MLVEWEKV2KHWV comprobados. Cuota mensual de 12 EUR con nonce público Sandbox mediante la API alojada. Suscripción 2a5e653f-e9ed-4717-8fa0-865c4983aeb6, factura PAID y pago iQmpXKEdtsobVLuFN4VQwNa9eEMZY COMPLETED. Conciliación de las 23:32 UTC, contrato activo, un período y un pago. Dos preparaciones reutilizaron operación; repetir el cargo produjo confirmation_pending y la consulta posterior mantuvo un solo pago. Cobertura visible en navegador normal. No se repitió la introducción de tarjeta/3DS en Irlanda en este entorno.

Correo: dos códigos de pagador, invitación y justificante entregados según Resend y ocho eventos firmados persistidos, un intento por mensaje. Invitación y justificante se enviaron automáticamente a las 23:20 UTC, dos procesados y cero fallos. El código y la invitación se obtuvieron del contenido realmente entregado en Resend, no de una cola simulada. Delivered acredita aceptación por el servidor destinatario, no lectura en Gmail.

Recorridos de correo: verificación del código y comunicación de baja; aceptación de invitación y panel de instructor. RLS con usuario normal limita sedes a la asignada y devuelve cero contratos financieros. La identidad del invitado se creó como fixture porque el registro público está cerrado. El segundo código, entregado a las 23:42 UTC, utiliza la plantilla final con logo e instrucciones para volver a la página original. Se validó en el navegador normal. El justificante también usa la plantilla final sin enlace vacío a /pay. ES/EN/PT tienen pruebas automatizadas. La base principal no incorporó los nuevos eventos de staging y rechazó la prueba de rebote artificial firmada de ese entorno: cero filas del identificador de prueba y seis filas históricas conservadas.

## Incidencias y pruebas todavía pendientes

- Siete eventos Square corresponden a la suscripción de una antigua prueba local, 1a67240e-58bb-4cb0-9927-e7cb714546a7. Su cliente apunta a un contrato presente en .local/square-fixture.json y ausente en staging. Se mantienen como square_unmapped_resource; no se asociaron por correo ni se copió el contrato. Separar o clasificar explícitamente estos avisos ajenos sigue pendiente.
- El contrato de correo f24a70bc-d1f6-4e8b-8a1f-9bf4fdb66fdd no cobró: el motor rechazó su dirección autorizada por exigir @example.test antes de crear recursos externos. La baja posterior dejó square_cancellation_requires_review. No demuestra baja de un período pagado ni se ha marcado como resuelto artificialmente.
- Por estas incidencias, la cola global puede responder 503 y mostrar atención requerida, aunque los contratos propios confirmados y el correo se procesen. No declarar toda la operación limpia. El tratamiento debe conservar trazabilidad y no omitir una respuesta externa incierta.
- Repetir cambio de tarjeta y baja de un contrato pagado con verificación por correo real en un único recorrido, con una solución explícita para los destinatarios sintéticos. No hacen falta nuevas claves para investigar esto.
- Renovación de tokens, reembolso y disputa conservan pruebas externas locales previas, no una repetición alojada nueva. Retorno normal automático de Stripe pendiente de repetir.
- R2 de staging, teléfonos físicos y alta pública/Supabase SMTP no se verificaron aquí. Pagos reales requieren una autorización posterior; este entorno no los habilita.

## Comprobaciones reproducibles

~~~powershell
npm test
$env:TZ="UTC"
npm run test:db
npm run typecheck
npm run lint
node .local/build-payment-staging.mjs
git diff --check
~~~

43 unitarias aprobadas. Seis pruebas de base dirigidas a correo/invitaciones aprobadas. CI 39079841792 aprobada en d6713be, con suite completa de base, tipos, lint, compilación y exportación. El helper de compilación aislada no realiza cobros. La firma y conciliación de las suites locales usan dobles; las pruebas externas están separadas arriba.

Helpers de solo lectura disponibles en este PC, excluidos de Git:

~~~powershell
node .local/payment-staging/check-dns.mjs
node .local/payment-staging/check-final-evidence.mjs
node .local/payment-staging/audit-main-mail.mjs
node --experimental-strip-types .local/payment-staging/check-ireland.mjs
node .local/payment-staging/check-mail.mjs
node .local/payment-staging/check-invitation-permissions.mjs
node .local/payment-staging/check-scheduler.mjs
node --experimental-strip-types .local/payment-staging/check-unmapped.mjs
~~~

No repetir prepare-ireland, charge-fixture ni invitaciones para comprobar estado: crean fixtures u operaciones. Los helpers anteriores leen evidencia y no crean cargos. check-ireland devuelve fallo si la conciliación no está confirmada; falló antes del ciclo y pasó después. No eliminar esa aserción.

Evidencia en .local/payment-staging: dns-latest.json, ireland-hosted-result.json, mail-evidence.json, invitation-permissions.json, unmapped-evidence.json y mail-http-evidence.json. Capturas sin secretos: square-ie-connected.png, square-ie-paid.png, resend-automatic-delivered.png, resend-cancellation-receipt.png, invited-teacher-dashboard.png payer-mail-cancellation-mobile.png y payer-code-verified-normal.png. Los archivos con enlaces privados, códigos o credenciales terminan en .local y no se comparten. Las capturas y todo este directorio están ignorados.
