# Entorno aislado de pagos

Autorizado por el propietario el 18 de octubre de 2026. Dominio: staging.gymindex.app. CNAME guardado en Namecheap y validado por Vercel; propagación y HTTPS pendientes de comprobación completa. Solo Sandbox, datos ficticios y tarjetas de prueba. Sin planes nuevos, facturación adicional, cobros reales, Aimos ni copias de datos de gymindex.app.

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

Cuando el DNS y el despliegue estén operativos, ejecutar `node scripts/provision-payment-staging.mjs`. Antes de programar, exige HTTP 401 sin credencial y HTTP 200 con la credencial específica del nuevo entorno. Registra conciliación cada cinco minutos en pg_cron y reutiliza la lógica publicada del worker. No rota una credencial existente. Comprobar después la respuesta de pg_net y operation_runs, no solo el despacho de cron. Correo y archivos no se programan porque no están habilitados para este hito.

Pendiente de verificar: contratación Stripe desde el navegador alojado, entrega automática de su webhook, conciliación programada, conexión OAuth Square alojada, tarjeta y cobro Sandbox, recuperación y repetición sin duplicados. Las pruebas externas locales anteriores no demuestran estos puntos en staging.
