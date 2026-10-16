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

La aplicación está conectada a gymindex-dev. Se aplicaron las once migraciones después de comprobar que el esquema público estaba vacío y revisar el dry-run. Las 35 tablas públicas tienen RLS. Las pruebas privadas utilizan Supabase Auth y PostgREST reales, sin sustituir llamadas de red. PGlite sigue siendo una comprobación independiente del esquema.

El propietario completó el registro y la confirmación por correo y comunicó que había entrado. Autorizó expresamente el correo de prueba y la designación de su usuario verificado como administrador. Se ejecutó el bootstrap de mantenimiento contra ese UUID. El propietario confirmó que completó el autenticador y entró en administración. Se comprobó que su factor TOTP está verificado; no se ha omitido MFA.

## Revisión de paneles y recorridos

- Se corrigió el error del panel de cobros cuando un piloto aún no tiene sede. Alumnos, clases, cobros y material indican ahora cómo añadir la primera sede.
- Aceptar una invitación abre la academia aceptada, aunque haya otra configuración a medias. El selector permite reanudarla. Cambiar de cuenta conserva la invitación.
- Cuotas y planes explican sus requisitos y no permiten enviar formularios sin alumnos o sin titular de cobros, según corresponda. Se distinguieron tipo de movimiento y método de pago en material.
- Plataforma incorpora búsqueda, país del piloto, idiomas, regreso a las academias y salida. Configuración enlaza a plataforma solo si el usuario tiene el rol correspondiente.
- La pantalla de acceso no disponible ofrece regreso y textos ES/EN/PT. En móvil, los campos usan 16 px y el menú mantiene visible la sección activa sin desplazar la página.
- Comprobación visual de administración y material en escritorio y móvil. Playwright CLI confirmó 390 px sin desbordamiento, campos a 16 px y foco de teclado visible. Solo se capturaron datos sintéticos; la administración se filtró al piloto sintético antes de capturar.
## Revisión adicional de formularios e historial

- Los formularios conservan los valores tras un error del servidor y los restablecen después de guardar correctamente.
- Clases paginadas de 25 en 25, con filtros conservados y orden estable. Se comprobó el acceso a una clase que quedaba fuera del anterior límite de cien.
- Las clases conservan visibles los alumnos inactivos con asistencia registrada. Cambiar grado, dar de baja y reactivar mantiene el historial.
- Rutas y filtros mal formados tienen salida recuperable; los parámetros repetidos ya no rompen el panel. Una ficha no hereda la página de su listado.
- Informes y CSV validan fechas reales y periodos; las fechas iniciales respetan la zona de la organización.
- El cambio horario recibe un error específico. Cancelación y prueba vencida muestran correctamente el estado y las limitaciones de escritura.

Validación final de esta revisión: 64 pruebas correctas, lint, tipos y compilación. No se han cambiado permisos RLS, precios ni proveedores.

## Recursos y bloqueos observados

| Recurso | Estado |
| --- | --- |
| GitHub | Privado, creado y con código de aplicación enviado. Los commits se registran en Git y HANDOFF. |
| Supabase | CLI verificada como luucabg, proyecto gymindex-dev Healthy en Frankfurt. Once migraciones, RLS y Auth configurados; claves locales y veintidós pruebas privadas correctas. |
| Docker | Instalado, sin daemon operativo. Fallo de socket sailor-ingest.sock; no se ha borrado configuración ni restablecido el entorno. |
| R2 | La activación pide una suscripción de facturación. No se activó ni se creó bucket. |
| Resend | Identidad comprobada, formulario de clave de envío preparado. Falta intervención del titular y prueba de entrega. |
| Stripe | Falta crear la cuenta independiente gymindex y sandbox por el titular. No se han utilizado claves, productos ni configuraciones de Aimos. |
| Vercel | Cuenta y plan Hobby comprobados. Sin importación ni despliegue. |

Las identidades exactas y referencias de recursos permanecen en docs/RESOURCE_MAP.local.md, fuera de Git. `.env.services.local` contiene las claves Supabase; `npm run setup:env` generó `.env.local`. No se muestran ni versionan valores secretos. Stripe, R2 y Resend siguen pendientes.

## Verificación ejecutada

- `npm run lint`: PASS, sin errores tras la revisión final.
- `npm run typecheck`: correcto con todos los módulos privados y la suite de integración preparada.
- `npm test`: PASS, 12 pruebas correctas, incluido el tratamiento de errores de envío de Auth sin revelar cuentas existentes.
- `npm run test:db`: PASS, 10 pruebas correctas en PostgreSQL/PGlite. Aislamiento, roles, sesión, prueba caducada, invitaciones, MFA lógico, archivos, saldos, devoluciones, inventario, cola facial y eventos Stripe. Dos cuentas conectadas sintéticas prueban aislamiento de facturas y devoluciones, duplicados y rechazo de intentos caducados; no son cuentas creadas en Stripe.
- `npm run test:e2e`: 20 pruebas correctas en escritorio y móvil. Incluye 14 de la web pública y seis de acceso sin sesión, enlace caducado, idioma y APIs cerradas.
- `npm run build`: PASS tras las correcciones finales, incluida la comprobación TypeScript.
- `npm run db:types`: PASS, tipos regenerados desde las once migraciones.
- HTTP local `/es/login`: 200 con CSP, DENY, nosniff y no-referrer comprobados.
- Inspección visual real del acceso en escritorio y del registro portugués en 390 px. Sin desbordamiento observado.
- Corrección y regresión: añadir login produjo un desbordamiento a 320 px. Se trasladó el acceso al menú compacto y se repitió la suite completa, con resultado correcto.
- `E2E_PRIVATE_ENABLED=1 npm run test:private`: PASS, 22 pruebas reales en escritorio y móvil, 5,6 minutos. Formularios con errores recuperables, bajas y reactivación, clases canceladas, prueba vencida, paginación, filtros, fechas reales, cambio horario, onboarding reanudable, alumnos y asistencia persistentes, cobros y devoluciones, inventario completo, dos solicitudes concurrentes de reserva y reembolso, archivos privados, recuperación de contraseña con token real sin envío, MFA verificado, piloto y primera sede, invitaciones, cambio de cuenta, aislamiento, CSV por sede y revocación. Sin errores de ejecución o consola en el recorrido de plataforma. Los roles de plataforma sintéticos se conceden y retiran por mantenimiento acotado.
- Registro humano: entrega del correo y entrada confirmadas por el propietario. No se ha probado todavía recuperación de contraseña por correo.
- Fallo corregido: el SVG del QR MFA acababa en un salto de línea rechazado por next/image. Se codifica en base64. Reproducción fallida antes del cambio y prueba correcta después, incluida recarga y nuevo alta sin eliminar factores verificados.
- Las nuevas altas del autenticador usan `gymindex` como emisor, independientemente de la dirección local. Las etiquetas ya guardadas en el móvil se cambian allí; el factor verificado del propietario se conserva.
- Etiquetas accesibles de contraseña y hora de clase separadas de su ayuda. Se corrigieron también los selectores y las esperas de la suite que todavía no se había ejecutado.
- Inspección visual del resumen y cobros privados en escritorio y del resumen móvil. Evidencias sintéticas en `.local/qa`, excluidas de Git. No se capturan QR ni contraseñas.
- Los logs de peticiones de desarrollo omiten las rutas de confirmación e invitación para no registrar credenciales de un solo uso en sus consultas.

`npm audit --omit=dev`: PASS, cero vulnerabilidades. `npm audit`: WARN, cinco avisos altos en la cadena de herramientas ESLint de Next.js, originados por braces. La corrección automática ofrecida retrocede eslint-config-next a 14.2.35; no se ha aplicado a Next.js 16.4.2. No se afirma que el árbol completo esté libre de avisos.

## Decisiones y siguiente paso

`PRIVATE_APP_DECISIONS.md` recoge las decisiones reversibles y su motivo. `PERMISSIONS.md` describe el reparto de permisos. `HANDOFF_LATEST.md` contiene comandos y pasos humanos mínimos.

Supabase y el recorrido básico ya están desbloqueados. El propietario ya completó MFA y confirmó su entrada en `/es/platform`. Quedan la entrega del correo de recuperación, R2 y dos cuentas Connect de prueba. La recuperación con token real, los archivos locales privados y el inventario completo con solicitudes concurrentes ya se han comprobado. El ensayo de concurrencia es acotado y no acredita carga sostenida.

Los hitos A, B, C y D no están cerrados. No hay piloto con clientes, reconocimiento real, pagos externos comprobados, pruebas de carga sostenida ni recuperación de copias ensayada. No se ha desplegado la aplicación.
