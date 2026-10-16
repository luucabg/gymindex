# Entrega y reanudación

Fecha: 16 de octubre de 2026.

## Estado verificable

El repositorio privado `luucabg/gymindex` existe. La primera base está subida y las identidades del navegador y GitHub CLI se comprobaron. La web pública, su imagen de personas ficticias, la marca gymindex, ES/EN/PT y los precios se conservan.

Base publicada antes de esta revisión: `fd0c145`, rama `main`, en el repositorio privado `https://github.com/luucabg/gymindex`. Esta revisión mantiene esa base y añade las correcciones y pruebas descritas abajo. Consultar `git log -3 --oneline` para el commit de cierre.

En la entrega inicial se revisaron los 113 archivos preparados, las exclusiones y los patrones de credenciales. Cada revisión posterior repite las comprobaciones de los archivos que se van a enviar. `npm run check:staged` y `git diff --cached --check` terminaron correctamente. No se versionaron los archivos locales de cuentas ni configuración. El envío usó el gestor de credenciales de GitHub CLI solo para ese comando; la configuración global de Git no cambió.

Hay código de aplicación privada y once migraciones: Auth SSR, onboarding guardado por pasos, invitaciones, roles, panel de plataforma con MFA, sedes, alumnos, clases, asistencia, archivos privados, cuotas y pagos manuales, preparación Stripe sandbox, revisión de reconocimiento, inventario e informes. Los datos de estos módulos se leen y escriben en Supabase; no existe un modo de aplicación privada que finja persistencia.

La aplicación privada está conectada a `gymindex-dev`. Se verificaron la identidad luucabg de la CLI, la referencia del proyecto, el esquema público vacío y el dry-run. Se aplicaron las once migraciones y las 35 tablas públicas tienen RLS. El fallo previo de Docker por `sailor-ingest.sock` ya no bloquea las pruebas contra el proyecto alojado; no se ha restablecido Docker.

El propietario completó el registro, recibió el correo y confirmó su entrada. Autorizó su usuario verificado como administrador y se aplicó el bootstrap de mantenimiento a ese UUID. El propietario completó el autenticador y confirmó el acceso al panel. Su factor TOTP figura como verificado. Los datos de la identidad permanecen solo en documentación local.

El QR MFA fallaba porque el SVG incluía un salto de línea final rechazado por next/image. Ahora se codifica en base64. Reiniciar el alta elimina únicamente configuraciones incompletas del propio usuario, nunca factores verificados. La prueba real reprodujo el fallo antes del arreglo y pasó después, en escritorio y móvil.

Las nuevas altas TOTP fijan `issuer: "gymindex"` para que el autenticador muestre la marca y no la dirección local. `friendlyName` solo nombraba el factor dentro de Supabase. Las entradas ya guardadas en el teléfono conservan su etiqueta y pueden renombrarse desde la aplicación de autenticación; no se ha modificado el factor verificado del propietario.

Verificación de este ajuste: `npm run lint` y `npm run typecheck` correctos. `E2E_PRIVATE_ENABLED=1 npm run test:private -- tests/integration/platform.spec.ts`: dos pruebas correctas en 1,3 minutos, escritorio y móvil. La prueba comprueba emisor y etiqueta en la respuesta real de Supabase y completa MFA y administración con usuarios sintéticos, sin registrar secretos ni capturar QR.

## Correcciones de esta revisión

- Un piloto sin sede ya puede abrir cobros sin provocar un error. Los paneles operativos indican cómo añadir la primera sede.
- Aceptar una invitación abre su academia y conserva la configuración pendiente de otra. Se puede cambiar de cuenta sin perder el enlace. El selector permite reanudar la configuración.
- Las cuotas y planes explican sus requisitos antes de permitir el envío. Material distingue tipo de movimiento y método de pago.
- Administración incluye búsqueda, país del piloto, idiomas, regreso a las academias y cierre de sesión. Configuración ofrece el enlace de administración solo al usuario con ese rol.
- La pantalla de acceso no disponible tiene textos ES/EN/PT y un enlace de regreso. El menú móvil mantiene visible la sección activa y los campos usan 16 px.

Los defectos de cobros sin sede, invitaciones con otra configuración pendiente y etiqueta duplicada se reprodujeron antes de corregirlos. La suite privada completa pasó después. Las capturas explícitas contienen solo datos sintéticos; antes de capturar administración se filtra al piloto de prueba. Las capturas conservan el cursor original para no modificar el DOM durante la hidratación.
## Revisión adicional de recorridos

- Los formularios conservan los datos cuando una validación del servidor falla. El restablecimiento automático se mantiene después de guardar correctamente.
- Las clases tienen paginación de 25 registros, orden estable y filtros conservados. Una academia con 101 clases puede consultar la última, que antes quedaba fuera de la lista. Las búsquedas vacías ofrecen limpiar filtros.
- La lista de una clase conserva a los alumnos inactivos que tienen asistencia registrada. Su historial sigue visible y su asistencia es de solo consulta hasta reactivarlos. Cambiar el grado, dar de baja y reactivar no borra presencias.
- Los enlaces con identificadores mal formados llevan a una página recuperable. Los parámetros repetidos usan el primer valor y ya no provocan errores de renderizado. La paginación de una lista no oculta una ficha individual.
- Informes y CSV comparten validación de fechas reales, orden y periodo máximo. Se rechaza, por ejemplo, el 30 de febrero; se acepta el 29 de febrero de un año bisiesto. El periodo inicial usa la zona horaria de la organización.
- Las horas inexistentes por el cambio horario explican el motivo del rechazo. Una clase cancelada muestra su estado. Al vencer la prueba, los mensajes de archivos explican el acceso de solo lectura y no lo atribuyen a un fallo del servicio.

Las pruebas nuevas usan identidades y academias sintéticas contra Supabase dev. Cubren también cancelación, persistencia, rechazo de escritura tras caducar la prueba y ES/EN/PT. Playwright CLI comprobó la clase a 390 px, sin desbordamiento global, foco visible y movimiento reducido. No se ha cambiado ninguna política RLS ni aplicado una migración en esta revisión.

La regresión final pasa: lint, tipos, compilación, 12 pruebas unitarias, 10 de base de datos, 20 públicas y 22 privadas. Las 22 privadas tardaron 5,6 minutos. Las pruebas previas reprodujeron el corte de la lista, errores de fechas y filtros, y pérdida del contenido tras una validación fallida; después se corrigieron y se repitieron los recorridos. Dos fallos de la nueva suite eran esperas de navegación incompletas y se corrigieron en las pruebas.

## Arranque

1. `npm ci` con Node.js 24.
2. `npm run dev`. Página pública: `http://127.0.0.1:3000/es`, también `/en` y `/pt`. Acceso: `/es/login`. Sin configuración, el formulario explica que no está disponible.
3. Las claves Supabase ya están en `.env.services.local` y `.env.local`, excluidos de Git. Nunca mostrarlas. La clave secret se reserva para fixtures y procesos privilegiados; las operaciones normales usan la sesión del usuario y RLS.
4. `npm run setup:env` genera o actualiza `.env.local`, conservando valores existentes. Solo exige URL y clave publicable para habilitar el acceso básico. Archivos y trabajos permanecen bloqueados si falta la clave secret. Nunca muestra claves. Reiniciar el servidor de desarrollo después de configurar.
5. Las once migraciones ya están aplicadas. Para cambios posteriores, verificar identidad y referencia y revisar `npx supabase db push --linked --dry-run --skip-vault`. No ejecutar `db reset` contra el proyecto alojado. Cargar la contraseña de DB desde el entorno, nunca como argumento visible.
6. Auth alojado ya tiene URL `http://127.0.0.1:3000`, callbacks ES/EN/PT con parámetro `next`, contraseña mínima de diez caracteres, confirmación obligatoria y TOTP. Se usó `.local/hosted-config/supabase/config.toml` con `config diff` y `config push --workdir .local/hosted-config`, apuntando a la referencia verificada. Solo cambiaron URL, callbacks y longitud mínima; el resto de las opciones declaradas ya coincidía. SMTP y propiedades no declaradas se conservaron.
7. El usuario humano ya está verificado, designado administrador y tiene MFA completado. Entrar en `http://127.0.0.1:3000/es/platform`. El panel permite buscar academias, crear pilotos, cambiar idioma, volver a las academias propias y cerrar sesión. No compartir QR, códigos ni contraseñas.

Si Docker vuelve a funcionar, `npm run supabase:start` permite usar el stack local y su correo de prueba. La salida de esa herramienta contiene claves: utilizarla en el terminal propio, no pegarla en informes o chat. El inicio local no se ha completado en esta ejecución.

## Recorridos disponibles en código

Registro, confirmación, acceso, recuperación y cierre de sesión; onboarding con guardar y salir; selector para varias organizaciones; alumnos y grados; clases en hora local; asistencia idempotente; invitación y revocación de personal; cuotas, registro de pagos y devoluciones; productos, reservas, pago, entrega, retorno de material y traslado; informes por fecha y exportación CSV.

Los archivos de clase muestran la copia privada validada y su vencimiento. El reconocimiento no tiene un motor activo: solo hay cola, candidatos, permisos y revisión preparados, probados con fixtures declarados. La demostración pública tampoco identifica personas.

Stripe permite preparar alta Connect, checkout SaaS, checkout de cuotas, cancelación y solicitud de reembolso cuando se configure su sandbox. El worker concilia eventos persistidos. Los controles desactivados no se presentan como cobros operativos.

## Cobertura por módulo

| Módulo | Implementado | Evidencia local | Proveedor y pendiente |
| --- | --- | --- | --- |
| Acceso y onboarding | SSR, confirmación, recuperación, guardado por pasos, invitaciones y selector de academia. | Registro humano confirmado. Guardar, salir y reanudar comprobados en Supabase, escritorio y móvil. | Recuperación con token real comprobada, incluido cambio de contraseña, revocación de sesiones y rechazo del token usado. Entrega del correo de recuperación y SMTP propio pendientes. |
| Academias y plataforma | Roles, sedes, alumnos, grados, clases, asistencia y plataforma con MFA. | Persistencia, aislamiento, revocación por interfaz, CSV por sede, JWT cerrado, correo sin verificar, QR y TOTP verificado. Creación de piloto, invitación y primera sede comprobadas. | Usuario humano y segundo factor verificados. El flujo de plataforma se prueba además con un administrador sintético independiente. |
| Archivos y correo | Validación de imagen, almacenamiento privado local/R2 y outbox. | Carga por interfaz, recarga, validación WebP, acceso privado, rechazo entre academias, sustitución y contenido inválido. Correo local idempotente. | R2 bloqueado por facturación; Resend y SMTP sin entrega comprobada. |
| Cobros | Registros manuales, devoluciones, Stripe sandbox, Connect, checkout y conciliación. | Interfaz y Supabase: cuota y pago de 50 EUR, devolución de 10 EUR y saldo pendiente de 10 EUR. Firmas e integridad en pruebas locales. | Cuenta gymindex independiente y dos Connect reales de sandbox pendientes. |
| Reconocimiento | Permisos, cola, candidatos y revisión de asistencia. | Coincidencias sintéticas declaradas; ninguna cara procesada. | Motor real y evaluación pendientes. Desactivado. |
| Inventario e informes | Reserva, pago, entrega, devolución, traslado, totales y CSV. | Reserva, pago, entrega, retorno, reembolso, cancelación, traslado y CSV comprobados. Solicitudes concurrentes de última unidad y saldo de devolución aceptan una sola operación. | Caducidad automática de reservas y carga sostenida pendientes. |

## Comandos de comprobación

| Comando | Resultado observado el 16 de octubre de 2026 |
| --- | --- |
| `npm run lint` | PASS. Sin errores. |
| `npm run typecheck` | PASS. TypeScript y rutas Next.js. |
| `npm test` | PASS. 12 pruebas de precios, traducciones, redirecciones, fechas, dinero, correo, archivos y firma Stripe. |
| `npm run test:db` | PASS. 10 pruebas PostgreSQL/PGlite de migraciones, RLS e integridad. |
| `npm run test:e2e` | PASS. 20 pruebas públicas y de acceso sin sesión en escritorio y móvil, 34,7 segundos. |
| `npm run test:private` con `E2E_PRIVATE_ENABLED=1` | PASS. 22 pruebas reales en escritorio y móvil, 5,6 minutos. |
| `npm run build` | PASS. Compilación de producción, sin despliegue. |
| `npm audit --omit=dev` | PASS. Cero vulnerabilidades de ejecución. |
| `npm audit` | WARN. Cinco avisos altos en herramientas de desarrollo. Sin corrección compatible ofrecida por la auditoría. |
| `npm run db:types` | PASS. Tipos generados desde once migraciones. |

Resultados y correcciones se registran en `PROJECT_STATUS.md` y `SECURITY_REVIEW.md`. Las cabeceras HTTP se comprobaron contra el servidor local. El correo de registro se entregó y el propietario confirmó su entrada. No se han ejecutado pruebas contra Stripe, R2 ni reconocimiento real. Los logs de desarrollo omiten las rutas de confirmación e invitación para no registrar credenciales de un solo uso.

Para repetir las pruebas privadas en PowerShell: `$env:E2E_PRIVATE_ENABLED='1'` y después `npm run test:private`. Requieren Supabase dev y la CLI autenticada para conceder y retirar el rol del administrador sintético por mantenimiento. No se amplían los permisos de service_role. Los usuarios `@example.test` y sus registros permanecen para inspección; no se restablece la base ni se envían correos. Las trazas, vídeos y capturas automáticas están desactivados. Solo se guardan imágenes explícitas de paneles sintéticos en `.local/qa`. La entrega del correo de registro se comprobó aparte con el propietario.

## Integraciones y pasos humanos pendientes

| Servicio | Comprobado | Pendiente |
| --- | --- | --- |
| GitHub | Identidad `luucabg`, repositorio privado y aplicación subida. Base previa a esta revisión: `fd0c145`. | Sin bloqueo. Consultar `git log` para el commit posterior de cierre. |
| Supabase | Free, Frankfurt, Healthy. Claves locales, once migraciones, Auth y 22 pruebas privadas correctas. Registro humano y MFA confirmados. | Recuperación de contraseña mediante correo entregado; la confirmación del registro y el MFA humano ya se completaron. |
| Cloudflare R2 | Cuenta correcta; alta solicita activar una suscripción de facturación. | Bloqueado por la prohibición de activar facturación. No hay bucket ni claves R2. |
| Resend | Cuenta correcta; formulario de clave dedicada con permiso de envío preparado. | Creación de clave por el titular, guardado local y ensayo solo al destinatario autorizado. No hay dominio, SMTP ni envío comprobado. |
| Stripe | Sesión identificada. | El titular debe abrir la cuenta independiente gymindex y su sandbox. No se han utilizado recursos de Aimos. Después, guardar claves exclusivas de ese sandbox y su ID. |
| Vercel | Cuenta y contexto Hobby verificados. | Plan y eventual publicación requieren decisión expresa. No se ha importado ni desplegado el proyecto. |

Las intervenciones sobre nuevas credenciales y apertura de cuenta financiera se solicitaron por las reglas de control del navegador. El bloqueo de R2 procede del límite de gasto y facturación indicado por el propietario. Los datos de cuentas e identificadores se guardan únicamente en `docs/RESOURCE_MAP.local.md`, excluido de Git.

Cuando Stripe esté configurado y verificada su identidad: seleccionar `PAYMENTS_PROVIDER=stripe_sandbox`, ejecutar `npm run setup:stripe` y configurar el webhook de prueba, sin publicar la aplicación. El script crea o reutiliza exclusivamente los precios de gymindex y una configuración de portal. Todavía no se ha ejecutado contra Stripe. No añadir claves live.

Procesos manuales acotados: `npm run worker:email`, `npm run worker:stripe` y `npm run files:cleanup`. No hay tarea programada desplegada. `MAIL_PROVIDER=local` guarda correos de `@example.test` en un directorio privado; no acredita entrega SMTP. Resend limita el envío al correo del titular configurado y al remitente de pruebas permitido.

## Pasos concretos del propietario

1. **Correo de recuperación:** abrir `http://127.0.0.1:3000/es/forgot-password`, solicitar el enlace para su cuenta verificada y completar el cambio desde el correo en el mismo navegador. Después, entrar de nuevo con contraseña y autenticador. Esta comprobación acredita entrega real; el flujo con token sintético ya está probado. No compartir el enlace ni la contraseña.
2. **Correo operativo:** crear una clave de envío dedicada a gymindex en la cuenta Resend autorizada y guardarla en `RESEND_API_KEY` dentro de `.env.local`. `RESEND_TEST_RECIPIENT` ya está configurado. Antes de configurar SMTP para otros destinatarios, confirmar un dominio propio autorizado para su verificación. No comprar dominios ni modificar DNS de otros proyectos.
3. **Stripe:** crear la cuenta independiente gymindex y su sandbox. Guardar `STRIPE_SECRET_KEY` exclusivamente de prueba y `STRIPE_EXPECTED_ACCOUNT_ID` en `.env.local`. Con esos dos datos se puede verificar identidad y continuar con precios, webhook local y dos academias Connect de prueba. No se pide una clave ni configuración de Aimos, ni activar live o asociar bancos reales.
4. **R2:** el alta observada solicita activar facturación. Permanece aplazada mientras siga vigente la prohibición. La carga privada local permite continuar las pruebas; no hay que cambiar Supabase para ello.

Las claves de Resend, Stripe y R2 se han comprobado como ausentes, sin imprimir valores. El desarrollo de reconocimiento real, caducidad automática de reservas, carga sostenida y ensayo de restauración sigue siendo trabajo pendiente del proyecto; no queda resuelto aportando esas claves. Publicar continúa fuera del alcance autorizado.

## Límites antes de un piloto

Faltan recuperación por correo, dos cuentas Connect de sandbox, eventos fuera de orden y fallos de red reales, carga sostenida, rebotes, recuperación de copias y validación facial. También quedan ampliar sedes contratadas, caducar reservas automáticamente, revisar el tratamiento de datos y operar trabajos en un entorno autorizado. Los hitos A a D siguen abiertos.

Las decisiones y sus motivos están en `PRIVATE_APP_DECISIONS.md`; los permisos en `PERMISSIONS.md`. Ninguna acción de esta entrega publica el SaaS, activa facturación, procesa fotos reales ni mueve dinero real.
