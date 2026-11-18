# Preparación de Square real

## Actualización del 18 de noviembre de 2026

El iPhone físico pasó el primer pago, el cambio de tarjeta y la baja en Sandbox. La segunda factura de una suscripción anterior en Dublín se recuperó con el conciliador corregido y amplió el acceso hasta el 18/12. Los avisos repetidos y tardíos conservaron los dos pagos ya hechos en Sandbox, uno por ciclo. La tarjeta de rechazo se comprobó en el alta alojada y se simuló el rechazo de una renovación en la base aislada. [Ficha de aceptación](RELEASE_READINESS.md).

La activación sigue condicionada al vendedor, la sede y la comprobación del abono. El código de la renovación carece de cambios en configuración de cobros o esquemas de base de datos. [Condiciones para activar](#condiciones-pendientes-para-activar).

## Actualización del 1 de noviembre de 2026

El informe separa `pending.preparation`, `pending.authorization` y
`pending.seller`, sin cambiar `configurationPassed` ni autorizar cobros.
La consulta acotada a Mislata no encuentra una entidad cobradora asignada.
Ese dato se debe configurar con el titular real antes de vincular un vendedor.
No se utiliza una entidad ficticia ni se deduce la titularidad del equipo.
La revisión externa actual mantiene ES/IE y las tres bajas anteriores correctas,
con veinticuatro lecturas y ninguna mutación financiera.

Square Production conserva el modo cerrado. La aplicación gymindex tiene ya
guardado https://gymindex.app/api/square/oauth/callback como retorno de OAuth,
confirmado en la consola. El secreto de aplicación existente ya se ha guardado
en .env.square-live.local mediante transferencia cifrada, junto con una clave
de cifrado independiente y el contexto exacto de producción. Archivo ignorado
y sin instalación en Vercel. No se ha reemplazado la clave de Square ni copiado
el token personal del vendedor.

Auditoría de staging con veinticuatro lecturas del proveedor y cero mutaciones
financieras. ES/IE conservan la configuración esperada. Tres suscripciones previas
de Madrid y Dublín tienen factura PAID, pago COMPLETED, cobertura y baja coherentes
y no renuevan. Es una lectura actual de pruebas anteriores, no un cobro nuevo ni
una prueba de renovación futura. Diez recorridos Chrome/WebKit con SDK/API
simulados cubren tarjeta y recuperación; no sustituyen Safari físico ni Square
Production. Evidencia privada en .local/production-preparation-20261101.

Siguen pendientes un vendedor real habilitado, instalación autorizada y webhook Production,
apertura autorizada y cargo real acotado. La preparación del código se publica
sin exigir al propietario activar su cuenta de vendedor ni involucrar a Felipe.

24/10/2026. Preparación técnica sin activar cobros. Stripe conserva la suscripción
SaaS. Square se reserva a cuotas deportivas nuevas. La evidencia publicada se
registra en RELEASE_READINESS, separada de pruebas simuladas y Sandbox externo.

## Estado comprobado

Publicado f5bc3f7 en ambos dominios, CI y puertas propias aprobadas. Migración
90 con copia y comparación de 15 tablas previas por entorno. Auditoría Sandbox
aprobada y repetición alojada de conciliación sin duplicados. SDK y estados
simulados se distinguen de la carga externa del SDK y de lecturas del proveedor.
No hay conexión ni prueba bancaria Production. Real sigue cerrado.

## Controles implementados

Cliente HTTP, OAuth, renovación, SDK y CSP usan entorno explícito. Una escritura
real comprueba vendedor ACTIVE, país ES/IE, sede EUR y CREDIT_CARD_PROCESSING.
Rechaza fuentes estáticas de prueba. Credenciales y fuentes reales se cifran
asociadas a aplicación, entorno, entidad u operación y finalidad. El cifrado
Sandbox anterior sigue siendo legible. No se envían tokens OAuth al navegador.

Eventos y cuentas conservan el entorno. Correo, nombre e importe no identifican
contratos. Se mantienen matrícula, cobertura, deuda, bajas e idempotencia.
La migración 202610240090 conserva Sandbox y live_authorized=false. La política
privada no se puede modificar como anon, authenticated o service_role. No hay
RPC de activación. Una instalación con conexiones existentes no puede cambiar
de entorno o aplicación para reutilizarlas. No admite ambos modos en una base.

squareLiveRelease.enabled permanece false. Las variables de Vercel no abren
cobros y la puerta de publicación rechaza instalaciones no autorizadas. No se
instalan secretos reales ni se amplían países, monedas o acceso comercial.

## Auditoría de solo lectura

```powershell
node --experimental-strip-types scripts/check-square-readiness.mjs --sandbox --entity UUID_DEL_TITULAR
node --experimental-strip-types scripts/check-square-readiness.mjs --live --entity UUID_DEL_TITULAR
```

Lee .env.payment-staging.local o .env.square-live.local según el modo. El segundo
archivo está ignorado y contiene el candidato OAuth local, con el proveedor
desactivado y sin clave de firma del webhook. Rechaza otro dominio, base o
aplicación antes de consultar Square. Inspecciona exactamente la entidad indicada,
la política, identidad OAuth, vigencia y sedes. No renueva tokens, solicita OAuth,
cobra, crea clientes ni registra webhooks. No usar claves de otra cuenta ni
un token personal del vendedor.

configurationPassed solo describe configuración. activationAllowed permanece
false y las comprobaciones externas pendientes se enumeran aparte. Sin archivo
real devuelve configuration_file_missing y salida distinta de cero. La salida
no contiene secretos ni datos de pagadores.

## Condiciones pendientes para activar

1. Revisar el alcance autorizado a partir de la segunda factura de Dublín ya
   conciliada, el rechazo comprobado en el alta y la renovación rechazada simulada
   en base aislada. El error del simulador STORE y las discrepancias históricas
   ajenas a este contrato requieren una revisión para el alcance que se autorice.
   [Consulta pública sin identificadores](https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325)
   y SQUARE_SANDBOX_INCIDENTS distinguen las correcciones propias y lo
   que aún no se ha verificado. Un token OK no sustituye un pago confirmado.
2. Identificar vendedor y sede reales habilitados. Puede ser otro vendedor
   distinto de Felipe. No declarar una categoría jurídica falsa ni deducir
   elegibilidad del país del SaaS o de Sandbox ACTIVE.
3. Con autorización específica, instalar las credenciales Production exclusivas
   de gymindex. OAuth: https://gymindex.app/api/square/oauth/callback.
   Webhook firmado: https://gymindex.app/api/square/webhook. No activar un
   webhook esperando que una instalación cerrada acepte sus avisos.
4. Tras cerrar bloqueos y revisar evidencia, autorizar por separado la política
   real y una versión que habilite el modo real. Comprobar identidad, permisos,
   sede, expiración, firma, eventos y ejecutores alojados. El retorno del navegador
   no confirma pago ni concede cobertura.
5. Aprobar antes del cargo un importe real acotado y su devolución. Verificar
   recibo, conciliación, tarjeta, baja y recuperación. No garantizar ausencia de
   comisiones. Sandbox o descuento total no verifican el recorrido bancario.
6. Delimitar contratos nuevos: OAuth no importa ni migra suscripciones de otro
   SaaS. No debe haber dos renovadores. Avisos ambiguos de actividad anterior
   conservan revisión, no se ignoran en bloque.

Pruebas locales: square-production, square-readiness, square-secrets,
tests/db/square-production y e2e/square-card. Esta última simula SDK y API.
Ninguna acredita vendedor Production o cargo real. Las reproducciones externas
se conservan en SQUARE_SANDBOX_INCIDENTS.

Fuentes oficiales consultadas el 24/10/2026:
[OAuth](https://developer.squareup.com/docs/oauth-api/movetoprod),
[renovación](https://developer.squareup.com/docs/oauth-api/best-practices),
[SDK](https://developer.squareup.com/docs/web-payments/quickstart/deploy-app),
[CSP](https://developer.squareup.com/docs/web-payments/content-security-policy)
y [webhooks](https://developer.squareup.com/docs/webhooks/movetoprod).
