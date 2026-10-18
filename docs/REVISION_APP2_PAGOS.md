# Revisión del estado de cobros de `gymindex app(2).zip`

## Alcance y certeza

Revisión de los archivos de cobros relevantes, migraciones, pruebas, instrucciones,
documentación de estado y dos capturas de QA del ZIP. No es una auditoría completa
ni una comprobación del despliegue público actual. No se utilizaron credenciales,
no se conectó a Supabase, Stripe, Square, R2 o Resend del propietario y no se
modificó su ordenador, repositorio ni cuenta. La revisión puede quedar desfasada
si Codex continúa trabajando: comparar siempre con el código local vigente.

Se extrajo una copia seleccionada del código sin `.env.local`, `.env.services.local`,
`.local`, `.local-data`, `.git`, cachés de compilación ni sesiones de navegador.
Se consultaron por separado dos PNG de QA incluidos en el archivo, no una app
arrancada para esta revisión. No se incluyen esas imágenes en este paquete:
una contiene un enlace/QR de capacidad, aunque esté asociado a datos sintéticos.

## Qué no hay que volver a construir

La V3 contiene períodos de servicio, cálculo de deuda, avisos de cobertura,
bajas con fecha y justificante, enlaces individuales y QR, códigos para gestión
del pagador y trabajo de conciliación con estado de salud. Esto aparece en las
migraciones 18 a 26 y en las rutas/componentes examinados. No es ya la versión
que solo tenía una landing y un registro básico de pagos.

La documentación más reciente relata publicación, migraciones y un programador
alojado cada cinco minutos. Son resultados comunicados por el proyecto, no
verificados de nuevo durante esta revisión. También declara los cobros desactivados,
entorno staging, Square sin conexión OAuth y ausencia de prueba bancaria.

## Hallazgos comprobables en archivos

### R1. Square es preparatorio, no un circuito conectado

`src/lib/payments/square-sandbox.ts:3-6` lo indica expresamente. Hay llamadas
HTTP para verificar vendedor/sede, obtener un enlace, consultar suscripción y
facturas, cancelar y cambiar tarjeta. También hay utilidades OAuth y firma.

No existen rutas de aplicación Square OAuth/callback/webhook en `src/app/api`.
Los únicos imports de ese adaptador encontrados son los de la prueba sintética.
La plantilla `.env.example` tampoco configura Square.

**Siguiente trabajo:** completar la integración, no crear otro adaptador de
muestra ni darla por terminada porque exista este archivo.

### R2. Los pagos del pagador están dirigidos a Stripe

`src/lib/payments/payer-checkout.ts:6-25` obtiene `sandboxStripe`, utiliza cuentas
Stripe, clientes y Checkout. El acceso requiere `@example.test` y periodicidad
mensual. La función de cambio de tarjeta utiliza Billing Portal.

`src/app/api/payer/route.ts` calcula disponibilidad con `stripeConfigured()`
y acepta para checkout únicamente el hostname `checkout.stripe.com`.

**Siguiente trabajo:** seleccionar el proveedor por el contrato/cuenta en servidor,
no por un campo libre del cliente; validar destinos permitidos por proveedor y
entorno. No eliminar restricciones de staging para hacer funcionar un botón.

### R3. Las tablas admiten una etiqueta Square, pero las operaciones no

`202610160018_student_coverage.sql:237-256` permite el nombre `square` en la
entrada, pero la rama correspondiente lanza `square_not_connected`.

`202610160019_payer_access.sql:65-70` implementa `claim_payer_checkout` rechazando
contratos cuyo proveedor no sea Stripe. Cancelaciones y conciliación posteriores
siguen usando `stripe_subscription_id` y filtros `provider='stripe'`.

**Siguiente trabajo:** migraciones aditivas e identificadores del proveedor
correctamente separados. No poner IDs de Square en campos Stripe. Mantener
compatibilidad de los datos previos y revisar RLS/RPC, no solo TypeScript.

### R4. La cola tiene infraestructura útil, pero procesamiento Stripe

`src/lib/payments/worker.ts` prepara el ciclo, consulta eventos pendientes y exige
`stripeConfigured()` cuando hay eventos. Instancia Stripe y llama a
`reconcileEvent` para los eventos reclamados. `reconcile.ts` consulta recursos
Stripe. La preparación SQL programa sincronizaciones para contratos Stripe.

**Siguiente trabajo:** despacho explícito por proveedor/cuenta y pruebas de que
un evento o una conexión fallida Square no impiden trabajar a Stripe, ni al revés.
Conservar los bloqueos, límites de tiempo y puntos de continuación actuales.

### R5. El despliegue está deliberadamente cerrado a pagos externos

`src/lib/payments/stripe.ts` exige entorno `development` para su configuración
sandbox. `scripts/check-deployment.mjs` exige que el proveedor de pagos permanezca
`disabled` en esta entrega alojada. El handoff dice que se conserva esa configuración.

**Siguiente trabajo:** no arreglarlo cambiando el entorno alojado a development.
Diseñar la separación de proveedor, circuito de negocio y modo sandbox/live.
La primera verificación puede realizarse en local. Cualquier habilitación en
staging debe aprobarse y conservar un rechazo estricto de producción/live.

### R6. Pruebas Square con transporte simulado

`tests/square-contract.test.ts:5` aclara que sus respuestas HTTP son sintéticas.
Comprueba algunas formas de petición, ámbito, firma y renovación con un `fetch`
sustituido. No comprueba la aceptación de payloads por Square, el pago desde el
navegador, la correspondencia pedido/suscripción/alumno o la llegada de webhooks.

**Siguiente trabajo:** conservar esas pruebas y añadir una suite de integración
Sandbox con vendedor, pedido, suscripción y pago persistentes comprobados por API.

### R7. La regla de deuda y la de cobertura ya están separadas

`tests/db/coverage.test.ts` incluye el caso de ocho contratos por cuatro períodos
de 120 EUR (384000 céntimos), parciales, bajas, permisos y datos desactualizados.
La captura `v3-student-hosted-desktop.png` muestra deuda previa junto a cobertura
actual. No se debe considerar automáticamente contradictorio: puede ser una
política válida conservar el período ya pagado e indicar los atrasos por separado.

**Siguiente trabajo:** mantener esa separación al importar resultados Square y
acordar una política explícita de acceso; no borrar deuda al pagar el último mes.

### R8. El ZIP vuelve a incluir material que no debería salir del entorno

Se ha comprobado la presencia de `.env.local`, `.env.services.local`,
`.local/billing-cron-secret`, `.local/publish-v3.env`, `.local/supabase.env`,
copias de esquema y datos SQL, `.git` y artefactos de navegador. Esta revisión
no demuestra que cada valor siga vigente ni que haya sido utilizado por terceros.

**Siguiente trabajo inmediato:** exportación limpia por lista de inclusión. Revisar
y rotar de forma controlada las credenciales válidas que se hayan compartido.
No revocar a ciegas: identificar servicio/proyecto, actualizar consumidores,
comprobarlos y retirar la credencial anterior con autorización del propietario.

## Pruebas repetidas en esta revisión

Se ejecutaron 13 pruebas unitarias existentes en una copia aislada:

```sh
node --experimental-strip-types --test \
  tests/auth.test.ts tests/deployment.test.ts tests/mail.test.ts \
  tests/money.test.ts tests/pricing.test.ts tests/report-dates.test.ts \
  tests/square-contract.test.ts
```

**Resultado: 13 aprobadas, 0 fallidas.** Auth, guardas de configuración, correo
local/simulado, importes, precios, rangos y contrato Square simulado.

El runtime disponible era Node 22.16.0. El proyecto exige Node 24: este resultado
limitado no certifica su toolchain objetivo. No se cambiaron el `package.json`
ni el lockfile. No se ejecutaron instalación, lint, tipos, build, la suite completa,
PostgreSQL/PGlite, navegador, bancos ni correo externo. Codex debe repetir los
controles completos en el entorno previsto. La salida está en
`EVIDENCIA_REVISION_APP2.txt`.

## Recomendación

No rehacer V3 ni volver a comparar tres pasarelas. Validar primero el recorrido
Square Sandbox y su vinculación inequívoca a cada alumno/período, completar la
integración si pasa esa prueba, y mantener Stripe del SaaS independiente.
Solo después preparar un piloto de Felipe con controles de producción y una
migración explícita, sin duplicar sus cobros anteriores.

## Identificación de la entrada

SHA-256 del ZIP revisado: `7b9e95b48a2820c7b70cb4302869ec2326975cb0d160dbcc2fe8bd468aa22332`.
