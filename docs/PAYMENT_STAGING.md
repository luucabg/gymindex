# Entorno aislado de pagos

Actualizado el 18 de octubre de 2026. Autorización expresa para staging.gymindex.app, recursos separados y credenciales Sandbox. El dominio funciona con el DNS y navegador normales, certificado válido y HTTPS 200. No hay cobros reales, datos reales de alumnos ni cambios en Aimos.

## Recursos y límites

- Supabase gymindex-staging, qvwxeownfajlfqtkrdtr, Frankfurt, organización gymindex Free. Base aislada con 55 migraciones. Altas públicas desactivadas. La base principal conserva 54 migraciones.
- Vercel gymindex-staging, prj_4sC4HDsINiYC3ZegclHRmZjXsZ8o, equipo lucabenidze10-6756s-projects, Node 24 y repositorio privado luucabg/gymindex. Variables protegidas en su destino Production, que sirve este entorno de pruebas.
- Stripe Sandbox gymindex-dev, acct_1URcU7LTwBWJk28b. Cuatro precios comprobados y webhook independiente we_1URfjXLTwBWJk28bYDVUctDZ para /api/stripe/webhook.
- Square Sandbox gymindex, sandbox-sq0idb-NY44OGDcO1cYfW3mFKs-dw. Vendedores ficticios ES e IE. Callback https://staging.gymindex.app/api/square/oauth/callback. Webhook permanente Enabled con 15 eventos. El callback local anterior era http://127.0.0.1:3001/api/square/oauth/callback; nuevas conexiones locales requieren restaurarlo expresamente. No se alteraron sus contratos existentes.
- Resend: clave gymindex-staging-send con Sending access limitado a gymindex.app. Webhook 83d9ac36-9326-4e77-b5f5-3e0c61b54a68 para /api/mail/webhook, siete eventos. Solo las dos direcciones del titular autorizadas; las credenciales de producción se conservaron.

La política de src/lib/payments/staging-policy.mjs fija proyecto, origen, base e identidades de proveedor. APP_ENV por sí sola no habilita pagos. Se rechazan previews, gymindex.app, la base principal, otras cuentas y claves live. Square admite pagadores @example.test; exclusivamente en este staging con Resend permite también las direcciones expresamente autorizadas en MAIL_ALLOWED_RECIPIENTS. Local continúa restringido a example.test. La prevalidación ocurre antes de crear la operación o llamar al proveedor. El correo exige la misma lista explícita y rechaza direcciones .test. Un usuario de academia no puede ampliar esa lista.

Claves en .env.payment-staging.local y Vercel gymindex-staging. Contraseña de base en .local/payment-staging/database.local.json, nunca en Vercel. Tokens administrativos, credenciales de fixtures, enlaces privados y capturas se conservan fuera de Git. Tres propietarios sintéticos y un instructor de prueba, cuatro identidades en tres organizaciones. El instructor usa una dirección autorizada del titular y una contraseña generada exclusivamente para este entorno, no enviada por correo. R2 permanece desactivado.

## DNS

El CNAME staging apunta a 898479965cf7ca71.vercel-dns-017.com. Namecheap y Vercel estaban bien configurados. Los dos resolutores del proveedor de Internet conservaron una respuesta NXDOMAIN con serial SOA antiguo. Tras caducar y vaciar la caché local, a las 23:25 UTC del 17 de octubre se comprobó resolución normal, HTTPS 200 con validación TLS y carga en el navegador habitual. No se cambiaron hosts, DNS del sistema ni protecciones.

Las primeras pruebas de Stripe, España y correo usaron el registro público en un navegador QA aislado y conservaron TLS. No se presentan como retorno automático normal. La conexión OAuth y cobertura de Irlanda se comprobaron después del arreglo desde el navegador normal, sin esa configuración.

## Procesos y código publicado

Código 5f057edff6ffe65b09964c5692378cc84cfc0dc1. Staging Ready dpl_7MWjVD8r1JZfWPap9SkLBigFA5bS; gymindex.app Ready dpl_FgNp6E7d2uXFSHUgk5neqkep3FDr. Migración 55 aplicada solo a staging. Producción conserva pagos desactivados, por lo que no ejecuta las nuevas funciones Square. Aplicar 55 en la base principal será necesario antes de cualquier habilitación posterior autorizada.

scripts/provision-payment-staging.mjs valida el proyecto y la autenticación del cron antes de programar. Conciliación 2-59/5 y correo */5 en pg_cron; generación de horarios horaria. Solo se envía correo si hay trabajo elegible para las direcciones autorizadas. Secretos de cron en Vault, sin contraseña DB en Vercel. El programa se ejecutó realmente y no rota credenciales existentes.

Resend añade gymindex_environment a los mensajes. Cada webhook verifica la firma y filtra la instalación antes de persistir entregas o supresiones. Su identificador depende de APP_URL, porque ambos proyectos conservan APP_ENV=staging para restringir envíos. Solo gymindex.app admite mensajes antiguos sin etiqueta. Un cambio de APP_ENV no permite envíos abiertos desde staging.gymindex.app. La regresión reprodujo la colisión anterior de identificadores y comprobó su corrección. Seis eventos previos de envío/entrega de staging llegaron a la base principal, sin rebotes; se conservan sin borrar auditoría. Los avisos artificiales de aislamiento se distinguen de entregas externas.

## Resultados externos

Stripe: mensual de 49 EUR y anual de 490 EUR, Checkout y tarjetas ficticias. API confirma livemode false, sesiones complete/paid, una suscripción por cliente y ocho eventos conciliados automáticamente. Paneles activos. El retorno se abrió en QA durante el bloqueo DNS; repetir la vuelta automática normal sigue pendiente.

Square España: OAuth, credenciales cifradas, sede y preferencia guardadas. Una mensualidad con SDK real y desafío 3DS, otra mensualidad del mismo correo de pagador y un mes suelto mediante nonce público Sandbox. Cada contrato conserva su propio cliente, suscripción cuando procede y un pago. Reintentos sin duplicados, pestañas de hermanos independientes y móvil emulado 390 por 844. El simulador 3DS emitió un TypeError propio aunque completó el pago. No es una prueba en teléfono físico.

Baja de España desde la academia ficticia: sincronizada automáticamente a las 22:57 UTC, renews false y cancellation_sync_pending false. Pago conservado y proveedor con cancelación programada. Regla de asistencia consultada con p_at: 17 de noviembre cubierto y 18 finalizado. No se aceleró el calendario del proveedor.

Square Irlanda: OAuth y retorno automático en navegador normal, mismo consentimiento existente; local LJRZJB0K988R7, país IE, EUR y vendedor MLVEWEKV2KHWV comprobados. Cuota mensual de 12 EUR con nonce público Sandbox mediante la API alojada. Suscripción 2a5e653f-e9ed-4717-8fa0-865c4983aeb6, factura PAID y pago iQmpXKEdtsobVLuFN4VQwNa9eEMZY COMPLETED. Conciliación de las 23:32 UTC, contrato activo, un período y un pago. Dos preparaciones reutilizaron operación; repetir el cargo produjo confirmation_pending y la consulta posterior mantuvo un solo pago. Cobertura visible en navegador normal. No se repitió la introducción de tarjeta/3DS en Irlanda en este entorno.

Correo: tres códigos de pagador, una invitación y dos justificantes entregados según Resend y doce eventos firmados persistidos, un intento por mensaje. Invitación y primer justificante se enviaron automáticamente a las 23:20 UTC; el nuevo justificante, a las 00:00 UTC del 18 de octubre. El código y la invitación se obtuvieron del contenido realmente entregado en Resend, no de una cola simulada. Delivered acredita aceptación por el servidor destinatario, no lectura en Gmail.

Recorridos de correo: verificación del código y comunicación de baja; aceptación de invitación y panel de instructor. RLS con usuario normal limita sedes a la asignada y devuelve cero contratos financieros. La identidad del invitado se creó como fixture porque el registro público está cerrado. El segundo código, entregado a las 23:42 UTC, utiliza la plantilla final con logo e instrucciones para volver a la página original. Se validó en el navegador normal. El justificante también usa la plantilla final sin enlace vacío a /pay. ES/EN/PT tienen pruebas automatizadas. La base principal no incorporó los nuevos eventos de staging y rechazó la prueba de rebote artificial firmada de ese entorno: cero filas del identificador de prueba y seis filas históricas conservadas.

## Cuota pagada, cambio de tarjeta y baja con correo

Contrato sintético 3a1c6376-f82b-46c7-bb32-b4ed6d35cf16, mensualidad de 12 EUR y correo autorizado del titular. Formulario real Square, Visa ficticia y desafío 3DS completados. Suscripción 09259be6-37ff-4d09-a278-6c749a972b7a, factura inv:0-ChAiabGD_NZ7JV1nRE3SSapoEJcP PAID, pago 2MVio3QO0AzO6VRNKVeYBufyA8dZY COMPLETED. Webhooks externos y ciclo automático confirmaron una sola cuota y un pago, cobertura desde el 18 de octubre hasta el 18 de noviembre exclusivo.

Código enviado por Resend, abierto en el mensaje real e introducido en la página del pagador. Cambio a una Mastercard ficticia mediante el SDK: Square confirmó otro card_id en la misma suscripción. Sin nueva factura, pago ni suscripción. Después se solicitó no renovar. Justificante con logo entregado, un intento. La conciliación automática de las 00:02 UTC procesó siete trabajos sin errores; renews false y cancellation_sync_pending false.

Square devuelve una acción CANCEL para el 17 de noviembre y charged_through_date 18 de noviembre. canceled_date es el último día activo según la [documentación oficial](https://developer.squareup.com/reference/square/subscriptions-api/cancel-subscription); gymindex conserva el 18 como fin exclusivo del período. La primera prueba asumía que ambas fechas debían ser idénticas y falló. Se comprobó la acción del proveedor y se corrigió esa expectativa, sin cambiar cobertura ni código de cobros. La consulta con permisos normales devuelve covered el 17 y ended el 18. No se esperó un mes ni se adelantó el reloj de Square, por lo que se acredita programación y regla de acceso, no una ejecución futura observada.

Peticiones reales sin código verificado rechazan preparar tarjeta, cambiar tarjeta y dar de baja. Repetir un cargo ya completado devuelve confirmation_pending. La consulta posterior conserva una suscripción y un pago. Playwright CLI comprobó el pagador en ES/EN/PT a 390 y 412 píxeles, sin desbordamiento, actualización HTTP 200 y retirada del enlace privado del fragmento. No equivale a usar teléfonos físicos.

## Incidencias resueltas y límites

- Catorce avisos antiguos de España e Irlanda estaban sin vinculación en staging. El worker consulta cliente y recurso directamente en Square, exige referencia exacta de contrato y comprueba que no haya contrato, cliente ni recurso vinculados en esta base. Se clasificaron como external_contract con auditoría. No se asociaron por correo o importe ni se copiaron contratos locales. Referencia ausente, conflicto o contrato conocido siguen requiriendo conciliación.
- El contrato antiguo f24a70bc-d1f6-4e8b-8a1f-9bf4fdb66fdd fue rechazado antes de llamar a Square. La búsqueda exacta de su referencia devolvió cero clientes y la base no tenía recursos ni pagos. Se reparó solo ese fixture, con aserciones y auditoría: intento expirado, baja cerrada y operación terminal square_preflight_rejected. No se inventó cobertura ni se borró historial. El nuevo contrato pagado anterior acredita el recorrido solicitado.
- A las 23:57 UTC el proceso automático trató 22 trabajos sin fallo. A las 00:07 UTC la cola no tenía eventos fallidos pendientes ni solicitudes Square que requirieran atención. Los seis correos están entregados; la base principal conserva sus seis eventos históricos y no incorporó ninguno de los cuatro eventos nuevos del recorrido pagado.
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

46 unitarias y 52 PostgreSQL/PGlite aprobadas. CI 39080862576 aprobada en 5f057ed, con generación de tipos, lint, compilación y exportación. El helper de compilación aislada no realiza cobros. La firma y conciliación de las suites locales usan dobles; las pruebas externas están separadas arriba. Tras publicar: ES/EN/PT 200, www 308, privado no-store, cron anónimo 401, pagador inválido 400 y trece scripts públicos sin coincidencias de credenciales privadas. Variables Vercel comprobadas: principal desactivado, staging solo Sandbox.

Helpers de solo lectura disponibles en este PC, excluidos de Git:

~~~powershell
node .local/payment-staging/check-dns.mjs
node .local/payment-staging/check-queue-current.mjs
node --experimental-strip-types .local/payment-staging/check-paid-mail.mjs --after-card --cancelled
node .local/payment-staging/check-paid-boundary.mjs
node .local/payment-staging/check-mail.mjs
node .local/payment-staging/audit-main-mail.mjs
node .local/payment-staging/check-environments.mjs
node .local/stripe-publish-vercel.mjs verify
node .local/v3-publish-check.mjs
node --experimental-strip-types .local/payment-staging/check-ireland.mjs
node .local/payment-staging/check-invitation-permissions.mjs
node .local/payment-staging/check-scheduler.mjs
~~~

No repetir prepare-ireland, charge-fixture, reparaciones ni invitaciones para comprobar estado: crean o modifican fixtures u operaciones. Tampoco repetir --baseline, que conserva la tarjeta original para la comparación. Los helpers anteriores leen evidencia y no crean cargos. check-ireland devuelve fallo si la conciliación no está confirmada; falló antes del ciclo y pasó después. No eliminar esa aserción. La comprobación Vercel compara el commit desplegado con HEAD; un commit posterior solo documental no cambia el código publicado y debe verificarse con la referencia de ejecución registrada arriba.

Evidencia en .local/payment-staging: paid-mail-current.json, paid-mail-boundary.json, payer-guards-evidence.json, queue-current.json, fixture-repair-evidence.json, mail-evidence.json y main-mail-audit.json. Evidencia anterior: dns-latest.json, ireland-hosted-result.json, invitation-permissions.json y mail-http-evidence.json. Capturas sin secretos del recorrido nuevo: paid-mail-card-updated.png, paid-mail-cancellation.png, paid-mail-receipt-delivered.png y paid-cancel-es-mobile.png, con variantes en y pt. Los archivos con enlaces privados, códigos o credenciales no se comparten. Las capturas y todo este directorio están ignorados.
