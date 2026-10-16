# Entrega y reanudación

Fecha: 16 de octubre de 2026.

## Estado verificable

El repositorio privado `luucabg/gymindex` existe. La primera base está subida y las identidades del navegador y GitHub CLI se comprobaron. La web pública, su imagen de personas ficticias, la marca gymindex, ES/EN/PT y los precios se conservan.

Código principal de esta entrega: commit `93d3a21`, rama `main`, enviado a `https://github.com/luucabg/gymindex`. Base previa: `5b1d8dd`. Los ajustes posteriores de configuración y de este informe quedan en un commit de cierre. Consultar `git log -3 --oneline` para la cabecera definitiva.

Antes del envío se revisaron los 113 archivos preparados, las exclusiones y los patrones de credenciales. `npm run check:staged` y `git diff --cached --check` terminaron correctamente. No se versionaron los archivos locales de cuentas ni configuración. El envío usó el gestor de credenciales de GitHub CLI solo para ese comando; la configuración global de Git no cambió.

Hay código de aplicación privada y once migraciones: Auth SSR, onboarding guardado por pasos, invitaciones, roles, panel de plataforma con MFA, sedes, alumnos, clases, asistencia, archivos privados, cuotas y pagos manuales, preparación Stripe sandbox, revisión de reconocimiento, inventario e informes. Los datos de estos módulos se leen y escriben en Supabase; no existe un modo de aplicación privada que finja persistencia.

La aplicación privada todavía no está operativa contra el proyecto alojado. Supabase `gymindex-dev` está creado, pero faltan claves locales y aplicar las migraciones. Docker Desktop falla al arrancar por `sailor-ingest.sock`, por lo que tampoco se ha levantado Supabase local. No se ha restablecido Docker ni eliminado su configuración.

## Arranque

1. `npm ci` con Node.js 24.
2. `npm run dev`. Página pública: `http://127.0.0.1:3000/es`, también `/en` y `/pt`. Acceso: `/es/login`. Sin configuración, el formulario explica que no está disponible.
3. Guardar en `.env.services.local`, sin compartirlos por chat, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` y `SUPABASE_DB_PASSWORD` exclusivamente de `gymindex-dev`. Su URL y referencia ya están anotadas en ese archivo local. La clave secret solo la necesitan archivos y trabajos privilegiados, nunca operaciones normales.
4. `npm run setup:env` genera o actualiza `.env.local`, conservando valores existentes. Solo exige URL y clave publicable para habilitar el acceso básico. Archivos y trabajos permanecen bloqueados si falta la clave secret. Nunca muestra claves. Reiniciar el servidor de desarrollo después de configurar.
5. Aplicar las migraciones en orden mediante Supabase CLI, después de autenticarla y vincular exclusivamente el proyecto dev indicado en `docs/RESOURCE_MAP.local.md`. Revisar primero `npx supabase db push --dry-run`; después `npx supabase db push --skip-vault`. No ejecutar `db reset` contra el proyecto alojado.
6. Configurar Auth: URL local, redirects de confirmación y recuperación, confirmación obligatoria, contraseña mínima de diez caracteres y TOTP. `supabase/config.toml` contiene la configuración local; no se ha enviado automáticamente al servicio alojado.
7. Crear y verificar la identidad del propietario desde el registro. Elegir explícitamente su UUID Auth. `scripts/bootstrap-platform.sql` explica la asignación por mantenimiento. Completar MFA al entrar en `/es/platform`. No se ha designado un administrador humano ni enviado contraseñas.

Si Docker vuelve a funcionar, `npm run supabase:start` permite usar el stack local y su correo de prueba. La salida de esa herramienta contiene claves: utilizarla en el terminal propio, no pegarla en informes o chat. El inicio local no se ha completado en esta ejecución.

## Recorridos disponibles en código

Registro, confirmación, acceso, recuperación y cierre de sesión; onboarding con guardar y salir; selector para varias organizaciones; alumnos y grados; clases en hora local; asistencia idempotente; invitación y revocación de personal; cuotas, registro de pagos y devoluciones; productos, reservas, pago, entrega, retorno de material y traslado; informes por fecha y exportación CSV.

Los archivos de clase muestran la copia privada validada y su vencimiento. El reconocimiento no tiene un motor activo: solo hay cola, candidatos, permisos y revisión preparados, probados con fixtures declarados. La demostración pública tampoco identifica personas.

Stripe permite preparar alta Connect, checkout SaaS, checkout de cuotas, cancelación y solicitud de reembolso cuando se configure su sandbox. El worker concilia eventos persistidos. Los controles desactivados no se presentan como cobros operativos.

## Cobertura por módulo

| Módulo | Implementado | Evidencia local | Proveedor y pendiente |
| --- | --- | --- | --- |
| Acceso y onboarding | SSR, confirmación, recuperación, guardado por pasos, invitaciones y selector de academia. | Redirecciones, errores de envío, RLS e invitaciones; páginas de acceso en móvil y escritorio. | Auth y correo reales sin verificar. Suite privada bloqueada antes de arrancar. |
| Academias y plataforma | Roles, sedes, alumnos, grados, clases, asistencia y plataforma con MFA. | Persistencia SQL, aislamiento, revocación, prueba caducada, AAL2 lógico. | Migraciones remotas, usuario administrador y revisión de paneles autenticados pendientes. |
| Archivos y correo | Validación de imagen, almacenamiento privado local/R2 y outbox. | Decodificación, límites, inmutabilidad, acceso y correo local idempotente. | R2 bloqueado por facturación; Resend y SMTP sin entrega comprobada. |
| Cobros | Registros manuales, devoluciones, Stripe sandbox, Connect, checkout y conciliación. | Saldos, firmas, duplicados, intentos caducados y dos cuentas sintéticas aisladas en SQL. | Cuenta gymindex independiente y dos Connect reales de sandbox pendientes. |
| Reconocimiento | Permisos, cola, candidatos y revisión de asistencia. | Coincidencias sintéticas declaradas; ninguna cara procesada. | Motor real y evaluación pendientes. Desactivado. |
| Inventario e informes | Reserva, pago, entrega, devolución, traslado, totales y CSV. | Integridad SQL, idempotencia, última unidad secuencial y conservación. | Concurrencia multiconexión y recorridos autenticados pendientes. |

## Comandos de comprobación

| Comando | Resultado observado el 16 de octubre de 2026 |
| --- | --- |
| `npm run lint` | PASS. Sin errores. |
| `npm run typecheck` | PASS. TypeScript y rutas Next.js. |
| `npm test` | PASS. 9 pruebas de precios, traducciones, redirecciones, dinero, correo, archivos y firma Stripe. |
| `npm run test:db` | PASS. 10 pruebas PostgreSQL/PGlite de migraciones, RLS e integridad. |
| `npm run test:e2e` | PASS. 20 pruebas públicas y de acceso sin sesión en escritorio y móvil, 35,7 segundos. |
| `npm run test:private` | BLOCKED en la comprobación previa. Sin credenciales y habilitación dev; cero recorridos ejecutados. |
| `npm run build` | PASS. Compilación de producción, sin despliegue. |
| `npm audit --omit=dev` | PASS. Cero vulnerabilidades de ejecución. |
| `npm audit` | WARN. Cinco avisos altos en herramientas de desarrollo. Sin corrección compatible ofrecida por la auditoría. |
| `npm run db:types` | PASS. Tipos generados desde once migraciones. |

Resultados finales y correcciones se registran en `PROJECT_STATUS.md` y `SECURITY_REVIEW.md`. Las cabeceras HTTP se comprobaron contra el servidor local. No se han ejecutado pruebas de pago real, reconocimiento real, R2, entrega de correo ni sesiones de usuario contra Supabase alojado.

Para las pruebas privadas con Supabase real: configurar `E2E_PRIVATE_ENABLED=1` y ejecutar `npx playwright test --config playwright.private.config.ts`. La configuración exige un entorno de desarrollo identificado; no usa mocks de red. Crea usuarios `@example.test` confirmados por la API de administración para el fixture, conserva los registros sintéticos para inspección y no restablece la base. Esta suite no prueba el correo de confirmación y sigue sin ejecutarse por el bloqueo de credenciales. Se desactivan trazas y vídeos para no registrar tokens ni contraseñas del fixture.

## Integraciones y pasos humanos pendientes

| Servicio | Comprobado | Pendiente |
| --- | --- | --- |
| GitHub | Identidad `luucabg`, repositorio privado y aplicación subida en `93d3a21`. | Sin bloqueo. Consultar `git log` para el commit posterior de cierre. |
| Supabase | Organización Free gymindex y proyecto gymindex-dev en Frankfurt, estado Healthy. | Claves locales, migraciones, configuración Auth y suite con sesiones reales. |
| Cloudflare R2 | Cuenta correcta; alta solicita activar una suscripción de facturación. | Bloqueado por la prohibición de activar facturación. No hay bucket ni claves R2. |
| Resend | Cuenta correcta; formulario de clave dedicada con permiso de envío preparado. | Creación de clave por el titular, guardado local y ensayo solo al destinatario autorizado. No hay dominio, SMTP ni envío comprobado. |
| Stripe | Sesión identificada. | El titular debe abrir la cuenta independiente gymindex y su sandbox. No se han utilizado recursos de Aimos. Después, guardar claves exclusivas de ese sandbox y su ID. |
| Vercel | Cuenta y contexto Hobby verificados. | Plan y eventual publicación requieren decisión expresa. No se ha importado ni desplegado el proyecto. |

Las intervenciones sobre nuevas credenciales y apertura de cuenta financiera se solicitaron por las reglas de control del navegador. El bloqueo de R2 procede del límite de gasto y facturación indicado por el propietario. Los datos de cuentas e identificadores se guardan únicamente en `docs/RESOURCE_MAP.local.md`, excluido de Git.

Cuando Stripe esté configurado y verificada su identidad: seleccionar `PAYMENTS_PROVIDER=stripe_sandbox`, ejecutar `npm run setup:stripe` y configurar el webhook de prueba, sin publicar la aplicación. El script crea o reutiliza exclusivamente los precios de gymindex y una configuración de portal. Todavía no se ha ejecutado contra Stripe. No añadir claves live.

Procesos manuales acotados: `npm run worker:email`, `npm run worker:stripe` y `npm run files:cleanup`. No hay tarea programada desplegada. `MAIL_PROVIDER=local` guarda correos de `@example.test` en un directorio privado; no acredita entrega SMTP. Resend limita el envío al correo del titular configurado y al remitente de pruebas permitido.

## Límites antes de un piloto

Faltan el ensayo de Auth y permisos con el proveedor, dos cuentas Connect sintéticas, eventos fuera de orden y fallos de red reales, concurrencia entre conexiones PostgreSQL independientes, revisión visual de los paneles autenticados, rebotes de correo, recuperación de copias y la validación del motor facial. También quedan la ampliación de sedes contratadas, la caducidad automática de reservas, la revisión legal del tratamiento de datos y la operación de trabajos en un entorno autorizado. No marcar los hitos A a D como completos por compilar o superar PGlite.

Las decisiones y sus motivos están en `PRIVATE_APP_DECISIONS.md`; los permisos en `PERMISSIONS.md`. Ninguna acción de esta entrega publica el SaaS, activa facturación, procesa fotos reales ni mueve dinero real.
