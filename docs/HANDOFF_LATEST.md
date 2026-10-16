# Entrega y reanudación

Fecha: 16 de octubre de 2026.

## Estado verificable

El repositorio privado `luucabg/gymindex` existe. La primera base está subida y las identidades del navegador y GitHub CLI se comprobaron. La web pública, su imagen de personas ficticias, la marca gymindex, ES/EN/PT y los precios se conservan.

Código principal de esta entrega: commit `93d3a21`, rama `main`, enviado a `https://github.com/luucabg/gymindex`. Base previa: `5b1d8dd`. Los ajustes posteriores de configuración y de este informe quedan en un commit de cierre. Consultar `git log -3 --oneline` para la cabecera definitiva.

Antes del envío se revisaron los 113 archivos preparados, las exclusiones y los patrones de credenciales. `npm run check:staged` y `git diff --cached --check` terminaron correctamente. No se versionaron los archivos locales de cuentas ni configuración. El envío usó el gestor de credenciales de GitHub CLI solo para ese comando; la configuración global de Git no cambió.

Hay código de aplicación privada y once migraciones: Auth SSR, onboarding guardado por pasos, invitaciones, roles, panel de plataforma con MFA, sedes, alumnos, clases, asistencia, archivos privados, cuotas y pagos manuales, preparación Stripe sandbox, revisión de reconocimiento, inventario e informes. Los datos de estos módulos se leen y escriben en Supabase; no existe un modo de aplicación privada que finja persistencia.

La aplicación privada está conectada a `gymindex-dev`. Se verificaron la identidad luucabg de la CLI, la referencia del proyecto, el esquema público vacío y el dry-run. Se aplicaron las once migraciones y las 35 tablas públicas tienen RLS. El fallo previo de Docker por `sailor-ingest.sock` ya no bloquea las pruebas contra el proyecto alojado; no se ha restablecido Docker.

El propietario completó el registro, recibió el correo y confirmó su entrada. Autorizó su usuario verificado como administrador y se aplicó el bootstrap de mantenimiento a ese UUID. Falta completar su segundo factor. Los datos de la identidad permanecen solo en documentación local.

El QR MFA fallaba porque el SVG incluía un salto de línea final rechazado por next/image. Ahora se codifica en base64. Reiniciar el alta elimina únicamente configuraciones incompletas del propio usuario, nunca factores verificados. La prueba real reprodujo el fallo antes del arreglo y pasó después, en escritorio y móvil.

## Arranque

1. `npm ci` con Node.js 24.
2. `npm run dev`. Página pública: `http://127.0.0.1:3000/es`, también `/en` y `/pt`. Acceso: `/es/login`. Sin configuración, el formulario explica que no está disponible.
3. Las claves Supabase ya están en `.env.services.local` y `.env.local`, excluidos de Git. Nunca mostrarlas. La clave secret se reserva para fixtures y procesos privilegiados; las operaciones normales usan la sesión del usuario y RLS.
4. `npm run setup:env` genera o actualiza `.env.local`, conservando valores existentes. Solo exige URL y clave publicable para habilitar el acceso básico. Archivos y trabajos permanecen bloqueados si falta la clave secret. Nunca muestra claves. Reiniciar el servidor de desarrollo después de configurar.
5. Las once migraciones ya están aplicadas. Para cambios posteriores, verificar identidad y referencia y revisar `npx supabase db push --linked --dry-run --skip-vault`. No ejecutar `db reset` contra el proyecto alojado. Cargar la contraseña de DB desde el entorno, nunca como argumento visible.
6. Auth alojado ya tiene URL `http://127.0.0.1:3000`, callbacks ES/EN/PT con parámetro `next`, contraseña mínima de diez caracteres, confirmación obligatoria y TOTP. Se usó `.local/hosted-config/supabase/config.toml` con `config diff` y `config push --workdir .local/hosted-config`, apuntando a la referencia verificada. Solo cambiaron URL, callbacks y longitud mínima; el resto de las opciones declaradas ya coincidía. SMTP y propiedades no declaradas se conservaron.
7. El usuario humano ya está verificado y designado administrador. Completar MFA en `http://127.0.0.1:3000/es/platform`: recargar, configurar autenticador, escanear el nuevo QR e introducir el código en la página. No compartir QR, códigos ni contraseñas.

Si Docker vuelve a funcionar, `npm run supabase:start` permite usar el stack local y su correo de prueba. La salida de esa herramienta contiene claves: utilizarla en el terminal propio, no pegarla en informes o chat. El inicio local no se ha completado en esta ejecución.

## Recorridos disponibles en código

Registro, confirmación, acceso, recuperación y cierre de sesión; onboarding con guardar y salir; selector para varias organizaciones; alumnos y grados; clases en hora local; asistencia idempotente; invitación y revocación de personal; cuotas, registro de pagos y devoluciones; productos, reservas, pago, entrega, retorno de material y traslado; informes por fecha y exportación CSV.

Los archivos de clase muestran la copia privada validada y su vencimiento. El reconocimiento no tiene un motor activo: solo hay cola, candidatos, permisos y revisión preparados, probados con fixtures declarados. La demostración pública tampoco identifica personas.

Stripe permite preparar alta Connect, checkout SaaS, checkout de cuotas, cancelación y solicitud de reembolso cuando se configure su sandbox. El worker concilia eventos persistidos. Los controles desactivados no se presentan como cobros operativos.

## Cobertura por módulo

| Módulo | Implementado | Evidencia local | Proveedor y pendiente |
| --- | --- | --- | --- |
| Acceso y onboarding | SSR, confirmación, recuperación, guardado por pasos, invitaciones y selector de academia. | Registro humano confirmado. Guardar, salir y reanudar comprobados en Supabase, escritorio y móvil. | Recuperación por correo y SMTP propio pendientes. |
| Academias y plataforma | Roles, sedes, alumnos, grados, clases, asistencia y plataforma con MFA. | Persistencia tras recargar, aislamiento entre academias, profesor revocado, JWT cerrado y correo sin verificar. QR MFA carga y reinicia. | Usuario humano designado; falta verificar su segundo factor y revisar su panel después. |
| Archivos y correo | Validación de imagen, almacenamiento privado local/R2 y outbox. | Decodificación, límites, inmutabilidad, acceso y correo local idempotente. | R2 bloqueado por facturación; Resend y SMTP sin entrega comprobada. |
| Cobros | Registros manuales, devoluciones, Stripe sandbox, Connect, checkout y conciliación. | Interfaz y Supabase: cuota y pago de 50 EUR, devolución de 10 EUR y saldo pendiente de 10 EUR. Firmas e integridad en pruebas locales. | Cuenta gymindex independiente y dos Connect reales de sandbox pendientes. |
| Reconocimiento | Permisos, cola, candidatos y revisión de asistencia. | Coincidencias sintéticas declaradas; ninguna cara procesada. | Motor real y evaluación pendientes. Desactivado. |
| Inventario e informes | Reserva, pago, entrega, devolución, traslado, totales y CSV. | Integridad SQL; paneles autenticados y CSV de pagos comprobados en Supabase. | Operaciones completas de inventario por interfaz y concurrencia multiconexión pendientes. |

## Comandos de comprobación

| Comando | Resultado observado el 16 de octubre de 2026 |
| --- | --- |
| `npm run lint` | PASS. Sin errores. |
| `npm run typecheck` | PASS. TypeScript y rutas Next.js. |
| `npm test` | PASS. 10 pruebas de precios, traducciones, redirecciones, dinero, correo, archivos y firma Stripe. |
| `npm run test:db` | PASS. 10 pruebas PostgreSQL/PGlite de migraciones, RLS e integridad. |
| `npm run test:e2e` | PASS. 20 pruebas públicas y de acceso sin sesión en escritorio y móvil, 38 segundos. |
| `npm run test:private` con `E2E_PRIVATE_ENABLED=1` | PASS. Seis pruebas reales en escritorio y móvil, 1,4 minutos. |
| `npm run build` | PASS. Compilación de producción, sin despliegue. |
| `npm audit --omit=dev` | PASS. Cero vulnerabilidades de ejecución. |
| `npm audit` | WARN. Cinco avisos altos en herramientas de desarrollo. Sin corrección compatible ofrecida por la auditoría. |
| `npm run db:types` | PASS. Tipos generados desde once migraciones. |

Resultados y correcciones se registran en `PROJECT_STATUS.md` y `SECURITY_REVIEW.md`. Las cabeceras HTTP se comprobaron contra el servidor local. El correo de registro se entregó y el propietario confirmó su entrada. No se han ejecutado pruebas contra Stripe, R2 ni reconocimiento real. Los logs de desarrollo omiten las rutas de confirmación e invitación para no registrar credenciales de un solo uso.

Para repetir las pruebas privadas en PowerShell: `$env:E2E_PRIVATE_ENABLED='1'` y después `npm run test:private`. Requieren Supabase dev y la CLI autenticada para conceder y retirar el rol del administrador sintético por mantenimiento. No se amplían los permisos de service_role. Los usuarios `@example.test` y sus registros permanecen para inspección; no se restablece la base ni se envían correos. Las trazas, vídeos y capturas automáticas están desactivados. Solo se guardan imágenes explícitas de paneles sintéticos en `.local/qa`. La entrega del correo de registro se comprobó aparte con el propietario.

## Integraciones y pasos humanos pendientes

| Servicio | Comprobado | Pendiente |
| --- | --- | --- |
| GitHub | Identidad `luucabg`, repositorio privado y aplicación subida en `93d3a21`. | Sin bloqueo. Consultar `git log` para el commit posterior de cierre. |
| Supabase | Free, Frankfurt, Healthy. Claves locales, once migraciones, Auth y seis pruebas privadas correctas. Registro humano confirmado. | MFA humano y recuperación de contraseña por correo. |
| Cloudflare R2 | Cuenta correcta; alta solicita activar una suscripción de facturación. | Bloqueado por la prohibición de activar facturación. No hay bucket ni claves R2. |
| Resend | Cuenta correcta; formulario de clave dedicada con permiso de envío preparado. | Creación de clave por el titular, guardado local y ensayo solo al destinatario autorizado. No hay dominio, SMTP ni envío comprobado. |
| Stripe | Sesión identificada. | El titular debe abrir la cuenta independiente gymindex y su sandbox. No se han utilizado recursos de Aimos. Después, guardar claves exclusivas de ese sandbox y su ID. |
| Vercel | Cuenta y contexto Hobby verificados. | Plan y eventual publicación requieren decisión expresa. No se ha importado ni desplegado el proyecto. |

Las intervenciones sobre nuevas credenciales y apertura de cuenta financiera se solicitaron por las reglas de control del navegador. El bloqueo de R2 procede del límite de gasto y facturación indicado por el propietario. Los datos de cuentas e identificadores se guardan únicamente en `docs/RESOURCE_MAP.local.md`, excluido de Git.

Cuando Stripe esté configurado y verificada su identidad: seleccionar `PAYMENTS_PROVIDER=stripe_sandbox`, ejecutar `npm run setup:stripe` y configurar el webhook de prueba, sin publicar la aplicación. El script crea o reutiliza exclusivamente los precios de gymindex y una configuración de portal. Todavía no se ha ejecutado contra Stripe. No añadir claves live.

Procesos manuales acotados: `npm run worker:email`, `npm run worker:stripe` y `npm run files:cleanup`. No hay tarea programada desplegada. `MAIL_PROVIDER=local` guarda correos de `@example.test` en un directorio privado; no acredita entrega SMTP. Resend limita el envío al correo del titular configurado y al remitente de pruebas permitido.

## Límites antes de un piloto

Faltan completar MFA humano, recuperación por correo, dos cuentas Connect de sandbox, eventos fuera de orden y fallos de red reales, concurrencia entre conexiones PostgreSQL independientes, operaciones completas de inventario por interfaz, rebotes, recuperación de copias y validación facial. También quedan ampliar sedes contratadas, caducar reservas automáticamente, revisar el tratamiento de datos y operar trabajos en un entorno autorizado. Los hitos A a D siguen abiertos.

Las decisiones y sus motivos están en `PRIVATE_APP_DECISIONS.md`; los permisos en `PERMISSIONS.md`. Ninguna acción de esta entrega publica el SaaS, activa facturación, procesa fotos reales ni mueve dinero real.
