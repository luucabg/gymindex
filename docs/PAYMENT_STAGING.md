# Entorno aislado de pagos

Autorizado por el propietario el 18 de octubre de 2026. Dominio: staging.gymindex.app. CNAME guardado en Namecheap y validado por Vercel. Certificado emitido y HTTPS 200 comprobado. El resolver del PC sigue devolviendo ENOTFOUND y el usuario confirma que el dominio aún no le carga. La comprobación local usó la respuesta pública de DNS manteniendo validación TLS, sin cambiar el sistema. Solo Sandbox, datos ficticios y tarjetas de prueba. Sin planes nuevos, facturación adicional, cobros reales, Aimos ni copias de datos de gymindex.app.

## Recursos

- Supabase gymindex-staging, qvwxeownfajlfqtkrdtr, Frankfurt, organización gymindex Free. Migraciones 1 a 54 aplicadas a una base nueva.
- Vercel gymindex-staging, prj_4sC4HDsINiYC3ZegclHRmZjXsZ8o, equipo lucabenidze10-6756s-projects. Node 24. Repositorio privado luucabg/gymindex. Variables solo para su destino Production, que aquí sirve el entorno de pruebas.
- Stripe Sandbox gymindex-dev, acct_1URcU7LTwBWJk28b. Cuenta y cuatro precios comprobados por API. Webhook independiente we_1URfjXLTwBWJk28bYDVUctDZ para /api/stripe/webhook. Los objetos de pruebas locales se conservan; no se copian contratos a la base nueva.
- Square gymindex, aplicación Sandbox sandbox-sq0idb-NY44OGDcO1cYfW3mFKs-dw. Callback actualizado a https://staging.gymindex.app/api/square/oauth/callback. El callback local anterior era http://127.0.0.1:3001/api/square/oauth/callback; nuevas conexiones locales requieren restaurarlo expresamente. No se han cambiado credenciales ni conexiones locales existentes.

La combinación de proyecto Vercel, origen, base y cuentas está fijada en src/lib/payments/staging-policy.mjs. APP_ENV por sí sola no habilita pagos. La compilación y cada proveedor verifican su contexto. Se rechazan previews, gymindex.app, la base publicada, otras cuentas y claves Stripe live. El SDK Square conserva exclusivamente su endpoint Sandbox.

Las claves están en .env.payment-staging.local y en variables protegidas del proyecto nuevo. La contraseña de la base queda en .local/payment-staging/database.local.json; no se instala en Vercel. Tampoco se instala el token de administración Supabase. Estos archivos y las capturas de prueba están excluidos de Git.

## Acceso y límites

Las altas públicas de este proyecto Supabase están desactivadas. Tres identidades sintéticas se han creado mediante la API administrativa exclusivamente como fixtures. Las operaciones de organización y sede se ejecutaron después con sus usuarios normales. Se comprobó rechazo de escritura entre organizaciones. Las credenciales de fixtures permanecen en .local/payment-staging/fixtures.local.json.

R2 y correo transaccional están desactivados en staging. Las invitaciones o avisos en cola no equivalen a correos entregados. La interfaz muestra un aviso de pruebas solo en el proyecto aislado autorizado. La web principal conserva su presentación y sus proveedores desactivados.

La protección Vercel cubre URLs de despliegue y previews. El dominio propio debe admitir los callbacks públicos firmados de Stripe y Square; los paneles siguen exigiendo autenticación y permisos. El entorno conserva noindex.

## Verificación reproducible

```powershell
node --experimental-strip-types --test tests/payment-staging-runtime.test.ts tests/payment-staging.test.ts tests/deployment.test.ts tests/stripe.test.ts tests/square-secrets.test.ts
npm test
$env:TZ="UTC"
npm run test:db
npm run typecheck
npm run lint
```

El helper local .local/build-payment-staging.mjs compila con variables aisladas, neutralizando las de producción. No ejecuta pagos. La configuración de Supabase está en .local/payment-staging/supabase/config.toml y el enlace CLI de ese directorio debe seguir apuntando a qvwxeownfajlfqtkrdtr.

Configuración inicial realizada con `node scripts/provision-payment-staging.mjs`. Antes de programar, exige HTTP 401 sin credencial y HTTP 200 con la credencial específica del nuevo entorno. Registra conciliación cada cinco minutos en pg_cron y reutiliza la lógica publicada del worker. No rota una credencial existente. Primera ejecución automática comprobada: pg_cron succeeded, pg_net HTTP 200 y operation_runs billing sin errores a las 22:32 UTC del 17 de octubre. Todavía sin operaciones de cobro en esa primera ejecución. Correo y archivos no se programan porque no están habilitados para este hito.

## Resultados alojados

Código publicado: cc5685fbac0d367a081a5f37a1e1347ae4e57989. Vercel Ready en staging y gymindex.app. Las variables de Square están instaladas en el despliegue de staging; POST sin firma responde 400. Los intentos anteriores de construir 83c8c62 quedaron Canceled por la regla de omitir cambios solo de tests/documentación; no se confundieron con publicación.

Stripe: plan mensual de 49 EUR y anual de 490 EUR pagados con tarjeta ficticia en Checkout. API de la cuenta exacta confirma livemode false, sesiones complete/paid y una suscripción por cliente. Ocho eventos externos se recibieron y conciliaron automáticamente. Los dos paneles muestran suscripción activa con una sede. El ciclo mensual se verificó a las 22:37 UTC y el anual a las 22:47 UTC del 17 de octubre.

Square España: OAuth del vendedor Sandbox existente, credenciales cifradas, asignación de sede y elección de Square guardadas desde el panel. Una mensualidad pasó por el formulario real del SDK y el desafío 3DS. Una segunda mensualidad con el mismo correo de pagador y un mes suelto usaron el nonce público de pruebas por la API alojada. No son respuestas simuladas, pero estos dos últimos casos no prueban introducción de tarjeta en navegador. El programador de las 22:52 UTC concilió los tres: un pago por contrato, dos suscripciones distintas y un pago único sin suscripción. Las facturas, pedidos y pagos se vinculan a cada contrato.

Reintentos: preparar dos veces reutilizó la operación; repetir el cargo devolvió confirmation_pending y los recuentos permanecieron en uno. Dos enlaces de alumnos abiertos en pestañas del mismo navegador conservaron su contrato al actualizar. El pagador a 390 por 844 mostró cobertura activa, sin desbordamiento y con el fragmento secreto retirado. Square emite un TypeError en su simulador 3DS, aunque el desafío, el cargo y la cobertura se completaron.

Evidencia local ignorada, sin secretos en capturas:

- .local/payment-staging/stripe-monthly-active.png y stripe-annual-active.png.
- .local/payment-staging/square-webhook-enabled.png, square-es-connected.png y square-paid-mobile.png.
- stripe-hosted-monthly-result.json, stripe-hosted-annual-result.json, square-hosted-result.json y square-provider-result.json. Identificadores ficticios de proveedor, sin claves.
- scheduler-evidence.local.log y sibling-tabs.local.log. El segundo contiene el código de prueba con enlaces privados de fixtures y no se comparte ni versiona.

Los helpers locales de solo lectura permiten repetir la comprobación de estado sin crear cargos:

~~~powershell
node --import ./.local/payment-staging/public-dns.mjs .local/payment-staging/check-payments.mjs
node .local/payment-staging/check-square.mjs
node .local/payment-staging/verify-cancellation.mjs
node --experimental-strip-types .local/payment-staging/verify-square-provider.mjs
node --import ./.local/payment-staging/public-dns.mjs .local/payment-staging/check-scheduler.mjs
~~~

public-dns.mjs consulta DNS público exclusivamente para staging.gymindex.app y conserva validación TLS. El navegador QA usa el mismo registro mediante su configuración aislada. No equivale a resolver el fallo de DNS del navegador habitual. El retorno de Stripe se revisó abriendo su URL de éxito en QA; el de OAuth España se completó en la sesión original, manteniendo cookie/state. La vuelta automática de extremo a extremo en un navegador normal todavía necesita repetirse.

Baja al final del período comprobada con el usuario normal de la academia ficticia. El ciclo automático de las 22:57 UTC la sincronizó con Square. La API del proveedor confirma cancelación programada; gymindex muestra renews false y cancellation_sync_pending false, con el pago conservado. Consulta de la regla de asistencia: 17 de noviembre cubierto, 18 de noviembre finalizado. Se comprobaron esas fechas mediante p_at, sin cambiar el reloj ni esperar un mes.

## Pendientes concretos

- Resolver la accesibilidad DNS desde el PC y repetir los retornos normales. No modificar hosts, DNS del sistema o validación HTTPS para ocultar el problema.
- Repetir OAuth y cobro de Irlanda en staging. La sesión del vendedor se abrió, pero la navegación de autorización falló por DNS; no hay conexión alojada de Irlanda. Las pruebas locales antiguas siguen siendo evidencia de otro entorno.
- Correo y R2 siguen desactivados. Por ello, código de verificación por correo, cambio de tarjeta y baja de autoservicio no se han probado completos en staging. No leer un código interno como sustituto de entrega real.
- Renovación de credenciales, reembolso, disputa y recuperación después de caída conservan pruebas externas locales anteriores, no una repetición alojada nueva.
- Los cobros reales requieren autorización posterior del titular y del vendedor correcto. Este entorno no los habilita.
