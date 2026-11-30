# Operación V5, etapa A

## 30/11/2026. Copia cifrada de la base

`scripts/backup-database.sh` genera un archivo de PostgreSQL cifrado con GnuPG. El ejecutor usa un juego de claves que solo contiene la clave pública y una conexión con TLS y verificación de nombre. La clave privada de recuperación se custodia por separado del ejecutor y del depósito.

En el ejecutor, configura `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGSSLMODE=verify-full` y la CA correspondiente. Guarda la contraseña en un `PGPASSFILE` con permisos de lectura exclusivos para el usuario del proceso. Genera un destino nuevo para cada ejecución y utiliza un depósito privado con caducidad. El guion incluye los datos de Auth necesarios para recuperar las cuentas y excluye sesiones y flujos efímeros. Los archivos R2, Vault, los secretos del despliegue y los programadores se recuperan mediante el procedimiento de recuperación alojada.

El ensayo descifró en flujo con `gpg --decrypt` y restauró con `pg_restore --exit-on-error` y su lista de objetos, omitiendo la creación del esquema `public` que ya existe en un PostgreSQL nuevo. En un proyecto gestionado selecciona también los objetos compatibles de Auth y Storage según el ensayo alojado. Comprueba que el destino está aislado, que los ejecutores permanecen detenidos y que los efectos externos se concilian antes de reactivar las colas.

El acceso actual de Cloudflare cubre Workers y carece de permiso para listar depósitos R2. Aún falta designar un ejecutor alojado y un depósito privado de producción. [Ensayo alojado de recuperación](HOSTED_RECOVERY_REHEARSAL.md).

La primera copia de producción se guardó cifrada bajo `%LOCALAPPDATA%\Gymindex\DatabaseRecovery\archives`, fuera del repositorio. La descarga autenticó el servidor de Supabase con su CA y la comprobación posterior descifró el flujo en memoria con la clave de recuperación. La clave privada y su contraseña protegida por Windows están bajo la cuenta local. Antes de automatizar la copia, queda custodiar la clave de recuperación de forma independiente del equipo y configurar el destino alojado.

## 30/11/2026. Alojamiento comercial

El titular prefiere mantener el gasto en Vercel en cero. Se compiló Gymindex con OpenNext en Linux. En el entorno local de Workers respondieron la portada, el registro, el acceso y el manifiesto. El validador de imágenes falló al cargar Sharp tanto con la dependencia nativa como al añadir su variante WebAssembly.

En un contenedor Linux con Node 24, el mismo validador convirtió la imagen ficticia a WebP. La compilación de la entrega se probó con Auth de staging y completó la descarga y la retirada del diploma en WebKit móvil. Para cambiar el alojamiento queda elegir una instalación comercial, definir su identidad en las comprobaciones de Stripe y Square, verificar pagos y archivos en staging y trasladar los dominios. El servidor también puede ejecutar la copia diaria. [Límites de Workers](https://developers.cloudflare.com/workers/platform/limits/).

Las tres retenciones revisadas en producción tienen un aviso final a un destinatario reservado `.test`. Dos están pendientes de evidencia de aviso y una de revisión de sus registros. Se conservan para seguimiento.

## 08/11/2026. Revisión de conservación y episodios de aviso

Desde la migración 104, held en advance_trial_retention significa el total persistente de cuentas retenidas cuando la política está habilitada. processed continúa limitado al lote de 25. Un lote sin la cuenta protegida no cierra el episodio. Al deshabilitar la política se conserva el retorno anterior de cero; no se cambia su autorización ni se incorporan cuentas antiguas.

El aviso distingue Conservación de datos de la conciliación de pagos. Una retención por registros o por aviso previo sin comprobar conserva los datos. Revisar su causa antes de autorizar cualquier eliminación; no borrar documentos, modificar sus fechas o desactivar la supervisión para silenciar un correo. El monitor conserva sus claves de deduplicación, reintentos y prueba de entrega.

Para diagnosticar repeticiones, comparar operation_runs, los motivos del snapshot de operation_notices y trial_retention sin extraer datos de alumnos ni secretos. El 08/11 se comprobó la alternancia de cinco minutos en staging y la ausencia de alertas activas de producción en la consulta inicial. Copia de funciones, datos conservados y lecturas posteriores en .local/alert-noise-20261108.

## 01/11/2026. Almacenamiento y tráfico de Vercel

La consulta del panel atribuye 5,11 GB de Functions Storage a gymindex y
4,79 GB a gymindex-staging en el intervalo observado. Son paquetes de funciones
de las versiones conservadas, además del tamaño y regiones de cada versión.
No equivale a archivos de alumnos ni permite extrapolar consumo por academia.

El propietario autoriza conservar siete días y retirar versiones anteriores
sin alias activo. Se retiran mediante borrado recuperable 93 versiones READY de
producción y 71 de staging. Se conservan las tres últimas READY de cada proyecto,
los dominios publicados y otras 21 versiones antiguas con alias activo. Quedan
29 y 39 READY, respectivamente, en el corte anterior a esta nueva publicación.
Los dos dominios mantienen su versión anterior y responden 200 tras la limpieza.
La política de las cuatro categorías queda en siete días; Vercel conserva además
su protección configurada de diez versiones y las excepciones por alias.

Antes de una retirada manual, guardar inventario y configuración, comprobar el
proyecto y propietario de cada versión y consultar sus alias actuales mediante
`/v2/deployments/{id}/aliases`. El campo `alias` de la propia versión puede
contener asignaciones históricas y no demuestra que sigan activas. Usar el borrado
normal recuperable, conservar su respuesta y comprobar los dominios al terminar.
El proceso del bloque se reanuda desde un registro de versiones ya retiradas;
dos cortes de red no provocan otro borrado sobre los identificadores registrados.
No cambiar alias ni retirar versiones protegidas sin revisar su alcance.

La cifra de consumo histórico no se reinicia al retirar versiones. Vercel calcula
Functions Storage por máximos diarios y tiempo de conservación. El barrido
automático y el panel pueden actualizarse después. La retirada se comprueba por
API; no se afirma una reducción concreta en GB ni capacidad concurrente medida.
Los proyectos de recuperación y los demás servicios quedan fuera de la limpieza.

El panel privado carga las páginas al elegirlas, evitando precargas automáticas
que ejecutaban trabajo autenticado. Conserva navegación cliente, contexto y
estado de espera. El worker público de PDF.js se genera como contenido estático;
los documentos de consentimiento siguen siendo privados y sin caché compartida.
No ampliar la caché del service worker a Auth, fotos, API privadas ni respuestas
RSC para ahorrar peticiones. No eliminar puertas de publicación ni verificaciones.

Evidencia privada en `.local/vercel-optimization-20261101`. Matriz y versión
publicada en RELEASE_READINESS. Referencias oficiales consultadas:
[Functions Storage](https://vercel.com/docs/deployment-storage),
[retención](https://vercel.com/docs/deployment-retention),
[recuperación de versiones](https://vercel.com/changelog/deleted-deployments-are-permanently-removed-sooner),
[precarga de enlaces](https://nextjs.org/docs/app/api-reference/components/link)
y [rutas estáticas](https://nextjs.org/docs/app/getting-started/route-handlers).

## 24/10/2026. Monitor nativo y recuperación verificable

Publicado a39ce3e en gymindex.app y staging, con CI 40116786714 y puertas propias del mismo checkout aprobadas. Migración 91, monitor nativo activo y comprobaciones públicas móviles aprobadas en ambos dominios. Las entregas reales de avisos se han probado en staging; en producción se ha verificado configuración y ejecución del monitor, sin introducir un fallo artificial.
El monitor de un minuto consulta salud agregada y respuestas de los despachos
existentes. No depende de que Vercel o la cola de correo funcionen. La credencial
Resend ya autorizada del proyecto se guarda en Vault como gymindex_operations_resend;
nunca instalar una credencial de producción en staging. Las tablas de control
privadas no tienen permisos para anon, authenticated o service_role.

Aprovisionar solo tras comprobar proyecto, copia, migración 91, origen y
destinatario. scripts/provision-operations-monitor.sql exige configuración privada
y credencial existente. No contiene secretos ni habilita el monitor. Se activa
expresamente tras revisar su salud. Conserva los cuatro despachos que existan;
no crea el ejecutor facial en producción si estaba desactivado o ausente.

Un episodio genera un aviso de apertura y otro de recuperación. El mensaje
contiene agregados, entorno y enlace privado de plataforma. Guarda el estado
separado de la cola ordinaria; repite con igual carga e Idempotency-Key y máximo
tres intentos. Si se pierde una confirmación, no repetir después de 22 h:
Resend conserva la idempotencia 24 h. No inventar un estado de entrega; el
webhook firmado actualiza email_delivery_events y el monitor lo contrasta.

Las tareas retenidas en infinity y los destinatarios .test no generan atrasos
accionables de correo. Los latidos antiguos con trabajo real y los fallos HTTP
sí se muestran. Revisar configuración cuando el monitor lleva más de tres
minutos sin comprobar; correo/conciliación se avisan a partir de 15 minutos,
archivos a una hora y ausencia de latido a 20 minutos cuando corresponde.
Una caída de Supabase completo o Resend impide este canal; no hay monitor
independiente de ambos proveedores ni un servicio de guardia contratado.

Para restaurar: usar proyecto aislado, configurar Auth y secretos por separado,
rehidratar Vault con claves del destino y verificar archivos. Mantener colas
retenidas, monitores y biometría cerrados antes de abrir rutas. Conciliar con
los proveedores antes de reanudar cada efecto externo. El ensayo ejecutado usa
datos ficticios y dos Supabase locales completos; prueba Auth y R2, no una
restauración del plano de control alojado ni sus credenciales de producción.

La matriz vigente está en RELEASE_READINESS.md. Esta guía describe mecanismos y reproducción, no certifica por sí sola su ejecución. El historial anterior se conserva en PROJECT_STATUS y HANDOFF_LATEST.

## Incidencias

`billing_incident_page` devuelve total y 30 resultados por página bajo RLS del usuario. Incluye nombre del alumno en esa misma consulta, filtros de motivo, contacto, estado, antigüedad y búsqueda literal. Orden inicial por fecha descendente e id para desempatar. Una página inexistente se ajusta a la última. El selector de sede de la aplicación conserva el ámbito.

El contacto escribe una nota y un evento de auditoría; no marca pagada una cuota ni resuelve su causa. Las revisiones de asistencia conservan su cierre explícito. Los cambios en alumno, cuota, pago y devolución actualizan las incidencias del alumno afectado. La revisión temporal recorre hasta 100 alumnos por ciclo con cursor persistido; no se recorre la academia entera al abrir la bandeja. Con N alumnos, una vuelta puede necesitar ceil(N/100) ciclos de cinco minutos y uno adicional para reiniciar el cursor.

## Ejecutores existentes y capacidad

Supabase pg_cron invoca por POST mediante pg_net los endpoints alojados. La credencial existente está en Vault. No se copia a logs ni a Git. Los scripts `provision-mail-cron.mjs`, `provision-billing-cron.sql`, `provision-file-cron.sql` y el programador de horarios describen el aprovisionamiento explícito. No basta con el estado succeeded de cron: este solo confirma el despacho; revisar la respuesta de pg_net y el latido de la aplicación.

- Correo: cada cinco minutos, hasta 30 trabajos y 40 segundos. Mantiene arrendamientos, presupuesto, prioridad y reintentos existentes. Los fallos de entrega devuelven 503. El resultado distingue aceptados, fallidos y pendientes; aceptado por Resend no implica entregado al buzón.
- Conciliación: cada cinco minutos, hasta 30 avisos y 40 segundos, con reparto entre proveedores y vendedores, puntos de continuación y protección frente a ejecuciones antiguas. Conserva los límites de preparación de contratos y alumnos. Un proveedor sin configurar con trabajo pendiente genera alerta.
- Archivos: propuesta aplicada por el script de aprovisionamiento, cada cinco minutos en el minuto 3 del intervalo. Solo despacha si hay archivos o consentimientos caducados. Conserva el GET diario de Vercel como respaldo idempotente. Hasta 200 objetos y 40 segundos por llamada, lotes de diez, reserva de dos minutos, timeout de almacenamiento de cuatro segundos por objeto. Un fallo no interrumpe los demás. Reintento exponencial desde un minuto hasta una hora. No hay límite final que abandone el archivo silenciosamente.

Estas son cotas, no rendimiento garantizado. Si el proveedor tarda, se procesa menos. La continuidad depende de la siguiente invocación, no de un proceso vivo en el PC. Las reservas abandonadas vencen solas. Los borrados repetidos de claves ausentes son idempotentes. Un objeto no se marca eliminado hasta borrar su contenido temporal y final. El acceso rechaza la caducidad aunque el proveedor de almacenamiento falle. La limpieza no borra asistencias ni aplica la caducidad de fotos a documentos de consentimiento.

`operation_runs` conserva la última ejecución por cola, con contadores y código de error genérico. `operation_backlog` mide pendientes, fallidos y fecha más antigua. Solo el servicio tiene acceso directo. El panel de plataforma exige MFA y muestra los agregados, sin correos, tokens ni claves de archivos. Alerta por errores, trabajo de correo/conciliación de más de 15 minutos o archivos caducados de más de una hora. Son umbrales de operación, no plazos contractuales. La migración 91 y el aprovisionamiento explícito descrito a continuación añaden avisos externos. No hay garantía de respuesta humana permanente.

## Reproducción local

El despacho de correo de producción se aprovisiona explícitamente con
`scripts/provision-production-mail.sql`, tras verificar el proyecto principal.
Requiere la política SaaS live de gymindex y la credencial ya existente en Vault.
No crea claves y rechaza el Sandbox. El script de staging mantiene su lista de
destinatarios; no sustituirlo por el de producción. Los destinatarios .test no
provocan llamadas externas. Un latido antiguo con cola exclusivamente sintética
no acredita una caída del correo: comprobar también elegibilidad y el resultado
HTTP del último despacho real.

Node 24.19.0, dependencias de package-lock.json. Docker y Supabase CLI local, sin base alojada ni credenciales externas:

```powershell
npm ci
npm test
npm run test:db
npm run db:types
npm run typecheck
npm run lint
npm run build
npx supabase start
npx supabase status -o env > .local/supabase.env
npx supabase migration up --local
node scripts/local-v3.mjs dev --payments-disabled
```

En otro terminal:

```powershell
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.operations.config.ts
node --experimental-strip-types scripts/restore-rehearsal-full.mjs --synthetic-only
node scripts/export-review.mjs
```

El modo `--payments-disabled` neutraliza ambos proveedores incluso si existen archivos Sandbox locales. El navegador usa cuentas sintéticas de Auth local. Los datos de prueba no se borran mediante reset. La suite PostgreSQL/PGlite crea una base nueva para cada prueba; su Auth es una representación para comprobar políticas, no el servicio Supabase Auth. La limpieza prueba bytes locales reales y simula un único fallo de almacenamiento.

CI está preparada en `.github/workflows/verify.yml`, manual o en solicitudes de incorporación a main. Node fijado, acciones oficiales fijadas por commit, permisos de lectura, sin secretos ni proveedores habilitados. No configura planes ni se ejecuta por cada push. Su ejecución remota debe registrarse por separado de las comprobaciones locales.

## Incidencia operativa y repetición segura

1. Revisar el panel de plataforma, cron.job, últimas respuestas de net._http_response y errores sanitizados. No imprimir cabeceras, Vault, cargas de correo ni payloads de proveedores.
2. Corregir configuración o conectividad antes de reintentar. No editar importes, períodos ni estados de pago para limpiar una alerta.
3. Reinvocar el endpoint autorizado con el mismo secreto, sin rotarlo. Usar POST; archivos también acepta GET por compatibilidad. Respuestas 401 no se reintentan con menos seguridad.
4. Dejar actuar los arrendamientos y el retroceso de reintentos. Para un aviso agotado, revisar la identidad de cuenta y el objeto en Sandbox antes de cualquier intervención de mantenimiento. No existe un botón para reactivar avisos agotados. La conciliación periódica vuelve a consultar contratos desactualizados con un nuevo aviso deduplicado por hora; conserva el aviso fallido original como diagnóstico. No crear otro checkout ni otra suscripción para recuperarlo.
5. Comprobar el saldo por período, identificadores originales, reducción de pendientes y última sincronización. Una respuesta HTTP 200 no demuestra que toda una cola esté vacía.

## Restauración inicial, conservada como antecedente

El ensayo ampliado vigente está descrito al principio de este documento y en
HANDOFF_LATEST. El procedimiento siguiente es el ensayo anterior con Auth mínimo.

`scripts/restore-rehearsal.mjs` crea dos bases nuevas de nombre aleatorio en el PostgreSQL de Supabase local, aplica las migraciones, genera datos sintéticos, hace pg_dump y pg_restore y comprueba lectura por propietario y rechazo entre organizaciones. Retiene las colas restauradas con available_at y locked_at en infinito. Elimina únicamente las bases que acaba de crear. No conecta una API de pagos ni envía correo. El dump sintético queda en .local/v5, excluido de Git.

Esto ensaya esquema, datos de aplicación y RLS con un esquema Auth mínimo. No prueba restaurar un proyecto Supabase completo, identidades reales, Vault, cron, R2 ni recuperación ante pérdida de región. No ejecutar este procedimiento contra la base existente.

Antes de una recuperación real: copia cifrada de DB, inventario de objetos y configuración, entorno nuevo aislado con ejecutores y pagos desactivados; restaurar y validar permisos; reconciliar con los proveedores en lectura; identificar operaciones ya cobradas o enviadas después de la copia; revisar cada cola retenida y liberar por lotes. No reactivar un worker sobre un snapshot antiguo sin esa conciliación. Los archivos ya caducados se mantienen inaccesibles y no deben resucitar desde una copia. El ensayo del 24/10 ya incluye Auth real en instalaciones locales nuevas y R2 de staging. Sigue pendiente la recuperación del proyecto alojado completo y su configuración del proveedor.

## Staging de pagos

Actualización del 18 de octubre: la autorización específica ha sido recibida. Los recursos nuevos ya están creados; configuración y comprobaciones actuales en PAYMENT_STAGING.md. Los párrafos siguientes describen el punto de partida de V5 A, anterior a esa autorización.

`check-payment-staging.mjs` valida un archivo local dedicado `.env.payment-staging.local` y un manifiesto autorizado `.local/payment-staging-approved.json` con origin, database, stripeAccount y squareApplication. Exige HTTPS, base distinta de gymindex.app, identidades esperadas, claves Sandbox y webhooks de ese origen. No activa nada y no modifica CSP. Un resultado correcto de configuración no prueba identidad API, entrega externa ni contratación.

El entorno separado fue autorizado y publicado el 18 de octubre de 2026. Identidades, aislamiento, programador, pruebas externas y límites en PAYMENT_STAGING.md. En gymindex.app está habilitada la suscripción SaaS Stripe; los cobros deportivos reales continúan desactivados. La configuración de staging no autoriza cobros deportivos live ni permite reutilizar su base para producción. Evidencia vigente por recorrido en RELEASE_READINESS.md.

## Importación de fichas

Desde Alumnos, Importar CSV. Elegir sede, conservar el nombre de lista y el ID externo, revisar y confirmar las filas válidas. Corregir errores y repetir el mismo archivo no duplica ni sobrescribe registros. Los nombres repetidos requieren confirmación; no identifican a una persona. La capacidad de 500 activos por sede se comprueba de nuevo al confirmar, bajo la misma reserva que el alta manual.

La migración 54 solo añade un registro de procedencia y un índice de búsqueda, sin modificar fichas existentes. La operación usa el usuario autenticado y el permiso de alumnos de su sede. No utiliza credenciales administrativas. Los conflictos se corrigen revisando la ficha, no alterando el ID para forzar otro alta. El archivo no se conserva en R2 ni en la base; se guarda una huella de su fila, la procedencia, el alumno y el lote.

Pruebas: `node --experimental-strip-types --test tests/student-import.test.ts tests/db/student-import.test.ts` y `node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test student-import.spec.ts --config playwright.operations.config.ts --project desktop --project iphone --project android`. Requiere aplicar las migraciones locales pendientes, sin resetear la base.
