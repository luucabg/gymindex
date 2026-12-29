# Entorno aislado de pagos

## 29/12/2026 · Cuotas de alumnos con Square Sandbox

Se usó la sede española de «Equipo Square de prueba» en `staging.gymindex.app`, versión `353ec19` con la migración 118. Con autorización expresa se restableció por Supabase Auth la contraseña del propietario sintético de esa organización. No se cambiaron roles ni permisos. Las altas de alumno, plan, contrato y enlace se hicieron con las funciones de la aplicación y una sesión normal de ese propietario. El formulario del pagador se probó en Chromium con el SDK de Square Sandbox y el desafío 3D Secure de la tarjeta europea de prueba.

| Prueba | Contrato ficticio | Resultado de la conciliación automática |
| --- | --- | --- |
| Mensualidad en móvil emulado | `d481ba91-c0fc-45df-8a0c-509873c03e0f` | Una suscripción, una cuota y un pago de 12,50 €. Registro en Gymindex 71 s después del pago. |
| Mes suelto en escritorio | `16de54b2-8f62-4301-9320-dd6c5b21cdb8` | Un pedido, una cuota y un pago de 12,50 €, sin suscripción. Registro 23 s después del pago. |

El mes suelto rechazó la preparación sin consentimiento y reutilizó la operación ante una segunda preparación válida. Cada formulario envió una sola solicitud de cobro. El número de tarjeta de prueba no viajó en las peticiones a la API de Gymindex. Se recibieron eventos de pago, factura y suscripción de Square. Los dos contratos quedaron confirmados, con cero deuda vencida y acceso del 29/12/2026 al 28/01/2027 incluido. Al volver a abrir cada enlace ya no se ofrecía pagar. Al repetir la preparación tras el pago, ambos contratos rechazaron crear otra operación.

Se comunicó la baja de la mensualidad al final del período. El ciclo de las 02:42 UTC obtuvo la confirmación de Square. El panel del propietario mostró la baja programada con deuda cero y sin renovación pendiente de sincronización. La página del pagador indicó que el 29/01/2027 ya no se renueva. Se consultó la regla de acceso a ambos lados de la medianoche de Madrid. La mensualidad pasa de cubierta a finalizada y el mes suelto pasa a revisión en recepción. Son consultas con fechas futuras. No se ha observado el transcurso de un mes. Se revocaron los dos enlaces privados creados para la prueba y ambos devolvieron `invalid_payer_link`.

Las mediciones corresponden a estos dos pagos y dependen del ciclo de conciliación. No se probó en teléfonos físicos, no se enviaron justificantes a buzones reales y no se movió dinero. [Valores oficiales de prueba de Square](https://developer.squareup.com/docs/devtools/sandbox/payments). Para Stripe Connect, consultar [la comprobación independiente](STRIPE_CONNECT.md).

## Evidencia del 18 de octubre de 2026

Autorización expresa para staging.gymindex.app, recursos separados y credenciales Sandbox. El dominio funciona con el DNS y navegador normales, certificado válido y HTTPS 200. No hay cobros reales, datos reales de alumnos ni cambios en Aimos.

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

Código 949fb2d150cbadce42efbe8b42a66d60fde18e19. Staging Ready dpl_3F95QaePBNdiFi2x7PPS9snruJCr; gymindex.app Ready dpl_91SKYrB3PtZuXjHyZJZAvLDTDvp9. Migración 55 aplicada solo a staging. Producción conserva pagos desactivados, por lo que no ejecuta las nuevas funciones Square. Aplicar 55 en la base principal será necesario antes de cualquier habilitación posterior autorizada.

scripts/provision-payment-staging.mjs valida el proyecto y la autenticación del cron antes de programar. Conciliación 2-59/5 y correo */5 en pg_cron; generación de horarios horaria. Solo se envía correo si hay trabajo elegible para las direcciones autorizadas. Secretos de cron en Vault, sin contraseña DB en Vercel. El programa se ejecutó realmente y no rota credenciales existentes.

Resend añade gymindex_environment a los mensajes. Cada webhook verifica la firma y filtra la instalación antes de persistir entregas o supresiones. Su identificador depende de APP_URL, porque ambos proyectos conservan APP_ENV=staging para restringir envíos. Solo gymindex.app admite mensajes antiguos sin etiqueta. Un cambio de APP_ENV no permite envíos abiertos desde staging.gymindex.app. La regresión reprodujo la colisión anterior de identificadores y comprobó su corrección. Seis eventos previos de envío/entrega de staging llegaron a la base principal, sin rebotes; se conservan sin borrar auditoría. Los avisos artificiales de aislamiento se distinguen de entregas externas.

## Resultados externos

Stripe: mensual de 49 EUR y anual de 490 EUR, Checkout y tarjetas ficticias. API confirma livemode false, sesiones complete/paid, una suscripción por cliente y ocho eventos conciliados automáticamente. Paneles activos. El primer retorno se abrió en QA durante el bloqueo DNS. El 18 de octubre se repitió desde el navegador normal: mensualidad de 78 EUR para dos sedes, vuelta automática desde Checkout, sesión conservada y panel activo tras la conciliación. Una sesión, una suscripción, una factura pagada y cuatro eventos completados. Detalle del ensayo nuevo debajo.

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
- Renovación de credenciales, reembolso, disputas y retorno normal de Stripe se verificaron también en staging el 18 de octubre, según la sección siguiente. Los avisos económicos abiertos de fixtures sin cobertura o en disputa son resultados esperados, distintos de los errores técnicos de cola.
- R2 de staging, teléfonos físicos y alta pública/Supabase SMTP no se verificaron aquí. Pagos reales requieren una autorización posterior; este entorno no los habilita.

## Reembolsos, disputas, renovación y retorno, 18 de octubre

Se crearon cuatro contratos y alumnos sintéticos de mes suelto mediante las funciones normales del propietario. La API alojada del pagador aceptó el nonce público de Square Sandbox. Preparar dos veces reutilizó la misma operación. Estos cuatro cargos no acreditan otra introducción de tarjeta o desafío 3DS en navegador; esos recorridos están documentados arriba.

Reembolso: contrato 4d182dba-451b-4191-93b0-5a6217cd96fe, cobro de 12 EUR. Square aceptó una devolución de 3 EUR y otra de 9 EUR. Repetir cada petición con su clave de idempotencia devolvió exactamente la misma devolución. Las dos pasaron de PENDING a COMPLETED y llegaron por avisos firmados; conciliación automática, un pago y dos devoluciones por un total de 12 EUR. El saldo pendiente pasó de 3 a 12 EUR. La consulta del día siguiente devuelve ese importe vencido, sin duplicarlo. La cobertura queda sin confirmar y aparece la incidencia correspondiente. Se probó la conciliación de devoluciones iniciadas en Square; no se añadió un botón de devolución en gymindex.

Disputas: el importe oficial de prueba de 88,03 EUR generó disputas externas en España e Irlanda. Una disputa abierta conserva un solo pago y una incidencia para revisión. Para el contrato español 07ef8520-0fd3-469d-9031-c77dbc9fc2a6 se aceptó la disputa PAc8jCCytxN8odVC695MU desde API Explorer Sandbox: Square ACCEPTED y gymindex lost, deuda de 88,03 EUR sin duplicación. Irlanda conserva EVIDENCE_REQUIRED como fixture abierto.

En el contrato 1d521424-b3c5-4922-9b79-20ad0dc520f5, disputa DBXJMEaFJYs1jPboJkfisD, se cargó un PDF sintético llamado evidence_won.pdf y se envió como indica Square. El proveedor pasó de PROCESSING a WON. El ciclo alojado de las 00:32 UTC persistió won, recuperó cobertura, dejó saldo cero y cerró automáticamente la incidencia. El panel publicado mostró Pagado y retiró el aviso pendiente. No se concedió DISPUTES_WRITE a gymindex; las acciones de preparación del caso se hicieron con el acceso ya existente del titular en API Explorer Sandbox. No hay banco real en estas pruebas.

Renovación: únicamente se adelantó la antigüedad almacenada de las dos conexiones sintéticas a siete días. El proceso automático de las 00:17 UTC renovó ambas ante Square, sin invocar manualmente el worker. Revisión de credencial de 1 a 2, ciphertext distinto, caducidad al 17 de noviembre y misma aplicación, vendedor y permisos, comprobados mediante /oauth2/token/status. No se esperó la caducidad natural de treinta días ni se amplió el acceso.

Stripe: desde Configuración se abrió Checkout y se pagaron 78 EUR ficticios, 49 de base y 29 de sede adicional, con la tarjeta pública de prueba. El navegador regresó por sí mismo a settings?checkout=returned y conservó el acceso. El panel pasó de confirmando a suscripción activa para dos sedes y retiró el parámetro. Sub sub_1URhl7LTwBWJk28bYTLEuiFE, factura in_1URhl6LTwBWJk28bPlG0qybt, livemode false; una sesión completa, una suscripción activa, una factura pagada y cuatro eventos completados.

Se encontró un límite incoherente: la pantalla agotaba la espera a los dos minutos, aunque la conciliación alojada tiene un ciclo de cinco. Código 949fb2d espera hasta seis minutos y consulta cada quince segundos con la pestaña visible. Conserva el bloqueo de pago repetido y la comprobación manual al agotar la espera. Tres pruebas de integración con Auth y base locales aprobadas, dos de ellas en navegador; el caso de confirmación a los cuatro minutos reprodujo el fallo antes del cambio. La liquidación y el reloj de esas pruebas son artificiales y no sustituyen el recorrido Stripe externo anterior. La prueba manual espera a que termine la última petición antes de modificar su fixture, para evitar una carrera en el propio test.

El ciclo automático de las 00:32:07 UTC procesó tres trabajos sin error. Cero eventos fallidos y cero operaciones Square que requieran atención técnica. No se cambió la base principal ni se habilitaron pagos reales.

Fuentes oficiales: [pruebas de disputas](https://developer.squareup.com/docs/disputes-api/sandbox-testing) y [proceso de disputas](https://developer.squareup.com/docs/disputes-api/process-disputes). Los desenlaces son simulaciones oficiales del proveedor, recibidas y conciliadas realmente en staging.

Comprobaciones nuevas, de solo lectura salvo la suite local que crea sus fixtures:

~~~powershell
node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test saas-billing.spec.ts --config=.local/review.playwright.config.ts --project=review-private --reporter=line
node --experimental-strip-types .local/payment-staging/adjustment-journeys.mjs check
node .local/payment-staging/assert-adjustments.mjs
node --experimental-strip-types .local/payment-staging/adjustment-journeys.mjs check-refresh
node .local/payment-staging/check-stripe-normal-return.mjs
node .local/payment-staging/check-queue-current.mjs
~~~

Artefactos ignorados: adjustment-partial-open-evidence.json, adjustment-final-evidence.json, refresh-evidence.json, stripe-normal-return-evidence.json, return-regression-red.log y return-regression-final.log. Capturas sin secretos: adjustments-published-panel.png y refund-published-panel.png. No volver a ejecutar prepare, prepare-won, charge, refund-partial, refund-rest o refresh-due como comprobaciones: modifican exclusivamente fixtures de staging. Las aserciones de renovación y disputa ganada fallaron antes del siguiente ciclo automático y pasaron después; no se relajaron para ocultar esa espera.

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

46 unitarias y 52 PostgreSQL/PGlite aprobadas. CI 39082985125 aprobada en 949fb2d, con generación de tipos, lint, compilación y exportación. Tres pruebas locales de integración del retorno y checkout aprobadas, dos en navegador. El helper de compilación aislada no realiza cobros. La firma y conciliación de las suites locales usan dobles; las pruebas externas están separadas arriba. Tras publicar: ES/EN/PT 200, www 308, privado no-store, cron anónimo 401, pagador inválido 400 y trece scripts públicos sin coincidencias de credenciales privadas. Variables Vercel comprobadas: principal desactivado, staging solo Sandbox.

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
