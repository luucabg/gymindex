# Estado actual de gymindex

Actualizado: 16 de octubre de 2026.

## Alcance vigente

El propietario amplió expresamente el trabajo a la aplicación privada y a recursos de desarrollo. Se conservan web pública, marca gymindex, ES/EN/PT, siete días de prueba y precios: 49 EUR/mes primera sede, 29 adicionales; 490 y 290 EUR/año. El límite es de 500 alumnos activos por sede.

No hay autorización de publicación, facturación, Stripe live, gasto ni datos reales. Los documentos V2 sustituyen la anterior limitación a la landing.

## Implementado y límites

- Repositorio privado luucabg/gymindex creado. Navegador y GitHub CLI verificados como luucabg. Base 5b1d8dd y aplicación 93d3a21 subidas a main. Secretos, archivos locales y artefactos excluidos. Revisión de 113 archivos preparados y comprobación de diff correctas.
- Aplicación privada Next.js/TypeScript con Supabase Auth SSR y once migraciones. Onboarding por pasos con guardar y salir, invitaciones ligadas al correo, roles y ámbito por sede, administrador de plataforma con MFA, alumnos, clases y asistencia.
- Cuotas, pagos manuales, devoluciones y anulación con historial. Agregación de saldos antes de paginar. Inventario con variantes, reservas, pago, entrega, retorno de material y traslados. Informes y CSV acotado.
- Archivos privados con validación de bytes y copia WebP inmutable. Adaptadores local y R2, limpieza de caducados y outbox de correo con reintentos.
- Código Stripe exclusivamente sandbox: identidad de cuenta, Connect v1, checkout SaaS y de alumnos, portal, cancelación, reembolso, webhook firmado y conciliación duradera. No se ha ejecutado contra Stripe.
- Preparación facial con permisos, cola y revisión humana. Las pruebas usan candidatos sintéticos y no procesan caras. Motor real desactivado y todavía sin validar.
- La web pública mantiene su demo ilustrativa. Se añade acceso a login y registro desde la oferta de prueba.

Estos módulos usan consultas y escrituras reales de Supabase en el código. No están conectados a una base de datos de ejecución en esta entrega. Las pruebas PostgreSQL/PGlite ejecutan las migraciones con un esquema Auth de fixtures y no sustituyen el recorrido integrado.

## Recursos y bloqueos observados

| Recurso | Estado |
| --- | --- |
| GitHub | Privado, creado y con código de aplicación enviado. Los commits se registran en Git y HANDOFF. |
| Supabase | Organización Free gymindex y gymindex-dev creados, Frankfurt y Healthy. No se han aplicado migraciones ni configurado claves locales. |
| Docker | Instalado, sin daemon operativo. Fallo de socket sailor-ingest.sock; no se ha borrado configuración ni restablecido el entorno. |
| R2 | La activación pide una suscripción de facturación. No se activó ni se creó bucket. |
| Resend | Identidad comprobada, formulario de clave de envío preparado. Falta intervención del titular y prueba de entrega. |
| Stripe | Falta crear la cuenta independiente gymindex y sandbox por el titular. No se han utilizado claves, productos ni configuraciones de Aimos. |
| Vercel | Cuenta y plan Hobby comprobados. Sin importación ni despliegue. |

Las identidades exactas y referencias de recursos permanecen en docs/RESOURCE_MAP.local.md, fuera de Git. `.env.services.local` contiene campos pendientes; nunca se muestran valores secretos.

## Verificación ejecutada

- `npm run lint`: PASS, sin errores tras la revisión final.
- `npm run typecheck`: correcto con todos los módulos privados y la suite de integración preparada.
- `npm test`: PASS, 9 pruebas correctas, incluido el tratamiento de errores de envío de Auth sin revelar cuentas existentes.
- `npm run test:db`: PASS, 10 pruebas correctas en PostgreSQL/PGlite. Aislamiento, roles, sesión, prueba caducada, invitaciones, MFA lógico, archivos, saldos, devoluciones, inventario, cola facial y eventos Stripe. Dos cuentas conectadas sintéticas prueban aislamiento de facturas y devoluciones, duplicados y rechazo de intentos caducados; no son cuentas creadas en Stripe.
- `npm run test:e2e`: 20 pruebas correctas en escritorio y móvil. Incluye 14 de la web pública y seis de acceso sin sesión, enlace caducado, idioma y APIs cerradas.
- `npm run build`: PASS tras las correcciones finales, incluida la comprobación TypeScript.
- `npm run db:types`: PASS, tipos regenerados desde las once migraciones.
- HTTP local `/es/login`: 200 con CSP, DENY, nosniff y no-referrer comprobados.
- Inspección visual real del acceso en escritorio y del registro portugués en 390 px. Sin desbordamiento observado.
- Corrección y regresión: añadir login produjo un desbordamiento a 320 px. Se trasladó el acceso al menú compacto y se repitió la suite completa, con resultado correcto.
- `npm run test:private`: BLOCKED. El comando se ejecutó y la comprobación previa lo detuvo por ausencia de configuración y habilitación explícita de desarrollo. Ningún recorrido de esa suite llegó a ejecutarse.

`npm audit --omit=dev`: PASS, cero vulnerabilidades. `npm audit`: WARN, cinco avisos altos en la cadena de herramientas ESLint de Next.js, originados por braces. La corrección automática ofrecida retrocede eslint-config-next a 14.2.35; no se ha aplicado a Next.js 16.4.2. No se afirma que el árbol completo esté libre de avisos.

## Decisiones y siguiente paso

`PRIVATE_APP_DECISIONS.md` recoge las decisiones reversibles y su motivo. `PERMISSIONS.md` describe el reparto de permisos. `HANDOFF_LATEST.md` contiene comandos y pasos humanos mínimos.

El siguiente paso bloqueado es guardar las claves del proyecto gymindex-dev y disponer de un entorno Supabase operativo para migrar y ejecutar la suite privada. Después deben verificarse Auth, correo, archivos, dos cuentas Connect de prueba y los paneles con sesiones reales. La creación del administrador humano requiere elegir su UUID verificado y completar MFA.

Los hitos A, B, C y D no están cerrados. No hay piloto con clientes, reconocimiento real, pagos externos comprobados, concurrencia multiconexión ni recuperación de copias ensayada. No se ha desplegado la aplicación.
