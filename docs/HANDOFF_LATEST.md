# Entrega y reanudación

## 29/12/2026 · Abonos de Stripe Connect en Sandbox

Reanudar en «Sede de prueba Connect ES» con «Academia ficticia Connect ES». El titular necesita autenticarse en el alta alojada de Stripe. Esperar a que Stripe confirme la habilitación antes de elegirlo como proveedor en staging. Comprobar un contrato ficticio nuevo desde la ficha hasta la factura, el saldo de la academia, los avisos firmados y la posición del alumno. Conservar el aislamiento de Square y el bloqueo de cobros reales.

Las [dos comprobaciones de saldo](STRIPE_CONNECT.md) dieron 12,06 € netos por cargo de 12,50 €. La mensualidad de Checkout usó un contrato local y una academia distinta sin vínculo en staging. Quedó sin renovación. No importar ese pago en staging. El dominio sigue en `dpl_694i6XKbhNZRB4uftxFLJCapRVNZ`.

## 29/12/2026 · Comprobación de cuotas

Se recuperó con autorización el acceso del propietario ficticio de «Equipo Square de prueba» mediante Supabase Auth. La tarea de staging no recibió el dominio, se retiró su variable temporal y se mantuvo el despliegue existente. No cambiaron permisos. La credencial de ensayo se conserva protegida para el usuario local de Windows, fuera de Git. Las altas en la academia usaron una sesión normal.

En [Square Sandbox](PAYMENT_STAGING.md) quedaron conciliados dos pagos de 12,50 € con desafío 3D Secure. En [Stripe Connect](STRIPE_CONNECT.md) el titular de la academia ficticia requiere autenticación propia en el alta alojada. No volver a usar los códigos de pruebas de Connect como credenciales del Dashboard. Retomar desde las opciones de cobro de la sede de Madrid solo cuando se disponga de un titular de ensayo. No migrar contratos de Square ni usar datos reales.

## 29/12/2026 · Connect y aviso legal

Partida en `648b133`, migración 118. Antes del cambio ambos entornos tenían las mismas doce funciones afectadas, 117 migraciones y cero cuentas conectadas o contratos Stripe de alumnos. Había siete eventos fallidos de la plataforma SaaS en staging y ninguno en producción. No se han descartado ni tratado como avisos de Connect.

La versión `353ec19` y la migración 118 quedaron publicadas. El 29/12 se dedicó una firma a Connect en el Sandbox `gymindex-dev` y se volvió a desplegar exclusivamente `gymindex-staging`. La versión previa de staging era `dpl_35MgoAXcfQEv7Qhe6NtzqNPN7ijE`. La nueva, `dpl_694i6XKbhNZRB4uftxFLJCapRVNZ`, pasó los controles y sirve `staging.gymindex.app`. La anterior no incluye la firma de Connect.

En staging la cuenta ficticia de Madrid sigue en «Completar alta en Stripe». Reanudar conserva la cuenta. Las pruebas en Stripe se hicieron sin contratos de alumnos. Se registraron seis eventos distintos de la cuenta vinculada, todos completados en un intento por la tarea automática. Se ignoró la segunda academia sin vínculo. Los siete fallos anteriores de la plataforma SaaS siguen en revisión por `unmapped_operation`. No eliminar su historial ni confundirlos con las entregas iniciales de Connect que recibieron 503 hasta cargar la firma.

Continuar según [STRIPE_CONNECT](STRIPE_CONNECT.md) con un titular de pruebas habilitado y una cuota iniciada desde el contrato. No solicitar claves por chat ni activar cobros reales.

## 28/12/2026 · Captura supervisada y lista manual

En la migración 117 se reserva una toma con la sesión del supervisor. El servidor completa el registro solo si los permisos siguen vigentes. Al revisar incidencias, comprobar primero la sesión con segundo factor, la sede, los consentimientos de adultos, la autorización, el cupo con vencimiento y el estado del archivo. Confirmar que no se guardó antes de repetir una subida interrumpida. El proceso de limpieza de archivos también descarta permisos de captura caducados. No reutilizar permisos de staging.

La [guía de captura](RECOGNITION_PRODUCTION_PREPARATION.md) indica quién puede emitir un permiso y qué falta para abrir cada sede. La [verificación de la entrega](RELEASE_READINESS.md) separa las pruebas reales de las simuladas. Para volver al código anterior, usar los despliegues previos de cada proyecto y mantener la migración aditiva. Conservar cerrados los interruptores, el acceso a claves y los cobros de alumnos. Ningún cambio en Stripe SaaS.

Pruebas específicas en `tests/db/supervised-capture.test.ts`, `tests/supervised-upload.test.ts`, `tests/recognition-readiness.test.ts` y `tests/rekognition.test.ts`. Antes de modificar el diagnóstico, comprobar que el resultado sigue siendo agregado y que una foto de perfil sigue sin acreditar una referencia facial.

## 28/12/2026 · SEO y páginas de producto

El inventario traducido está en `src/content/solutions.ts` y la política de publicación en `src/lib/public-search.ts`. Antes de modificar rutas existentes, conservar la dirección anterior mediante redirección. Si cambia un titular, con la web local en el puerto 3000 ejecutar `node --experimental-strip-types scripts/share-images.mjs`, revisar las imágenes y actualizar la versión de sus URL cuando proceda. Los controles están en `tests/public-search.test.ts` y la prueba pública «Solution pages». Comprobar `robots.txt`, `sitemap.xml`, HTML y acceso al registro en ambos entornos. La etiqueta pública de verificación de Google se limita a las portadas de producción. Mantenerla mientras se utilice esa propiedad en Search Console. Una reversión del despliegue no requiere operaciones sobre datos.

## 28/12/2026 · Presentación multilingüe

La portada utiliza `src/components/intro-video.tsx` y los nueve archivos de `public/presentations/`. Los tres vídeos tienen la misma duración para permitir cambiar de idioma conservando el momento de reproducción. La URL se construye en `src/content/intro-media.ts`. Antes de modificar un recurso, cambia la versión de su ruta por la caché inmutable. El Worker anterior sigue sirviendo las disciplinas de la portada y los enlaces antiguos. Su verificador en `scripts/intro-media` comprueba la versión anterior.

En local, con el servidor de desarrollo encendido, ejecuta `npx playwright test --config=playwright.public.config.ts --grep "Introduction video"` con `GYMINDEX_PUBLIC_BASE_URL` apuntando a la aplicación. En staging y producción, compara los archivos con los del commit, pide un rango del final de cada MP4 y comprueba la reproducción en Chrome con cada portada. Revertir la versión de la web restaura el reproductor anterior sin operaciones en la base de datos.

## 28/12/2026 · Estados de asistencia en móvil

El ajuste posterior a f434478 solo cambia la presentación de asistencias, una prueba de integración y la documentación. No necesita otra migración. La matriz de 12 vistas figura en [la auditoría](UX_UI_AUDIT.md). El acceso previo a la identificación se ha comprobado en staging. El recorrido con tres academias se ejecutó en un entorno aislado con la sesión simulada. El panel de Auth de staging no respondió al intentar preparar una cuenta de prueba. No se modificó la configuración ni se enviaron correos.

## 28/12/2026 · Área de alumno y permisos

Aplicar `202612280116_student_journey.sql` antes de servir los formularios. En caso de reversión del sitio conservar el esquema compatible y las nuevas aceptaciones. Versiones de web previas al cambio, staging `dpl_3YGBYAXRKbAS1LTqQ61pTEvhCWch` y producción `dpl_4KnmQWep8WmuhAormTMe7uT3sEgB`. Definiciones y recuentos agregados en `.local/learner-release-116/`, fuera del repositorio. Los detalles funcionales y los límites de validación figuran en [Cuenta de alumno](STUDENT_ACCOUNTS.md) y [auditoría](UX_UI_AUDIT.md).

## 28/12/2026 · Revisión 2 de países y documentos

Aplicar `202612280115_academy_markets.sql` antes de servir los formularios nuevos. En staging se verificaron las 115 versiones y se conservaron permisos, disparadores, RLS y recuentos. Copias de los objetos afectados en `.local/markets-20261228-before/`, sin datos de alumnos. Para volver a la web previa, usar el despliegue de staging `dpl_5mzCTX3fJBrqNcS8vvVZtspd4eB3` o el de producción `dpl_AQJcgnRvWukVCEpwKbomJzJtCeYi` según el entorno. Conservar la ampliación compatible de la base y las evidencias nuevas. Para una reversión prolongada mantener accesible la revisión 2. Véanse [fuentes y límites](MARKETS_2026_12_28.md).

## 28/12/2026 · Publicación de academias verificada

Publicado el [código 98923ea](https://github.com/luucabg/gymindex/commit/98923eaaf8ad9f4268baaf6294b543f8814942e2) tras probar el mismo árbol en staging. Ver [comprobaciones y retorno](RELEASE_READINESS.md). El registro público con confirmación está habilitado únicamente en producción. Las dos bases siguen en 114 migraciones.

Antes de ofrecer identificación facial hay que confirmar la primera sede y el responsable, completar permisos y revisión, autorizar límite y gasto y validar el servicio y el borrado supervisado. No se activaron cobros automáticos de alumnos. Se mantienen los tres bloqueos de conservación y la versión de correo de Auth que figura en [operación del correo](EMAIL_OPERATIONS.md).

## 28/12/2026 · Apertura y disponibilidad

Sin migraciones, credenciales nuevas, cambios de proveedor ni cobros de alumnos. La ruta de inicio ofrece explorar el panel, crear una academia o entrar. En Configuración, Fotos y reconocimiento muestra el estado de la sede antes de la política. La carga de una foto ordinaria no solicita identificación. Un pago en efectivo o por transferencia se registra desde Cuotas y cobros cuando el dinero se ha recibido.

En producción, revisar por separado dos retenciones por aviso previo y una por registros a conservar. No forzar el borrado, no reenviar a cuentas sintéticas ni repetir cobros. El trabajo de seguimiento de la primera sede está en RECOGNITION_PRODUCTION_PREPARATION.md. El correo de acceso de Supabase conserva la versión ya publicada, separada de las plantillas de aplicación.

## 28/12/2026. PWA publicada y activación de Auth pendiente

El contenido de los 805 archivos de la copia de despliegue coincidió con Git. El proyecto de staging recibió la compilación aislada `dpl_C8s8s3cmK9B4N1nBCXYM66F9UPdz`. Tras probarla, se publicó el mismo árbol en GitHub como `7be4c2b`. Producción quedó en `dpl_EEFbKAvYML3vWoaDeHYDH8eicraL`. Para revertir la web, la referencia anterior en producción era `dpl_3ZsyZG42YC6M25ZG2BAXNgABfBhK`. Sin cambios en base de datos, secretos, permisos, SMTP ni cobros.

Pasaron `npm run build`, `npm run lint`, `npm run typecheck`, 163 pruebas unitarias, 141 de base de datos, 21 casos PWA públicos y los 100 casos web. Una primera ejecución en paralelo falló al cargar la gestión de cuota en español por una respuesta de desarrollo con JSON incompleto. El mismo caso pasó aislado en desarrollo y con el servidor de producción local. No se reprodujo el origen del error. Sin pagos ni pruebas con datos de alumnos. La suite privada de cámara y registros requiere la pila de Supabase local.

Se conservan las plantillas anteriores en `c940058` y la edición nueva en `7be4c2b`. Se verificó el cuerpo anterior de recuperación de staging antes del fallo de memoria de Chrome. El conector disponible no permite modificar los cuerpos de Auth, la CLI carece de sesión y no se guardaron cambios en el panel. Continuar con la [guía de correo](EMAIL_OPERATIONS.md) en staging antes de activar la edición en producción. No registrar enlaces de recuperación ni códigos.

## 28/12/2026. Revisión de PWA y correo

La referencia previa es `c940058` en Git. La caché pública cambia a v2 y el contenido de Auth se gestiona por separado en los dos proyectos. No hace falta migrar bases de datos. Para revisar el funcionamiento véanse [PWA](PWA.md), [correo](EMAIL_OPERATIONS.md) y [pruebas visuales](UX_UI_AUDIT.md). Mantener las comprobaciones privadas en el entorno aislado.

## 28/12/2026. Publicación de la revisión de academia y correos

Se publicó primero la web desde una copia aislada de `da74a25` en el proyecto `gymindex-staging`. La revisión de los enlaces de Auth incorporó después una corrección en el generador de plantillas, cuatro HTML y una prueba. La aplicación, sus recursos públicos y las migraciones permanecieron iguales. La revisión de GitHub [6838039](https://github.com/luucabg/gymindex/commit/683803923ac3d51d1b110bf7b21cf31c630db5a8) reúne ambas partes en el mismo árbol Git que la copia local. Se conservaron los dos commits locales en la rama `release/local-20261228-auth`.

### Orden y controles de publicación

1. Verificar los dos identificadores de proyecto y sus dominios. Ambos proyectos de Vercel siguen la rama `main`. El dominio de pruebas requiere el destino principal de su propio proyecto y las variables de staging. Desde Windows, usar `git -c core.autocrlf=false -c core.eol=lf archive` para preparar la copia temporal y cotejar cada archivo con su objeto Git. Con la conversión automática a CRLF, el primer intento se detuvo por diferencias en los 343 saltos de línea de los tipos. Se verificaron 801 archivos en la copia corregida y se mantuvo el control estricto de tipos.
2. Desplegar la copia sin asignar el dominio, aplicar la migración compatible y esperar a que el proyecto de pruebas termine todas las comprobaciones. Se verificaron la configuración, 162 pruebas unitarias, 141 de base de datos, la generación de tipos, TypeScript, ESLint y la compilación. Vercel registró un aviso por una variable sin usar en su adaptador generado. La prueba adicional de enlaces pasó en la batería local de 163 pruebas.
3. Promover el despliegue de pruebas y verificar el dominio. Pasaron 28 comprobaciones de portada, registro, acceso, derechos por país, versiones archivadas, acceso privado e imágenes. El acceso sin sesión a `/es/app` puede responder 200 y redirigir mediante el HTML de Next.js. Se confirmó la llegada a `/es/login` en Chrome. Ver los recorridos con cuenta ficticia en la [auditoría](UX_UI_AUDIT.md) y la entrega real de invitación y recuperación en la [guía de correo](EMAIL_OPERATIONS.md).
4. Copiar y verificar el esquema afectado de producción antes de la migración y del envío a `main`. En cada base se contrastaron las 114 versiones locales con el historial. El conector asignó a la nueva migración las marcas `20261228061355` en staging y `20261228065451` en producción. Solo se ajustó el identificador de esa entrada a `202612280114`, comprobando nombre, sentencia completa y ausencia previa de la versión. Los recuentos de organizaciones y aceptaciones permanecieron estables en cada intervención. Se validaron restricciones, disparadores activos, RLS y permisos. La función de aceptación conserva en producción su lista original de permisos, sin el permiso adicional de `service_role` presente en staging.

Las copias de las definiciones antes y después y el archivo de las plantillas anteriores se verificaron en `.local/release-20261228-114/`, fuera del repositorio. La copia de esquema está limitada a los objetos afectados. No se exportaron registros de alumnos. Para volver a la versión de web previa se identificaron `dpl_EJUtaNmzWvGof9fysX6wpCVdikhE` en staging y `dpl_A56eQ4DARLBYUCD7WYf4gqgJd9Z5` en producción. Conservar la migración compatible si se revierte la interfaz. Volver a las antiguas restricciones tras una aceptación nueva podría invalidar la evidencia.

El recuento de 72 eventos históricos de Sandbox agotados siguió igual tras publicar en staging. No había eventos en proceso ni pendientes en la cola revisada. La alerta de conciliación persiste. Mantener el seguimiento de las cuatro bajas de Square sin relanzar operaciones a ciegas. No se comprobaron cobros reales, la entrega de las otras cuatro modalidades de Auth ni el acceso positivo de un operador de plataforma.

### Verificación final del commit de aplicación

| Dominio | Despliegue de Vercel | Resultado |
|---|---|---|
| staging.gymindex.app | `dpl_DU7vG3MqMwdqMC254a4jK2AAETau` | READY, 28 de 28 controles públicos |
| gymindex.app | `dpl_3ZsyZG42YC6M25ZG2BAXNgABfBhK` | READY, 28 de 28 controles públicos |

Se comprobó el destino de cada dominio en Vercel y la revisión `6838039` de ambos despliegues. Cada compilación de GitHub en Vercel ejecutó 163 pruebas unitarias, 141 de base de datos, generación y comparación de tipos, TypeScript, ESLint y Next.js. Hubo un aviso en el adaptador de Vercel y cero errores. GitHub recoge los dos estados de Vercel correctos. No consta una ejecución independiente de Actions para este commit. Los dos proyectos de Auth conservan las seis plantillas verificadas. En producción se revisaron las guías de Georgia y Rusia y el flujo de navegación entre países sin probar con registros de alumnos.

## 28/12/2026. Comprobación de Supabase de staging

El conector confirmó el proyecto y URL previstos en `src/lib/payments/staging-policy.mjs`, estado `ACTIVE_HEALTHY`, 75 tablas públicas con RLS y 113 versiones de migración. El contraste usa el número de versión, 15 entradas sin nombre impiden comparar todos los nombres. No se comprobó la igualdad de cada sentencia. La presencia de RLS no demuestra por sí sola el aislamiento entre academias.

Auth respondió 200 en salud y configuración. Las altas públicas están desactivadas y la confirmación por correo está activa. Playwright, sin sesión, comprobó el regreso al acceso desde los tres paneles y la respuesta a invitaciones sin código. El registro publicado conserva `2026-10-31`. La base aún no reconoce `2026-12-28` en el registro ni en la aceptación de academia. Falta la migración 114, incluida la regla de mercado. Verificar copia y configuración antes de aplicarla y publicar después los formularios compatibles.

### Recorrido con una academia ficticia

Se creó un usuario sintético confirmado desde Auth de `gymindex-staging` sin habilitar el registro público ni enviar correo. La aplicación alojada aceptó el inicio de sesión. Se guardó la academia ficticia con la versión publicada de las condiciones. Tras «Guardar y salir», un segundo acceso retomó el alta en la sede pendiente. Se creó una sede de Madrid, un alumno y una clase de BJJ de 60 minutos. Tras recargar, el borrador conservaba la marca de asistencia. La lista guardada y la ficha mostraron una asistencia y una hora. El alumno no tenía plan, por lo que la aplicación registró avisos de falta de plan y asistencia sin cobertura.

Se subió el icono del calendario como foto ficticia desde la web de pruebas. El archivo WebP de 256 × 256 y 5.334 bytes se leyó tras recargar. Al quitarlo, la ficha perdió la referencia y el registro caducó. A las 03:08 UTC el proceso de archivos informó de un objeto tratado sin fallos y Supabase lo marcó `deleted` con un intento. No se consultó el bucket directamente ni se activó el reconocimiento facial.

La aplicación de staging registró una cuota puntual de 12,50 € con apuntes manuales de 5 € y 7,50 €. Se comprobó el código local en un servidor temporal con la URL y la clave pública de staging, sin correo, proveedores de pago, almacenamiento ni clave administrativa locales. Se reprodujo el formulario de pago activo con saldo cero. La [corrección local](UX_UI_AUDIT.md) se probó en esa misma cuenta con una devolución manual ficticia de 2,50 € y dos apuntes de 1 € y 1,50 €. Tanto la base como el informe suman 15 € brutos, 2,50 € devueltos y 12,50 € netos. El CSV de pagos exportó los cuatro ingresos brutos, en céntimos. La academia no generó operaciones con proveedores ni movió dinero.

También se creó un artículo con tres unidades, se reservó una y se canceló la reserva. El saldo final comprobado en PostgreSQL fue de tres unidades, cero reservadas y cero movimientos de dinero de material. Se comprobó el acceso a Sedes, Configuración y Fotos de clase. El área de alumno pidió una invitación y el panel de plataforma mostró 404 al propietario de la academia.

La cuenta y los datos sintéticos permanecen en staging. La comprobación no cubre la entrega real de correo, los permisos de un instructor, el acceso positivo de un operador ni el pago externo. `tests/local-environment.ts` limita `test:private` a `gymindex-local` en el puerto 54321. En este equipo no hay motor de contenedores disponible ni pila local en ese puerto. No conectar esa batería a la base alojada.

Controles del cambio local con Node 24. Pasaron `npm test` (162 pruebas), `npm run typecheck`, `npm run lint`, `npm run build` y `git diff --check` en los archivos revisados. Se amplió `tests/integration/academy.spec.ts`. El caso se ejecutó manualmente con Auth y PostgreSQL de pruebas. Los dos CSV sintéticos comprobados se conservan en `.local/`, fuera del repositorio. El servidor temporal se detuvo y los puertos 3000 y 3001 volvieron a responder HTTP 200. No se publicó código ni se aplicaron migraciones en esta comprobación.

### Integridad y procesos antes de crear la academia ficticia

Se consultaron recuentos de 152 alumnos, 108 clases, nueve asistencias, 33 pagos, seis filas de existencias y nueve vínculos con cuentas. Sin incidencias en los cruces revisados de sede, alumno, clase, organización y moneda ni duplicados de asistencia por clase y alumno o de referencia de cobro por cuenta. Sin existencias negativas ni reservas por encima del inventario. Estos recuentos no verifican los recorridos de escritura desde la aplicación.

Los diez trabajos programados activos registraron ejecuciones correctas de SQL en las últimas 24 horas. A las 02:48 UTC, las seis horas de respuestas de facturación en `net._http_response` mostraron 72 HTTP 503 con `events_require_attention`. Los ciclos procesaron 30 trabajos y declararon cero fallos nuevos en su contador. El controlador `src/lib/payments/worker.ts` conserva la alerta si encuentra eventos fallidos con cinco intentos agotados. Esos 72 eventos históricos son distintos de las 72 llamadas al proceso.

- Square Sandbox acumula 44 eventos `square_reconciliation_failed` de cuatro contratos. Los cuatro tienen referencias de factura y pago, ninguna cuota en Gymindex y la baja de fin de periodo pendiente de sincronización desde el 08/11. La fecha efectiva coincide con el inicio. En una prueba puntual de PGlite hasta la migración 113, con los datos sintéticos de `square-cancellation-coverage.test.ts` y la baja antes de la primera factura, Madrid y Dublín rechazaron los dos intentos con `invoice_after_cancellation_requires_review` y conservaron cero cuotas. La función de staging tiene la misma protección. El error genérico remoto no permite confirmar la causa. Contrastar el historial en Square antes de intervenir.
- Otros 18 eventos de Square registran `square_period_unverified` y tres `square_unmapped_resource`. Los contratos asociados se sincronizaron después. Mantener la evidencia hasta verificar cada operación. Los siete eventos de Stripe Sandbox tienen `unmapped_operation`. No se relanzó ni se modificó ningún evento.
- Los 2.852 correos pendientes eran de dominios de prueba sin destinatarios elegibles. Los nueve objetos de archivo existentes figuraban eliminados. En staging, `/images/email-logo.png` responde 200 con la versión anterior y las ilustraciones de acceso, calendario, documento, carta y equipo responden 404. Publicarlas y comprobarlas antes de cambiar las plantillas. Son recursos públicos de la web, independientes de R2.

## 28/12/2026. Alineación de la interfaz en local

La [auditoría](UX_UI_AUDIT.md) recoge los tamaños, idiomas y capturas. Los botones de Alumnos ya no heredan la distribución del Resumen. En la tabla de la demo se mantienen el texto del grado y los importes junto a su encabezado. La prueba `tests/e2e/alignment.spec.ts` cubre el acceso, las invitaciones, la instalación y las dos tablas estrechas.

Han pasado las 162 pruebas unitarias, ESLint, TypeScript, la compilación y `git diff --check`. La primera ejecución de Playwright en Chrome dio 96 de 100. Se corrigió el texto accesible del grado en la demo. Las dos pruebas de esa tabla y los dos accesos que habían agotado el tiempo de espera pasaron con un trabajador, sin aumentar los tiempos ni relajar las comprobaciones.

La revisión de los paneles privados usó datos locales ficticios de solo lectura. Sin modificaciones de datos, migraciones ni envíos en esta revisión. Sigue pendiente verificar sesiones de Supabase en un entorno aislado, configuración y copia de recuperación antes de publicar.

## 28/12/2026. Correos en local

Abrir `.local/correos/index.html` o ejecutar `node scripts/preview-emails.mjs --serve` con Node 24. La [guía de correo](EMAIL_OPERATIONS.md) describe la regeneración de los gráficos y las seis plantillas de Auth. La galería tiene 23 ejemplos en tres idiomas sin envío ni acciones externas. El rediseño no cambia las dependencias, la cola, los proveedores ni la base de datos.

Han pasado 162 pruebas unitarias, las seis comprobaciones de Playwright de `tests/e2e/email-templates.spec.ts`, ESLint, TypeScript, la compilación y `git diff --check`. El servidor local ha devuelto los seis PNG esperados. La comprobación de Auth usa los documentos generados con valores ficticios. Falta la pila local aislada para probar el envío y el consumo de enlaces. Antes de publicar, verificar la configuración de Vercel y Supabase y la copia de recuperación. No se han aplicado plantillas al servicio alojado.

## 28/12/2026. Revisión legal internacional en local

La [guía operativa](LEGAL_REVIEW_2026-12-28.md) separa las obligaciones del titular, de la academia y del proveedor. Contiene las fuentes, los criterios de incidente y las dudas que requieren revisión local. En el área pública, abrir `/es/legal/countries?country=GE` y cambiar a BR, ES o RU. Para comparar con octubre usar `/es/legal/terms?version=2026-10-31`. En el área del alumno se conserva `/es/student-terms?version=2026-10-19-r2`.

La migración `202612280114_regional_legal_terms.sql` es previa a los formularios del 28/12. Se probó solo en PGlite. Conserva los registros históricos, distingue la aceptación del alumno y cierra las nuevas altas declaradas en Rusia. Se comprobó que la definición del cuerpo de los documentos de 31/10 coincide con la de `1fea4de`. La guía de un país no equivale a habilitación comercial. El correo de desistimiento requiere envío por el usuario y no es una función de tramitación con acuse.

Con Node 24 pasaron las 159 pruebas unitarias y las 141 de base de datos con concurrencia 2. En `npm run test:e2e -- --workers=2` pasaron 88 de 90. Los dos tiempos de espera al abrir el acceso y cambiar su idioma se resolvieron al ejecutar `--last-failed --workers=1` con los mismos límites. `npm run db:types` no produjo cambios de esquema en TypeScript. `npm run lint` y `npm run typecheck` pasaron.

`npm run build` terminó correctamente. En móvil se verificaron los enlaces por sección, la vuelta del archivo a la versión vigente conservando Georgia y la visibilidad del texto georgiano en el modo de impresión.

No se han aplicado migraciones a servicios alojados. Verificar los datos identificativos, la revisión jurídica, los proveedores y el entorno de Supabase aislado antes de publicar. En este equipo siguen pendientes la comprobación de la configuración de Vercel y la copia actual de producción.

## 28/12/2026. Revisión funcional sobre `1fea4de`

Los cambios de asistencia, informes, fechas, importación de fichas y acceso están en el árbol de trabajo local. Se mantuvieron el diseño, las migraciones, los proveedores y el fichero de versiones de dependencias. El día del pago manual y su visualización corresponden a la sede de la cuota. Los informes mantienen el calendario de la organización que usan las funciones SQL.

Con Node 24 pasaron `npm test` (158), `npm run test:db` (139 en PGlite), `npm run test:e2e -- --workers=2` (86 en Chrome de escritorio y emulación móvil), `npm run lint`, `npm run typecheck` y `npm run build`. En Windows la primera ejecución en paralelo dejó bloqueado un directorio temporal de una prueba. La prueba aislada y la suite completa con temporales locales pasaron. [Comprobaciones visuales y datos de prueba](UX_UI_AUDIT.md).

`npm run test:private -- --list` se detuvo en la comprobación de entorno. Falta la instancia aislada de Supabase. Con esa instancia disponible, ejecutar los recorridos de `attendance-register`, `overview` y `report-export` con cuentas ficticias. Reservar el puerto 3001 para el servidor de integración al realizar la prueba.

Sin publicación en staging ni en producción. En este equipo no se pudo comprobar la configuración de Vercel ni una copia actual de producción en la ubicación documentada. Validar ambos requisitos antes de publicar y comprobar el resultado del despliegue. No se realizaron cobros ni operaciones con alumnos reales.

## 30/11/2026. Diplomas de academia y copias

La migración aditiva `202611300113` permite consultar el diploma al personal de la academia con acceso a la ficha y al alumno adulto vinculado. Retirar la confirmación impide nuevas descargas. El PDF se genera al solicitarlo. Los nombres que requieren otras fuentes disponen de una vista imprimible con las del navegador. [Pruebas y alcance](RELEASE_READINESS.md).

La versión `fd3dab9` está publicada en producción y staging. El guion de copia cifra la salida de PostgreSQL con una clave pública. La restauración sintética se probó en aislamiento y la primera copia de producción se verificó en Windows. La copia recurrente sigue pendiente. [Operación](OPERATIONS_V5.md).

## 29/11/2026. Registro manual del 10.º de BJJ

`nextBjjRank` termina en el 9.º. La migración `202611290112` valida el 10.º, conserva la federación en el historial y admite las llamadas anteriores a las funciones de guardado. La vuelta a una versión anterior de la web puede conservar las columnas añadidas. [Pruebas, versión y entornos](RELEASE_READINESS.md).

## 18/11/2026. Renovación de Dublín y prueba física en iPhone

La primera lista y el primer pago de prueba, cambio de tarjeta y baja de Square Sandbox tienen evidencia física y de servidor. El titular confirmó la apertura desde el icono instalado.

`squareInvoiceDates` concilia la segunda factura de Dublín con el período mensual acordado. Un aviso de pago y otro de fallo tardío, ambos repetidos, dejaron una sola renovación confirmada. Se conservan los eventos originales para auditoría. Sigue pendiente la validación con un vendedor real y su abono autorizado. [Resultados, versión y alcance](RELEASE_READINESS.md).

## 18/11/2026. Vídeo, demo por foto y primera clase

`LandingOpening` enlaza la simulación con foto de ejemplo y abre por separado el reproductor del idioma. `SportMotion` conserva la disciplina seleccionada en pantallas estrechas o táctiles y pausa el dibujo bajo el reproductor. Los recursos siguen en Cloudflare y el despliegue usa el esquema de base de datos vigente.

Tras guardar la primera sede, se puede terminar el alta o configurar el horario semanal. El Resumen de una academia nueva enlaza el alta del primer alumno, su importación y el formulario de primera clase. En WebKit a 320 px se comprobó en staging el alta ficticia de Kickboxing y una sola asistencia guardada. [Versión publicada y evidencias](RELEASE_READINESS.md).

## 18/11/2026. Primera lista y fotos pendientes

El borrador de asistencia se conserva durante la sesión de la pestaña y se distingue de la lista confirmada. Hoy ofrece una selección con hora y sede cuando hay varias clases disponibles. La búsqueda por nombre pertenece al buscador de clase. Se añadió cobertura en `academy.spec.ts` y `attendance-register.spec.ts` sobre la compilación de producción local. [Versión publicada y comprobaciones](RELEASE_READINESS.md).

## 14/11/2026. Ajuste del puntero y audio del vídeo

`src/components/sport-illustration.ts` concentra el movimiento en un radio de 14 unidades internas. El reproductor usa MP4 v3, con la pista atenuada 12 dB, y carga los pósteres y subtítulos v2. `scripts/intro-media/verify.mjs` valida ambas versiones en Cloudflare. Los informes de sonido y las capturas comparadas se conservan en `.local/intro-hover-20261114`.

## 14/11/2026. Portada de puntos y anuncios de asistencia por foto

Los escenarios deportivos están en `intro-media/sports`. Los originales, las instrucciones de extracción y las capturas de Playwright se conservan en `.local/landing-particles-20261114`. Usa `node scripts/intro-media/verify.mjs https://gymindex-media.gymindex-app.workers.dev` para comprobar los bytes y encabezados de las ilustraciones y el vídeo. Los créditos de las grabaciones se enlazan desde el pie de página.

El Escritorio contiene `Gymindex - Anuncios Meta - Asistencia por foto`, cinco anuncios con una versión por idioma. La guía contiene los destinos de registro y las licencias. La edición, las pruebas de la demo y los informes de sonido están en `.local/gymindex-meta-photo-20261114`.

## 14/11/2026. Alojamiento externo de los vídeos de portada

La web apunta a `gymindex-media.gymindex-app.workers.dev`. Se usa el Worker `gymindex-media` con los archivos versionados de `intro-media`. Si cambian los bytes de un vídeo, póster o subtítulo, sube una versión nueva, conserva la anterior mientras esté en uso y verifica el alojamiento antes de cambiar `src/content/intro-media.ts`. La primera edición se conserva en `intro-media/archive`.

Desde la raíz, publica el Worker con `npx.cmd --yes wrangler@4.162.0 deploy --config scripts/intro-media/wrangler.toml` tras comprobar que la cuenta seleccionada es la de Gymindex. Ejecuta `node scripts/intro-media/verify.mjs https://gymindex-media.gymindex-app.workers.dev`. El script verifica los contenidos, encabezados y rangos. La demo interactiva sigue disponible desde el reproductor si falla el vídeo. [Estado publicado](RELEASE_READINESS.md).

La segunda tanda de anuncios se entrega en el Escritorio, carpeta `Gymindex - Anuncios Meta - Campana 02`. Las fuentes de edición y mediciones se conservan en `.local/gymindex-meta-20261114`.

## 14/11/2026. Introducción y anuncios

La primera publicación del reproductor fue `94ff6ef`. «Ver demo de asistencia» abre un vídeo de 17,5 segundos con subtítulos en español, inglés o portugués y acceso a la demostración interactiva.

Los cinco anuncios y las tres introducciones en 1080p se entregaron en el Escritorio, en `Gymindex - Videos Meta y Web`. Los anuncios se grabaron en una academia ficticia. Los planos de entrenamiento y el audio se documentan en el archivo de licencias de la entrega. Fuentes de montaje, medidas y capturas en `.local/gymindex-films-20261114`. [Verificación de la aplicación](RELEASE_READINESS.md).

## 14/11/2026. Portada, asistencia por foto y contacto

La portada publicada desde `0da16f4` muestra once disciplinas seleccionables al pie. La ilustración se puede pausar. La demo pública muestra el obturador, el barrido y tres caras ficticias para revisar. La consulta de disponibilidad abre la dirección de soporte y permite copiarla o redactar en Gmail. No requiere migración. [Publicación y pruebas](RELEASE_READINESS.md).

## 13/11/2026. Primera pantalla completa y panel de ejemplo

La portada publicada desde `72f8cf2` ocupa la primera pantalla y muestra las disciplinas a continuación. Los botones de la demo arrancan una secuencia de 1,8 segundos con foto y marcos ficticios. Team Atlas muestra las secciones de gestión y el portal del alumno. El estado del ejemplo vive en el navegador. [Publicación y evidencia](RELEASE_READINESS.md).

## 13/11/2026. Portada y demostración de asistencia

Producción sirve `c391cfb`. La cabecera más corta lleva a registro y a la demo fotográfica. Team Atlas y las disciplinas se ven más abajo. La portada identifica la simulación y los precios describen las funciones incluidas. Sin migración ni activación de integraciones.

Para repetir las pruebas públicas, ejecutar `node node_modules/@playwright/test/cli.js test --config playwright.public.config.ts`. Fijar `GYMINDEX_PUBLIC_BASE_URL` al dominio permitido para probar la versión alojada. La suite solo navega y usa las demos en memoria. Capturas, salida de CI y registro de Vercel en `.local/landing-20261113`. [Evidencia y límites](RELEASE_READINESS.md).

## 12/11/2026. Pausa de mensualidades

La versión `86e8ec3` incorpora «Pausar cuota» en «Cuota y acceso» para propietarios y administradores. Migración `202611120111`. La confirmación indica la fecha y conserva el acceso pagado. Los períodos omitidos por la pausa quedan sin mensualidad tras reanudar. Las cuotas automáticas se gestionan en su pasarela. [Reglas y pruebas](BILLING_V3.md) y [estado publicado](RELEASE_READINESS.md).

Pruebas con `node scripts/local-v3.mjs verify --payments-disabled` y Playwright en `playwright.release.config.ts` para pausa, gestión y cuenta de alumno. Capturas, registros de migración, copias previas, CI y pruebas alojadas en `.local/student-pause-release`.

## 10/11/2026. Asistencia por foto V2

Partir de [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md) para el encargo vigente, la evidencia reproducible y los límites de activación. Versión `3824196` publicada en gymindex.app y staging. Las migraciones 108 a 110 añadieron instantáneas de precio, confirmación de asistencia y comprobación del piloto. Se conservaron 21 tablas y la CI aprobó el mismo commit. Artefactos en `.local/asistencia-v2`.

El piloto necesita revisión profesional, captura verificada por un operador y pruebas externas antes de abrirse. Conservar las cuatro referencias Stripe originales y exigir una decisión comercial antes de elegir otra oferta pública.

## 09/11/2026. Aviso legal, deportes y comprobación de salida

Leer las dos secciones del 09/11/2026 en RELEASE_READINESS. El domicilio y NIF existentes se conservan únicamente en el Aviso legal vigente, accesible desde el pie. La contratación Stripe sigue activa. La migración 107 añade los controles del catálogo de deportes y conserva registros anteriores. Verificación privada, capturas y comandos en `.local/launch-20261109`. Los borradores de Square Production y la preparación facial de Mislata quedan separados de las activaciones, que conservan los requisitos registrados.

## 08/11/2026. Portada y accesos públicos

Leer primero RELEASE_READINESS, sección Portada, entrada y PWA pública. Cambios en landing-page, site-header, pricing, public-site, landing.css y metadatos de la página pública. Nuevo playwright.public.config.ts reproducible, con orígenes permitidos, sin envíos de formularios ni operaciones externas. 56 recorridos y seis comprobaciones públicas de PWA aprobados. Artefactos y crítica/auditoría/revisión secuencial en docs/qa/20261108-public-entry. Publicado y comprobado en producción y staging, con CI, puertas propias y alias del mismo commit aprobados. Sin migración ni cambios privados. Square real y biometría siguen cerrados.

Limitaciones: no es una revisión nueva de todos los paneles; no demuestra conversión comercial, iPhone físico ni nueva entrega de correo. Un caso original de teclado se ejecuta en Chrome y se excluye de la variante WebKit por su configuración de tabulación, reproducida igual en la versión anterior. Se conserva el caso y su aserción. Los fallos del inspector general de estilo no se presentan como aprobados; motivos y correcciones en review.md. Servidores y sesiones de navegador locales cerrados. Alias y CI comprobados antes de entregar.

Cierre: 4888e214b22276fddb83cf5451efdb2539fba4b7 publicado; catorce recorridos públicos nuevos aprobados por dominio y prueba táctil WebKit en producción. Sin envíos de formularios ni cobros. Versión, despliegues, evidencia y límites en RELEASE_READINESS.


## 08/11/2026. Precio individual desde próxima renovación

Requisito económico confirmado: desde la próxima renovación, sin devolución ni modificación del período pagado. Mantener planes y contratos originales. Nuevos archivos: student-price.tsx, student-price-actions.ts, payments/student-price.ts, student-price.css y migraciones 105/106. Conciliación Square, creación de cuotas manuales, exportación y bajas utilizan la misma regla. El pagador ve su próximo importe mediante su enlace existente.

Pruebas: node --experimental-strip-types --test tests/student-price.test.ts tests/db/student-prices.test.ts. Diez casos dirigidos aprobados; dos incluyen múltiples escenarios DB. node scripts/local-v3.mjs verify --payments-disabled: 142 unitarias, 134 DB, tipos, lint y build aprobados. Tipos/lint y DB dirigidas repetidos tras revisar. Tres recorridos con compilación de producción y base/Auth staging, más dos capturas del código publicado anterior. Evidencias privadas en .local/individual-pricing-20261108; capturas y resumen saneado en docs/qa/20261108-student-price.

Square Sandbox: dos alumnos ES, mismo correo de pagador, precios separados 50/55 EUR; otra suscripción IE a 50 EUR temporal. Variaciones y acciones exactas, misma suscripción, ancla original e importe inicial 75 EUR. Respuesta perdida recuperada, anulación ES/IE y cuatro suscripciones de aceptación cerradas. No ha transcurrido el 08/12/2026: no atribuir a estas pruebas una renovación futura cobrada ni el retorno futuro al precio base.

La migración principal conserva 24 tablas en cada entorno y copia cinco funciones antes de ampliarlas. La 106 añade retirada durable de acciones de precio futuras al comunicar la baja. Producción conserva todos sus registros y no abre Square real ni biometría. CI, puertas y alias comprobados; ver cierre de esta sección.

Docker local sigue con error sailor-ingest.sock. La prueba versionada de Auth local está preparada, no ejecutada. WebKit conserva el aviso nativo en recargas de documento con consulta en curso; el recorrido habitual por enlaces pasa sin filtrarlo. Impeccable: detector final sin hallazgos en el nuevo componente y CSS. El índice de diseño anterior sigue desactualizado; no se repara fuera de alcance.

Regresiones adicionales de interfaz: la repetición sin salir de la ficha detectó un estado de éxito que ocultaba el formulario después de anular. Se eliminó esa condición y se reinicia la operación al recibir su resultado. El foco se mueve tras el commit de React, en vez de depender del siguiente fotograma. Prueba roja conservada y tres recorridos verdes con dos cambios consecutivos, anulación y reapertura; acuerdo desmarcado al preparar otro cambio.

Cierre de publicación: ceed77c61f008cf5412dd0923c1cb7291a195ebb, CI 42508389175 aprobada. Producción dpl_3yzmt3i13WP1GsGmubW4UtoQE7sE y staging dpl_CCwRvHg9vWPnC6FppVrmmePZ5euR, ambos READY, puerta propia del mismo commit aprobada y alias comprobados. Once controles HTTP y esquema 106 verificados; cinco funciones de precios/pagador coinciden entre bases. Producción sin atención operativa y sin cambios de precio pendientes de revisión. Square real y biometría siguen cerrados.

Prueba adicional en staging publicado: WebKit móvil completó desde la web el cambio de 75 a 50 EUR, consulta del pagador y anulación a 75 EUR en 21,2 segundos. Lectura independiente de Square confirma la misma suscripción, ancla original y retirada de su acción. Quinta suscripción sintética de aceptación cerrada. Dos repeticiones adicionales de la interfaz local en WebKit aprobadas. El servidor local de QA se ha detenido. La renovación futura no ha transcurrido; los límites de iPhone físico y Auth local se conservan.

Si se revierte código, conservar las migraciones y los cambios de precio aceptados. El importe original del contrato no sustituye al precio acordado por período. No eliminar variaciones, registros o evidencias para resolver una revisión.

## 08/11/2026. Repetición de correos de recuperación

Leer el primer bloque de RELEASE_READINESS. Migración 202611080104 aplicada a staging y producción. Cambia solo el resultado agregado de advance_trial_retention y el texto de private.operation_notice_message. Copias previas y veintiuna tablas conservadas en .local/alert-noise-20261108. No se cambian los ejecutores, credenciales, límites, plazos ni condiciones de borrado.

La incidencia aparece cuando una cuenta retenida queda fuera del siguiente lote de 25. El resultado anterior held=0 producía una recuperación falsa. La regresión usa 51 academias y sus propietarios ficticios, mantiene una apertura durante seis ciclos y comprueba una única recuperación tras la conversión confirmada. El aviso de recuperación toma su contexto de la apertura del mismo episodio.

Comandos ejecutados:

- node --experimental-strip-types --test --test-name-pattern="retention review stays" tests/db/operation-alerts.test.ts. Rojo antes de la migración; verde después.
- node --experimental-strip-types --test --test-concurrency=1 tests/db/operation-alerts.test.ts tests/db/trial-lifecycle.test.ts tests/db/legal-retention.test.ts tests/db/operations-v5.test.ts. Trece aprobados.
- node scripts/local-v3.mjs verify --payments-disabled. 134 unitarias, 132 DB, tipos, lint y build aprobados.
- Herramientas locales migrate.mjs stage y migrate.mjs main. Copias de funciones y comprobación transaccional, sin exportar registros personales.

El monitor de staging ha enviado una apertura corregida, delivered y localizada en Gmail. observe.mjs toma lecturas sin ejecutar el trabajador, y su modo final exige diez minutos y un monitor posterior al último ciclo. release.mjs comprueba CI, puerta propia y alias del mismo commit. Las revisiones de conservación siguen pendientes; no eliminar datos o evidencias para ocultarlas. No se prueban pagos reales ni se activan motores.

Cierre: 27d28d6 publicado y verificado en ambos dominios, CI 42495712265 y puertas propias aprobadas. published.local.json acredita diez controles HTTP, ninguna entrega operativa antigua en cola y biometría de producción cerrada incluso con credencial del ejecutor. La observación alojada mantiene una sola apertura aunque vencen otras dos pruebas protegidas; el guion local se adapta a ese total variable sin quitar la comprobación de avisos únicos ni de recuperaciones falsas. No cambia la regresión versionada. Evidencia de plazos en stage-hold-transitions.local.json.

## 04/11/2026. Período pagado fuera de gymindex

Leer primero RELEASE_READINESS. dee33f1 y migración 103 publicados en ambos dominios, con CI 41880281607 y puertas del mismo commit aprobadas. Alias verificados. El profesor registra procedencia y fechas antes de asignar cuota y confirma que el otro sistema no renovará. Conserva acceso sin nuevo ingreso. Matrícula pagada fuera o alta anterior elegidas expresamente.

Archivos: student-opening-form.tsx, student-billing.tsx, contract-payment-fields.tsx, payer-page.tsx, billing/actions.ts, wrappers de checkout, migración 103 y tipos. Sin dependencias nuevas. Stripe deportivo heredado y Square único esperan starts_on para cobrar. Stripe SaaS intacto. El nuevo RPC exige acceso financiero y usa el bloqueo por alumno de importación/contratación.

Evidencia ignorada: .local/paid-period-20261104. verify-final.log: 134 unitarias y 131 DB; se detuvo por starts_on nullable, corregido y seguido de tipos/lint/build aprobados. Logs de navegador conservan selectores y espera corregidos. browser-paid-verified.log: cuatro recorridos nuevos aprobados. CSV WebKit repetido sin cambios tras un clic inestable. Capturas antes/después, escritorio y WebKit de 320 px, ES/EN/PT. Detector Impeccable sin hallazgos. release.local.json acredita publicación. published-paid.local.json: cuatro recorridos publicados con datos ficticios y sin errores; el primer ensayo navegó antes de terminar la redirección del login y se corrigió la espera del script.

Comandos reproducibles:

- `node scripts/local-v3.mjs verify --payments-disabled`
- `node scripts/local-v3.mjs start --payments-disabled`
- `node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config .local/paid-period-20261104/playwright.config.ts`
- Los casos están también en playwright.release.config.ts para instalaciones nuevas. Supabase local debe tener migraciones y Auth; no usar credenciales alojadas.

Square externo: square-future-verified.log. Dos alumnos ficticios, 75 EUR, matrícula pagada fuera, inicio 01/12/2026 Madrid/Dublín. Una suscripción por contrato, sin invoices ni dues. Cancelación aceptada para 01/12/2026 y baja local; estado externo todavía PENDING. No repetir contratación: square-future.local.json conserva IDs y enlaces privados; no imprimirlo. El script verifica los ensayos cerrados. Fallos iniciales del ensayo conservados en logs.

Ensayo final: browser-final.log, 14/14 aprobados contra servidor compilado, con capturas revisadas. build-payer-final.log y lint-payer-final.log aprobados tras unir los avisos del pagador. Las dos bajas ficticias muestran renews=false y cancellation_sync_pending=false; Square mantiene PENDING con fecha de cancelación futura.

Después de publicar: stage-smoke.log y main-functional.log, seis recorridos públicos por dominio aprobados; published-paid-retest.log, cuatro recorridos de ficha/pagador aprobados en staging. Se revisaron sus capturas. main-smoke.log conserva el aviso nativo WebKit de sustitución de documentos, ya documentado en el bloque anterior; la prueba con enlaces reales pasó sin ese error. No presentar el aviso como resuelto. production-recognition-guard.local.json acredita 503 aun con ejecutor autenticado. Square deportivo continúa deshabilitado en producción. No hubo cargos reales ni activación biométrica.

Copias de funciones y comprobación de integridad en stage-schema-before.local.json, main-schema-before.local.json y sendos migration-verified.local.json. No se exportaron alumnos de producción ni cambiaron contratos actuales. Mantener los controles de activación anteriores.

## 01/11/2026. Almacenamiento y peticiones de Vercel

Leer primero el bloque vigente de RELEASE_READINESS. 0765be8 publicado en ambos
dominios, con CI 41327947739 y puertas propias del mismo SHA aprobadas.
Doce recorridos públicos posteriores aprobados. Directorio de evidencia y
herramientas acotadas: .local/vercel-optimization-20261101.

El propietario autoriza combinar optimización del código y retirada de versiones
de más de siete días sin alias activo. Retiradas 93 READY de gymindex y 71 de
staging, mediante DELETE normal recuperable. Se comprueban el propietario y
proyecto de cada identificador, su edad y los alias actuales por el endpoint
de alias de la versión. El campo alias del detalle es histórico. Las últimas
tres READY de cada proyecto y todos los dominios activos se conservan.
Dos ECONNRESET interrumpen el proceso y se reanuda por registro, sin repetir
retiradas. Comprobación final: 29 y 39 READY, dominios anteriores intactos y 200.
Otras 21 versiones de más de siete días tienen alias activo y se conservan.
Ambos proyectos tienen retención de siete días y deploymentsToKeep=10. No se
han tocado proyectos de recuperación, otros productos, bases ni archivos.

AcademyLink incorpora prefetch=false como valor predeterminado, con posibilidad
de sobreescritura explícita. Mantiene onNavigate, PendingHint y el contexto de
sede/filtros. La medición sobre compilación previa registra ocho precargas
iniciales en Chrome y cuatro en WebKit móvil; la nueva registra cero y una sola
solicitud al elegir Alumnos. No usar el campo clickReadyMs del guion como medida
de latencia: incluye una espera fija. Los casos nuevos y existentes verifican
navegación cliente, espera, menús por rol, recuperación y filtros.

Publicación: producción dpl_3pLmhybZhjDMCuUzBz72NyLXXo7i y staging
dpl_F2uZ6ZCXW4aKJLvQzfVwLguwQsX6. release.local.json comprueba SHA, CI, puertas
y alias. published-optimization.local.json compara el PDF con la dependencia,
sus cabeceras y caché PRERENDER y HIT en ambos dominios. La API sigue mostrando
cuatro paquetes de funciones por proyecto; no declarar una reducción de paquetes
por ese cambio. El efecto de entrega y la limpieza de versiones son distintos.
published-main-smoke.local.json y published-stage-functional.local.json recogen
los doce recorridos públicos y controles. El límite nativo WebKit anterior sigue
documentado, sin errores de página en estos recorridos.

api/pdf-worker usa dynamic=force-static. El manifiesto de compilación contiene
compute=static y el archivo coincide con los 1.264.342 bytes de PDF.js instalado.
No cambiar caché de documentos, fotos, RSC ni Auth; no retirar los controles de
publicación para ahorrar ejecución. La medición de trazas anterior no muestra
archivos .local ni dependencias de pruebas dentro de las funciones.

Verificación aprobada: 133 unitarias, 128 DB, tipos, lint y build; 38 PWA con una
omisión por teclado táctil en escritorio; 36 recorridos privados Chrome/WebKit
a 320 px. El intento inicial de PWA sin PWA_BASE_URL usó una compilación anterior
en 3100; la aceptación final usa el servidor compilado actual en 3001.
Comandos y límites exactos en RELEASE_READINESS. Sin migración, gastos nuevos,
cobros deportivos ni activación facial. El gráfico histórico de almacenamiento
no se reinicia al limpiar; no se afirma un ahorro de GB medido en el panel.

## 01/11/2026. Vercel y preparación de activación

8f9c3a0 publicado en ambos dominios. CI 41321145590 y puertas propias aprobadas.
Doce recorridos públicos posteriores aprobados. Leer RELEASE_READINESS para los
límites de WebKit y de activación. El 403 se debía a .local/vercel-auth/auth.json
caducada, no a una conexión de GitHub distinta. La CLI oficial 64.4.0 renovó la
sesión y las mismas peticiones REST volvieron a funcionar. No copiar tokens al
chat, pasarlos por argumentos ni crear otra clave por esta incidencia.

scripts/vercel-access.mjs comprueba la caducidad, utiliza whoami con el directorio
de configuración específico y relee auth.json. El helper compartido
.local/remote-pilot-20261029/release-context.mjs ya lo usa con la ruta local de la
CLI instalada. No modifica la identidad ni amplía permisos. Los logs de build de
otras herramientas que leen directamente auth.json requieren una sesión vigente;
llamar primero al helper compartido. Un 403 con sesión vigente sigue siendo un
error de permisos y no debe provocar un cambio de cuenta automático.

Los auditores preservan el cierre de uso real y añaden preparación y pendientes
por fase. Reconocimiento de Mislata: candidato local preparado, colección vacía,
sin documento ni participantes habilitados. Square: no hay entidad cobradora
asignada a esa sede. Las veinticuatro consultas Sandbox confirman las tres bajas
anteriores, sin crear pagos o suscripciones. La colección AWS se lee sin repetir
verify-production-aws.mjs, que tiene una mutación local histórica ya aplicada.

El propietario no tiene los datos del responsable de Mislata. No completar el
documento con el nombre o dirección de Gymindex ni publicarlo como revisado.
Las firmas se recogerán después. Preparar herramientas no autoriza instalar
claves, abrir cupos, habilitar el webhook real ni procesar las fotos previas.
Artefactos del bloque en .local/activation-preparation-20261101.

Puerta completa aprobada: 133 unitarias, 128 DB, tipos, lint y build. Treinta y
dos recorridos sobre compilación aprobados, con Auth/base locales y respuestas
Square y faciales simuladas. Configuración acotada en playwright.config.mjs del
directorio del bloque. No sustituye la evidencia externa de solo lectura ni el
ensayo físico. Capturas de firma, revisión y tarjeta inspeccionadas.

El guion original de staging y su repetición instrumentada detectaron un aviso
de WebKit al sustituir un documento con precargas RSC pendientes. La observación
local controlada del script existente reproduce esa familia con cero errores de
window. No se declara corregido el motor ni se filtran sus mensajes para obtener
verde. public-functional.mjs comprueba seis recorridos publicados independientes
y cambios de idioma mediante enlaces, con pageerror estricto vacío y sin cambiar
la aplicación. Publicación: producción dpl_7VvmK7kYFyFVYpd67TjRhXd912r6 y staging
dpl_5E3NMB2cKcaS5cugGtiFXnj2FZBH. Los logs fallidos se conservan. El corte del
seguidor de CI fue de red; el resultado final consultado es success para 8f9c3a0.
Ninguna prueba de esta entrega acredita un iPhone físico o pagos deportivos reales.

## 01/11/2026. Simplificación de operación móvil y PWA

Leer primero la sección vigente de RELEASE_READINESS. 6a0b43d publicado en
ambos dominios, CI 41285846511 y puertas propias aprobadas. Doce controles
públicos posteriores aprobados. Sin migración, cambios de
precios, nuevas dependencias, nuevas credenciales ni activación de proveedores.

La cabecera utiliza AppLanguages compacto con nombres completos al abrir; el
resto de usos mantiene ES/EN/PT visibles. AppNavigation conserva el menú por rol
y añade cuenta y cierre de sesión. InstallGuide detecta dispositivo y devuelve
el foco tras elegir otro; el regreso usa safeReturnPath. La clase seleccionada
en Fotos muestra directamente su cámara y separa guardado de asistencia.
PrivateFiles conserva el mismo guardado privado; FileUpload llama Guardar foto
solo a las imágenes de clase. PhotoReminders lleva a Fotos y deja de consultar
mientras ese módulo está abierto.

Comandos vigentes en RELEASE_ACCEPTANCE. Aceptación sobre compilación de
producción local; los Sandbox externos se mantienen separados. El arnés de
fallo de archivos bloquea service workers y comprueba la inyección; la suite PWA
comprueba el worker real. No sustituirlos entre sí. Evidencias antes y después,
fallos iniciales, correcciones y revisión en .local/usability-20261101.

No volver a abrir el piloto facial cerrado ni reutilizar sus permisos. No se
han procesado fotos de personas en esta revisión. Las firmas y la activación
de Mislata siguen requiriendo su propio alcance y controles. Aimos intacto.

## 01/11/2026. Regresión operativa sobre servidor compilado

457d4c2 publicado en ambos dominios, CI 41279511458 y ambas puertas propias
aprobadas. Producción dpl_AtNuH9QrFAxd2AjYcBjToBEniPmf; staging
dpl_BhDXwoHYQcSKXMjZa8LVG1vHgBa6. Doce controles públicos posteriores
aprobados y ejecutor facial de producción autenticado cerrado. Sin migración.

Leer primero RELEASE_READINESS. La nueva revisión conserva precios, permisos,
integraciones y migración 102. Corrección de estado Square y arnés reproducible
para publicación. npm run test:release compila antes de ejecutar sesenta casos
con Supabase local, Chrome y WebKit. No usar la configuración de pasarelas
desactivadas para las ampliaciones externas de Stripe. Los comandos separados
están en RELEASE_ACCEPTANCE. Las pruebas compiladas pasan los sesenta casos;
los fallos anteriores del servidor de desarrollo se conservan y distinguen.
Las pasadas finales de pagos tienen 26 casos SaaS y cuatro de configuración
de cuotas aprobados. Ampliaciones en Stripe Sandbox externo; conexiones Square
simuladas en esta pasada. No equivalen a pruebas de cobros reales.

Se han clasificado 72 eventos Sandbox exclusivamente locales que habían llegado
a staging sin etiqueta de instalación. La prueba cruza el evento real de Stripe,
operación local y ausencia de cuenta/operación correspondiente en staging.
No repetir la clasificación en bloque ni ocultar eventos desconocidos. La fixture
de ampliación ahora etiqueta local y verifica esa marca en la factura.
Evidencia privada en .local/release-completion-20261101. Sin cobros reales.

El secreto existente de Square Production está en .env.square-live.local, junto
con cifrado independiente y contexto exacto. No repetir su creación o copiar el
token personal del vendedor. No está en Vercel y no existe webhook Production.
Las claves de AWS tampoco se instalan en esta revisión. Firmas posteriores
permitidas con el motor apagado; el piloto privado cerrado no se reutiliza.
La publicación efectiva y sus comprobaciones se registran en RELEASE_READINESS.

## 01/11/2026. Preparación de Mislata publicada

Leer primero RELEASE_READINESS y RECOGNITION_PRODUCTION_PREPARATION. Cambios
publicados de configuración, auditoría de solo lectura, etiquetas AWS y regresiones.
Sin migración nueva. El propietario indica que los alumnos firmarán después:
no pedir firmas para terminar el código ni inventar permisos para abrir el motor.

La clave gymindex-rekognition-production ya está creada, autorizada, ignorada y
verificada. No volver a generarla ni instalarla en Vercel sin la apertura de uso.
La colección exacta está precreada y vacía; su acceso no se extiende a otras sedes.
No ejecutar save-production-credential.mjs otra vez. La exclusión de uso para
mejora está comprobada aplicada a la cuenta. Los cinco valores R2 del candidato
local se contrastaron con producción sin cambiar Vercel.

El ensayo privado está cerrado. No repetir scripts antiguos de matrícula,
firmas o reconocimiento con esos participantes. .local/production-preparation-20261101
contiene pilot-closed, pilot-finished y production-aws-verified. Los justificantes
se conservan durante el plazo firmado y los originales del propietario no se borran.
No ejecutar inspect.mjs porque sustituye la captura previa del cierre.

Square: retorno https://gymindex.app/api/square/oauth/callback guardado y
confirmado visualmente. Copia autorizada del secreto existente a
.env.square-live.local completada mediante transferencia cifrada. Candidato
local con contexto exacto y cifrado separado, sin instalación en Vercel. El
webhook Production todavía no existe. No usar el token personal del vendedor,
habilitar el webhook ni tocar
cuotas actuales. squareLiveRelease.enabled sigue false.

La fiscalidad y facturación se gestionan por el titular, que confirma EUR.
No volver a pedir esa decisión como condición para este trabajo técnico.
No se afirma cumplimiento jurídico universal ni se alteran los contratos.

Puerta local completa actual aprobada: 129 unitarias, 128 DB, tipos, lint y build.
Regresión actual de cuatro recorridos de firma/entrada y seis de documentos
PT/BR/GE en Chrome/WebKit aprobada, incluida la proporción real del PNG y ausencia
del aviso de dimensiones. El recorrido básico de documentos tuvo catorce casos
aprobados y dos cámaras omitidas por alcance del arnés. Errores de selección de
pruebas conservados; los casos finales sí se ejecutaron. Un primer cierre del
ensayo chocó con la FK de attendance_access_checks y se revirtió por completo;
se corrigió el orden y se verificó el cierre final. No repetir la limpieza.

f069614 publicado en gymindex.app y staging.gymindex.app. CI 41272382277 y puertas propias del mismo SHA aprobadas.
gymindex: dpl_F4qieu4TsAoB5rfjZFgdi5TGor4m. gymindex-staging: dpl_G22n6YnP1mDH6uVN2JGPkuvczVyw. Doce controles públicos móviles posteriores aprobados. .local/production-preparation-20261101
contiene release.mjs y smoke-release.mjs, ambos sujetos a la versión guardada.
No confundir la configuración candidata preparada con una autorización de uso.

## 01/11/2026. Contratación internacional verificada

fbb329e publicado en gymindex.app y staging.gymindex.app. CI 41252267267 y las
puertas propias aprobadas para ese mismo código. Migración 102 aplicada en ambos
entornos con veinte grupos de registros conservados.

Alta en doce países y zonas locales editables. Se añaden los seis países pedidos
y también Italia y Países Bajos, conservando los anteriores. Precio en EUR de
49/29 al mes y 490/290 al año. Condiciones, privacidad y encargo con versión
2026-10-31, archivo íntegro 2026-10-19 y notas nacionales en sus idiomas.

Corregidos el aviso fijo de 14 días, que ahora usa las fechas de cada cuenta, y
el selector de titular que caía en ES para países ausentes. La disponibilidad
de Square conserva sus controles. Pruebas de cambio de mes corregidas para
Madrid y Dublín, con los importes y condiciones exigidos preservados.

122 unitarias, 128 DB, tipos, lint y build aprobados. 26 recorridos reproducibles
Chrome/WebKit y cuatro regresiones ampliadas aprobados. 104 comprobaciones
públicas sobre la versión publicada, con WebKit a 320 px. Dos altas alojadas
de Francia y Georgia comprueban país del titular, plazo de 30 días y apertura
de Stripe Sandbox. Sesiones expiradas y fixtures retiradas.

La prueba externa alcanza Checkout. El cobro completo por mercado, la fiscalidad
y facturación, revisión jurídica nacional y traducción integral quedan pendientes.
La aplicación, correos y contrato completo conservan ES/EN/PT. La biometría y
los cobros deportivos mantienen su alcance autorizado. Detalle por recorrido
en RELEASE_READINESS.md y fuentes y decisiones en INTERNATIONAL_REVIEW.md.

### Evidencia y reanudación

Ejecutar npm run test:international con Supabase local preparado. El servidor de
la suite utiliza datos legales ficticios, correo local y una configuración
Stripe ficticia para mostrar la interfaz. La integración externa se verifica
separadamente. Ocho academias ficticias abrieron Checkout mediante la API real
de Stripe Sandbox y Auth/base locales. Los dos recorridos finales alojados usan
la aplicación publicada, Auth de staging y la API Sandbox real. Se expiran las
sesiones y se elimina el cliente de prueba. No se completa una compra en esta
entrega. Las cuentas, sedes y titulares sintéticos finales se retiraron con
comprobación de identidad y alcance.

62afaa2 publicó la ampliación inicial. La captura alojada descubrió el aviso fijo
de 14 días y e009f89 añadió su cálculo y el guion reproducible. 901bb72 corrigió
el selector del titular, pero su publicación quedó bloqueada al cambiar de mes.
La prueba Square ledger contaba una cuota de hoy como vencida y Billing cycle
usaba el mes del servidor para una sede de Dublín. Se reprodujeron y corrigieron
las fechas ficticias, manteniendo 48000 para cuatro cuotas vencidas y comprobando
36000 si una vence hoy. Las 128 pruebas DB pasan. El build conocido como inválido
de staging se canceló conservando el alias activo.

La primera pasada de navegador tuvo ocho fallos por configuración local ausente,
un selector ambiguo y una interacción temprana en Ajustes. Se corrigieron y se
repitieron todos los casos. La revisión publicada final registra cero errores
de página y cero avisos de hidratación en los dos recorridos privados. Las
navegaciones públicas esperan la finalización de cada carga para evitar cancelar
precargas de WebKit. Se conservan los errores iniciales como evidencia. La
primera limpieza de fixtures respetó una FK y falló, se corrigió el orden y
se verificó su retirada.

Artefactos privados en .local/international-20261031. release.local.json vincula
SHA, CI, despliegues y alias. main/stage-migration-verified.local.json registran
los veinte grupos preservados. hosted-onboarding.json y published-browser-*.json
contienen los resultados publicados. Las capturas incluyen el aviso anterior
y el corregido. El iPhone físico queda pendiente.

## 31/10/2026. Alta con invitación y Mis asistencias

Implementación sobre bfe9d29. Migración 101 añade create_student_with_invitation
y student_attendance. La primera llama a las reglas existentes de alta e
invitación, confirma ambas juntas y reutiliza el resultado ante reintentos.
Una ficha ya creada no se sobrescribe en la repetición. El correo queda en el
outbox transaccional y el servidor intenta su entrega después del commit.

student_attendance es una proyección limitada a vínculos del propio auth.uid,
con sesión verificada y edad comprobadas. No acepta un usuario o alumno objetivo.
Solo devuelve clase, fecha, sede, academia y presencia registrada. Pagina de 30
en 30 y conserva el filtro de academia. El alumno ve registros mientras conserve
el vínculo; retirar el vínculo o corregir la edad retira el acceso. El historial
personal de cinturones conserva sus reglas y no se amplía con esta proyección.

La interfaz usa los componentes actuales y la marca. Nuevo acceso Mis asistencias
en el portal y Soy alumno en la elección de acceso. El alta conserva campos al
fallar y exige fecha de nacimiento al incluir correo. El guardado sin correo
sigue disponible para el resto de alumnos.

Pruebas nuevas en tests/db/student-onboarding-attendance.test.ts y
tests/integration/student-enrollment-attendance.spec.ts. Cuatro recorridos nuevos
aprobados en Chrome y WebKit móvil. Los primeros fallos fueron dos selectores
del guion: estado ambiguo y deporte obligatorio sin seleccionar. Se corrigieron
conservando las comprobaciones de fallo, datos retenidos y una sola invitación.

Evidencia privada y configuración local en .local/student-portal-20261031.
Migración 101 aplicada en ambos entornos con copia previa de definiciones, comparación
de diecinueve grupos y permisos anónimos denegados. No repetir migrate.mjs.
Regresión de 24 casos aprobada. Dos recorridos finales de dos academias y seis
repeticiones de recuperación también aprobados. Un fallo real en WebKit al
vaciar el correo después de validar se corrigió retirando el control de su valor
y leyendo input para la etiqueta del botón. Se comprobó con la misma aserción
que había fallado. La vista vacía de una academia desvinculada ofrece volver a
todas las asistencias. verify-release.log confirma puerta completa con 120
unitarias, 126 DB, tipos, lint y build. Versión 5865ecd publicada en producción,
CI 41242721211 y puerta propia aprobadas. Doce controles públicos Chrome/WebKit,
ES/EN/PT a 320 px, aprobados; capturas published revisadas.

Publicación y comprobación terminadas: producción dpl_9uJcWKfiNLJRrtk74piJqCmwHnWK
y staging dpl_8njJPjC7dvcTg69bASUQYMR7BjkJ en READY, alias correctos y puertas
propias aprobadas para el mismo SHA. release.local.json conserva la prueba.
hosted-verify.mjs pasó en Chrome y WebKit móvil. Cada cuenta personal vinculó
dos fichas de academias con responsables distintos, vio sus clases, filtró y
perdió la consulta del origen desvinculado. Cero errores de página y sin
desbordamiento a 320 px. Capturas hosted-attendance revisadas.

El guion cerró esas áreas y retiró sus fichas y clases, comprobando la ausencia
en base de datos. Los mensajes ficticios quedaron cancelados y sin payload.
La academia adicional y los accesos ficticios quedan identificados en el archivo
local ignorado de la fixture, para futuras comprobaciones controladas. La entrega
externa a un buzón no se ha repetido: el transporte de correo probado es local.
public-check.mjs pasó contra producción sin abrir fichas reales. Se conservan
hosted-verified.local.json, public-verified.local.json y los logs de fallos.

No repetir ninguna migración ni el reinicio de la cuenta del encargo anterior.
El iPhone físico sigue siendo una validación humana separada. No se amplía la
preparación del piloto facial o de los cobros deportivos con esta entrega.

## 30/10/2026. Alumnos, grados, ordenación y sedes

Encargo actual implementado sobre 405e850. Puerta local completa aprobada y
migración 100 aplicada en ambos entornos, con copia de la definición anterior y
comparación transaccional de trece grupos de datos. Runtime 12a6d15 publicado y
comprobado en ambos dominios. No se
han modificado registros reales. La cuenta gratuita del encargo
anterior se conserva; no ejecutar de nuevo su reinicio.

Cambios principales: BeltFields permite grados iniciales con validación y vista
previa. save_student_details registra una única situación inicial, sin simular un
ascenso desde cero. student_directory ordena el conjunto filtrado antes de paginar
y conserva RLS. Las cabeceras de escritorio alternan sentido y exponen aria-sort;
el selector es solo móvil. Next Form evita la recarga del documento al buscar y
mantiene el borrador. La página vacía tras una eliminación conserva los filtros.

remove_student_discipline retira la práctica actual, conserva historia y permite
recuperarla. No cambia contratos. delete_student verifica ámbito y nombre actual,
conserva el archivo personal independiente y rechaza historias financieras,
permisos firmados o referencias faciales que no hayan terminado su borrado. La
foto se marca para el limpiador existente; no es prueba nueva de borrado físico
R2. Persona encargada es texto opcional de la sede, sin potestades adicionales.
El editor de sede delega límites y permisos a save_location y no altera Stripe.

Pruebas locales dirigidas y capturas en .local/student-management-20261030.
browser-final.log: 26 recorridos aprobados en Chrome y WebKit. Cuatro casos
posteriores comprueban grados iniciales superiores, mínimos de Personalizado,
cabecera Nombre en ambos sentidos y página vacía. webkit-sort-isolated.log:
nueve repeticiones aprobadas de búsqueda, borrador y cancelación de recordatorios.
La prueba general detectó una expectativa antigua de columnas en upgrade-v4;
ahora exige responsable vacío antes de comparar todos los campos anteriores.
No se eliminan comprobaciones financieras ni pruebas de fallos de red.

Comandos: node scripts/local-v3.mjs verify --payments-disabled y, para navegador,
node scripts/local-v3.mjs script --payments-disabled
node_modules/@playwright/test/cli.js test --config
.local/student-management-20261030/qa.config.ts. La configuración local concreta
y los filtros usados se conservan con los logs. No ejecutar las suites alojadas
contra producción ni reutilizar fotos o permisos de participantes del piloto.

verify-release.log confirma 120 unitarias, 124 pruebas de base de datos, tipos,
lint y compilación. Los ensayos de migración mantienen íntegros los datos previos.
No repetir migrate.mjs en ninguno de los entornos.

Publicación terminada: CI 40994799377 aprobada; producción
dpl_Dc82NrLcDFFj4CAZcBmpEfS8ofnR y staging dpl_viumLf3zSEq3xAKpwzrfpg8njvGW
en READY, alias correctos y puertas propias aprobadas para 12a6d15.
release.local.json conserva el SHA completo. hosted-check.mjs pasó con Chrome y
WebKit móvil: alta azul con dos grados y una entrada inicial, retirada y
recuperación del deporte, ordenación y vuelta, borrado confirmado y contacto de
sede. Se eliminaron las altas ficticias y se restauró el contacto. Capturas
hosted-delete revisadas, sin desbordamientos. Login de producción responde 200.

Se conservan también los fallos del guion alojado: una etiqueta de correo
coincidía con dos formularios y se acotó al visible. La recarga completa forzada
después de borrar cancelaba precargas de Next y WebKit las notificaba como
errores de acceso. El guion final recorre el menú real y mantiene la aserción de
cero errores, sin filtrarlos. No se ha cambiado la precarga ni se ha añadido un
control global para ocultar errores.

No repetir pruebas alojadas contra producción ni usar alumnos reales. No hubo
correos, cobros ni biometría. El iPhone físico sigue siendo una validación humana
distinta; tampoco se repitió el borrado físico R2 de una foto en esta entrega.
Los pendientes del piloto facial y Square de las secciones anteriores se conservan.

## 30/10/2026. Cuenta reiniciada con acceso gratuito sin caducidad

Operación solicitada y confirmada por el propietario, ejecutada en producción.
Se mantienen Auth y el permiso gratuito asociado a su UUID. Se retiran el equipo,
dos sedes, 60 clases y tres registros de archivos; las seis claves de subida y
archivo final están ausentes en R2. Solo una imagen seguía físicamente presente.
No había alumnos, contratos, pagos, firmas ni referencias faciales en ese equipo.
Identidad y contraseña iguales, ninguna membresía ni incorporación pendiente,
55 tablas sin datos del equipo y las demás academias sin cambios.

No recrear el equipo ni solicitar otra contraseña. El titular debe iniciar sesión
normalmente y configurar equipo y sedes. La migración 202610300099 concede a los
equipos creados por identidades autorizadas un pilot_ends_at infinito, aceptado
también por el control de escritura del servidor. La interfaz ES/EN/PT muestra
gratuidad y el servidor bloquea saas_checkout para ese equipo. No modifica las
reglas de uso, el límite de sedes ni las integraciones pendientes.

Pruebas: node scripts/local-v3.mjs verify --payments-disabled, con 120 unitarias,
119 de base de datos, tipos, lint y build aprobados. Recorrido adicional:
node scripts/local-v3.mjs script --payments-disabled
node_modules/@playwright/test/cli.js test --config
.local/account-reset-20261030/qa.config.ts. Seis casos aprobados en Chrome y
WebKit móvil, con Auth local real y datos ficticios. No es un iPhone físico.

Versión 58eead3. CI 40979724412 y puerta propia de producción aprobadas, alias
gymindex.app comprobado. Staging está terminando el mismo despliegue. Migración
99 aplicada en ambos proyectos sin alterar sus datos existentes. La concesión
individual se creó solo en producción, al ejecutar el reinicio solicitado.

Evidencia privada en .local/account-reset-20261030: dry-run.local.json,
files-deleted.local.json, reset-committed.local.json, reset-verified.local.json,
release.local.json y capturas complimentary-*.png. El ensayo inicial se revirtió.
El control posterior independiente confirmó el resultado real. La copia temporal
cifrada y su clave se eliminan después de comprobarlo; no conservar exportaciones
de las filas retiradas. Las copias históricas del proveedor siguen su retención.
No ejecutar otra vez los scripts destructivos ni conceder acceso a más cuentas.
Se mantienen los pendientes faciales y de Square de la entrega anterior.

## 29/10/2026. Aceptación del lote facial

El propietario confirma desde iPhone tres desconocidos asignados y una ausencia.
acceptance.mjs verifica contra la base de staging y las posiciones del TXT:
cinco propuestas correctas, tres desconocidos, ocho asignaciones y asistencias
reviewed, sin duplicados ni asignación a la referencia ausente. Un trabajo en un
intento, nueve operaciones y cupo cero. Informes privados en el directorio
.local/facial-preparation-20261029. No es observación directa del dispositivo.

No ejecutar de nuevo ni ampliar cuotas. Quedan el cierre contractual del lote,
el borrado verificado AWS/R2 y la retirada de registros de prueba, conservando
justificantes durante el mes posterior. No se ha realizado ese cierre al responder
a la consulta de estado. Reconocimiento de producción bloqueado en config.ts y
Square real en square-environment.ts. No activar servicios ni hacer cargos.
Stripe --live se releyó sin mutaciones: todos los controles disponibles pasan;
verification_current no está expuesto. No cambiar el comprobador para ocultarlo.

## 29/10/2026. Preparación alojada del lote facial

Encargo completado en su alcance de preparación. Nueve permisos adultos vigentes,
diez justificantes contando el original retirado, seis fotos de referencia y
seis vectores ready de una sola colección de staging en eu-central-1. Doce
operaciones consumidas; ListFaces confirma correspondencia exacta. Tres personas
con permiso no se indexan. Firmas, huellas y plazos intactos desde el inicio.

Una sesión puntual y su segunda foto están guardadas. Cero comparaciones y
asistencias. Cupo de nueve operaciones, umbral 99 y caducidad del cupo y archivos
el 01/11/2026 a las 21:15, Madrid. No rellenar el cupo automáticamente. El contador
local incluye conservadoramente las nueve operaciones reservadas; no es factura.

Evidencia en .local/facial-preparation-20261029. ready.local.json contiene la clase
y el objeto; prepared.local.json vincula códigos del TXT con fichas actuales.
No usar los UUID ficticios de 20/10. No repetir provision.mjs ni ready.mjs.
audit.mjs y state.mjs son consultas de solo lectura. Comprobaciones: prepare,
provision, verify-aws, state y ready. Pruebas ejecutadas:
node --experimental-strip-types --test tests/rekognition.test.ts
tests/db/recognition.test.ts tests/db/face-preparation.test.ts. Diecinueve aprobadas.
Vistas 390/320 px con imagen cargada, sin desbordamiento ni errores de consola.
Producción facial cerrada y salud alojada sin avisos en ambos entornos.
check-isolation.mjs confirma RLS de archivos, referencias y permisos contra otra
academia ficticia, lista facial denegada y foto anónima con 401.

Pendiente: comparación y revisión desde el iPhone. Cinco coincidencias y tres
desconocidos son objetivos, todavía no resultados alojados. Después, cerrar los
permisos del lote y verificar borrado AWS/R2 y retirada de asistencias de prueba.
No renovar firmas ni modificar nombres o fechas por inferencia. Límites de
identificación de varios justificantes en RELEASE_READINESS. No cambia el runtime
publicado fadd978 ni las migraciones. No activar biometría de producción.

## 29/10/2026. Anexo remoto del piloto

Encargo vigente: adaptar el documento del piloto a firma por correo, conservar las
nueve firmas existentes, probar con datos ficticios y publicar. El propietario
ha autorizado esta adaptación. No sustituir el documento principal: hacerlo cerraría
los permisos actuales por el diseño de publish_biometric_policy_v3.

Migración 98 añade un anexo inmutable por política y enable_biometric_remote_signing,
con assert_access settings, revisión expresa, bloqueo de organización y reintento
idéntico. No reescribe términos, plazos ni firmas. Nuevas solicitudes congelan el
anexo en snapshot. PDF remoto incluye el anexo; copias presenciales anteriores no.
El editor se reinicia al confirmar el anexo para no guardar después una casilla
remota desactualizada. Exportación incluye anexo, fecha y responsable de aprobación.

Evidencia privada: .local/remote-pilot-20261029. pilot-before.local.json conserva
identificadores, fechas y huellas previas. Auditoría de las nueve fichas: ocho sin
fecha de nacimiento y una menor con firmante tutor. No corregir edades por inferencia.
El piloto aprobado es solo adulto; excluir la ficha menor del ensayo facial.
No se han analizado fotos ni creado referencias. No enviar invitaciones reales.

Comandos: node scripts/local-v3.mjs verify --payments-disabled;
node --experimental-strip-types --test tests/consent-pdf.test.ts tests/db/remote-consent.test.ts;
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js
test --config playwright.consent.config.ts tests/integration/remote-consent.spec.ts.
Resultados finales y estado alojado registrados a continuación.

Publicado fadd978 en gymindex.app y staging.gymindex.app.
CI 40921995663 y las dos puertas propias del mismo commit aprobadas.
Migración 98 aplicada con copia y verificación en ambos proyectos. Resend aceptó
un correo real de prueba, llegó a INBOX y el webhook confirmó delivered. Gmail
confirmó SPF, DKIM y DMARC. Desde ese enlace en d63db9e,
WebKit a 320 px completó lectura del PDF, firma ficticia larga, recuperación tras
desconexión, revisión, descarga y retirada. Cero errores de página y sin desbordamiento.
La identidad fue simulada: no es validación de ninguna persona real. La versión
final añade únicamente la corrección del aviso para dirigir al anexo en ES/EN/PT,
sin cambiar firma, correo, PDF ni retirada. Se revisó el diff y pasó tipos y lint.
El ensayo se retomó tras corregir selectores adulto/tutor y observaciones de tablas
protegidas del arnés. Los errores están conservados; no se rebajaron permisos.

Anexo del piloto habilitado mediante la sesión de su propietario. Las nueve firmas
conservan identificador, fecha, huella, política y plazos; versión principal 1 y texto
base intactos. Cero nuevas solicitudes a participantes, referencias y sedes habilitadas.
El anexo no exige repetir firmas. Ocho fichas no tienen fecha de nacimiento y una
figura como menor con firma de tutor. Completar o cambiar nacimiento revoca el permiso
por diseño; no editarlo automáticamente. Revisar la ficha menor antes de un piloto
limitado a adultos. Safari/PWA físico y el reconocimiento con fotos siguen pendientes.

Evidencia: .local/remote-pilot-20261029, incluidos hosted-result.json,
pilot-after.local.json, migration, health, published-main-smoke y published-stage-smoke.
Despliegues: dpl_6XstKHzVAtpwJpoTNKZFfK36SscC y dpl_EBtrgfmeQPEsa4VeYJTxGpHpDumK.

## 29/10/2026. Reparación de firma, correo y portal

Raíz reproducida: PNG del navegador de 52.158 caracteres excedía los 22.000
admitidos. No faltaba el trazo. Normalización sin pérdida y límites coherentes
en servidor, ruta pública y DB. Migración 97 ya aplicada en ambos proyectos con
copia de DDL, huellas de evidencia y ACL verificadas. No volver a aplicarla.
La firma remota sigue requiriendo documento autorizado para esa modalidad y
comprobación posterior del responsable, también para tutores. No modificar el
documento del equipo privado sin su revisión. Ninguna firma auténtica simulada.

Evidencia ignorada: .local/consent-usability-20261029. Comandos:
- node scripts/local-v3.mjs verify --payments-disabled: 117 unitarias, 116 DB,
  tipos, lint y build aprobados.
- playwright.consent.config.ts con consent-usability, biometric-consent y
  student-photos: 23 aprobados, una cámara WebKit omitida.
- remote-consent.spec.ts en las tres configuraciones: seis aprobados, recepción
  en buzón local y firma sin cuenta administrativa.
- Playwright CLI: capturas cli-fields, cli-signature, cli-email y retirada.
- Repetición con build: seis casos aprobados en Chrome y WebKit, incluyendo
  firma larga, acceso personal y recepción del documento por correo local.
Publicado 3c3c2d8 en gymindex.app y staging.gymindex.app. CI 40884249744
y las dos puertas de publicación aprobadas para el mismo commit. Comprobación
alojada en staging con WebKit a 320 px: firma de 64294 caracteres,
guardado único, PDF descargado y retirada persistida; sin errores de ejecución.
Entrada Alumno, ES/EN/PT, PWA y acceso privado comprobados en ambos dominios con
Chrome y WebKit. Sin análisis AWS, cargos ni correos nuevos a participantes.
Despliegue producción dpl_aPLk9NTor8fhnnAqb1qb3NJjjipd;
staging dpl_8niX2A71J39ANPFTFupzCyhj4fwj.
Logs release, build-browser, hosted-consent-result, published-main-smoke y
published-stage-smoke en la carpeta de evidencias del bloque. Un error EACCES
transitorio al consultar Vercel desapareció en el siguiente intento; no se
cambiaron DNS ni permisos. WebKit emitió 3 avisos de CSS precargado
en staging publicado. No son exclusivos de desarrollo: el recorrido pasó, pero
su impacto en rendimiento queda sin medir. Falta la repetición física en iPhone.
Docker recuperado del mismo socket obsoleto después del apagado, conservando
las carpetas de sockets con sufijo preserved-20261029-afternoon. No resetear datos.

## 29/10/2026. Revisión facial y pruebas móviles

Versión c9661de publicada y comprobada en producción y staging, CI 40794987410
y las dos puertas propias aprobadas. Sin migraciones nuevas;
96 sigue instalada en ambos proyectos. No repetir pagos, análisis AWS ni firmas.
Los nueve participantes reales permanecen fuera de estas pruebas sintéticas.

Cambios: face-review.tsx exige la foto cargada antes de confirmar y permite
recargarla conservando decisiones; vistas cercanas en canvas reutilizan la
imagen en memoria, sin almacenar recortes ni descargarla por cada cara.
recognition-page.tsx pagina cinco trabajos y no consulta candidatos terminados;
1.202 resultados sintéticos no se truncan. El enlace directo evita el editor
legal y valida el trabajo dentro de la organización. actions.ts traduce errores
concretos sin mostrar detalles internos ni alterar permisos.

Comandos y resultados, `.local/facial-review-20261029`:

- `node scripts/local-v3.mjs verify --payments-disabled`: release.log,
  116 unitarias, 115 DB, tipos, lint y build aprobados.
- `node --experimental-strip-types --test tests/rekognition.test.ts
  tests/consent-signature.test.ts tests/consent-pdf.test.ts`: 22 aprobados,
  proveedor simulado. database-targeted.log contiene 26 pruebas dirigidas DB.
- `node scripts/local-v3.mjs script --experimental-strip-types --test
  tests/integration/recognition-concurrency.test.ts
  tests/integration/consent-concurrency.test.ts`: dos aprobados con conexiones
  concurrentes a PostgreSQL local.
- `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test
  --config .local/facial-review-20261029/playwright.config.mjs`: primera matriz
  37 aprobados, tres fallos de comprobación y dos omisiones de cámara. Corrección
  documentada en RELEASE_READINESS; mobile-retry.log, cuatro aprobados.
  Cuarenta casos móviles distintos aprobados. No borrar los fallos originales.
- Con servidor `node scripts/local-v3.mjs start --payments-disabled`, seis
  repeticiones de imagen ausente, permiso retirado y firma alemana aprobadas en
  build-browser.log. Cámara sintética en playwright.consent.config.ts,
  consent-desktop, un caso aprobado.
- Con PWA_BASE_URL=http://127.0.0.1:3001 y playwright.pwa.config.ts: 32 aprobados,
  uno omitido porque el teclado virtual no corresponde a escritorio. CLI real
  inspeccionado a 1440 y 320 px, selección y guardado, cero errores de consola.
- Detector Impeccable ejecutado una vez: 42 avisos de CSS previo y uno por la
  explicación a 14 px, conservada para legibilidad y coherencia con el documento
  existente. Sin avisos de componentes. Capturas ES/EN/PT y CLI revisadas.

Docker se recuperó sin borrar volúmenes: detenido el motor, se conservaron las
dos carpetas de sockets como run.preserved-20261029 y
docker-secrets-engine.preserved-20261029. Motor 29.7.2 y Supabase local sanos.
No volver a aplicar esta reparación si el motor funciona.

Prueba alojada completada con identidad, academia, dos alumnos e imagen lisa
ficticios, separada del equipo privado real. El usuario sintético antiguo ya
no tenía prueba gratuita; se respetó el rechazo y no se amplió su plazo.
El primer aprovisionamiento omitía reviewed_at en la configuración ficticia y
fue rechazado, sin llamadas AWS. Se corrigió solo el fixture y se prepararon
dos candidatos. hosted-review.mjs browser y cleanup aprobados: Auth/R2 reales,
WebKit a 320 px, dos vistas cercanas, recuperación de búsqueda y guardado tras
respuesta perdida, dos asistencias persistentes sin duplicados, cero errores.
Permisos ficticios retirados, fixture cerrado y archivo ausente físicamente en
R2. Sedes y cupos de análisis siguen en cero. No repetir este fixture ya cerrado.
Los nueve participantes mantienen cero permisos concedidos, fotos listas y
referencias activas, comprobado por consulta agregada de solo lectura.
Doce controles públicos móviles ES/EN/PT y PWA aprobados en ambos dominios. Captura
hosted-review-portraits-iphone inspeccionada; es una imagen lisa sin personas.
El token Vercel caducado se renovó con el CLI 64.4.0 ya instalado, usando
`.local/vercel-auth`, sin cambiar cuenta, permisos o servicios.
`npm audit --omit=dev`: cero vulnerabilidades conocidas.

Despliegues: producción dpl_6kZgjCEzPJ2zdg7GtxCP5TDJVNHe, staging
dpl_4CtNDYmSzMQU2bo7SDFdhsoeDhBZ. Ambos aliases contrastados con c9661de y
sus logs contienen la aprobación de la puerta propia. Salud posterior en ambos
entornos: cuatro tareas sin avisos, pendientes ni fallos; sedes y cupos faciales
cero. La ruta Square real sigue cerrada. Servidor local y navegador CLI detenidos.
El documento RELEASE_ACCEPTANCE incluye el guion físico y acceso del propietario.
No repetir pruebas ya aprobadas ni declarar completadas firmas, iPhone físico,
precisión facial con fotos nuevas o cobros externos que siguen pendientes.

Square: la respuesta /28325/5 no corrige STORE. Evidencia externa estricta
conservada en .local/square-support-20261028/sca-isolated.local.json; tokenización
con error purchaseDetails, cero pagos. No repetirla por rutina ni activar live.

## 28/10/2026. Revisión de fiabilidad publicada

Versión final 1d35127 publicada en producción y staging con CI 40689638213
y ambas puertas propias aprobadas. Incluye las correcciones
funcionales 748e3e1, cuatro pruebas actualizadas en d33e0ad y las herramientas
compatibles fijadas. Migración 96 aplicada
primero en staging y después en producción, tras copias privadas. Huellas de
15 tablas intactas y permisos anon/authenticated denegados. Solo service_role
puede preparar la operación. No repetir la migración ni ningún pago.

Cambios: `prepare_square_card` devuelve si la operación ya terminó; el servidor
impide presentar otra tarjeta para esa operación. La repetición de una respuesta
perdida sigue devolviendo el mismo éxito. Los errores de verificación vuelven
a abrir el envío de código tanto en cambio de tarjeta como en baja. No se
eliminan fuentes con resultado incierto ni se modifican coberturas o deuda.

Verificaciones y evidencia en `.local/reliability-20261028`:

- `node scripts/local-v3.mjs verify --payments-disabled`: release.log, 116
  unitarias, 115 DB, tipos, lint y build aprobados. Repetido después de `npm ci`
  y el ajuste de herramientas: release-compatible-eslint.log también aprobado.
- `node --experimental-strip-types --test tests/db/square-ledger.test.ts`:
  card-complete-red.log reproduce la ausencia del estado completo;
  card-complete-green.log verifica el arreglo y una segunda tarjeta independiente.
- `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test
  --config playwright.private.config.ts --payments-disabled isolation.spec.ts
  recovery.spec.ts registration.spec.ts student-profile-ux.spec.ts
  student-import.spec.ts student-progress.spec.ts student-account.spec.ts
  student-archive.spec.ts timetable.spec.ts inventory.spec.ts
  pilot-readiness.spec.ts file-recovery.spec.ts face-review.spec.ts
  navigation.spec.ts overview.spec.ts email-layout.spec.ts --project private-mobile`:
  private-mobile.log, 38 aprobados. Debe ir `--project` al final para no consumir
  los nombres de archivos como proyectos.
- Mismo ejecutor con `billing-v3.spec.ts --project private-mobile`:
  payer-auth-final.log, dos aprobados. Fallos previos conservados en payer-auth.log
  y payer-auth-green.log. Se precisó el ámbito del selector de alerta y se siguió
  el enlace actual a incidencias; no se retiró la comprobación de deuda o baja.
- Configuración privada `playwright.config.mjs`: payer-browser.log, 22 casos
  Chrome/WebKit aprobados contra build local, SDK y API simulados, ES/EN/PT.
- migration/main y migration/stage: copias, huellas y permisos; health/main y
  health/stage: cuatro tareas sanas, pendientes y fallos cero.
- operations-private.log: dieciséis aprobados y cuatro fallos de pruebas
  antiguas. operations-retry.log y collections-retry.log cierran los cuatro
  tras actualizar rutas/etiquetas y usar el aprovisionamiento local protegido.
  Total de recorridos privados distintos aprobados: sesenta. La configuración
  de cobro Square necesita el servidor `node scripts/local-v3.mjs start`, que
  carga únicamente su configuración Sandbox local. Los demás recorridos usaron
  `--payments-disabled`. Solo se guarda una preferencia contra metadata ficticia;
  no se contratan cuotas ni se envían tarjetas. Servidores locales detenidos.

Revisadas capturas de pagador a 320 px, cinturones, horario, resumen y correo
con nombre largo. Detector Impeccable del componente modificado sin hallazgos.
El servidor de desarrollo registró cierres de streams al navegar; los recorridos
terminaron correctamente. No se presenta ese registro como una consola limpia.
Tres repeticiones con build de producción aprobaron navegación Chrome/WebKit
y cinturones sin reproducir los avisos. Evidencias production-private.log y
production-server.log. dependency-audit.json: cero vulnerabilidades conocidas
en dependencias de producción; no es una garantía de seguridad futura.

La advertencia de dependencias de Vercel corresponde al complemento React,
que no admite ESLint 10. Se fija ESLint 9.39.5 sin cambiar reglas ni paquetes
de producción. `npm ci`, el árbol de dependencias y `npm audit` terminan sin
errores ni vulnerabilidades conocidas. ESLint 9 está fuera de mantenimiento;
seguir la limitación documentada en RELEASE_READINESS. No se ha demostrado
que la advertencia anterior causase la demora del despliegue.

Pendientes humanos: el iPhone físico y el cambio de tarjeta con código de
correo real siguen pendientes. Las firmas del piloto facial y el alcance de
vendedor real siguen siendo requisitos antes de habilitar esas funciones.

Publicación verificada: CI 40689638213; producción
dpl_52taMacAHFwx777w1dyzwwsrvwHx y staging dpl_6UikWGbuVFL6BKKNkP2CwxVuiKrW.
Ambos aliases sirven 1d35127 y cada despliegue aprobó su propia puerta.
Doce comprobaciones públicas móviles Chrome/WebKit, ES/EN/PT, PWA, rechazo
de origen ajeno y acceso privado aprobadas. Capturas de acceso móvil revisadas.
Evidencias published-main-smoke.json y published-stage-smoke.json; no acreditan
una sesión privada de producción ni un iPhone físico.
La migración 96 ya está aplicada; no volver a ejecutarla. No se realizaron
cargos ni procesamiento facial externo en esta revisión.

## 27/10/2026. Cierre de publicación del bloque Square

Runtime vigente ff57543, CI 40520816272 aprobada. Producción
dpl_2rbxDhkhFFka6UDKDnJX5EXVNVgG y staging
dpl_97LFqnd7awzra385Y3QVcQMzxy1A READY, ambas puertas propias aprobadas.
Migración 95 instalada y verificada previamente en ambos proyectos. No repetir
pagos ni aplicación de migraciones. Las secciones inferiores conservan el historial.

Evidencia adicional en .local/square-independent-20261027:

- smoke-release main y stage: doce controles públicos móviles ES/EN/PT, Chrome
  y WebKit, PWA, redirección privada y origen ajeno aprobados. Captura móvil de
  producción revisada. Webhook sin firma: 503 cerrado en producción y 400 en staging.
- verify-context: respuesta real environment=sandbox, intención STORE y SDK
  correspondiente renderizado; cero envíos financieros. Se reutiliza el intento
  ficticio de desafío cancelado, sin guardar tarjeta.
- cancellations-final.log y cancellation-evidence: tres contratos ficticios nuevos,
  una suscripción, cuota y pago por contrato, PAID/COMPLETED 10500. Primera fase
  10500 una vez, después 7500. Cobertura y baja coinciden el 27/11 en Madrid y
  Dublín, renews=false y cancellation_sync_pending=false. Bajas solicitadas por
  la RPC normal del propietario ficticio y conciliadas por los ejecutores alojados.
  El primer guion esperaba state=covered; el contrato de payer_offer devuelve
  cancellation cuando existe aviso, conservando coverage_end. Expectativa
  corregida tras contrastar SQL e interfaz, añadiendo contrato activo y can_pay=false.
  Se conserva el fallo inicial. No demuestra una renovación mensual futura.
- management-delivery: correo real recibido, remitente gymindex, SPF/DKIM/DMARC
  correctos. El conector oculta el código de un solo uso. manage-real-mail agotó
  cuatro minutos con solo open y code, sin verificar identidad ni cambiar tarjeta.
  management-failure conserva ese bloqueo. La baja del tercer contrato se hizo
  después con el propietario ficticio, por separado de ese recorrido incompleto.
- Salud posterior: ninguna de las cuatro tareas requiere atención en ninguno de
  los proyectos. Staging conserva un trabajo pendiente normal, sin fallos.

Pruebas ya aprobadas sobre el mismo runtime: 116 unitarias, 115 DB, tipos, lint,
build y 16 casos móviles con SDK y API simulados. Capturas del rechazo y recuperación
a 320 px revisadas. Se conserva el fallo estricto del simulador STORE y la evidencia
del recurso antiguo cuyo calendario difiere. Las correcciones propias no alteran
sus fechas ni fuerzan éxito. Falta la entrada humana del código para completar
el cambio de tarjeta alojado y Safari físico. Sigue cerrado el cobro deportivo real.

## 27/10/2026. Continuación del mismo rechazo en cambio de tarjeta

dd1e90d está publicado: CI 40515242457, producción
dpl_t4XijQztUbne1V23Q3C4uxhRuS7V y staging dpl_BZNT4Lg1mGyND4xdLhQxeyPFqpuA,
puertas propias aprobadas. Contrataciones reales de Sandbox desde el navegador
en Madrid y Dublín: factura PAID, pago COMPLETED 10500, dos fases de 10500 por
un período y 7500 después; una suscripción, cuota y pago por contrato. Padre
ficticio compartido sin mezclar referencias. Los avisos se conciliaron alojados.
El caso WebKit se detuvo inicialmente por una expectativa de texto de error
exclusiva de Chrome. La respuesta bancaria y los importes se verificaron aparte;
el TypeError de Square permanece registrado con su redacción de WebKit.

La fila aplazada se cerró mediante la RPC normal de retirada y auditoría acotada,
tras comprobar cero tarjetas y suscripciones en Square y cero cuotas locales.
Se conservó el error original y sus reintentos; no se reclasifica SOURCE_USED en
general. El ensayo posterior desde WebKit confirma que la corrección publicada
retira un nuevo rechazo automáticamente. Ambos intentos sin cobro.

Hallazgo adicional de la misma familia: updateSquareCard retenía fuente y lease
después del rechazo. Migración 95 añade una generación privada por operación y
reject_square_card, solo para service_role. Se exige lease vigente, ausencia de
tarjeta guardada y operación incompleta. Solo ese rechazo cambia la clave y
borra la fuente; los errores inciertos conservan clave, fuente y tarjeta parcial.
El campo operation mantiene su UUID anterior; card_operation es adicional y
su generación cero conserva la clave existente. La tarjeta contratada cambia
solo tras respuesta confirmada. Auditada la retirada; ningún nuevo código de
identidad necesario para probar otra tarjeta dentro de su sesión vigente.

Regresión añadida a square-ledger: nueva fuente y clave, otra persona, leases
antiguos, rechazo repetido, tarjeta parcial con respuesta incierta y permisos.
En interfaz, tarjeta anterior conservada y acción Actualizar tarjeta en ES/EN/PT.
El contexto público de la primera contratación también transmite environment,
que ya se calculaba en servidor. No abre modo real ni cambia proveedor.

95 aplicada en staging y producción con copias previas de tablas y funciones;
comparación dentro de transacción de 15 tablas, excluyendo solo la columna nueva,
sin cambios. Anon y authenticated no ejecutan la nueva función; service_role no
lee la tabla privada. Política Sandbox y live_authorized=false comprobadas.
Evidencia en migration/stage y migration/main dentro de la carpeta del bloque.

release-95-final.log: 116 unitarias, 115 DB, tipos, lint y build aprobados.
El intento anterior se detuvo por tipos generados pendientes; se conservó el
fallo, se generó la RPC nueva y se repitió la puerta completa. Dieciséis pruebas
móviles simuladas aprobadas en browser-95-verified.log, sobre .next-build-v3 y
Supabase exclusivamente local. El primer ensayo usó por error el .next anterior;
se corrigieron la ruta de compilación y cwd del servidor, sin cambiar expectativas.
Detector Impeccable sin hallazgos en el componente cambiado. Publicación del
segundo bloque terminada como ff57543; verificación externa completa de tarjeta
pendiente del código de correo, según el cierre superior.

## 27/10/2026. Square sin dependencia de respuesta de soporte

Base 5f4aba8 limpia. Su CI documental 40440547395 terminó aprobada. El propietario
autoriza intentar resolver las incidencias sin esperar a Square. Se mantienen
las puertas de modo real y los límites anteriores, sin nuevas comunicaciones.

Correcciones en square-journey.ts y square-sandbox.ts. INVALID_DATE recupera
solo una suscripción con cliente, variación, sede, inicio y zona exactos; rechaza
paginación y ambigüedad. Reutiliza la búsqueda de recuperación de bajas. Las
peticiones no cambian fecha o clave. CARD_DECLINED_VERIFICATION_REQUIRED se
clasifica como square_card_declined y reutiliza la retirada de intento existente.
No se equipara SOURCE_USED a rechazo definitivo. Regresiones en
square-journey.test.ts, rojas antes y verdes después; quince pruebas dirigidas
aprobadas. Sin migración ni cambios de interfaz, dinero o permisos.

Evidencias .local/square-independent-20261027: calendar-replay demuestra el
rechazo de las solicitudes antiguas; calendar-recovery aprueba la recuperación
de ambas suscripciones originales con el código nuevo y la API real. Una por
cliente y sin cambios de respuesta. No es una ejecución alojada del trabajador
ni una prueba dentro de la ventana de 23 horas: los controles tienen cuatro días.
No atribuir una causa interna no observada al rechazo del proveedor.

baseline-2 reproduce tres TypeError del ACS de Square fuera de Gymindex. El
primer intento no abrió Chrome; lanzamiento de control posterior correcto.
STORE con moneda, importe cero e importe normal devuelve Invalid. Una primera
sonda esperaba siempre el desafío; otra corrigió un selector de iframe. Se
conservan todos los fallos y no se altera el documento externo.

chrome-cancel completa el recorrido y no envía square_charge, con el error externo
registrado. webkit-reject detectó el error propio: el SDK devuelve token, Cards
API rechaza la verificación y la versión publicada lo reintenta. La expectativa
de rechazo anterior al servidor era incorrecta. No se crearon tarjeta,
suscripción o pago; el reintento alojado devolvió después SOURCE_USED.
Su fila está aplazada dos horas, con copia, huella del origen y auditoría,
sin cambiar error o contadores. Reanudar o resolver solo esa prueba tras publicar.
Las nueve firmas, el enlace del iPhone del propietario y otras cuotas no cambian.

La verificación general final aprueba 116 unitarias, 115 DB, tipos, lint y build:
node scripts/local-v3.mjs verify --payments-disabled, release-final.log.
La primera puerta se completó antes del segundo arreglo y no se usa como
verificación final. Diez regresiones móviles Chrome/WebKit aprobadas con SDK y
API simulados; no son pagos externos. El primer ensayo falló en los cinco casos
WebKit porque el service worker interceptaba peticiones que debían simularse.
Las dos suites de simulación ahora declaran serviceWorkers=block, siguiendo la
documentación de Playwright y el patrón existente de photo-reminders. No cambia
la PWA del producto ni sus pruebas reales. Tipos y lint repetidos y aprobados.
browser-regression.log conserva los fallos; browser-regression-final.log, el
resultado corregido. Publicación y prueba alojada pendientes. Conservar la
prueba estricta externa roja y distinguirla de los resultados funcionales.

## 27/10/2026. Vercel y seguimiento del proveedor

92d4e20 publicado y comprobado en ambos dominios. CI 40438648262 aprobada.
Producción dpl_G2zEDHzqqVJPBBA6TkGVmpJEcvnX y staging
dpl_5W5y6QpzwuMKK5Kj2GYTdbyxtxym, ambos READY y con la puerta completa
de su propia copia aprobada. Alias exactos contrastados mediante API. Doce
comprobaciones públicas móviles en Chrome/WebKit, ES/EN/PT: acceso, control
PWA, sin desbordamientos o errores de ejecución, ruta privada al login y
origen ajeno 403. Webhook sin firma: 503 cerrado en producción y 400 en
staging. No es una nueva prueba administrativa con datos publicados.
operation_health devuelve cuatro tareas saludables en ambos proyectos.
Comandos: release-status.mjs, smoke-release.mjs main y stage, y
monitor-migration.mjs main y stage health, dentro de la carpeta de evidencia.
Las capturas de acceso móvil también se han inspeccionado visualmente.

El propietario pidió revisar autónomamente los avisos de Vercel y sospechaba
una conexión de GitHub con otra cuenta. La sesión CLI existente se renovó sin
crear accesos o ampliar permisos. Ambos proyectos pertenecen al equipo autorizado,
enlazan luucabg/gymindex con la misma conexión existente y publican main.
92d4e20 genera solo los dos despliegues esperados, sin vistas previas de codex.
No hay evidencia de conflicto de cuentas en el recorrido observado.

Consulta de errores: seis históricos del proyecto gymindex, todos Preview en
codex/square-v4; ninguno en gymindex-staging. El más reciente es
dpl_BQYgGzfHN6VLD68ZbrgA1Lt7sDTN, 38e84e1, 24/10 a las 12:17 UTC.
verify-release rechaza APP_ENV, origen, Supabase y archivos sin configurar para
ese entorno. No es un fallo de autenticación de GitHub. Los commits 40d41c5
y 2984c75 ya restringen main y excluyen ramas anidadas. vercel.json y la nueva
publicación confirman su aplicación. No se trasladan secretos a Preview ni se
modifica la integración global de GitHub o proyectos ajenos.

Los CANCELED recientes registran el resultado previsto de ignore-build ante
documentación sin cambios ejecutables; mantienen el dominio en su despliegue
verificado. No se silencian errores ni se borran despliegues históricos. No se
ha podido asociar un correo concreto del propietario a un identificador: la
búsqueda limitada en los buzones accesibles no encontró esos avisos.

El seguimiento de Square autorizado se publicó y comprobó en navegador y JSON:
https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325/4
Tres publicaciones en total, última del usuario gymindex_app el 27/10 a las
02:44:38 UTC. Solo resultados de reproducciones y solicitud de canal privado;
sin identificadores, credenciales, personas o datos de academias. Captura privada
square-followup-published.jpg. No se marca ninguna incidencia como resuelta.

Evidencia privada de Vercel en .local/pilot-status-20261027: inventarios de
proyectos, estados, logs originales de errores, CI, versión y pruebas públicas.
Documentación oficial consultada sobre los patrones de ramas:
https://vercel.com/docs/project-configuration/git-configuration

## 27/10/2026. Cuota Resend, latido y prueba privada

Partida 01762d1 limpia. El propietario pidió continuar el piloto y comprobar la
cuota de Resend. Acceso correcto documentado: lucabenidze2. El primer acceso con
el Gmail principal correspondía a otro servicio; se descartaron sus cifras y
no se modificó su configuración. El titular reanudó la sesión correcta.

Panel Resend de gymindex: Free, 82/3.000 del período y 0/100 diarios, saldo 2.918
y 100. Exceso de pago desactivado. No se envía un correo para consultar el saldo.
La cuota es compartida por API, SMTP, staging y producción. La cola local limita
nuevos intentos a 80 por 24 horas, con umbral de 60 para avisos ordinarios; esa
reserva no incluye las otras bases, SMTP ni el monitor y no garantiza 20 plazas
libres en Resend. Fuentes actuales y detalle en EMAIL_OPERATIONS.

La lista de envíos reveló parejas Revisar/Recuperado. Snapshot de staging:
mensaje encolado 26/10 23:02 UTC, alarma heartbeat_missing 23:03 y envío normal
23:05, sin fallos. Reproducido en PGlite y Supabase gestionado con rollback.
Migración 94 sustituye solo operation_health: un ejecutor condicional requiere
trabajo de más de 20 minutos para perder el latido. Se mantienen aviso de cola
atrasada a los 15 minutos, errores explícitos, fallos HTTP y el latido continuo
de cobros aunque no haya eventos. Misma interfaz y permisos, sin cambiar cron.
Pruebas dirigidas aprobadas. Verificación general: 113 unitarias, 115 DB, tipos,
lint y build aprobados. Ambos proyectos tienen 94, con copia previa de función,
permisos, configuración y huella de horarios. Identidad de proyecto comprobada y
salud final sin incidencias. La función no cambia datos de alumnos o cobros.

Evidencias privadas en `.local/pilot-status-20261027`. Comandos:

- `node --experimental-strip-types --test tests/db/operation-alerts.test.ts`.
- `node scripts/local-v3.mjs verify --payments-disabled`.
- `node .local/pilot-status-20261027/monitor-migration.mjs stage probe`:
  antes attention=true, después false; una fila de prueba y rollback, sin correo.
- `node .local/pilot-status-20261027/monitor-migration.mjs main health`:
  cuatro tareas saludables; no se invocan ejecutores o envíos manuales.
- `node .local/pilot-status-20261027/sca-isolated.mjs`: criterio estricto aún rojo.
- `node .local/pilot-status-20261027/dates.mjs`: dos versiones conservan el caso
  Madrid con cobertura 23/11 y baja 22/11. Sin escrituras financieras.
- `node .local/pilot-status-20261027/phone-offer.mjs`: Chrome/WebKit aprobados,
  oferta sin consumir y sin errores o desbordamiento. Solo open/offer.

Cuota del iPhone: el mismo enlace, 12 EUR, cero intentos y fecha actualizada al
27/10 tras comprobar que sigue sin usar. Se conserva copia previa. El equipo de
firmas caducaba 27/10 a las 16:11 de Madrid. Solo ese laboratorio amplía su acceso
hasta 03/11 a las 16:11; vencimiento de conservación 03/12, mismos 30 días.
Copia y auditoría private_pilot_access_extended, ninguna cuenta Stripe o Square,
ningún contrato deportivo ni consentimiento firmado en ese equipo. Nueve fichas
intactas; no se amplía la regla comercial ni se firma por los participantes.
Guía privada vigente en `.local/operations-release/iphone-guide-20261027.local.md`;
conserva el enlace fuera de Git. PILOT_IPHONE es el guion público sin token.

Hilo 28325 y Gmail sin respuesta nueva. Firmas, iPhone, lote facial, aclaración
de Square y vendedor real autorizado continúan pendientes. Sin activar pagos
reales, biometría de producción ni tocar Aimos.

## 25/10/2026. Seguimiento de Square y enlaces de prueba

Base f871487 limpia, runtime a32eced conservado. Sin cambios de aplicación,
migración o configuración de proveedores. Revisados el hilo 28325, los hilos
relacionados 28078/28267, las notificaciones del usuario gymindex_app y el Gmail
autorizado. No hay respuesta aplicable; las notificaciones solo muestran Editor.
No se han enviado más publicaciones o identificadores al proveedor.

Evidencias privadas en `.local/square-followup-20261025`:

- `node .local/square-followup-20261025/sca-isolated.mjs`: falla el criterio
  estricto. Tres casos devuelven OK y un TypeError de purchaseDetails cada uno.
  Cero escrituras financieras. No presentar el token recibido como una prueba verde.
- `node .local/square-followup-20261025/dates.mjs`: solo lecturas, dos versiones
  de API; UTC coincide en 23/11, Madrid mantiene cobertura 23/11 y baja 22/11.
- `node --experimental-strip-types --test .local/square-followup-20261025/midnight-retry.test.ts`:
  una prueba exploratoria aprobada. Estado de cambio de día dispuesto en SQL,
  una operación y un intento tras dos repeticiones, sin modificar el contenido.
  No llama a Square. Primer error del fixture conservado y corregido.
- `node .local/square-followup-20261025/phone-offer.mjs`: dos recorridos móviles
  aprobados, Chrome y WebKit. Solo open/offer, 12 EUR, sin errores o desbordamiento.
  Consulta SQL independiente confirma pending, inicio 25/10, cero intentos y
  condiciones sin aceptar. Código de gestión dirigido al Gmail principal del titular.

PILOT_IPHONE contiene el guion sin token. La guía privada actual está en
`.local/operations-release/iphone-guide-20261025.local.md`. No versionarla.
Nueve participantes sin firmas ni referencias activas, documento aprobado intacto.
Conservar el equipo del piloto y la oferta para el propietario. Si la prueba se
hace otro día, revisar la fecha solo si sigue sin usar; no saltar el control de
fecha pasada ni regenerar operaciones empezadas. Square real y biometría de
producción siguen cerrados. No se realizó un nuevo pago ficticio en este bloque.

## 25/10/2026. Revisión de fiabilidad

Partida 89dbe8c limpia; runtime f480341. El propietario pidió revisar a fondo
los posibles fallos futuros. Se revisaron reintentos de SaaS/Square, límites
de ejecutores, correo, limpieza, reconocimiento, archivos, permisos y aislamiento.
Se ejecutaron fallos controlados con datos ficticios locales.

Cuatro defectos confirmados y corregidos:

1. Un archivo podía quedar en processing al interrumpirse la función, y un fallo
   transitorio acababa en rejected. Migración 92 añade intento temporal, recuperación
   tras dos minutos y finalización condicionada a ese intento. Los bytes privados
   siguen siendo inmutables; solo se acepta una escritura previa idéntica. Un
   intento antiguo no puede finalizar ni rechazar el nuevo. Limpieza acotada tras
   éxito, errores 409/410/422/503 y selección conservada para reintentar.
2. student_enrolment_status exigía escritura para leer, rompiendo la ficha al
   caducar la prueba. Migración 93 exige finance de la misma sede sin require_write.
   Las escrituras continúan bloqueadas; profesores y otros equipos no reciben
   acceso económico. Regresión roja y verde y ficha real local comprobadas.
3. La suite privada admitía cualquier URL alojada si se activaban flags de prueba.
   Reproducción sin red, rechazo antes de crear el cliente y eliminación del
   mantenimiento SQL alojado de las fixtures. Usar el lanzador local documentado.
4. El monitor volvía a marcar como no confirmada una petición HTTP 200 después
   de caducar su respuesta temporal en pg_net. Detectado en correo de producción
   y archivos de staging, reproducido con prueba roja y corregido en el script de
   instalación. Conserva respuestas 500, fallos de transporte y peticiones nuevas
   sin respuesta. Función reinstalada con copia previa, sin cambiar horarios,
   destinatarios o permisos. El siguiente ciclo alojado recuperó ambos avisos
   automáticamente. Sin llamar manualmente a los ejecutores ni limpiar alertas.

Evidencias en `.local/reliability-20261025`. No copiar secretos ni fixtures al
repositorio. La suite inicial dejó fallos de pruebas por selector de dispositivo
y selección antes de estar listo el formulario; se conserva el registro inicial
y el ensayo corregido. Un error de tipos del fixture se corrigió sin rebajar checks.

Copias de esquema, datos de aplicación y roles de ambos proyectos en la carpeta
privada migration. No son una nueva prueba de restauración de Auth o archivos.
Preflight: versión 91, ninguna foto processing o reserved en ambos proyectos.
Migraciones 92/93 aplicadas en ambos proyectos con comparación transaccional
de datos existentes y verificación de permisos. Verificación general aprobada:
113 unitarias, 114 DB, tipos, lint y build. Veinte recorridos corregidos aprobados
en Chrome/WebKit, dos pruebas de concurrencia PostgreSQL y 21 PWA aprobadas.
Teclado virtual omitido solo en escritorio, cubierto en WebKit. Los seis fallos
PWA iniciales se debían a secciones ahora plegadas y al antiguo nombre Más del
menú. Se actualizó el recorrido de las pruebas y se repitió la suite completa.
Runtime 1924c96 publicado y comprobado en ambos dominios, CI 40218984542 y
puertas de despliegue aprobadas. Doce comprobaciones públicas móviles ES/EN/PT,
PWA, rutas privadas y origen ajeno aprobadas. Versión final a32eced publicada
en ambos dominios, CI 40220020840 y puertas propias aprobadas; doce controles
públicos móviles repetidos. Producción dpl_k8S6mq9jyv5HJoo8vn2Sb1EMShRM y
staging dpl_GGJhBAbTi3m9PzLug9JvNqkvVgvt corresponden a ese mismo código.

R2 real en staging, con WebKit móvil y datos sintéticos: subida desde galería,
reserva vigente 409, recuperación de escritura privada idéntica tras interrupción,
repetición 200, dos imágenes realmente cargadas, anónimo 401 y ficha legible tras
caducar su prueba. Cuatro objetos confirmados 404 tras borrado y usuario y equipo
retirados. El primer guion falló al limpiar dependencias SQL; se usó el orden del
borrado existente, conservando claves foráneas, y se repitió el recorrido con éxito.
staging-files-result.json y staging-files-final.log conservan el resultado.
Los ciclos automáticos del monitor recuperaron los dos avisos; ambos correos
constan como delivered. Suite DB repetida: 114 aprobadas; tipos y lint aprobados.

Conservar los recursos de los nueve firmantes del piloto y la cuota del iPhone. No se
han hecho cargos ni procesado biometría en esta revisión. El monitor autorizado
puede enviar sus avisos de recuperación al resolver el fallo de registro temporal.

## 25/10/2026. DMARC, buzón de informes y CI

Partida 558e345 limpia. El propietario autorizó configurar DMARC y publicar lo
verificado, sin pagos reales. CI previa 40150696444 completada con success para
ese commit. Se conservan las firmas, los recursos del iPhone y las pasarelas.

Namecheap: credencial existente, solo gymindex.app. Copia de los registros y
reenvíos antes de actuar. Añadido dmarc con el mismo destino verificado de
soporte; el alias soporte se conserva. Añadido un único TXT en _dmarc:

```dns
v=DMARC1; p=none; rua=mailto:dmarc@gymindex.app; adkim=r; aspf=r
```

Sin cambios en los otros siete valores de DNS, MX o destinatarios permitidos
de la app. Sin compras, usuarios técnicos o credenciales nuevas. Google,
Cloudflare y DNS autoritativo coinciden. No se configura ruf ni se endurece la
política antes de observar informes. Fuentes actuales en EMAIL_OPERATIONS,
incluido RFC 9989, que sustituyó RFC 7489 en mayo de 2026.

Una prueba real de correo al nuevo buzón, usando deliverMail, emailLayout y
clave de staging existente. Destino propio fijo y clave de idempotencia estable.
Gmail recibió el reenvío en inbox, sin spam. Authentication-Results de
mx.google.com confirma SPF/DKIM/DMARC pass, From gymindex.app y DKIM alineado.
No es un informe agregado real; estos todavía no se han recibido ni revisado.
No se ha enviado correo a alumnos, entrenadores o un destinatario ajeno.

Nuevo scripts/check-mail-domain.mjs: solo lectura, Node, sin dependencias nuevas
o secretos. Un único DMARC con política y buzón correctos, SPF único, DKIM activo
y no ambiguo y MX utilizables. Nunca acredita entrega por comprobar solo DNS.
Tres pruebas nuevas. La ampliación de negativos detectó DKIM duplicado y null
MX aceptados inicialmente; se corrigió y la regresión pasó. 112 unitarias,
111 DB, tipos, lint y build aprobados con node scripts/verify-release.mjs.
Publicado f480341 en gymindex.app y staging, con CI 40153069339 y las
verificaciones de ambos despliegues aprobadas. Doce controles públicos móviles
y PWA en Chrome/WebKit, ES/EN/PT aprobados; también las rutas privadas y el
rechazo de origen ajeno. Sin migraciones ni activación de cobros deportivos
reales o biometría. Despliegues:

- gymindex: dpl_FLZSTFoNSuzMSiuBNzAaKqZj1yLM.
- gymindex-staging: dpl_72nKQDdHYi3G2BxULyMkBFp3HwxY.

Se corrige también el apartado de Stripe obsoleto de EMAIL_OPERATIONS: el SaaS
ya tiene Stripe real y una suscripción del titular bonificada, como documenta
PROJECT_STATUS. No se cambia código de pagos, suscripciones o configuración
live. Las cifras de pruebas iniciales de ese documento se marcan históricas.

Comandos externos reales: node scripts/check-mail-domain.mjs cloudflare y
google; guiones privados send-probe.mjs, verify.mjs, square-readonly.mjs y
sca-isolated.mjs en .local/dmarc-20261025. result.json y dns.json conservan la
verificación; received-mail.local.json incluye cabeceras y datos personales,
y las copias de Namecheap incluyen información de la cuenta. No versionarlos.

Square: lecturas nuevas Sandbox de los dos casos conservan UTC 23/11 y Madrid
22/11 de baja frente a 23/11 de cobertura, con ambas versiones de API de acuerdo.
No se modifica el informe de soporte preparado anteriormente ni se envía otro.
Reproducción STORE reutilizada, cambiando solo destinos de sus archivos: Chrome
sin contacto, Chrome con contacto ficticio y WebKit. Los tres retornan OK y un
error de purchaseDetails/setAttribute; cero peticiones a APIs financieras. La
aserción estricta final sigue fallando. Sin corregir ni ocultar el fallo ajeno.
Las firmas, el iPhone y la aclaración del proveedor siguen pendientes.

## 25/10/2026. Correo y OAuth tras recuperación, segunda comprobación

Partida 236f7b0, árbol limpio. Reutilizado únicamente el destino Free aislado del
ensayo anterior, vacío al empezar. Un usuario ficticio con correo autorizado
del propietario y una academia ficticia. No se copió una contraseña humana.
No se modificaron producción, el staging existente o el piloto de firmas.

Hallazgo confirmado: el volcado conserva GRANT/REVOKE, pero al crear funciones
en un Supabase nuevo se heredaban permisos adicionales para anon/authenticated.
Una llamada normal a square_connection_context devolvió el contexto cifrado
del ensayo. 231 funciones diferían. La nueva hostedRecoverySchemaSql retira los
permisos predeterminados de tablas, secuencias y funciones antes del volcado.
El propio volcado restablece sus permisos y los predeterminados del origen.
Prueba nueva roja y verde. Prueba transaccional alojada con rollback aprobada.
Destino reparado con 829 instrucciones ACL del volcado; 912 combinaciones de
objeto y privilegio coinciden para anon, authenticated y service_role. Las bases
originales no se repararon ni modificaron: el defecto estaba en el restaurador.

SMTP del destino configurado con la credencial de envío de staging existente.
Plantillas reales del repositorio; Gmail confirmó un correo de recuperación
con remitente Gymindex, enlace al destino, SPF y DKIM aprobados. Confirmación
real en Chrome, GET repetido no consume, formulario de contraseña correcto,
cambio de contraseña ficticia mediante API Auth, antigua rechazada y nueva
aceptada. Entrada y enlace usado rechazado en Chrome/WebKit a 390 por 844.
No se pulsó Guardar contraseña con una clave nueva mediante automatización.
Capturas del correo y del acceso revisadas. No es Safari en un iPhone físico.

Restaurada solo la conexión cifrada IE de Equipo Square de prueba, conservando
su identificador de entidad para autenticar el cifrado, en una academia ficticia
nueva del destino. No se copiaron alumnos o contratos. Aplicación temporal con
fuente 236f7b0, cron vacío, una asociación Sandbox adicional fijada en código a
su proyecto, dominio y base y una sonda autenticada que solo renueva y lee
identidad. Estas excepciones solo existen en la copia privada, no en el código
publicado. Stripe, biometría, archivos y correo ordinario desactivados allí.

Primer despliegue temporal rechazado por dos pruebas al sustituir la identidad
del staging original. Se corrigió la configuración conservando la identidad
original y añadiendo la del destino privado; no se cambiaron esas pruebas.
Se añadió una regresión para el destino. Segundo despliegue
dpl_72A1j8m7wfUPsgokwMmr5FqJatA8 READY y con puerta completa propia aprobada.
Sonda: credencial 3 a 4 y segundo intento sin nueva renovación. Square real
Sandbox verifica vendedor IE, localización y permisos; tokens antiguos y nuevos
válidos simultáneamente. El contexto y revisión del origen siguen idénticos.
No se llamó a APIs de cobros ni se crearon registros financieros.

Retorno: anónimo, origen ajeno, entidad inexistente, estado incorrecto, cookie
segura, cancelación simulada y repetición comprobados con Auth real. Navegación
real desde example.com al callback lleva el nonce en ambos motores. No se visitó
la autorización de Square ni se obtuvo un nuevo code. El cambio de dominio
para una autorización nueva queda fuera de esta evidencia.

Incidencias del guion de prueba conservadas: esperaba 307 y el callback correcto
devuelve 303; se ajustó a su contrato. WebKit informa SameSite None en su API de
cookies, pese a recibir SameSite=lax por HTTP. Se verificaron las cabeceras
reales y la navegación de retorno, guardando ambos resultados. No se alteró la
cookie del producto ni se declara resuelto ese desacuerdo de metadatos.

Limpieza comprobada: revocado solo el access token nuevo con
revoke_only_access_token=true; token y concesión originales siguen válidos.
Retirados usuario, academia, estados OAuth y credenciales del destino, SMTP y
app Vercel temporal. API de Vercel devuelve 404; los doce recuentos de limpieza
son cero. El primer guion recibió 204 sin JSON al borrar Vercel; se corrigió su
lector y se confirmó el resultado sin repetir la revocación ni el borrado.
El proyecto Free se conserva, con registro cerrado y funciones del servidor
inaccesibles a anon/authenticated. No hay ejecutores o colas reactivadas.

Comandos: node --experimental-strip-types --test tests/db/recovery-permissions.test.ts
tests/recovery.test.ts; node scripts/verify-release.mjs. 109 unitarias, 111 DB,
tipos, lint y build aprobados.
Publicado aa4b23f en gymindex.app y staging, con CI 40150050921 y las puertas propias de ambos despliegues aprobadas. 109 unitarias, 111 DB, tipos, lint y compilación aprobados. Doce controles públicos móviles Chrome/WebKit en ES/EN/PT, PWA, rutas privadas y origen ajeno aprobados. Sin migración en las bases existentes ni activación de cobros deportivos reales o biometría.
Despliegues: gymindex dpl_BhawLkoJx4G6N4ai9Nf4Gng1doBL, gymindex-staging dpl_yEne8jj8DaYn5ChQNLiGyDmDYZ67.
Guiones y pruebas externas en .local/hosted-recovery/services-20261025:
prepare.mjs, restore-square.mjs, repair-permissions.mjs,
check-managed-defaults.mjs, check-mail-mobile.mjs, check-square.mjs,
check-oauth-return.mjs, capture-build.mjs, cleanup.mjs y confirm-cleanup.mjs.
No repetirlos tras la limpieza sin preparar un ensayo nuevo. Contienen acceso
local autorizado y sus manifiestos no se versionan.

Square: tema 28325 con dos mensajes de gymindex_app, sin respuesta o canal
privado nuevo. Único aviso, insignia Editor. DMARC no aparece en el correo ni
en DNS TXT de Google/Cloudflare; no se cambia DNS y se registra como mejora de
entregabilidad, separada de la entrega real aprobada. Persisten firmas, iPhone,
incidencias externas y conciliación de efectos antes de liberar colas reales.

## 25/10/2026. Recuperación alojada comprobada

Partida 7571560 limpia. El propietario aportó una cuenta Supabase separada y
autorizó un PAT de 24 h limitado a la nueva organización Free. Proyecto creado
en Frankfurt; el PAT devuelve 403 para las dos bases existentes. No se relinkó
el proyecto local ni se cambió el perfil del CLI. PAT y contraseña solo en
.env.recovery.local y archivos privados; el PAT no se desplegó.

Preparación real nueva en staging, solo dos academias ficticias. Copia cifrada
autenticada desde R2 y esquema alojado de 91 migraciones. Restauración en una
transacción en Supabase gestionado nuevo; 23 tablas, Auth con mismos UUID y
contraseñas, MFA original, claves foráneas, RLS y secuencias comprobados. Vault
ficticio cifrado de nuevo. Firma del JWT de origen verificada con su clave pública;
token vigente aceptado en origen y rechazado en destino. Sesiones no copiadas.

Se añadió hostedRecoveryFiles: comprueba la caducidad actual y autentica los bytes,
sin revivir archivos vencidos desde la copia. Prueba específica y puerta local
completa aprobadas. El destino retenía correo, proveedores y limpieza antes del
primer acceso; las funciones de reserva devolvieron cero trabajos. Sin cron
restaurado, monitor ni credenciales de pasarelas o correo.

App Vercel temporal sin Git, mismos archivos fuente que 06d826a y única excepción
de configuración: crons vacíos. Su primer intento falló porque la copia también
cambiaba git.deploymentEnabled; se conservó la configuración original y el ensayo
específico pasó. No se debilitó ninguna prueba. Segundo despliegue con puerta
completa aprobada. Chrome y WebKit a 390 por 844: acceso, listado, ficha, archivos,
aislamiento y rechazo de archivo vencido, cero errores de ejecución y sin
desbordamiento horizontal. Capturas revisadas. No es un iPhone físico.

Dos academias y dos usuarios Auth eliminados en cada entorno del ensayo. Tres
objetos R2 y los secretos y eventos ficticios retirados. App temporal eliminada;
se conserva el proyecto Supabase Free sin usuarios ni academias y con políticas
cerradas. No se modificaron los datos preexistentes ni los nueve participantes del piloto.
El recuento SQL exacto es cero en usuarios, identidades, sesiones y academias
del destino. La consola muestra una estimación de diez en el pie de la lista
vacía; cleanup-counts.json conserva el recuento exacto tras actualizar estadísticas.

Publicado b52a68d en gymindex.app y staging, con CI 40144145960 y las puertas propias de ambos despliegues aprobadas. 109 pruebas unitarias, 110 de base de datos, tipos, lint y compilación aprobados. Sin migración en las bases existentes ni activación de pagos deportivos reales o biometría de producción. La app temporal de recuperación se comprobó con 06d826a; el ajuste posterior de casillas añade seis pruebas de navegador con API y SDK simulados.
Despliegues: main dpl_59XNx36R3QyHFqWzt5g8VQVbcKb1, staging dpl_CuD7erpef8CFrsueVJ1rEo9We3Hw.
Evidencias privadas en .local/hosted-recovery/managed-20261025: result.json, jwt-isolation.json, mobile-result.json, deployments.json, ci-result.json, cleanup.json y retired-app.json. Copia cifrada y clave separada en managed-source-20261025. No versionar estos archivos.

Comandos reales: prepare-hosted-recovery.mjs --synthetic-only --output
.local/hosted-recovery/managed-source-20261025; scripts privados provision-managed.mjs,
restore-managed.mjs, verify-managed.mjs, mobile-managed.mjs, cleanup-managed.mjs y
retire-app.mjs en .local/hosted-recovery. Todos los guiones Node que importan TS
se ejecutaron con --experimental-strip-types. La preparación es inmutable y la
restauración rechaza un destino con tablas; no repetir sobre el destino retenido.

Bloqueos conservados: aplicar plantillas Auth en Free exige SMTP propio o un plan
de pago, y no se configuró ninguno para mantener correo cerrado. No están probados
reenvío SMTP tras desastre, reconexión OAuth o recuperación regional. No habilitar
funciones de despacho copiadas: conservan destinos del origen y requieren nueva
configuración, credenciales y conciliación externa antes de liberar colas.

Square: sin respuesta en 28325. Lectura de la prueba automatizada confirma un pago
y suscripción únicos, cambio de tarjeta y baja hasta 22/11; no otro cobro. La cuota
iPhone sigue sin aceptación, intento, recibo ni recurso externo y se actualizó al
25/10 con bloqueo y validación de su condición ficticia. Guía local nueva, sin enviar
otro correo. Siguen pendientes las nueve firmas y el iPhone físico.


## 24/10/2026. Origen alojado recuperado en destino local nuevo

Partida 1d7bea3 limpia. No se cambia la aplicación, el esquema publicado ni las
reglas financieras. Se añade prepare-hosted-recovery.mjs: exportación sintética
acotada del staging, copia autenticada y constructor de restauración retenida.
No habilita un restaurador sobre los proyectos existentes. Detalle y matriz
en HOSTED_RECOVERY_REHEARSAL y RELEASE_READINESS.

Ejecución real de origen alojado: dos academias nuevas y sus usuarios Auth,
23 tablas, 91 migraciones, un TOTP verificado y dos archivos ficticios. Copia
cifrada descargada de R2 y restaurada en Supabase local nuevo. Mismos usuarios,
contraseñas, factor TOTP, RLS y claves foráneas comprobados. JWT del origen
rechazado; no se importan sesiones ni refresh tokens. Vault se cifra de nuevo;
correo, proveedores y limpieza no pueden reservar trabajos. Una escritura
posterior comprueba la continuación de los identificadores de auditoría.

Chrome y WebKit móviles: acceso, listado, ficha, hash del archivo privado,
denegación anónima y entre academias, y archivo vencido inaccesible. Capturas
revisadas sin desbordamiento de página, cero errores de ejecución. No es Safari
de un iPhone físico. Ensayo native-0454f38bd04f en .local/hosted-recovery/v2.
cleanup.json confirma dos academias y usuarios retirados del staging, cuatro
objetos R2 eliminados y destino local retirado. Se retiene evidencia local.

Bloqueo: dos proyectos Supabase gratuitos activos; no se puede crear un tercero.
Pregunta pendiente al propietario sobre proyecto separado, recurso temporal
con gasto máximo o ventana sin staging. No hay compra ni cambio de plan.
No afirmar que se ha recuperado un proyecto cloud, Auth gestionado, Vercel o una
región. No reactivar los despachos copiados antes de reconfigurar su destino,
sus credenciales y conciliar las operaciones externas.

Square: relecturas originales coinciden entre API 2026-09-16 y 2026-08-19.
Ambas suscripciones antiguas se crearon hacia 23:12 UTC del 23/10; en Madrid ya
era 24/10 y se había solicitado 23/10. Esto introduce otra variable en el ensayo,
no prueba causalidad. Los controles posteriores PAID y con fecha local vigente
coinciden, pero no resuelven la semántica del caso antiguo. La RPC existente
rechaza una fecha local pasada antes de aceptar términos o crear un intento;
se añade una regresión conservando el vínculo provisional del contrato.
Ese rechazo protege intentos nuevos. Los reintentos conservan parámetros
congelados; el cruce de medianoche de un intento existente requiere contraste
específico. Se ha precisado en la misma respuesta pública, sin alterar su plazo.

Seguimiento público sin IDs enviado y comprobado:
https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325/3.
Capturas square-followup-post.png y square-followup-clarified.png en
.local/cloud-recovery. No hay respuesta ni
canal privado. El control de ejecución rechazó actualizar el paquete privado
de diagnóstico; se conserva el anterior y no se ha reenviado. El desafío STORE
aislado sigue dando OK y TypeError en tres variantes Chrome/WebKit, cero llamadas
de creación financiera y expectativa estricta fallida. No silenciarla.

Pruebas y fallos de esta entrega: RELEASE_ACCEPTANCE. Se corrigió la importación
de identidades y sus secuencias tras el primer fallo real. Una prueba antigua de
horarios dependía de una clase generada que coincidía con la hora del ensayo;
ahora su bloque de prioridad usa una sede ficticia independiente, conservando
la ordenación y el límite de 100. Sin cambiar la función de producción.
Publicado f4fd270 en gymindex.app y staging. CI 40123536918 y puertas propias del mismo checkout aprobadas: 108 unitarias, 110 DB, tipos, lint y build. Doce controles públicos móviles y PWA aprobados; dominios verificados por alias. Sin migraciones, cobros deportivos reales ni biometría de producción.
Despliegues: main dpl_7xQSckEpb9uD72unyh7us99HM8G7, stage dpl_61BLcVCqpTauPwWwQ2J3HGF7xmqV.
Informe .local/cloud-recovery/final-verification.json. Las comprobaciones alojadas de salud tras la limpieza no detectan incidencias. El ensayo de destino gestionado sigue bloqueado y las dos incidencias de Square abiertas.

## 24/10/2026. Recuperación, avisos externos y drenaje de colas

Partida ac8fe94 limpia. Fuente funcional a39ce3e. Publicado a39ce3e en gymindex.app y staging, con CI 40116786714 y puertas propias del mismo checkout aprobadas. Migración 91, monitor nativo activo y comprobaciones públicas móviles aprobadas en ambos dominios. Las entregas reales de avisos se han probado en staging; en producción se ha verificado configuración y ejecución del monitor, sin introducir un fallo artificial.
Despliegues verificados por alias: main dpl_D77qc2VnmyYufzEZfEgBvxw6YKBj, stage dpl_Tu7ESZMEHyTqTPvMWKH5Vwgeh4VL.
CI de main 40117589065 también aprobada para el mismo SHA. Doce controles públicos móviles ES/EN/PT aprobados entre ambos dominios. Square sin firma conserva 503 en principal y 400 en staging. Resultado agregado en .local/operations-release/final-verification.json.
Una solicitud manual duplicada quedó en cola y se canceló conservando la compilación Git de main. No es un fallo de código. Después de push a main, esperar el despliegue Git antes de solicitar otro por API.

Migración 91 añade estado privado de avisos y una RPC agregada, sin activar
nada por sí sola. Copia cifrada y comparación de 19 tablas existentes por base;
los contratos, conexiones, pagos, alumnos, documentos y archivos previos no cambian.

scripts/provision-operations-monitor.sql reutiliza la credencial Resend de
cada proyecto, guardada en Vault, y conserva horarios y estados activos de los
ejecutores. El monitor cada minuto comprueba HTTP, latido y atrasos. Envía por
pg_net sin depender del servidor Next o del correo ordinario. No crea claves.
Destinatario: propietario autorizado; lista de destinatarios de staging conservada.
Una apertura y una recuperación por episodio; tres intentos como máximo,
misma carga e idempotencia, cierre de reintento incierto antes de la ventana
de 24 h. Las respuestas y webhooks se contrastan; un despacho no prueba entrega.

Pruebas: npm test (107), npm run test:db (110), npm run typecheck,
npm run lint, node scripts/local-v3.mjs build --payments-disabled;
platform.spec.ts en desktop/iphone/android (tres aprobados). Impeccable detect
sin hallazgos en operations-status.tsx. Capturas reales revisadas. La tabla
operativa conserva desplazamiento horizontal en móvil; sin desbordar la página.

Restauración reproducible: node --experimental-strip-types
scripts/restore-rehearsal-full.mjs --synthetic-only. Requiere Docker, binarios
del proyecto y .env.r2-staging.local con bucket exclusivo gymindex-staging-private.
Se niega a usar proyectos existentes o direcciones alojadas. Copia cifrada,
Auth real con identidad/contraseña restauradas, otra academia rechazada,
Vault rehidratado, archivo vigente por hash y vencido ausente. Correo y eventos
en infinity antes de reabrir Auth y REST. No se reanudan efectos externos.
Resultado .local/recovery/ad81d2174ece; limpieza de tres objetos y ambas
instalaciones efímeras sin fallos. No garantiza recuperación regional de Supabase. recovery-source-match.json contrasta los 256 archivos de aplicación y las 91 migraciones con a39ce3e, normalizando finales de línea.

Evidencias privadas: .local/operations-release contiene unit-final.log,
db-final.log, typecheck-final.log, lint-final.log, local-build-final.log,
platform-browser-accepted.log, recovery-final.log, stage/probe-status.json,
stage/file-load.json y file-load-final.log. Ensayos fallidos previos conservados.
Carga externa real R2: 221 objetos de color plano, dos academias, 138 y 83
retirados a 17:28:39 y 17:33:22 UTC; 555 s desde encolar hasta último borrado,
675 s desde caducar. Borrado físico comprobado por 221 respuestas 404, fixture
completo retirado. Es una medición, no una promesa para otra carga.

Gmail y webhook firmado acreditan una apertura y una recuperación. Prueba
de pérdida de confirmación: dos intentos del mismo aviso, un ID del proveedor
y un correo en Gmail. Señal de fallo sintética, transporte de correo real.
El monitor nativo continúa ejecutándose con el PC fuera del flujo. No puede
avisar de una caída total del proveedor que lo aloja o del propio correo.

Guion público sin tokens en PILOT_IPHONE.md. La oferta humana de 12 EUR
Sandbox sigue unconfirmed y disponible al comprobarla; no se pulsa pagar,
se cambia tarjeta ni se tramita su baja durante estas pruebas operativas.
Nueve fichas y documento revisado intactos; cero firmas, objetos y referencias
en el equipo privado. No contactar a Felipe ni procesar fotos antes de firmar.

## 24/10/2026. Despliegues automáticos limitados a main

Partida 38e84e1, árbol inicialmente limpio. API Vercel confirma errores de
vista previa desde codex/square-v4 con target null; la misma revisión desde
main usa target production y supera configuración. Error observado:
release_check_failed:configuration por ausencia de configuración facial
autorizada en Preview. No se instala esa configuración en Preview.

vercel.json permite main y rechaza el resto de ramas para despliegues Git.
tests/release-gate.test.ts conserva las puertas y comprueba esta política.
Prueba dirigida roja antes y verde después, 106 unitarias, tipos y lint locales
aprobados. Publicado 2984c75, CI 40095106709 y puertas propias de ambos
despliegues aprobadas: 106 unitarias, 106 DB, tipos, lint y build.
Principal dpl_9qLtWUjdBTrFsNJgaD7QdbrajMxC y staging
dpl_Fq6nh17z5FTagD4U6F2exegUn9us: READY con dominios propios, desde main.
Solo un despliegue por proyecto para ese SHA y cero vistas previas. Ambos
estados Vercel de GitHub aprobados. No se cambian alertas ni credenciales.

Fuentes oficiales consultadas con Context7: Vercel git.deploymentEnabled
y VERCEL_GIT_PREVIOUS_SHA. La coincidencia main=true permite main aunque
también coincida con el patrón global. La primera regla con un solo asterisco no
cubría codex/square-v4: regresión reproducida y ajustada para ramas anidadas.
Se cancelan los tres despliegues sustituidos de 40d41c5, sin tocar el artefacto
READY. No presentar esas cancelaciones manuales como prueba del filtro.
La ausencia de Preview en el envío posterior de 2984c75 sí comprueba el filtro.
Referencia: [configuración Git de Vercel](https://vercel.com/docs/project-configuration/git-configuration).

Evidencias en .local/deployment-audit: branch-red.log, branch-green.log,
unit-final.log, typecheck.log, lint-final.log, ci.log, ci-result.json,
main-build.log, stage-build.log, deployments.json y final-verification.json.
smoke.mjs main/stage 2984c7561487ca2a60cd7086110814557b7e870a reutiliza el
guion público existente: doce controles Chrome/WebKit ES/EN/PT, PWA activa,
origen ajeno 403 y rutas anónimas al acceso. Capturas revisadas, sin
desbordamiento ni errores de página. La primera captura WebKit se tomó antes
de hidratar el formulario tras la redirección: se conserva y el guion ahora
espera controles habilitados y fuentes. No fue un cambio del producto.
Sin sesión privada de producción ni Safari físico. Webhook Square sin firma:
503 principal y 400 staging. Sin migración, pagos, biometría ni cambios en Aimos.
Consulta Square releída: sin respuesta pública al cierre de la comprobación.


## 24/10/2026. Square real preparado, publicado y desactivado

Partida a1c1c89. Fuente funcional f5bc3f7, CI 40091018699 aprobada con
106 unitarias, 106 DB, tipos, lint y build. Ambos despliegues ejecutan las
puertas de su mismo checkout: principal dpl_3MgJ1CTLJ636UBtQXVatVe79tMts,
staging dpl_6Mn6L9rYZ94bBy66cMCkuBC19mK8, READY y dominios propios verificados.

SquareClient comparte operaciones y exige capacidad de cobro real. SquareSandbox
conserva compatibilidad y rechazo de live. Entorno explícito en OAuth, renovación,
cifrado, SDK/CSP y eventos. Código enabled=false. Migración 90 en ambas bases:
política Sandbox, live_authorized=false, sin setter público o service_role.
No transforma conexiones existentes ni instala claves reales. Copia y comparación
transaccional de 15 tablas previas por entorno; principal no tiene conexiones
ni contratos Square. No es un ensayo de restauración completa.

Evidencias privadas en .local/square-live-prep: unit.log, database.log,
database-final-targeted.log, typecheck-final.log, lint-final.log, build.log,
ci.log y deployments.json. Quince recorridos con SDK/API simulados en
browser-fixed.log; cuatro fallos iniciales por consultar casillas antes de
cargar se conservan en browser-card.log. Corregidos también prefijo invertido,
fixtures sin nuevo entorno e inferencia any de sedes; no se rebajan expectativas.

Migrate.mjs stage/main backup/apply/verify registra copias y comparación. Auditoría
readiness-before bloquea correctamente el esquema anterior; after y published
pasan la configuración Sandbox. La auditoría live devuelve configuration_file_missing.
El primer sondeo Vercel devolvió 403; se renueva su sesión con el CLI existente,
sin ampliar permisos. El preview automático dpl_2QjKohWcS8qdawakhjnER7YKqtt4
falla el control de configuración facial; se conserva. No se relaja la guarda:
se despliega target production con las variables autorizadas de cada proyecto.

Producción: production-smoke.mjs, seis controles Chrome/WebKit ES/EN/PT, PWA,
sin desbordamiento ni errores, anónimo redirigido y origen ajeno 403. SDK-surface.mjs
main/stage comprueba app publicada y SDK Sandbox externo en ambos motores,
con ofertas simuladas y cero datos de tarjeta, tokenizaciones o cargos.
Webhook-guards.json conserva 503 principal y 400 sin firma en staging.

Hosted-replay.mjs verifica READY de f5bc3f7 antes de encolar un único evento
de prueba de la cuota automatizada ya cancelada, distinta de la del iPhone.
El ejecutor alojado completa en un intento el 24/10 a las 12:12 UTC. Snapshot
financiero intacto: una cuota, un pago y cero devoluciones. No se ejecuta cron ni
conciliación desde el PC. Evidencia hosted-replay-result.json; no es webhook
externo nuevo ni validación bancaria. No repetir un pago de esa cuota.

Relectura Square conserva desfase. Sca-isolated.mjs vuelve a fallar su expectativa
estricta: tres OK con un error externo cada uno, cero creaciones financieras.
El titular crea y activa gymindex_app en el foro y autoriza publicación redactada.
Consulta [28325](https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325) comprobada en UI; support-delivery.json y
forum-support-sent.jpg. No hay IDs privados ni datos personales en el post.
Los perfiles consultados no ofrecen mensajería privada. El paquete actualizado
square-support-request.local.json queda pendiente de canal privado y respuesta.
No reenviar IDs públicamente ni probar en real sin autorización.

El piloto facial y la cuota física del titular se conservan. Sin nuevas llamadas
AWS ni cargos reales. SQUARE_PRODUCTION_PREPARATION detalla las condiciones
restantes, incluida elegibilidad del vendedor y prueba real acotada aprobada.

## 24/10/2026. Segunda localización y límites de Square real

Partida e791e6f. Cambio acotado en square-sandbox.ts y square-reconcile.ts:
lectura de identidad de recursos no enlazados con verificación de la localización
y del vendedor; referencia externa exacta y RPC auditada existentes. Las bajas,
tarjetas y lecturas enlazadas siguen restringidas a la sede. Regresión nueva
en square-event-scope.test.ts, roja antes y verde después. 101 unitarias,
19 dirigidas Square/DB, tipos y lint aprobados. Sin migración. Publicado 8a7d20d
en gymindex.app y staging. CI 40045399303: 101 unitarias y 104 DB, tipos, lint y
build aprobados; cada despliegue pasó su puerta sobre ese mismo commit.
Principal dpl_3w8zxKhd768rb4ESmzRvPAwbeRGD y staging
dpl_8Hw1XCiUmNBm22TzbnGiD4vSiSLf. No habilitar cobros reales.

Pruebas externas: sca-isolated.mjs confirma error externo en Chrome vacío,
Chrome con contacto ficticio y WebKit. Cero pagos o suscripciones creados por
esa prueba. followup-inspect.mjs confirma fechas antiguas con dos versiones API.
Madrid control se creó en el panel Sandbox, sin cambiar la localización UTC.
matched-zone.mjs: dos cuotas ficticias PAID con baja 24/11 correcta, con distinta
zona de localización; --immediate cancela otra antes de facturar. Las tres bajas
están registradas. No repetir su creación; claves e identificadores persistidos.

La localización nueva generó avisos externos en cola que reprodujeron el fallo
corregido. reconcile-controls.mjs intentó cinco recuperaciones concretas desde
el PC, pero square-config lo rechazó; no se falsificó Vercel ni se relajó el
control. No repetir ese guion como si fuera una prueba alojada. Evidencia
reconciled-controls.local.json. Se aplazaron ocho avisos de ese lote con copia,
comprobación de referencias y auditoría, manteniendo estados, intentos, errores
y contadores. Se reanudaron solo tras READY de staging. El ciclo alojado de
01:02 UTC los completó como external_contract, sin errores nuevos ni filas en
vínculos, pagos o cuotas por esos recursos. No se invocó el cron desde el PC.
worker-state: last_error null, last_succeeded 2026-10-24T01:02:15Z. El primer
monitor de staging agotó diez minutos mientras seguía compilando; la siguiente
lectura confirmó READY, sin modificar puertas ni repetir despliegue.

Evidencias .local/square-fixes: hosted-recovery.json, deferred-events.local.json,
followup-ci.log, followup-production-smoke.json. Comandos finales:
`node .local/enrolment/deploy-status.mjs verify 8a7d20dd8de7b4647c8b3e62396cabcf354cc8bf`,
`node .local/square-fixes/followup-production-smoke.mjs`,
`node .local/square-fixes/await-hosted-recovery.mjs` y
`node .local/enrolment/worker-state.mjs`. Observador de recuperación exige
reanudación previa y no debe repetirla. Producción móvil ES/EN/PT, Chrome y
WebKit: seis accesos, PWA activa, rutas privadas protegidas y origen ajeno 403.
Square real permanece cerrado, webhook 503; staging rechaza firma ausente 400.

Soporte no autorizado: el propietario respondió «soporte de square? para que?».
Se explicó el motivo y no se envió nada. Paquete privado preparado, sin secretos.
Falta contraste del cruce UTC/Madrid y del período real de Square. La matriz
RELEASE_READINESS contiene los bloqueos de activación; SQUARE_SANDBOX_INCIDENTS
detalla código, infraestructura y vendedor necesarios. Consola Production
revisada sin cambiarla: app existente, OAuth Redirect URL None, sin webhooks.
No tocar Aimos. No declarar las dos incidencias externas resueltas: el desafío
aislado sigue rojo y las fechas antiguas siguen discrepando.

## 24/10/2026. Incidencias Square y coherencia de la baja

Revisión iniciada en e45b33a, aplicación b5bce56. Corrección acotada en
payer-page.tsx: tras aceptación de baja, ocultar próxima renovación y oferta de
pago aunque falle la recarga. Rechazo conserva el estado previo. No cambia RLS,
contratos, integración ni matrículas. Sin migración.

18 controles dirigidos Square/DB, seis UI Chrome y tres UI WebKit, tipos y lint
aprobados. UI usa respuestas simuladas; DB simula estados externos. SDK y API
Sandbox se verificaron por separado: alta 105 EUR, tarjeta nueva, una sola
suscripción/pago y baja. Código de gestión de buzón ficticio leído de la cola,
sin afirmar entrega. Código separado recibido en Gmail, valor protegido no
extraído. Evidencias en .local/square-fixes y SQUARE_SANDBOX_INCIDENTS.md.

Fallos de guiones conservados: extensión inicial de libro mayor mezclaba un
contrato sustituido con reactivación; se sustituyó por caso aislado y se dejó
intacta la prueba original. Selector alert ambiguo por anunciador Next, cookie
de verificación con referencia por pestaña y reintento de código antes del
minuto. Corregidos los guiones; no se rebajaron controles. El fallo 3DS y la
comparación literal de fechas externas continúan abiertos con causa acotada.

Cuota iPhone 12 EUR preparada sin consumo al 24/10; guía enviada con tarjetas
sin desafío. Publicado `8feb1c5` en los dos dominios. CI 40039980738: 100 unitarias,
104 DB, tipos, lint y build aprobados; cada despliegue pasó su propia puerta.
Producción dpl_GVhCB8MVH4Z4KLmmpRGtMpyqgDNS; staging
dpl_C4nCaqPXXin1v6XzrsWL4gUzQFLi. Ambos READY con sus dominios comprobados.
`node .local/enrolment/deploy-status.mjs verify 8feb1c504f3d1f5fc4a6a14d69edafd94ce72787`
y `node .local/square-fixes/production-smoke.mjs` aprobados. Este último comprueba
seis accesos móviles públicos, PWA activa, redirección privada y origen ajeno 403.
`GYMINDEX_PROBE_ORIGIN` con cada dominio y
`npx playwright test --config=.local/square-fixes/playwright.config.ts`: tres
casos WebKit por dominio, respuestas simuladas y capturas revisadas. El primer
ensayo alojado falló porque la PWA impedía interceptar solicitudes; se bloqueó
Service Worker solo en el guion simulado, según documentación oficial. PWA real
comprobada aparte. El primer monitor agotó 15 minutos en cola, sin fallo del
despliegue; el siguiente confirmó publicación. Configuración de proveedor
comprobada: Stripe SaaS real, deportivo desactivado en producción, Sandbox en
staging. Pendientes Safari físico y proveedor; no sesión administrativa de producción.
No activar Square real ni tocar Aimos. Los importes de matrícula los decide la
academia, con exención explícita para alumnos anteriores o pago previo.

## 24/10/2026. Mensualidad desde el alta y matrícula inicial

Cambio b5bce56. Una tarifa mensual puede incluir matrícula única opcional. Al
asignarla, el profesor elige nueva alta, exención por alta anterior o matrícula
pagada fuera de gymindex. La decisión queda en el contrato; no se deduce por
correo ni fecha de importación. Una matrícula pendiente también impide otra.
Para 75 EUR al mes y 30 EUR de matrícula: primer pago 105 EUR; siguientes 75 EUR.
El alumno anterior exento paga 75 EUR desde el inicio. Los importes son ejemplos
de staging, no tarifas impuestas a las academias. Las cuotas actuales no cambian.

La mensualidad sigue el día de alta, con ajuste al último día si el mes carece
de esa fecha. No son ciclos fijos de 30 días. Square utiliza una sola suscripción:
primera fase mensual con matrícula y siguientes fases sin ella. La baja conserva
la deuda y el período pagado. Stripe SaaS y las integraciones anteriores se mantienen.

Comprobado:

- CI 40034326572 del commit b5bce56: 100 pruebas unitarias, 103 de base de datos,
  tipos, lint y build aprobados. La publicación vuelve a ejecutar sus controles
  en su propio checkout. El primer ensayo DB obtuvo 102/103: se actualizó la
  comparación de compatibilidad para exigir la nueva columna a cero y conservar
  la comparación de todos los datos anteriores. La repetición completa aprobó.
- Aplicación local y staging: initial-enrolment.spec.ts, dos pruebas por entorno,
  Chrome y WebKit móvil. Alta de tarifa, elección obligatoria, guardado, exención,
  cuotas anteriores intactas, ES/EN/PT y fin de mes. Dos errores iniciales del
  guion se corrigieron contra la interfaz real. No se relajaron reglas.
- Pagador alojado: Chrome y WebKit a 320 y 390 px, importes y cobertura correctos,
  sin desbordamiento ni errores de página. Capturas reales revisadas.
- Square Sandbox externo: dos alumnos con el mismo pagador ficticio; primer pago
  105 y 75 EUR, facturas PAID y pagos COMPLETED, una suscripción y pago por alumno.
  Fases externas 105 una vez y 75 recurrente; exento 75 recurrente. Estas dos
  pruebas usaron el token oficial Sandbox mediante API, no una tarjeta física.
- Otras dos cuotas ficticias de 105 EUR se contrataron mediante el SDK alojado y
  desafío 3DS. Square y la base confirman un único pago, recibo y cobertura por
  contrato. Ambos guiones fallaron su comprobación de cero errores por un
  TypeError en /tds-ds-acs-sim/acs/challenge de Square Sandbox: setAttribute sobre
  null. No se oculta ni se presenta el ensayo como libre de errores. Ya se había
  observado este error del simulador el 22/10. No se modificó el SDK externo.
- El ejecutor alojado concilió las cuatro cuotas sin llamada manual. Los fallos
  de conciliación mientras staging aún servía la versión anterior se recuperaron
  después de publicar b5bce56. La cuota manual generó 105 EUR con matrícula 30 EUR
  a los 430 segundos. Es una medición de este caso, no un límite garantizado.
- Migración 202610240089 en staging y principal: copia privada de las 11 tablas
  afectadas y funciones, comparación transaccional sin cambios en filas previas,
  funciones sin acceso anónimo. Es copia acotada, no ensayo de restauración total.

Publicado el commit b5bce56 en gymindex.app y staging.gymindex.app. Despliegues
Ready: producción dpl_7vW7eYXWiYGZqrWGYJSac4RCP8ih y staging
dpl_A3eKquhvvYje1psnamgK8yXAz2U2. Ambos ejecutaron y aprobaron los controles del
mismo checkout. En producción se comprobó el acceso público móvil ES/EN/PT con
Chrome y WebKit, redirección anónima al login y rechazo de origen ajeno en payer.
El recorrido privado alojado se verificó en staging, no con una sesión de producción.
La navegación rápida de WebKit emitió access control checks sin esperar al
controlador de sw.js. Se conserva el guion fallido. Con espera
explícita de formulario habilitado y service worker controlador, los seis
recorridos públicos pasan sin filtrar errores. No acredita Safari físico ni
resuelve por sí sola la incidencia nativa histórica del motor.

Las definiciones de nueve funciones coinciden entre staging y principal. La
comparación estricta de permisos detectó service_role adicional en cuatro
funciones de staging; esa diferencia de permisos ya existía en create_enrolment
antes de esta migración. No se amplían permisos en producción. Las funciones
expuestas a usuarios siguen comprobando identidad y organización.

Las cuatro bajas ficticias se sincronizaron automáticamente con Square. Acción
CANCEL al 23/11/2026 verificada en su API, renovación detenida, un recibo y
pago por contrato y cobertura pagada conservada. Las lecturas previas al ciclo
programado aún mostraban baja pendiente; no se borraron esos fallos ni se invocó
el cron manualmente. La cuota manual también queda sin renovación.

Hallazgo pendiente antes de cobro deportivo real: Square devuelve canceled_date
23/11 y charged_through_date 24/11. La prueba de igualdad entre la fecha de baja
externa y el fin pagado falla y se conserva. Las cuatro cuotas muestran esa
diferencia, tanto con matrícula como sin ella. La factura usa UTC y la suscripción
Europe/Madrid, pero no se da por demostrada la causa horaria. Gymindex conserva
la cobertura acordada hasta el 24/11 y no genera otro pago. La [documentación oficial](https://developer.squareup.com/docs/subscriptions-api/pause-resume-cancel-subscriptions) confirma CancelSubscription al final del ciclo, pero no aclara esta
diferencia. No se modificaron fechas ni importes del proveedor para ocultarla.

Límites: no se habilita Square real, no se migran contratos existentes, no se
cobran importes reales ni se modifica el piloto facial. La renovación futura de
75 EUR se comprueba con fases externas y pruebas de períodos; no se ha esperado
al mes siguiente. Pendientes Safari físico y validación comercial del entrenador.

Evidencias privadas en .local/enrolment. Comandos: test-hosted.mjs,
payer-browser.mjs after, check-square.mjs, check-browser-square.mjs,
check-diagnostic-square.mjs, check-hosted.mjs, check-browser-hosted.mjs,
worker-state.mjs y migrate.mjs. Las claves y las fichas ficticias quedan fuera de Git.

## 23/10/2026. Continuación del iPhone y pilotos de staging

Solo mantenimiento de datos ficticios y documentación; aplicación d43cc8c.
Sin migración ni activación de proveedores. La cuenta del titular y otros equipos
permanecen intactos. No modificar ni repetir el lote facial histórico ya limpiado.

Comandos y resultados nuevos:

- node .local/payment-staging/refresh-iphone-date.mjs: copia anterior y actualización exclusivamente de starts_on de la cuota iPhone no usada, del 22 al 23/10. Bloquea si hay términos aceptados, intentos, cuotas, recursos, avisos o suscripción; requiere alumno ficticio y cuenta square:sandbox. API posterior confirma unconfirmed, can_pay, 1200 e inicio 23/10.
- node .local/payment-staging/iphone-browser.mjs preview y preview --webkit: apertura alojada a 390 por 844, tres autorizaciones, fragmento retirado, sin desbordamiento ni errores. No se consumió la cuota.
- node --experimental-strip-types .local/payment-staging/check-iphone.mjs --after-card --cancelled: API Square real de Sandbox; factura PAID, pago COMPLETED, tarjeta distinta de la inicial, un pago y suscripción, baja conciliada y cobertura hasta 22/11.
- node --experimental-strip-types .local/payment-staging/send-iphone-guide.mjs square: guía del 23/10, destinatario autorizado, deduplicada por fecha y evento delivered confirmado. Mismo enlace personal, fuera de Git y capturas. No volver a enviar por rutina.
- node .local/facial-pilot-input/documents/verify-prepared.mjs: documento aprobado idéntico, nueve fichas y cero firmas, archivos y referencias.
- node .local/aws-pilot/hosted/readiness-current.mjs: dos ejecutores activos y recientes; cero sedes, cupos, referencias o trabajos faciales habilitados.
- node --experimental-strip-types .local/facial-pilot-input/pilot.mjs check: falla por P01.jpg ausente. Ese lote histórico está cleaned, sin errores de limpieza; no se regeneran sus referencias ni se repite el análisis.
- node --experimental-strip-types .local/facial-pilot-input/check-next-hosted-lot.mjs: originales y etiquetas intactos, seis recortes validados solo en memoria, IDs mapeados a las nueve fichas actuales y presupuesto previo suficiente. next-hosted-lot.local.json deja estado blocked_awaiting_nine_signatures. Cero llamadas externas.
- node --experimental-strip-types --test tests/payment-staging.test.ts tests/payment-staging-runtime.test.ts tests/square-contract.test.ts tests/square-journey.test.ts tests/rekognition.test.ts tests/consent-signature.test.ts: 28 aprobadas; las pruebas de transportes usan respuestas simuladas, distinguidas de las consultas externas anteriores.

Navegador normal del titular: listado de nueve participantes y lector de una ficha
abiertos sin escribir datos. Botón Continuar a la firma bloqueado al entrar.
No se firma por participantes ni se graban documentos nuevos. Mantener la lista
como acceso del piloto. El titular usa Safari y su cuenta ya confirmada.

Pendiente humano: pago ficticio, cambio de tarjeta y baja desde iPhone, además
de los nombres completos y firmas presenciales. Después revisar permisos vigentes
y condiciones del lote alojado antes de habilitar cupo temporal. El script run
histórico no sustituye ese recorrido de aplicación.

## 23/10/2026. Simplificación del panel administrativo

Cambios en overview-page, student-billing, academy-pages, settings-sections,
academy-link, academy-switcher, app-navigation, app-shell y class-photos-page.
Se mantiene el diseño de marca y los controles existentes. No nuevas dependencias.
La prueba nueva es tests/integration/admin-clarity.spec.ts. Las pruebas existentes
usan ahora Menú y los anclajes de Ajustes; las aserciones funcionales se conservan.
playwright.private.config.ts incluye la regresión de ajustes en WebKit.

Entorno: app compilada en 127.0.0.1:3101, Auth/base staging qvwxeownfajlfqtkrdtr,
proveedores de pagos, correo y biometría desactivados en esa app. Docker no responde;
no se afirma ejecución de Supabase local. El soporte de fixtures admite un workdir
explícito comprobando su project-ref. Se utilizó solo para datos ficticios nuevos;
no se otorgaron privilegios nuevos a service_role.

Evidencias privadas en .local/admin-ux. Comandos ejecutados: npm test (98), npm run
test:db (101), npx tsc --noEmit y npm run lint,
node .local/admin-ux/serve.mjs build y node .local/admin-ux/test.mjs con los filtros
registrados en UX_UI_AUDIT. Capturas antes y después revisadas. Sin migración.
No incluir .local, credenciales ni cambios automáticos next-env/tsconfig en Git.

Publicado d43cc8c51aa1562155589942c4273aeef6217ee5. CI aprobada:
https://github.com/luucabg/gymindex/actions/runs/39875718148.
Producción Ready: https://vercel.com/lucabenidze10-6756s-projects/gymindex/DmsVgtYxTM7UFH6pS5jyGCGLqsQ1.
Staging Ready: https://vercel.com/lucabenidze10-6756s-projects/gymindex-staging/GpnRKznb4QaCXnqXkwmBzHxvnN4u.
node .local/admin-ux/published-smoke.mjs aprobado: dos navegadores móviles en staging
y tres accesos públicos de producción. Resultados en published-smoke.json; capturas
staging-chrome y staging-webkit de resumen y ajustes revisadas. 16 escenarios
distintos de interfaz aprobados durante la iteración; no se repitió toda la suite
privada ni los recorridos externos de pagos. La compilación local se archivó en
.local/admin-ux/build-verification y el lint final sin exclusiones pasó.
Conservar firmas y cuota manual del piloto; no se han consumido en esta revisión.

## 22/10/2026. Preparación de Square para iPhone y firmas del piloto

Cierre de publicación: c6bd06426d836b1d2097827166216aa9a077e8cf en main,
CI 39851757559 aprobada y ambos despliegues Vercel Ready. Se comprobaron desde
el navegador el commit, las puertas aprobadas y los alias gymindex.app y
staging.gymindex.app. La credencial local de consulta Vercel devolvió 403;
se usaron la sesión vigente del navegador y los estados de GitHub, sin crear
credenciales ni ampliar acceso. Evidencia en .local/square-iphone-release.

Tras la publicación: cuota sin consumir y baja confirmada revisadas en WebKit;
ES/EN/PT de producción responden 200, sin desbordamiento ni errores de página,
documentos anónimos 401/404 y origen ajeno 403. Último estado alojado a las
21:03 UTC: cuota manual sin factura, pago, suscripción o baja; cero firmas del
piloto; cuota automática no renueva, conciliación cerrada y justificante delivered.

Se conserva la interfaz publicada. Única corrección funcional: cola de bajas
Square, migración 88 y regresión. Sin cambios de claves, permisos o activaciones.
Dos cuotas ficticias
creadas con el propietario normal y RLS en la sede sintética ES ya conectada a
Square Sandbox. Una se reserva al teléfono del titular y sigue sin efectos de pago.
La otra prueba SDK, verificación bancaria, correo, cambio de tarjeta y baja.

Verificaciones ejecutadas:

- node .local/payment-staging/prepare-iphone.mjs: dos cuotas nuevas mediante RPC del propietario y consulta por la API pública del pagador; los secretos permanecen ignorados.
- node .local/payment-staging/iphone-browser.mjs pay: SDK y 3DS Sandbox completados, cobertura persistida; la aserción final de cero errores de página falló. No repetir el cargo en esta cuota pagada.
- node --experimental-strip-types .local/payment-staging/check-iphone.mjs --baseline y --after-card: identidad de aplicación y vendedor comprobadas contra Square; asociación de cliente, suscripción, factura, pedido y pago inequívoca. Una factura PAID, un pago COMPLETED, un período y una suscripción; cambio real de tarjeta Sandbox sin duplicarlos.
- iphone-browser.mjs change: código obtenido del mensaje real en Gmail, actualización terminada. Se registró TypeError en api.squareupsandbox.com/tds-ds-acs-sim/acs/challenge. El guion también falló por buscar con coincidencia exacta una etiqueta que envuelve las opciones del selector. No se atribuye ese fallo al guardado de la baja.
- iphone-browser.mjs cancel: código nuevo del correo real y comunicación de baja desde la UI; aprobado, cero errores de página y desbordamiento. No se repite el cambio de tarjeta.
- iphone-browser.mjs preview y preview --webkit: cuota del titular sin consumir, tres autorizaciones y enlace retirado de la URL; 390 por 844, sin desbordamiento ni errores de página. No es Safari físico ni prueba de Apple Pay.
- node --experimental-strip-types --test tests/payment-staging.test.ts tests/payment-staging-runtime.test.ts tests/square-contract.test.ts tests/square-journey.test.ts tests/square-event-scope.test.ts tests/mail.test.ts: 20 aprobadas. Después npm test, 98 aprobadas; npm run test:db, 101 aprobadas. Tipos generados sin cambios, typecheck, lint y build con pagos desactivados aprobados. Los transportes simulados se distinguen de las operaciones externas.
- square-cancellation-queue.test.ts falla antes de la migración 88 y pasa después, junto con OAuth, ledger y turnos del worker. Prueba intención posterior a revisión horaria, reintento, fecha efectiva anterior y permisos.
- check-iphone.mjs --after-card --cancelled: factura PAID, pago COMPLETED, una suscripción, cuota y pago; acción CANCEL y fecha 22/11 en Square, renovación detenida y cobertura conservada. La espera previa de seis minutos falló por el defecto; tras la migración el cron lo completó a las 20:42 UTC, sin invocarlo manualmente.
- iphone-browser.mjs confirmed --webkit: baja y cobertura devueltas por la API real, renovación false, nuevo pago rechazado; pantalla móvil sin desbordamiento ni errores de página.
- node .local/payment-staging/iphone-hosted-status.mjs: dos guías y justificante entregados, un intento de correo de baja; cuota manual intacta y cero firmas. El conector Gmail limitó consultas posteriores; la entrega se contrasta con eventos firmados.
- verify-prepared.mjs: versión aprobada conservada, nueve participantes, cero permisos, fotos y referencias. Lector real abierto, cuatro páginas y botón inicialmente bloqueado comprobados sin firmar.
- readiness-current.mjs: ejecutores faciales activos y con latidos recientes, cero sedes, cupos, referencias y trabajos pendientes. Sin llamadas AWS.

Los primeros fallos del auxiliar fueron de suposición del guion: payer_offer es
solo de servicio y se verificó por la API, estado inicial unconfirmed, carga y
etiquetas españolas del SDK. Se mantienen esos controles; no se amplían permisos.
La baja llegó después de una conciliación de la misma hora; el identificador
horario ya completado impedía crear el trabajo. La migración 88 utiliza la fecha
de recepción y la fecha efectiva como intención durable distinta de la revisión
periódica. Repite la misma intención sin duplicarla y conserva cursor y lote.
También falló una aserción auxiliar que restaba un día a canceled_date basándose
en una prueba antigua. Se contrastó la documentación oficial: CancelSubscription
programa CANCEL al fin del ciclo. Esta cuota devuelve 22/11 y se exige esa fecha
exacta, charged_through_date y la acción; no se acepta una ventana aproximada.

Migración 88 aplicada en staging y base principal: copia de la función exacta y
su ACL, comprobación de owner, security definer, search_path y permisos, y huellas
de las 73 tablas públicas idénticas dentro de la transacción. Docker no arrancó
para pg_dump; no se presenta una copia completa como realizada. La copia usada
es de la única función reemplazada, suficiente para restaurar este cambio sin DML.
El inspector heredado esperaba cero solicitudes remotas; había tres fixtures
previas en staging. La transacción conserva sus huellas, y la verificación
posterior confirma versión 88 y permisos intactos. No se borra ninguna solicitud.

Correos del titular: guía Square a su dirección principal; guía de las nueve
firmas a la dirección con la que administra el piloto. Enlaces con capacidad,
códigos y datos personales solo en archivos ignorados o esos correos. Pestaña
entregada: primera ficha, sección Permiso de reconocimiento facial. Antes de
firmar, completar nombre y apellidos en Datos personales y guardar; no hace
falta llenar el DNI completo opcional. Cada adulto introduce los cuatro últimos
caracteres, incluida letra, y firma él. El titular comprueba identidad presente.

Pendientes humanos: iPhone real, firmas y análisis facial posterior autorizado.
La cuota manual tiene inicio 22/10; si se prueba después, actualizar la fixture
antes de pagar. El enlace de siete días no amplía la fecha de contratación.
El cierre futuro afecta al equipo privado y sus datos, no a la cuenta del titular
ni a otros equipos. Retirar permisos y referencias al cerrar; respetar un mes de
archivo de justificantes según el documento aprobado. No se ha borrado nada ahora.

## 21/10/2026. Preparación de documentos del lote privado

Petición: dejar los documentos para que los participantes firmen presencialmente
con el titular y dar los pasos para iPhone. Sin cambios de código ni migraciones.
Se conserva la base funcional de 9cfde44. El titular aprobó expresamente el PDF y
el borrador en esta conversación. La sesión real de staging guardó versión 1 con
RLS normal; no se escribe la política mediante cliente privilegiado. Texto privado
adaptado al lote, adultos, firma presencial, fin de permiso al cerrar el lote y
archivo de evidencia durante un mes después. No se marca ninguna firma por ellos.

Comprobaciones realmente ejecutadas:

- node --experimental-strip-types .local/facial-pilot-input/prepare-signing-documents.mjs: PDF base de cuatro páginas, sin firmas ni análisis; estado y datos solo en archivos ignorados.
- node .local/facial-pilot-input/documents/verify-prepared.mjs: política persistida idéntica al texto aprobado, versión 1, nueve fichas, firma remota desactivada en esta política y cero permisos, objetos o referencias.
- Navegador de la sesión del titular: las nueve fichas ofrecen documento y descarga; PDF individual descargado desde la UI, sin firma. Lector completo, texto ampliado, botón bloqueado antes del final y formulario posterior comprobados en 390 px, sin desbordamiento.
- Poppler pdfinfo y pdftoppm: cuatro páginas renderizadas y revisadas. Python pypdf del runtime: contenido del PDF individual servido, finalidad privada, adultos, contacto y estado pendiente contrastados.
- node .local/aws-pilot/hosted/readiness-current.mjs: dos ejecutores activos, latidos recientes, cero sedes, cupos, referencias activas y trabajos faciales pendientes.

El inspector histórico check-signing-state.mjs esperaba cero políticas y falló
tras el guardado autorizado. No se debilita: el nuevo inspector exige exactamente
la política aprobada y mantiene cero firmas y referencias. Una consulta auxiliar
usó inicialmente birth_date en students; el dato pertenece a student_profiles.
Se retiró esa lectura innecesaria. pdftotext no está instalado en este runtime;
la extracción se comprobó con pypdf ya incluido. No son fallos de la aplicación.

La pestaña conservada muestra las nueve fichas. El usuario debe entrar en Safari
en staging con su cuenta, completar nombres y apellidos reales antes de firmar,
mostrar el documento a cada adulto, comprobar su identidad y dejar que firme él.
El nombre adulto de la firma es de solo lectura y procede de la ficha; no dejar
los nombres cortos actuales como identidad definitiva. Nunca solicitar DNI o
firmas por el chat. No confundir los latidos con un lote AWS completado.

Siguiente paso: nueve firmas auténticas y comprobación física en iPhone; después
revisar las condiciones de ejecución y ensayar el lote integrado en staging.
Mantener los cupos cerrados hasta entonces y producción facial desactivada.

## 20/10/2026. Permisos faciales por correo

Alcance y decisiones en docs/REMOTE_BIOMETRIC_CONSENT.md. Nuevos enlaces para
alumno adulto o tutor, sin cuenta administrativa. Firma pendiente hasta comprobar
identidad y representación; no inferir tutela de un correo. Fecha de nacimiento
necesaria para invitar. Las políticas anteriores no habilitan firma remota por defecto.
Nuevas plantillas describen ambas formas y conservan la revisión del responsable.

Archivos principales: remote-consent.tsx, remote-consent-page.tsx, consent-signature/route.ts,
remote-consent-actions.ts, remote-consent-document.ts, firma compartida signature.ts,
correo existente y migraciones 86 y 87. Sin dependencias nuevas. La 87 protege tanto
withdraw_biometric_consent como withdraw_remote_biometric_consent de reintentos antiguos.

Comandos ejecutados: npm test; npm run test:db; npm run lint; npm run typecheck;
node scripts/local-v3.mjs build --payments-disabled; node scripts/migrate-local.mjs;
node --experimental-strip-types --test --test-concurrency=1 tests/db/biometric-consent.test.ts tests/db/remote-consent.test.ts.
Navegador: node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test
--config .local/remote-consent.playwright.config.ts. 18 aprobadas y una cámara omitida.
El control de firma se prueba con píxeles sintéticos, nunca firmas de personas reales.

Inicialmente falló la etiqueta del selector. Se añadieron etiquetas explícitas.
El lector remoto necesitaba consent.css, y su PDF no debía pedir presencia física.
La selección del último alert en el test coincidía con el anunciador de Next;
se corrigió el selector conservando la comprobación de error y de datos retenidos.
La comprobación del PDF usa el control de texto ampliado, conservando las aserciones de contenido. El problema SameSite se reprodujo fuera de gymindex; se comprueban cabeceras y
rechazo real de origen, sin reducir atributos de cookie ni filtrar errores de página.

Evidencias ignoradas en .local/remote-consent-release, .local/remote-consent-*.log
y .local/qa/remote-consent-*. Migraciones con copia, comparación transaccional de
filas y huellas y control de permisos.

Cierre externo: 9cfde44c28d131a3b4a41a2e05de31c60d7673ec publicado y contrastado
en ambos dominios. CI 39499619464 aprobada, 98 unitarias y 100 DB; ambas puertas
del mismo código aprobadas. Producción dpl_5kyu8rCSdf5wnhaLMc3mQTwzxQPL y staging
dpl_GKUS5f9Fir1uKxYLBurdnJ3RRrrA READY, alias correctos. Comandos adicionales:

- node .local/remote-consent-release/deploy-status.mjs verify: ambos entornos verificados.
- node .local/remote-consent-release/stage-browser.mjs: tres recorridos completos alojados, escritorio, WebKit iPhone y Chrome Android; Auth real y firmas ficticias, revisión y retirada; cero errores o desbordamiento.
- Gmail del destinatario autorizado: tres correos recibidos en INBOX. Se utilizaron sus enlaces, vinculando cada documento a la solicitud esperada. Tokens solo en archivos ignorados.
- node .local/remote-consent-release/evidence.mjs: tres eventos delivered en la base y correo móvil sin desbordamiento.
- node .local/remote-consent-release/public-smoke.mjs: ES/EN/PT, PDF público sin credencial 404, documento interno anónimo 401, origen externo 403.
- node .local/remote-consent-release/cleanup.mjs: endpoint alojado 200; solicitud vencida y secreto de correo borrados. Invocación controlada, no espera de un nuevo ciclo automático.
- node .local/facial-pilot-input/check-signing-state.mjs: nueve fichas y cero políticas, permisos, objetos y referencias en el equipo privado.
- Poppler: PDF aceptado de cinco páginas y pendiente de cuatro renderizados; contenido, firma, fechas, distinción pendiente y márgenes revisados visualmente.

Un primer chequeo final del equipo privado falló porque dos herramientas de
evidencia compartían query.sql al ejecutarse juntas. Repetido secuencialmente,
aprobado con los recuentos esperados; no fue un fallo de la aplicación.
Fixture remoto separado: tres alumnos de recorrido y una cuarta ficha para
caducidad. Firmas sintéticas retiradas, justificantes sujetos al archivo de prueba.
Pendientes: revisión y firmas auténticas de los participantes, prueba de Safari
en el iPhone físico y lote facial integrado en staging. Sin AWS, cargos, cupos
nuevos ni cambios en Aimos. Producción facial continúa cerrada.

## 20/10/2026. Vigencia hasta retirada, migración 85

Nueva petición del propietario implementada. El permiso continuado no caduca al
cumplir meses. Termina por retirada, nuevas condiciones o baja del alumno. La
conservación del justificante empieza al terminar y no prolonga la autorización.
Los contratos de permiso ya firmados mantienen contenido, huella y plazo original.

Nueva migración 202610200085_continuing_biometric_consent.sql: RPC de publicación
con modo explícito, vigencia separada del archivo, invalidación y lectura con
fecha de archivo nullable. Reutiliza limpieza, bloqueos y comprobaciones existentes.
Se incluyen campos nuevos en exportación. Copias y aplicación verificadas en
ambos Supabase, 72 tablas sin cambios previos. Evidencia y copias privadas en
.local/consent-lifetime-release/migration/{stage,main}, nunca en Git.

Comandos ejecutados:

- npm test: 95 aprobadas.
- npm run test:db: 94 aprobadas.
- npm run lint y npm run typecheck: aprobados.
- node scripts/local-v3.mjs build --payments-disabled: aprobado.
- node scripts/migrate-local.mjs: migración 85 aplicada.
- node .local/consent-lifetime-release/migrate.mjs stage backup, stage apply, main backup, main apply: aprobados, sin activar cupos.

Navegador final: 15 aprobadas, una cámara Chromium omitida en WebKit. Comando:
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts biometric-consent.spec.ts --workers=2.
Publicación y prueba alojada aprobadas, código 931c92d. CI 39483643164 y dos
puertas de publicación del mismo commit aprobadas. Comandos adicionales:

- node .local/consent-lifetime-release/deploy-status.mjs verify: ambos dominios READY, alias y puerta contrastados.
- node .local/consent-lifetime-release/stage-consent.mjs verify: tres navegadores, alta del documento, lectura, firma, PDF, retirada, archivo e integridad de copia aprobados con identidades ficticias.
- node .local/consent-lifetime-release/public-smoke.mjs: ES/EN/PT, sin desbordamiento ni errores, documento anónimo denegado con 401 y no-store.
- node .local/facial-pilot-input/check-signing-state.mjs: nueve fichas reales del piloto, cero políticas, permisos, objetos y referencias; no se firman ni habilitan.

Evidencias alojadas en .local/consent-lifetime-release, sin secretos en Git.
Pendientes humanos: revisión del borrador privado, firmas auténticas y teléfono
físico. No hay nuevo análisis facial ni cobro. Un 403 de Vercel por sesión caducada
se resolvió renovando la sesión existente con CLI 64.4.0 whoami y global-config
.local/vercel-auth; no se ampliaron accesos. El primer pase detectó una cláusula duplicada por saltos de línea del
formulario; se normalizan antes de incorporar la cláusula. El segundo detectó
nombre accesible incorrecto del selector; etiqueta explícita corregida. Se
conservan los fallos y las pruebas, sin filtrar errores para aprobar. La ampliación
del caso de baja detectó además una carrera del test al recargar antes de completar
la navegación. Se espera el documento visible antes de cambiar las condiciones.

El borrador privado de las personas reales sigue sin guardar ni revisar.
Adaptar su finalidad específica al preparar las firmas. No sustituirlo por
asistencia ordinaria ni generar firmas o comprobaciones de identidad. Sin
análisis AWS nuevos ni biometría en producción.

## 20/10/2026. Documento preparado para cada academia

Se incorpora consent-defaults.ts y se simplifica ConsentPolicyEditor. Tres
datos del responsable, país/idioma y revisión; el texto técnico viene preparado.
Personalizar es opcional. Se mantienen jurisdicciones, firmas, permisos de
servidor y copias inmutables. Plazo inicial propuesto de 12 meses, modificable;
ningún plazo existente se cambia. No se guarda automáticamente una política.

Comandos ejecutados:

- npm test: 94 aprobadas.
- npm run test:db: 90 aprobadas, PGlite, sin confundirlo con Auth externo.
- npm run lint y npm run typecheck: aprobados.
- node scripts/local-v3.mjs build --payments-disabled: aprobado.
- node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts biometric-consent.spec.ts: 15 aprobadas y una omitida; Chrome y WebKit iPhone, Supabase local real, firmas y fotos sintéticas.
- Playwright CLI, sesión consent-base: inspección a 390 px, texto base y edición cerrada; captura consent-default-mobile-viewport.png y medidas en consent-default-viewport.json. Sesión cerrada.

Errores conservados: nombres de campos precompletados corregidos con etiquetas
explícitas; comparación de saltos de línea respeta la normalización del formulario.
Tres avisos de precarga cancelada de WebKit en el primer pase quedan en
.local/consent-default-initial-failures. Historial firmado con prefetch false,
navegación mediante el enlace visible y pase completo con cero pageerror.
No se filtran errores ni se declara arreglado Safari.

Fase publicada: 92af25f verificado en ambos dominios. Sin migración en esa fase.
El borrador privado y sus datos siguen solo en signing-preparation.json ignorado.
Al actualizar su pestaña, restaurar ese texto específico de prueba privada, no
reemplazarlo por la finalidad ordinaria de asistencia de una academia. Revisión
sin marcar; no firmar por participantes ni abrir cupos AWS por autorización oral.

La consulta posterior sobre duración dio lugar a la migración 85 y al permiso
continuado descritos al inicio. No interpretar los 12 meses de esta fase como
un plazo legal general. 92af25f publicado y contrastado en ambos dominios.

## 20/10/2026. Recuperación real y piloto con firma presencial

El titular estará presente. No construir firma remota ni exigir a Felipe. Se
reutiliza la firma interna; no generar firmas ni comprobaciones de identidad.
Con aceptación expresa del titular se crea por UI el equipo privado y su sede.
Nueve fichas mínimas mediante su sesión, sin servicios administrativos para
eludir RLS. No se modifican los equipos sintéticos que ya tenía asociados.
Enlace de acceso en signing-preparation.json, ignorado, junto al mapa de códigos.

Incidencia reproducida: el correo predeterminado del proveedor emitía un retorno
PKCE sin type=recovery. La acción autenticaba y enviaba al equipo en lugar de
set-password. recovery.spec.ts reproduce el enlace predeterminado con un token
real local y falló en /es/app/o/... antes de la corrección. La acción añade el
tipo y la página de verificación usa textos de recuperación en ES/EN/PT.

Configuración contrastada: staging sin SMTP propio ni seis plantillas de marca;
principal ya correcto. Copias y planes en .local/facial-pilot-input/auth-stage y
auth-main, sin secretos en Git. Aplicado solo SMTP Resend y plantillas de staging,
con el acceso de envío existente. Altas públicas, permisos y principal intactos.
La primera entrega aún usó contenido anterior pese a la comprobación sin drift.
Se verificó además la configuración visible y un segundo mensaje delivered:
asunto Elige una nueva contraseña, remitente gymindex, logo y botón al dominio de
staging sin pie del proveedor. Abierto el enlace auténtico hasta Guardar contraseña.
La nueva contraseña es intervención del titular y no se guarda en evidencias.

Código 97f993930cac37477dffa61985a0056de6f94703. CI 39444930992 success.
Producción dpl_4jCvnQg9vK5U263KKBHwrGMuJzgz y staging
dpl_3jASRkvepsHcopuyt5tENSHUQh39 READY, dominios asignados y puerta comprobada
en cada build: 93 unitarias, 90 DB, tipos, lint y compilación. Sin migración.

```powershell
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts --grep "policy, witnessed signature" --project consent-desktop --project consent-mobile
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.ux.config.ts recovery.spec.ts registration.spec.ts mail.spec.ts
npm test
npm run lint
npm run typecheck
node scripts/local-v3.mjs build --payments-disabled
node .local/facial-pilot-input/verify-published-recovery.mjs
node .local/facial-pilot-input/deploy-status.mjs verify
node .local/aws-pilot/hosted/readiness-current.mjs
```

Resultados: dos consentimientos ficticios y 18 recorridos Auth, todos aprobados.
Seis comprobaciones publicadas en WebKit móvil, ambos dominios y ES/EN/PT:
textos, anchura, no-store y set-password anónimo bloqueado, cero pageerror.
Capturas de recuperación y de firma inspeccionadas. Fallo inicial de la copia
privada de preparación por columna full_name inexistente corregido a name;
lectura posterior aprobada, sin escrituras SQL de participantes.

Borrador privado sin publicar, preparado en la pestaña del titular. Copia exacta
de 6.938 caracteres en .local/facial-pilot-input/signing-preparation.json y
programa save-signing-preparation.mjs. Propone un mes de justificante, finalidad
limitada y ningún efecto deportivo real. No se ha marcado revisado: antes de
firmar falta cerrar la revisión de garantías y ciclos de recuperación, además
de los nombres completos. No existe política activa ni consentimientos de estas
personas. No confundir el borrador con una revisión jurídica terminada.

Después de esa revisión: guardar documento revisado desde el flujo normal,
recoger personalmente las nueve firmas con el titular presente y dejar copia a
cada persona. Las tres personas sin referencia también aparecen en la foto y
deben estar cubiertas por el permiso aplicable antes de procesarlas.
No importar firmas externas si se elige esta vía nueva. No abrir aún cupo AWS:
contador 45/80, cero habilitaciones, referencias o trabajos activos; cron y
limpieza confirmados. Producción facial continúa cerrada. Sin cargos ni Aimos.

## 20/10/2026. Dos grupos autorizados y fotografías independientes

Encargo vigente: el propietario deja dos fotos diferentes y un TXT con nombres
en .local/facial-pilot-input. Confirma que todos autorizan la prueba y tienen
permisos firmados fuera de gymindex. No se han recibido ni revisado justificantes.
No usar las firmas de fixtures ni crear consentimientos internos ficticios.

Alcance realizado: ensayo técnico con el adaptador 44328d4, AWS Frankfurt y R2
de staging reales. Programa ejecutado localmente; no usa el worker alojado,
no crea alumnos, firmas o asistencias de personas reales en la base. Cupo por
programa de 25 llamadas y 45 minutos, con reserva previa persistida por intento,
además del contador general autorizado de 1 USD. Sin repetir llamadas para ajustar
el umbral o conseguir el resultado esperado.

Seis recortes de cabeza y hombros de la primera fotografía. En la segunda,
ocho caras detectadas, cinco coincidencias correctas y tres desconocidas según
las etiquetas aportadas. Una referencia corresponde a una persona ausente:
no se asigna a nadie. Cero asignaciones falsas, cero caras omitidas, umbral 99
prefijado. Similitudes 99,932 a 99,989, sin convertirlas en probabilidades de
exactitud. Análisis del grupo: 1.610 ms. Veintiuna llamadas, sin fallos ni
reintentos. Contador acumulado 45 de 80 intentos previstos; no es factura.

Antes de analizar: validación de archivos local aprobada, IAM verificado,
Frankfurt autorizado y otra región y colección fuera de alcance rechazadas.
Staging sin cupos, sedes habilitadas, referencias ni trabajos activos. Al terminar:
seis referencias eliminadas, AWS ListFaces devuelve cero, siete claves R2 devuelven
404. Recortes, hoja de contacto e imagen de diagnóstico locales generados retirados
tras inspección visual. Originales y TXT del propietario conservados sin cambios.
No se han subido imágenes ni nombres de este lote a Git. Ningún cambio en Aimos,
precios, pasarelas, permisos de aplicación o configuración de producción.

```powershell
node .local/aws-pilot/hosted/readiness-current.mjs
node .local/aws-pilot/check-access.mjs
node .local/facial-pilot-input/prepare.mjs
node .local/facial-pilot-input/pilot.mjs check
node .local/facial-pilot-input/pilot.mjs run --authorized-private-staging
```

No repetir prepare o run: existe un lote ejecutado y borrado. El programa impide
repetir run. cleanup permite resolver un borrado incompleto, no repite análisis.
Evidencia privada: prepared/manifest.json, pilot-summary.json, pilot-report.json
y pilot-state.json dentro de la carpeta de entrada. Todos ignorados. El manifiesto
final usa solo códigos. El TXT original del propietario mantiene la correspondencia.
Comprobación final de staging aprobada; cero habilitaciones y cupos, sin referencias
activas ni trabajos pendientes. No se precisan migraciones ni nuevas suites de
compilación: código de aplicación sin cambios, prueba externa efectivamente ejecutada.

Bloqueo concreto del recorrido completo: la aplicación exige consentimiento
interno vigente para referencia y asistencia revisada. No existe todavía una vía
revisada para incorporar justificantes firmados externos. Pendiente su evidencia
y esa incorporación, además del recorrido alojado y cámara física en iPhone.
El ensayo técnico con autorización declarada no valida el contenido jurídico de
los documentos ni permite activar biometría en producción.

## 20/10/2026. Piloto privado y recuperación de revisión facial

Contexto confirmado: prueba privada de gymindex en staging, sin academia real ni
Felipe. Lote de cinco retratos y dos grupos en FACIAL_PILOT; aceptación y cierre
en RELEASE_ACCEPTANCE. Fotos, permisos individuales reales y cámara física pendientes.
No se ha abierto cupo ni enviado fotos nuevas a AWS. Producción facial bloqueada.

FaceChoice permite reintentar sin modificar búsqueda, devuelve foco al campo,
explica espera inicial y descarta respuestas canceladas. El texto de revisión
especifica que la asistencia se guarda al confirmar. Sin cambios de contratos,
RLS, pasarelas o migraciones. Pruebas de esta entrada separan coincidencia fixture
de AWS externo.

Comprobación alojada: cron facial y limpieza activos, cron autorizado 200 idle,
cero habilitaciones, cupos positivos, referencias activas y trabajos pendientes.
Evidencia .local/aws-pilot/hosted/readiness-current.json. El primer diagnóstico
exigía erróneamente latidos de diez minutos para ambos ejecutores: se contrastó
con su implementación; facial ocioso espera 15 minutos y archivos solo despacha
con vencimientos. No se cambió configuración para satisfacer esa suposición.

Pruebas: nueve recorridos de revisión aprobados en los tres perfiles; 19 pruebas
dirigidas de adaptador y base, 93 unitarias, tipos, lint y build aprobados.
La regresión de búsqueda falló antes por ausencia del botón. Primeros intentos
del ejecutor requirieron bloquear SW solo para inyectar red, acotar el alert al
formulario, comprobar el atributo nativo disabled de option y consultar la clave
student_id de asistencia. No se redujeron controles de persistencia. Un intento
interrumpido se repitió completo. La suite PWA del SW permanece separada.

```powershell
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts face-review.spec.ts
node --experimental-strip-types --test tests/rekognition.test.ts tests/db/facial-budget.test.ts tests/db/face-preparation.test.ts tests/db/recognition.test.ts
npm test
node scripts/local-v3.mjs build --payments-disabled
```

Registros ignorados: .local/recognition-ready/review-browser.log, facial-targeted.log,
unit-review.log, types-review.log, lint-review.log y build-review.log.

Código 44328d48eb379e630275b5725524c9fcb58759af publicado en gymindex.app y
staging.gymindex.app. CI 39434555061 y las dos puertas del mismo commit aprobadas:
93 unitarias, 90 de base, tipos, lint y build. Ambos despliegues READY con dominio
asignado; .local/recognition-ready/release-deployments.json y ci-release.log.

Verificación adicional alojada en WebKit iPhone emulado: Auth y base reales,
dos alumnos ficticios, imagen lisa en R2 y candidatos fixture, sin análisis AWS.
Recuperación de búsqueda y foco, imagen privada cargada, pérdida inducida de la
respuesta después del guardado y repetición: dos asistencias antes y después de
recargar, cero errores de página y sin desbordamiento. Capturas alojadas revisadas.
Al cerrar, permisos fixture revocados, ajustes deshabilitados, archivo eliminado
y cada clave de R2 con 404. Cupos a cero, sin referencias activas ni tareas faciales
pendientes. Producción facial permanece bloqueada. El umbral no se ha recalibrado.

```powershell
node .local/recognition-ready/release-deployments.mjs --verify
node .local/recognition-ready/hosted-review.mjs prepare
node .local/recognition-ready/hosted-review.mjs browser
node .local/recognition-ready/hosted-review.mjs cleanup
node .local/aws-pilot/hosted/readiness-current.mjs
node .local/recognition-ready/published-smoke.mjs
```

No repetir prepare sobre el fixture existente. Imagen y credenciales fuera de
Git. Registro hosted-review-result.json y cierre en hosted-review-fixture.json.
Prueba pública aprobada en ambos dominios: acceso, manifiesto ES standalone y
401 de cron sin credencial. El primer ejecutor alojado tenía un selector de correo
ambiguo; se acotó al formulario de acceso. La prueba pública asumía erróneamente
el texto del título y un manifiesto en raíz; se verificaron formulario y ruta
real /es/manifest.webmanifest. No requirió cambios de producto. Una repetición
local sin servidor por bloqueo del archivo de log falló por conexión; reiniciado
el servidor con otro log, se repitieron las nueve pruebas completas y aprobaron.

## 20/10/2026. Red y recordatorios PWA

Corrección limitada a PhotoReminders. No inicia consultas sin red, en documento
oculto o después de pagehide. Cancela la petición al perder conexión, ocultarse o
desmontarse; una respuesta cancelada no cambia los avisos. Online, visibilidad y
pageshow recuperan la consulta. Solo una petición activa y una repetición agrupada
si cambian clases durante ella. Conserva el intervalo de un minuto y los permisos.

Diagnóstico ejecutado, no una hipótesis de CORS:

```powershell
node scripts/diagnose-webkit-navigation.mjs --expect-clean
```

Sale 1 en el WebKit instalado 27.2: control con respuesta 200 y una entrada al
servidor; documento en reemplazo con TypeError capturado, cero entradas de API y
el mensaje nativo due to access control checks. Window no registra excepciones
ni rechazos sin gestionar. Es un diagnóstico del motor, no una prueba de producto
aprobada. JSON en .local/pwa-network/engine-diagnostic.json. No accede a servicios,
usuarios ni datos externos. Referencia contrastada con el código instalado de
Playwright y [su incidencia oficial](https://github.com/microsoft/playwright/issues/43120).
No se ha parcheado Playwright ni filtrado pageerror.

Antes del cambio, las nuevas pruebas fallan: cinco consultas en vez de una al
estar sin red; siete en vez de dos con avisos concurrentes; la cancelación de red
no llegaba. Registros before-tests.log y before-concurrency.log.

Comandos posteriores, desde Supabase local aislado y con pagos desactivados:

```powershell
node scripts/local-v3.mjs build --payments-disabled
$env:PWA_BASE_URL='http://127.0.0.1:3001'
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.pwa.config.ts
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.pilot.config.ts schedules.spec.ts --grep 'due photo reminder'
npm test
npm run lint
node scripts/local-v3.mjs script --payments-disabled node_modules/typescript/bin/tsc --noEmit
```

Resultados: 32 PWA aprobadas y una omitida en escritorio; nueve casos nuevos de
red en Chrome escritorio, Chrome Android y WebKit iPhone. Tres recorridos reales
de recordatorio, No hice foto, lista manual y persistencia aprobados. 93 unitarias,
tipos, lint y build aprobados. Pruebas nuevas con Auth y base reales locales;
intervalos, eventos de visibilidad y espera de respuesta controlados. No acreditan
un iPhone físico ni una restauración real del historial del navegador.
Capturas del aviso tras desplazamiento comprobable conservadas por la suite PWA.
Código cb09c22f78983ec6cf7db9240c992836be50cc31 publicado en ambos dominios.
CI 39427974216 aprobada. Despliegues dpl_9EvQRjB7HXXarWU9GBXLFQEFfDHT y
dpl_CUyb3fhfydpwE4AZJKWnyUzn6qPR READY con sus propias puertas aprobadas:
93 unitarias, 90 DB, tipos, lint y build, contra el mismo commit.
PWA pública en WebKit y Chrome móviles: instalación ES/EN/PT, manifiesto,
exclusión de páginas privadas de caché y recuperación de conexión aprobados.

Prueba privada en staging con Auth, API y trabajador PWA reales, sin interceptar
respuestas: tres cortes y recuperaciones en WebKit iPhone y Chrome Android, cero
consultas de recordatorios sin red y una sola recuperación con respuesta 200 por
ciclo. API mantiene no-store, menú operable y aviso visible tras desplazarse.
Sin errores de página ni filtros de excepciones. Capturas hosted-offline-*
revisadas. La misma prueba en la versión anterior fallaba con tres peticiones
sin conexión. Este contraste corrige el comportamiento de la aplicación y no
convierte el diagnóstico nativo independiente en una prueba aprobada.

```powershell
node .local/pwa-polish/deployments.mjs verify cb09c22
node .local/pwa-polish/hosted.mjs gymindex.app
node .local/pwa-network/hosted-check.mjs
```

Resultados en .local/pwa-network: deployments.json, production-smoke.log,
hosted-before.log, hosted-after.log y hosted.json. La cuenta ficticia del guion
alojado permanece en archivo local ignorado; no copiar sus credenciales. Guion
físico del propietario en la primera sección de RELEASE_ACCEPTANCE.

## 20/10/2026. PWA y uso móvil

Entrega limitada a la experiencia existente. Aviso de conexión persistente,
campos móviles de incidencias a 16 px, texto de instalación breve, menú de PWA
sin instalar de nuevo, adaptación al teclado visual y protección de borradores
y fotos antes de una actualización. Sin nuevas dependencias ni migraciones.

Comandos ejecutados con Supabase local aislado y pagos desactivados:

```powershell
node scripts/local-v3.mjs verify --payments-disabled
node scripts/local-v3.mjs build --payments-disabled
$env:PWA_BASE_URL='http://127.0.0.1:3001'
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.pwa.config.ts
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.operations-ux.config.ts navigation.spec.ts operations-ux.spec.ts
```

La puerta local pasó 93 unitarias, 90 de base, tipos, lint y compilación.
PWA: 23 aprobadas, una omitida en escritorio. Repetición de casos afectados
por el CSS final: ocho aprobadas y una omitida. Geometría de teclado y oferta de
actualización simuladas; Auth, guardados y subidas locales reales con datos
ficticios. Antes/después y registros en .local/pwa-polish.

Primer intento de teclado falló porque WebKit Windows informa cero puntos
táctiles. La prueba declara explícitamente esa geometría. Una ejecución de
regresión coincidió con la reconstrucción del servidor local y quedó esperando
la hidratación: se interrumpió y se repitió tras reiniciar el build estable.
Se ajustó además la navegación de prueba al Historial, porque la vista inicial
de Clases es ahora el horario semanal. No se redujeron aserciones.

Regresiones: 21 aprobadas en escritorio, WebKit iPhone y Chrome Android.
Incluyen permisos de instructor y manager, menús, cuotas, material, fotos,
conservación de borradores y varias sedes.

Código 3e16d3c242a622ff0e9bc9e58f24b2e9c7fed2c1 publicado y comprobado en
gymindex.app y staging.gymindex.app. CI 39421570637 aprobada. Despliegues
dpl_GdbYeBhCTL26KuRMBsEBauPtxFTQ y dpl_13jkPBdbqsD5aDU4vzSJ4C9FdMbX READY,
con dominios asociados y puertas del mismo commit aprobadas.

Comprobación alojada sin escrituras de datos de alumnos:

```powershell
node .local/pwa-polish/deployments.mjs verify 3e16d3c
node .local/pwa-polish/hosted.mjs gymindex.app
node .local/pwa-polish/hosted.mjs staging.gymindex.app
```

Ambos dominios pasaron instalación ES/EN/PT, manifiesto standalone, exclusión de
páginas privadas de la caché y recuperación sin conexión en WebKit iPhone y Chrome
Android emulados. Staging pasó además acceso con cuenta ficticia, configuración,
aviso visible después de desplazarse y menú móvil. Capturas alojadas revisadas.
Reportes hosted-gymindex.app.json y hosted-staging.gymindex.app.json, junto a
deployments.json, en .local/pwa-polish. Estos scripts usan una cuenta ficticia
local ignorada; no versionar sus credenciales.

El guion alojado inicial seleccionaba también el correo oculto de reenvío y
esperaba solo una redirección parcial del acceso. Se delimitó el formulario y la
ruta final. La comprobación de desplazamiento se reforzó con posición efectiva
mayor de 200 px, porque una captura precedía al final de la animación suave.
Un intento posterior registró un aviso de red de WebKit sobre schedule/tasks
en el recorrido con desconexión forzada; PhotoReminders captura el rechazo y la
interfaz conservó el aviso y la navegación. La repetición instrumentada pasó sin
filtrar excepciones. No se declara corregido ese comportamiento intermitente
del motor ni se presenta como validación de Safari físico.

Guion físico pendiente: instalar desde Safari, entrar con la cuenta habitual,
abrir Añadir alumno y llegar a Guardar con teclado. Intentar salir del formulario,
cancelar el cierre y comprobar que conserva lo escrito. Seleccionar una foto
ficticia, perder conexión y reintentar al recuperarla, sin recargar la página.
La conservación del formulario en pantalla no promete recuperar un borrador
después de cerrar la aplicación o de que el sistema descarte la pestaña.
No hace falta activar biometría ni realizar pagos para estas comprobaciones.

## 20/10/2026. Cierre de preparación alojada sin fotos

Código publicado: 6efe88466d9c12e10e766e46cf07032a2454186d, en gymindex.app y
staging.gymindex.app. CI 39414102335 aprobada. Despliegues
dpl_43ozD5JFa2PQeZ277Q4k3bQoHi8Z y dpl_Fzw5c2JF4jT7554gMub8VTUhhmKK READY,
dominios asociados y cada puerta con 93 unitarias, 90 DB, tipos, lint y build.
Los cambios documentales posteriores no alteran ese código publicado.

Staging: FACIAL_RECOGNITION_ENABLED=true habilita el trabajador, sujeto al cupo
atómico por sede. Al cierre todas las asignaciones están a cero o caducadas y
todas las sedes y ajustes de reconocimiento deshabilitados. Producción conserva
el bloqueo de configuración y código y carece de credencial AWS.

Pruebas alojadas ejecutadas desde la raíz del proyecto. En los comandos
abreviados siguientes, anteponer .local/aws-pilot/hosted/ al nombre del script:

- node deployments.mjs verify: versión, dominio y puertas del mismo commit.
- node browser.mjs --settled y node browser.mjs --offline --settled: aprobados;
  Chrome escritorio, WebKit iPhone 13 y Chrome Pixel 7 contra Auth, aplicación y
  R2 reales de staging. Solo imágenes lisas. Subida, lectura privada, fecha de
  caducidad, pausa, selección conservada sin red, reintento y persistencia.
- node prepare.mjs schedulers: cron facial cada minuto, latido sin trabajo
  cada 15 minutos, limpieza de archivos cada cinco minutos y retención de
  historiales de cron. Se conserva el resto de tareas.
- node check.mjs cron: 401 sin credencial y 200 idle con la de staging. Hash
  de la credencial Vault contrastado con el servidor, sin imprimir secretos.
- node check.mjs allow-blank, confirm-blank: una única llamada DetectFaces
  real de AWS Frankfurt sobre color liso. Cron la recoge, devuelve
  single_face_required y el siguiente turno confirma limpieza. Respuestas
  HTTP de pg_net y estado persistido registrados. No mide reconocimiento.
- node check.mjs recovery, confirm-recovery: bloqueo interrumpido y antigüedad
  inducidos en una referencia ficticia; cron confirma borrado con cupo cero.
  ListFaces externo confirma cero vectores.
- node check.mjs heartbeat, confirm-heartbeat: latido envejecido de forma
  explícita; cron lo renueva con idle, cero procesados y cero fallos.
- node check.mjs expire, confirm-files: caducidad y fecha de subida adelantadas
  únicamente para los seis archivos ficticios. El cron alojado, sin llamada
  manual al ejecutor de archivos, los marca borrados. R2 responde 404 para
  cada clave provisional y final. Se retira el consentimiento ficticio.

Evidencias: hosted-report.json, budget-report.json, deployments.json,
published-smoke.json, hosted-ui-normal-settled-report.json,
hosted-ui-offline-settled-report.json y capturas hosted-*.png. Solo agregados en
Git; fixtures, credenciales, imágenes y respuestas con identificadores privadas.
Los ficheros locales de esta prueba también se retiraron.

Fallos observados: los primeros recorridos alojados completaron las acciones
pero fallaron la aserción de ausencia de errores JS por mensajes WebKit de
precargas canceladas. También sucedió sin cortar la red. Al esperar que terminen
las peticiones antes de navegar o cerrar el contexto, ambos recorridos pasan.
Se conservan el intento fallido y la comparación; no se filtraron excepciones,
no se tocaron permisos ni se presenta como corrección de Safari. El teléfono
físico sigue pendiente. Las primeras comprobaciones HTTP también asumían un
redirect no transmitido y omitían Origin; las rutas de escritura rechazan esa
petición con 403. Con Origin correcto y sin sesión devuelven 401.

El único nuevo análisis está dentro del lote autorizado de hasta 1 USD y consume
una unidad. No se ha hecho cargo de prueba, usado personas reales, abierto
procesamiento general ni modificado Aimos.

Siguiente intervención del propietario: aportar una foto individual por
participante y una foto de grupo independiente, confirmar la sede o prueba
privada y el alcance del permiso. Después se asignará un cupo corto al lote y se
probarán cámara, revisión de desconocidos y retirada desde su iPhone. No pedir
acceso a Felipe ni activar biometría de producción por esta preparación.

## 20/10/2026. Staging preparado sin fotos de personas

El propietario pide completar lo independiente de las fotografías. No se
reutiliza su fotografía anterior. Los nuevos archivos son imágenes lisas de
color, sin caras. Se mantiene la autorización de hasta 1 USD para el lote acotado.

Código: migración 84; consume_recognition_operation solo para service_role,
asignaciones cerradas de origen, caducidad y decremento atómico antes de cada
DetectFaces, IndexFaces y SearchFacesByImage. Ni authenticated ni service_role
pueden elevar la asignación. El cron facial preparado llama cada minuto solo
si hay trabajo elegible, con latido de inactividad cada 15 minutos. La aplicación
no contacta con AWS cuando no obtiene trabajo. Limpieza de referencias sigue
funcionando con cupo agotado o permiso retirado. Errores transitorios de clase
reintentan hasta tres veces; los definitivos muestran una explicación distinta.

Comandos y resultados:

- node scripts/local-v3.mjs verify --payments-disabled: 93 unitarias, 90 DB,
  tipos, lint y build aprobados. Primer intento falló porque la prueba antigua
  de consentimiento caducado no asignaba cupo. Se añadió una asignación ficticia
  y una aserción de adquisición; se conserva el rechazo invalid_candidate.
- node scripts/local-v3.mjs build --payments-disabled: aprobado tras ajustar
  el mensaje final de error detectado en la captura móvil.
- node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config .local/aws-pilot/hosted/ui.config.ts:
  aprobado, incluye escritorio, WebKit iPhone 13 y Chrome Pixel 7; pausa sin
  espera infinita, sin acción de análisis, navegación a la clase y errores
  diferenciados. Auth y PostgreSQL locales reales. AWS ficticio, cero llamadas.
- Detector Impeccable sobre los cuatro componentes modificados: sin hallazgos.
- node .local/aws-pilot/hosted/prepare.mjs budget: PostgreSQL alojado, tres
  peticiones HTTP concurrentes y una unidad; solo una se acepta. Caducidad
  rechazada. Cero llamadas AWS y cupo final cero.
- node .local/aws-pilot/hosted/migrate.mjs stage backup, stage apply, main backup,
  main apply: aprobados; 72 tablas conservadas en cada entorno. Copias privadas
  en .local/aws-pilot/hosted/migration. No incluirlas en Git.

Fallos de preparación corregidos: imagen de ficha inicial mayor que 256 px,
rechazada correctamente; intento de cola de clase sin referencias rechazado
correctamente. Para comprobar el estado de error se insertó una tarea ficticia
explícita. No constituye reconocimiento comprobado. El ejecutor WebKit heredó
el canal Chrome; corregido a channel undefined. Token Vercel caducado renovado
con la CLI existente y cuenta verificada, sin ampliar permisos.

La publicación y comprobación alojada se completan en la entrada de cierre
inmediatamente anterior. Las credenciales, fixtures y capturas están fuera de
Git. No activar producción facial ni subir fotografías personales hasta
concretar el lote autorizado.

## 20/10/2026. Imagen ficticia, reconocimiento externo y revisión móvil

El propietario aporta Six-Man Martial Arts Team Portrait.png y confirma que sus
seis personajes son ficticios. Se ejecuta el lote autorizado, con tope adicional
de 80 llamadas de análisis en el ejecutor y sin cron. Aplicación/Auth/PostgreSQL
locales, cuenta AWS de staging en Frankfurt y bucket R2 aislado real.

Resultado: seis caras detectadas, cinco referencias reconocidas y una desconocida.
Siete operaciones y 1.823 ms para analizar el grupo. Seis asistencias tras revisión
desde WebKit iPhone, sin duplicados en reintento y recarga desde los tres navegadores.
Foto repetida descartada antes de analizar otra vez. Retirada de un permiso borra
su vector; limpieza final con cero vectores y ocho objetos R2 ausentes. El primer
intento fallido borró su único objeto. Total de análisis intentados: 23; estimación
conservadora 0,0276 USD, antes de almacenamiento e impuestos, sin factura AWS.

Defectos observados: rechazo IndexFaces inmediato tras CreateCollection que no
persiste con los mismos permisos, y DescribeCollection ausente mientras ListFaces
sí ve el recurso. Corregidos con reintentos acotados tras creación, nueva comprobación
del consentimiento y contraste del borrado. No ampliar IAM ni cambiar controles.
La explicación de propagación de etiquetas es compatible con AWS, no confirmación
de su causa interna. No se reintenta una indexación con resultado incierto.

Comandos reales, desde la raíz del proyecto:

- node scripts/local-v3.mjs script --experimental-strip-types .local/aws-pilot/portrait.mjs prepare --allow-paid-analysis "--photo=C:\Users\skr\Downloads\Six-Man Martial Arts Team Portrait.png" --payments-disabled
- node scripts/local-v3.mjs script .local/aws-pilot/serve-portrait.mjs --payments-disabled
- node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config .local/aws-pilot/portrait-ui.config.ts --payments-disabled: 1 recorrido aprobado, contiene escritorio, WebKit iPhone 13 y Chrome Pixel 7.
- node scripts/local-v3.mjs script --experimental-strip-types .local/aws-pilot/portrait.mjs cleanup --payments-disabled: duplicado sin análisis, retirada y borrado aprobados.
- node scripts/local-v3.mjs verify --payments-disabled: 91 unitarias, 89 PostgreSQL/PGlite, tipos, lint y build aprobados.

Las pruebas nuevas del adaptador reprodujeron dos fallos antes de corregirlos.
Ahora pasan las 11. Los intentos de navegador fallidos y su corrección del ejecutor
se describen en FACIAL_PILOT. Capturas revisadas: desktop-real-candidates.png,
iphone-real-candidates.png, android-real-candidates.png e iphone-unknown-assigned.png,
en .local/aws-pilot/portrait. No hay solapamiento de recuadros ni desbordamiento
horizontal en esta imagen y estos tamaños. No son teléfonos físicos.

La fotografía se usa también para extraer las referencias. No demuestra precisión
entre fotos distintas. Documentos y firmas de este lote son fixtures explícitos
de personajes ficticios, no consentimientos reales. El procesamiento facial general
sigue desactivado en ambos entornos alojados. No migración ni cambios de credenciales.

Publicación comprobada del código e278119a79ab9741aa32eedf650edfb08946eb1d:
CI 39344067198 aprobada para ese mismo commit. Vercel READY en producción
(dpl_GYud4kbYdTHRCHaGXQducJR5Hgyf) y staging (dpl_E6XtKwFBVeKiFbNA5vJaQFiyoDm6),
con sus dominios gymindex.app y staging.gymindex.app asignados. Ambos despliegues
ejecutaron y superaron 91 unitarias, 89 DB, tipos, lint y build. Comprobación HTTP
posterior: login 200 y reconocimiento/cron sin autorización 401 en ambos dominios.
Comandos: node .local/aws-pilot/portrait-deployments.mjs verify y
node .local/aws-pilot/portrait-build-evidence.mjs. Evidencia ignorada en
.local/aws-pilot/portrait/{deployments,build-evidence,published-smoke}.json.
Se publica la corrección; el ensayo facial externo sigue siendo el recorrido
local descrito arriba, no una activación del motor alojado.

## 20/10/2026. Autorización del primer lote facial

El propietario confirma autorización de los adultos para la prueba, almacenamiento
temporal en R2 europeo y procesamiento en Rekognition Frankfurt. Autoriza hasta
1 USD para el primer lote controlado y el borrado de referencias. No es un precio
por foto ni un límite automático de AWS. No habilitar cron ni cola abierta.
Faltan los archivos y precisar sede o contexto privado; no inventar firmas ni
aprobaciones de una academia. Procesamiento todavía desactivado, sin fotos enviadas.

Verificación dirigida del código e709ca6, sin cambios funcionales:

- node --experimental-strip-types --test tests/rekognition.test.ts tests/db/recognition.test.ts tests/db/biometric-consent.test.ts: 21 aprobadas.
- node --experimental-strip-types --test tests/db/face-preparation.test.ts: 1 aprobada.

Transporte AWS interceptado y PostgreSQL/PGlite aislado. No acreditan precisión
real. Tarifa Frankfurt consultada de nuevo: 0,0012 USD por detección, indexación o
búsqueda; una foto con 20 caras requiere 21 operaciones, aproximadamente 0,0252
USD, sin créditos ni impuestos. Preparar y contar un lote acotado cuando lleguen
los archivos, conservar la revisión humana y comprobar el borrado posterior.

## 20/10/2026. AWS staging y bloqueo de vendedor Square

SHA funcional e709ca6a81ae6d25f977d182ec6873a7bf007a88, enviado a main.
Cambios: src/modules/recognition/rekognition.ts, tests/rekognition.test.ts y
docs/REKOGNITION_STAGING_POLICY.json. No hay migración. Mantiene bloqueado el
procesamiento facial en producción.

Comandos ejecutados:

- node --experimental-strip-types --test tests/rekognition.test.ts: 7 aprobadas.
- node scripts/verify-release.mjs con pagos y reconocimiento desactivados: 87
  unitarias, 89 DB/PGlite, generación de tipos, tipos de rutas, TypeScript, lint
  y build aprobados. Log .local/aws-pilot/verify-release.log.
- node .local/aws-pilot/check-access.mjs --create-empty: AWS real, colección vacía,
  identidad correcta, cero caras, denegación de Describe fuera de región/prefijo.
  Repetir sin --create-empty para lectura. No llama a DetectFaces ni IndexFaces.
- node .local/aws-pilot/configure-staging.mjs --apply: siete variables únicamente
  en gymindex-staging, claves sensibles. FACIAL_RECOGNITION_ENABLED=false.
- node .local/aws-pilot/configuration-audit.mjs: principal sin credencial AWS;
  staging con las cuatro variables R2 necesarias tras configurar acceso separado.
- node .local/aws-pilot/configure-r2.mjs --apply: cinco variables de almacenamiento
  únicamente en gymindex-staging, credenciales sensibles y bucket privado EU.
- node --experimental-strip-types .local/aws-pilot/check-r2-scope.mjs: seis
  comprobaciones aprobadas contra R2. Subida firmada, bytes leídos, CORS, acceso
  público y acceso a producción rechazados, objeto sintético borrado.
- node --experimental-strip-types scripts/test-r2-retention.mjs
  --env=.env.r2-staging.local --bucket=gymindex-staging-private: diez comprobaciones
  aprobadas y siete objetos ficticios eliminados. R2 externo real y PGlite aislado;
  fechas, entrega del aviso y fallos se simulan. Caducidad de firma de 120 segundos
  comprobada esperando el plazo real. No sustituye la prueba del ejecutor alojado.
  Resultado: .local/r2-release/external-retention.json.
- git diff --check y control de secretos antes del commit: aprobados.

La primera prueba real de DescribeCollection devolvió AccessDenied al exigir
etiquetas a un recurso inexistente. Se conserva readonly-check.json con el fallo.
La política IAM v2 separa Describe por ARN/región y mantiene las etiquetas para
operaciones sobre referencias. access-check.json documenta el resultado posterior.

AWS Organizations creado tras permiso expreso, incluido aviso de cambio de plan.
No se añadieron cuentas. Política gymindex-rekognition-no-training asociada solo a
la cuenta del titular, efectiva rekognition.opt_out_policy=optOut y sin problemas
de validación. Captura rekognition-opt-out-effective.png y registro
opt-out-verification.json en .local/aws-pilot. No copiar sus identificadores a
configuración de otras cuentas. La variable de confirmación se puso en true tras
esta evidencia. Despliegue dpl_2Cnbn3piE9uzg8zVckeorUxAitV6 READY y con
alias de staging, puerta completa del mismo commit aprobada.

Capturas adicionales sin secretos: iam-user-created.png, square-business-category.png
y budget-alerts-prepared.png. Las claves permanecen en .env.rekognition.local y
Vercel gymindex-staging; no están en Git ni en el chat.

AWS Budgets gymindex-pilot-monthly creado con autorización. Presupuesto mensual
de 5 USD para toda la cuenta, avisos al superar 1 y 5 USD, sin acciones automáticas.
El correo del titular figuraba Pending; tras su intervención la consola confirma
Verified en las dos alertas. Captura budget-email-verified.png. No se provocó
gasto para probar la entrega del aviso.

Almacenamiento privado R2 independiente creado con permiso para la credencial.
No se copió ningún archivo real. El primer guardado de CORS conservó el ejemplo
localhost del editor; la prueba externa lo detectó y se corrigió. La repetición
aprueba el origen de staging y rechaza otro origen. Captura y resultado en
.local/aws-pilot/r2-staging-cors-verified.png y r2-scope-check.json.

Pendientes: fotos y sede concretas, autorización del tratamiento
en AWS y consumo del lote, calibración, retirada y borrado contra AWS. No se
instaló cron facial ni se habilitó ninguna sede. No ejecutar provisión facial hasta
cerrar esos puntos. El presupuesto no garantiza un corte a 5 USD.

Square muestra incorporación pendiente. El usuario no es autónomo ni empresa:
no se seleccionó categoría, no se aceptaron condiciones ni se realizó cobro.
Consultar clasificación con Square; no afecta a la cuenta de desarrollador Sandbox.

Estado de publicación: CI 39338287579 aprobada. Producción
dpl_DDJN4838pMHo4bHfg4gLPMTFMkr2 READY, alias gymindex.app, pruebas del mismo
commit aprobadas. Staging dpl_3GUzN84T5UdR5zViFAyJ2oqbf25G READY, alias
staging.gymindex.app, con opt-out confirmado y R2 separado. Ambos artefactos
aprobaron 87 unitarias, 89 DB, tipos, lint y build del SHA e709ca6.

Recorrido alojado comprobado en el navegador: crear clase ficticia, seleccionar
PNG de color liso sin personas, confirmar subida, observar Foto guardada, leer
WebP de 640 por 400 píxeles y caducidad de 72 horas. Eliminar desde la interfaz y
recargar confirma su ausencia; HeadObject contra R2 devuelve 404 para el objeto
final y el temporal. Sin errores de consola durante la subida. El clic de borrado
agotó inicialmente la espera del controlador del navegador; se inspeccionó el
estado posterior y se confirmó la eliminación, sin repetir la acción a ciegas.
Sesión ficticia 58782064-0f81-47a4-9939-b058627bbf15, cerrada como cancelada.
No se ha enviado ninguna imagen a AWS ni se ha habilitado reconocimiento.

Evidencia privada sin secretos: .local/aws-pilot/staging-photo-uploaded.png,
staging-photo-deleted.png, staging-photo-uploaded.json, r2-ui-check.json,
deployments.json y build-evidence.json. Comandos adicionales:
node .local/aws-pilot/check-r2-ui.mjs, el mismo con --deleted y
node .local/aws-pilot/deployments.mjs verify, todos aprobados.

## 19/10/2026. Horario semanal y documentos públicos

Comprobación final del 20/10/2026. Publicado y comprobado:
297457ba20e9d35689f2a7dc7dd4b2ededbc9417 en gymindex.app y
staging.gymindex.app. CI 39330998475 aprobada. Cada despliegue superó
85 pruebas unitarias, 89 de base, tipos, lint y compilación. Migración 83 aplicada
con copia y comparación de las 71 tablas previas.

Entrega de horario semanal, fotos y presentación de documentos legales. Una clase
por sede reúne sus horarios, color y disciplina. Guardado atómico, reintentos,
conflictos de edición y permisos en servidor. Las sesiones con historial no se
reescriben. Los duplicados antiguos se señalan para revisión, sin borrarlos.

Fotos de clase ordena la búsqueda de más antigua a más reciente. Horario semanal
es la entrada principal; Sesiones y asistencia permite operar una fecha concreta.
En móvil se elige un día y las clases simultáneas se muestran juntas.

Privacidad y condiciones ya no repiten NIF ni dirección. Se conservan en Aviso
legal, con nombre y correo en los demás documentos. No se suprimen textos
históricos aceptados; se retira el aviso de versión anterior y el enlace público
desde el documento actual. LSSI, artículo 10: identificación accesible del
prestador. Ocultar completamente el domicilio necesita una alternativa válida,
no sustituirlo por una localidad ficticia.

Evidencia local: 85 pruebas unitarias, 89 de base y 21 recorridos de navegador
aprobados. Dos comprobaciones dirigidas finales aprobadas. Auth y PostgreSQL
locales reales; pagos desactivados. WebKit iPhone, Chrome Android y escritorio,
ES/EN/PT, concurrencia, fotos, edición, conservación, exportación y borrado.
Las páginas legales se recorrieron en tres idiomas y dos navegadores con datos
de titular ficticios. No equivale a teléfonos físicos ni a una revisión jurídica.

Migración 83 aplicada en staging y principal tras copias de esquema, datos y
roles. Comparación de las 71 tablas previas aprobada, descontando solo la nueva
referencia program_id. Tipos, lint y compilación final aprobados. Interfaz publicada y comprobada en ambos entornos.
No activa pagos deportivos, biometría ni servicios nuevos. Los demás bloqueos
del piloto siguen en RELEASE_READINESS.

Comandos reproducibles:

- node scripts/local-v3.mjs dev --payments-disabled
- node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.pilot.config.ts schedules.spec.ts timetable.spec.ts pilot-readiness.spec.ts --payments-disabled
- node scripts/local-v3.mjs verify --payments-disabled
- npm run lint
- node scripts/local-v3.mjs build --payments-disabled

La primera puerta pasó 85 unitarias, 89 de base y tipos. Lint detectó artefactos
generados del servidor legal auxiliar en una carpeta no excluida. Se trasladaron
a .local, sin rebajar reglas. Lint se repitió con éxito. Las primeras pruebas de
navegador detectaron un formato de hora con segundos al editar; se corrigió.
Se actualizaron selectores obsoletos de la prueba de cancelación y la espera real
del cambio de idioma; se mantuvieron sus comprobaciones de historial.

Evidencias locales ignoradas: .local/timetable/verify.log, browser4.log,
final-browser.log, legal-check.log, lint-final.log, build-final.log, screenshots y
migrations. No contienen alumnos reales; estados de sesión y copias no se suben.
Archivos principales: class-program-editor.tsx, weekly-schedule.tsx,
timetable-grid.tsx, core/actions.ts y 202610190083_class_programs.sql.


### Comprobación publicada

WebKit iPhone en staging y principal, Chrome Android en principal: alta con dos
horarios, error por duplicado sin pérdida de borrador, edición, persistencia tras
recarga y páginas legales aprobados. No se detectaron errores de página en las
ejecuciones finales. Capturas de área visible revisadas; controles también
inspeccionados a 320 px localmente. Solo academias y clases ficticias; las clases
creadas por esta comprobación quedan pausadas. Sin cargos ni alumnos reales.

Los primeros intentos de WebKit detectaron lecturas interrumpidas al forzar
recargas o saltos de documento. Una observación independiente de las páginas
legales obtuvo respuestas 200 y ningún error. Un intento Android agotó la espera
global de peticiones, sin errores de página; su repetición pasó sin cambiar las
comprobaciones. La prueba final comprueba guardado, persistencia y respuesta
completa de recordatorios. Antes de forzar una recarga espera también a terminar
las precargas de rutas; excluirlas de esa espera reprodujo errores de cancelación
en WebKit, registrados en main-iphone2.log. La espera admite hasta 60 segundos y
no sustituye las aserciones de interfaz ni de datos persistidos.
Utiliza el enlace real hacia Aviso legal y mantiene la aserción de errores vacíos.
No se ocultan errores para aprobar. Se conservan los logs iniciales stage-iphone,
stage-iphone2, stage-iphone3, stage-iphone5 y main-android1. Los resultados finales de esta
versión están en hosted-stage/iphone-result.json y hosted-main/*-result.json.

Limitación abierta: stage-iphone5 volvió a registrar cancelaciones de precargas
en WebKit pese a la espera. La repetición instrumentada stage-iphone6 pasó con
errores y peticiones fallidas vacíos, sin cambiar la aplicación ni sus aserciones.
No demuestra que la incidencia intermitente esté resuelta. Los reportes públicos
https://github.com/microsoft/playwright/issues/42823 y
https://github.com/microsoft/playwright/issues/43120 describen casos similares
al sustituir el documento. Sirven de referencia, no prueban la misma causa en
gymindex. No se ha confirmado este comportamiento en Safari de un iPhone físico.

La revisión de capturas detectó texto recortado en el selector del aviso de foto
a 412 px. Se amplió su ancho mínimo, sin afectar otros formularios. Dos pruebas
móviles locales adicionales y lint aprobados. Capturas de área visible a 320 y
412 px confirman el texto completo y la ausencia de desbordamiento horizontal.
La captura auxiliar inicial no encontró el selector de etiqueta exacta porque
su texto incluía las opciones; se corrigió el selector de la comprobación, sin
cambiar la interfaz para aparentar un resultado. Registros: mobile-spacing.log,
spacing-view5.log y screenshots/reminder-*.png. El cambio visual es 297457b.

Resultados principales: .local/timetable/hosted-main, gate-hosted-final.json,
migrations/main/result.json y migrations/stage/result.json. La validación en
teléfonos físicos y la revisión de un entrenador siguen pendientes. El NIF y el
domicilio obligatorio continúan en Aviso legal; sustituir el domicilio actual
requiere una dirección válida autorizada por el titular.

## 19/10/2026. Situación inicial de alumnos para el piloto

Publicado y comprobado: 668e33e7d43379aa460e0017fecdf54b906f6766 en gymindex.app y staging.gymindex.app. CI 39315446506 aprobada. Ambos despliegues ejecutaron la puerta de su propio commit, con 84 unitarias y 88 pruebas de base, tipos, lint y compilación.

Implementada la importación optativa de deuda vencida, plan anterior, fecha de
corte y período ya pagado. Se revisan filas y totales antes de guardar. El lote
financiero es atómico; los reintentos no duplican fichas ni deuda. No crea pagos,
contratos, pagadores ni operaciones de Stripe o Square.

Conserva deuda y cobertura independientes. Impide que una cuota nueva solape
el período importado. Retirar una cobertura incorrecta exige motivo, deja
auditoría y conserva la deuda. La exportación completa incluye el registro inicial.
El propietario debe confirmar que el sistema anterior ya no renovará las cuotas;
gymindex no puede comprobarlo sin acceso a ese proveedor.

Límites: EUR, deuda no negativa, una sede y disciplina principal por fila y un
período continuo de hasta 366 días incluidos. No importa créditos, tarjetas,
tutelas ni suscripciones externas. Un registro inicial aceptado no se sobrescribe
con otro archivo. Las correcciones de deuda usan Cuotas y cobros.

Seis pruebas dirigidas de parser y PostgreSQL aprobadas. Treinta ejecuciones de
navegador con Auth local y proveedores desactivados, incluidos tres recorridos
nuevos y 27 regresiones de fichas, importación, roles, familia e inventario.
Probados reintentos sin red, concurrencia, límites de mes en Madrid y Dublín,
solapamientos, retirada y aislamiento. Chrome escritorio, WebKit iPhone y Chrome
Android. No equivale a teléfonos físicos ni a un pago externo.

La primera puerta detectó un error de tipos en la prueba nueva, corregido y
repetido. La revisión añadió una restricción que impide guardar solo una fecha
del período; sus seis pruebas dirigidas volvieron a aprobar. Docker se recuperó
tras intervención del propietario. Vercel renovó la sesión con la CLI existente.

Migración 82 en local, staging y principal, con copia de esquema, datos y roles
y comparación de 70 tablas previas sin cambios. Registros y capturas en
.local/pilot-import, fuera de Git.

## 19/10/2026. Primer bloque de preparación del piloto

Leer primero `RELEASE_READINESS.md` y `RELEASE_ACCEPTANCE.md`. Base 88fa333.
Bloque 2 implementado y verificado localmente, con reservas por comprador,
justificantes externos, alta de clase independiente, búsqueda global de plataforma
y distinción entre configuración y verificación de Stripe. Cortesía de 72 horas
para episodios nuevos de impago SaaS, con avisos inicial, final y de vencimiento.

Comandos ejecutados: `node scripts/local-v3.mjs verify --payments-disabled`,
suite `playwright.pilot.config.ts`, navegación privada y pruebas RPC alojadas.
Resultado: 83 unitarias, 85 de base de datos y 57 escenarios de navegador aprobados
entre suites y reejecuciones afectadas, además de tipos, lint y compilación. Capturas y registros
sin publicar en `.local/pilot`. Las credenciales y copias permanecen ignoradas.
Los fallos iniciales y sus correcciones están en la matriz, no se ocultaron.

Migraciones 77 a 79 aplicadas a staging y principal tras copia de esquema, datos
y roles y comparación de 36 tablas. Los registros anteriores permanecieron iguales.
`scripts/provision-production-mail.sql` aplicado solo al principal: sustituye
la antigua lista de dos destinatarios por exclusión de dominios .test, comprueba
la instalación SaaS live y reutiliza Vault. Cron activo; despacho vacío sin HTTP.
Su prueba SQL simula el transporte y no demuestra entrega externa de un correo.

ba51e39036347cb4b0bca2a0969cca176e86c057 publicado en ambos dominios. CI
39285088465 aprobada. La puerta de Vercel exige unitarias, base,
tipos regenerados coherentes, TypeScript y lint antes de compilar su propio commit.
No incluye las pruebas de navegador ni las de proveedores externos. El paso de
omisión compara contra la última publicación correcta; solo README y docs Markdown
pueden conservar el artefacto anterior. Pruebas, código, configuración, historial
desconocido o despliegue repetido del mismo commit exigen verificar y compilar.
Repetición final alojada sobre ba51e39: iPhone WebKit en staging y Android Chrome
en principal, con comprador, justificante, alta de clase, filtros y ES/EN/PT.
Sin errores de JavaScript ni desbordamiento horizontal. Capturas inspeccionadas
en `.local/pilot/hosted-stage` y `.local/pilot/hosted-main`. No acredita un teléfono
físico. Los comprobantes de versión y puerta están en `.local/pilot/gate-hosted-final.json`.

Los 228 eventos Stripe de staging se rastrearon en Sandbox y en las operaciones
locales: 36 suscripciones locales canceladas, ninguna de staging. La migración 80
conserva estos eventos con disposición `other_sandbox_installation`, sin aplicar
efectos financieros. Solo los servicios pueden clasificar, con límites de cuenta,
entorno y procedencia; una operación presente aquí nunca puede excluirse. Nuevos
Checkouts congelan su procedencia sin cambiar parámetros de operaciones anteriores.
Conciliación alojada posterior sin fallos ni pendientes en ambos entornos.
Las colas de correo observadas eran íntegramente direcciones .test excluidas.
Los correos de cortesía tienen 27 comprobaciones de diseño local, sin envío nuevo.
Cinco casos adicionales de retorno SaaS aprobados tras corregir la configuración
local y un selector ambiguo de estado. El transporte Stripe de esa suite es
simulado. Separadamente, Stripe Sandbox entregó a ba51e39 en staging un evento
real de Checkout local expirado y se clasificó automáticamente. No hubo pago.
Comandos y límites de reproducción en RELEASE_ACCEPTANCE.
Migración 81 aplicada en ambos entornos con nuevas copias y comparación de 37
tablas. Corrige un reintento rechazado cuando el aviso conservaba diagnóstico
previo. Prueba de regresión fallida antes y aprobada después. En local se reparó
el historial de la versión 80, ya aplicada, tras verificar sus objetos.
No declarar completo el piloto: quedan los bloques independientes de importación
financiera, personas, alertas, capacidad y recuperación completa. Las decisiones
comerciales de pausa y cambios de plan siguen abiertas.

## 19/10/2026. Cobros, material y acceso a fotos

Cobros se organiza en Cuotas, Pagos recibidos, Tarifas y Revisar. Crear cuota
es una página con selección explícita de sede. Los pagos manuales se registran
desde la cuota y muestran el pendiente. Opciones de cobro conserva las conexiones
existentes. No se cambian reglas de dinero ni se habilitan proveedores.

Material incluye Añadir producto visible, SKU y variante opcionales y unidades
iniciales guardadas junto al producto. Reservar abre la venta resultante.
Actualizar unidades y mover entre sedes son acciones visibles con diálogos
breves que conservan el borrador. Tablas adaptadas a tarjetas en móvil.

Fotos de clase tiene ruta y accesos lateral y móvil. Muestra clases pendientes,
permite buscar otra clase y abrir cámara, galería, archivos privados y lista.
Reutiliza la carga, compresión, permisos y conservación de 72 horas existentes.
El reconocimiento automático sigue desactivado y la pantalla lo explica.

Migración 76 en staging y principal. Copias de esquema, datos y roles; comparación
transaccional de 34 tablas sin alteración de sus registros. RPC alojado probado
en ambos entornos con productos ficticios sin SKU y reintentos sin duplicados.
78 pruebas unitarias y 79 de base de datos aprobadas. Quince escenarios de
navegador comprobados en Chrome escritorio, WebKit iPhone y Chrome Android,
con correcciones y reejecuciones de selectores y confirmación de borradores.
Publicación final verificada en gymindex.app y staging.gymindex.app sobre
28b3969fcc0e93906ff47999bd4f731cbaa52e48. CI 39270221323 aprobada. Incluye
el nombre del alumno en los pagos recibidos y la corrección del conflicto de
estilos entre la demo pública y el encabezado privado de fotos.
Veinticuatro ejecuciones locales de navegador aprobadas tras las correcciones:
cinco recorridos operativos y tres de navegación en tres navegadores. Las
reejecuciones de pagos y fotos también pasan. Compilación, tipos y lint aprobados.
En producción se verificaron altas ficticias, cobros registrados sin dinero real,
lectura del alumno en pagos, carga y lectura privada en R2 y vista de asistencia.
Android completó todo el recorrido alojado sin errores. iPhone completó el
recorrido de staging sin almacenamiento, y se revisaron los pasos de producción
con carga y visualización de imagen. La navegación normal repetida en WebKit
principal terminó sin errores ni peticiones fallidas. Se comprobaron seis
páginas públicas de acceso y dos rechazos de exportación anónima.
No se han realizado cargos externos en estas pruebas.

### Reproducir y localizar las evidencias

- npm test, npm run test:db, npm run lint, npm run typecheck.
- node .local/release-audit/local-env.mjs build --payments-disabled.
- Con Supabase local y el servidor aislado en 3001:
  node .local/release-audit/local-env.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.operations-ux.config.ts.
- Nueva suite operations-ux, inventario y regresión de navegación. Los archivos
  locales contienen solo preparación y evidencias privadas, no se versionan.
- Capturas antes y después: .local/operations-ux. Migraciones y copias:
  .local/operations-ux/migration76/{stage,main}. Pruebas alojadas: hosted-stage
  y hosted-main en esa misma carpeta. Ningún secreto se incluye en Git.

Límites: emulación móvil, no hardware físico. La cámara se mantiene con sus
alternativas existentes; se prueba carga de imagen sintética. No hay validación
de reconocimiento facial real, nuevos pagos de Stripe/Square ni estudio con
entrenadores en esta entrega. No se afirma que toda la aplicación haya sido auditada.


Diagnóstico de navegador: las primeras pruebas alojadas de WebKit registraron
cancelaciones durante navegaciones forzadas. Los pasos funcionales y la carga
R2 sí se completaron. La repetición con enlaces de la interfaz terminó sin
errores. Se conserva el detalle y la limitación en UX_UI_AUDIT; no se afirma
haber verificado Safari en un dispositivo físico.

## 19/10/2026. Historial personal independiente de la academia

El alumno puede conservar sus cinturones y ascensos aunque se desvincule o se
elimine la academia. La copia contiene solo historial deportivo y procedencia.
Nuevas invitaciones: solicitud expresa al aceptar la revisión 2. Fichas ya
vinculadas: botón Conservar mi historial con aceptación; sin copia automática.
Al desconectar, cesan actualizaciones y se revocan permisos relacionados.
El alumno puede volver a compartir con otra academia vinculada durante 30 días,
exportar o eliminar la copia. Los registros desconectados indican su fecha.
Las correcciones y retiradas de confirmación se sincronizan mientras está
vinculado. Cerrar el área elimina las copias, no las fichas de las academias.

Migración 75 aplicada en staging y principal, con copias de esquema, datos y
roles y comparación transaccional de 28 tablas previas sin cambios. Staging:
retención, consulta autorizada y revocación comprobadas contra Supabase alojado.
78 pruebas unitarias y 78 de base de datos aprobadas. Dieciocho escenarios de
navegador distintos verificados en local, con corrección y reejecución de la
preparación del borrado ficticio. Incluyen Chrome de escritorio, WebKit iPhone y
Chrome Android, incluido el acceso cuando ya no queda ninguna academia vinculada.
Compilación, tipos y lint aprobados. Publicado en ambos dominios sobre 14bf3c3,
con CI 39255824773 aprobada. Tres recorridos alojados aprobados: iPhone en staging
y principal, Android en principal. Se verificaron eliminación del origen ficticio,
retención, exportación, compartir, revocar y eliminar solo la copia personal.
Seis combinaciones de dominio/idioma y dos exportaciones anónimas rechazadas.
Publicación final verificada en ambos dominios sobre
748c99def3b7219ad6da9f997776618790c30d30. Incluye la corrección del singular
«1 registro conservado» y el caso sin academias vinculadas, comprobado en los tres
navegadores. Relectura final de las tres páginas privadas, exportación en iPhone
y controles HTTP en ambos dominios aprobados sobre esa versión. La CI citada
corresponde a 14bf3c3, que contiene la implementación funcional; el ajuste posterior
de texto se verificó con compilación, tipos, lint y sus pruebas de navegador.


### Comandos y evidencias de esta revisión

- `npm test`: 78/78. `npm run test:db`: 78/78. Incluye actualizar una base 74 con
  vínculos existentes y la ejecución de `purge_closed_trials()` sobre datos
  ficticios. Sin cambios en las reglas de conservación o facturación del equipo.
- `node .local/release-audit/local-env.mjs script node_modules/@playwright/test/cli.js test --config playwright.student.config.ts`:
  doce casos anteriores aprobados; la preparación de los tres nuevos se corrigió
  y se reejecutó. El caso adicional sin ninguna academia pasó en los tres perfiles.
  Total de escenarios distintos comprobados: dieciocho.
- `npm run typecheck`, `npm run lint`, compilación local de producción,
  `git diff --check`, `npm run check:staged` y exportación sin secretos aprobados.
- Migración: `.local/student-accounts/migration75.mjs`, modos `backup` y `apply`,
  staging antes de principal. Copias y huellas en `.local/release-audit/migration75`.
  28 tablas previas idénticas; ninguna retención automática de cuentas anteriores.
- Publicación y alias verificados mediante `.local/ux-release/vercel.mjs`.
  Recorridos externos en `.local/student-accounts/hosted75.mjs`. La prueba espera
  el estado final de la retirada, no la desaparición momentánea del botón durante
  el envío. Una primera ejecución se adelantó al guardado; no fue un permiso
  persistente ni se cambió el código de permisos para hacerla pasar.
- Capturas inspeccionadas y resultados sin claves en `.local/student-archive`,
  con carpetas `hosted-main` y `hosted-stage`. En iPhone alojado se verificaron
  foco por teclado y controles principales de al menos 44 por 44 píxeles.

Límites: navegadores reales con emulación móvil, no teléfonos físicos ni lector
de pantalla. Los ascensos son registros de academia, no homologaciones federativas.
Las copias desconectadas indican que no se actualizan; una rectificación posterior
sin academia disponible requiere revisión por soporte. Menores y tutores siguen
fuera de este recorrido. No se usaron alumnos reales, cobros ni Aimos.

## 19/10/2026. Cuenta única de alumno y varias academias

Publicado y comprobado en gymindex.app y staging.gymindex.app sobre
`0dc29e084feef6ef2192563e6e22907f14aba175`. CI 39251188532 aprobada. Alcance y decisiones en
STUDENT_ACCOUNTS.md. Datos ficticios exclusivamente, sin pagos ni Aimos.

### Recorrido

En Alumnos, la ficha de un adulto muestra Cuenta del alumno. El responsable
comprueba el correo y envía la invitación. El enlace requiere correo verificado
y aceptación explícita. El alumno reúne sus fichas sin crear equipos ni una
suscripción de academia. Una persona que también administra equipos puede elegir
qué área abrir. Mi progreso muestra niveles separados y procedencia histórica;
Compartir concede 30 días a otra academia vinculada y permite retirar el acceso;
Mi cuenta permite desvincular o cerrar el área personal.

La confirmación del profesor es independiente de quien registró el cambio. Solo
propietario/administrador del origen la confirma o retira, con evidencia auditada.
La academia receptora no puede editar el historial de origen ni consultar pagos,
DNI, contactos, notas, fotos o biometría mediante este permiso.

### Verificación local

- npm test: 78 aprobadas, incluidas plantilla nueva y rutas de retorno.
- npm run test:db: 76 aprobadas. Tres escenarios extensos nuevos de identidad,
  permisos, límites, repetición, proyección, exportación y caducidad/retirada.
- node .local/release-audit/local-env.mjs build: compilación aprobada.
- npm run typecheck y npm run lint: aprobados; repetidos tras el último ajuste.
- node .local/release-audit/local-env.mjs script node_modules/@playwright/test/cli.js test --config playwright.student.config.ts: 12 aprobados en Chrome escritorio, WebKit iPhone
  13 y Chrome Pixel 7, incluido historial paginado con vuelta al listado.
- Regresiones de navigation.spec.ts y student-profile-ux.spec.ts con el mismo
  servidor de compilación y los tres navegadores: 15 escenarios aprobados. La
  ejecución completa aprobó 14; el restante pasó al bloquear service workers
  solo en el archivo de pruebas que intercepta y repite el POST. Context7 y
  documentación oficial Playwright confirman ese requisito de interceptación.
  No cambia el service worker de la aplicación. Logs regression-final.log y
  regression-retry.log en .local/student-accounts.
- Correo de invitación procesado por el worker al proveedor local. Registro con
  confirmación real de Supabase local en Mailpit. Captura de correo a 390 px.

Los intentos anteriores detectaron un selector de prueba desactualizado, dos
expectativas antiguas de navegación, precargas abortadas en WebKit y pérdida del
contexto al paginar. Se corrigieron las causas y se repiten los casos afectados.
No se han ignorado errores de página para aprobar las pruebas.

### Datos y publicación

Copias de esquema/datos/roles en .local/release-audit/migration74. Migración 74
aplicada en staging y principal, sin cambios en 23 tablas comparadas dentro de
cada transacción. Copias verificadas antes de aplicar, migración 74 registrada
y permisos consultados después: ningún acceso anónimo al historial ni SELECT
directo a los permisos de compartir. Ninguna cuenta se vinculó automáticamente.

Commit funcional `0dc29e084feef6ef2192563e6e22907f14aba175` publicado mediante push a main.
`npm run check:staged` revisó 46 rutas sin archivos excluidos ni patrones de
credenciales. Diff sin errores; paquete de revisión exportado fuera de Git.
Identidades verificadas: GitHub luucabg y proyectos Vercel gymindex/gymindex-staging.
`gh workflow run verify.yml --ref main` produjo CI 39251188532 aprobada con
unitarias, PostgreSQL, regeneración de tipos, TypeScript, lint, build y exportación.

`node .local/ux-release/vercel.mjs verify 0dc29e084feef6ef2192563e6e22907f14aba175` confirmó estado READY y ambos
alias asociados al commit exacto. Tres recorridos alojados aprobados:
`node .local/student-accounts/hosted.mjs stage iphone 0dc29e084feef6ef2192563e6e22907f14aba175`,
`node .local/student-accounts/hosted.mjs main android 0dc29e084feef6ef2192563e6e22907f14aba175` y
`node .local/student-accounts/hosted.mjs main iphone 0dc29e084feef6ef2192563e6e22907f14aba175`.
Cada uno comprueba dos academias, tres registros exportados, profesor confirmado,
consulta concedida y retirada, retorno a gestión y ficha vinculada. Cero errores
de página y sin desbordamiento horizontal en las capturas inspeccionadas.
El primer intento de staging interrumpió una navegación administrativa todavía
pendiente. Se corrigió la espera del script por la URL final y por las precargas
antes de una navegación completa; se repitió sin ocultar errores.

`node .local/student-accounts/http.mjs`: seis combinaciones dominio/idioma con
documento, invitación inválida segura y redirección de acceso anónimo, además de
dos exportaciones anónimas denegadas y cabeceras privadas. Capturas y resultados
en .local/student-accounts/hosted-main, hosted-stage y http-results.json.
Las dos academias por entorno son sintéticas y están identificadas como ficticias;
no se usaron fichas reales ni se enviaron mensajes a dominios .test.

Arranque local: Supabase CLI con Docker; guardar su salida local de status en
.local/supabase.env sin versionarla. El wrapper .local/release-audit/local-env.mjs
usa exclusivamente ese Supabase y servidor 3001. Las pruebas reproducibles están
en tests/db/student-accounts.test.ts y tests/integration/student-account.spec.ts;
playwright.student.config.ts rechaza una base alojada. Configurar MAIL_PROVIDER
local en desarrollo; producción usa el worker y Resend ya configurados.

Límites: solo adultos, sin tutores ni homologación federativa; historial ligado
a la conservación del origen y exportable, sin archivo personal permanente.
No probado en teléfonos físicos ni lector de pantalla. La entrega externa de
la nueva invitación no se afirma a partir del proveedor local. Las condiciones
explican el recorrido y no sustituyen revisión jurídica profesional.

## 19/10/2026. Contratación de sedes adicionales y cuenta del alumno

Publicado y comprobado en gymindex.app y staging.gymindex.app sobre
`8e9326dc1f2dc6368312d0f6265690f949df5cf4`. No requiere migración ni cambio de
credenciales. No se han realizado cargos reales.

### Cambios

La ampliación aparece junto a las sedes cuando no queda capacidad, y conserva
el acceso desde Configuración. El propietario elige cuántas sedes nuevas quiere,
consulta el importe de Stripe y confirma un botón con el importe exacto. Se
mantienen la misma suscripción, el período mensual/anual y la fecha de renovación.
La tarifa base del equipo se distingue del importe actual con descuentos. Se
elimina el texto antiguo «Impuestos aparte». Si Stripe exige verificar la tarjeta,
se conserva la suscripción actual y se puede comprobar el estado sin crear otra
factura. Después del pago, el alta de la sede persiste en la base.

La selección se conserva al volver o fallar, el presupuesto recibe foco y la
espera tiene indicador con respeto a movimiento reducido. ES/EN/PT y móvil.
Administrador y propietario mantienen sus permisos anteriores. La prueba sin
contratar explica los precios; una suscripción contratada que aún conserva días
gratuitos sigue sin admitir ampliación hasta confirmar su primera renovación.
Es un límite existente que ahora se explica, no una función nueva verificada.

STUDENT_ACCOUNT_PROPOSAL.md documenta una cuenta personal única, múltiples
academias y un historial deportivo privado con procedencia y acceso autorizado.
No implementado. recorded_by es quien anotó el ascenso, no prueba quién lo
concedió. La propuesta no comparte pagos, DNI, notas privadas ni biometría, ni
cambia RLS o conservación. La siguiente fase requiere aprobar su alcance de
permisos, verificación del emisor, menores y conservación individual.

### Evidencias locales

- `npm test`: 77 aprobadas.
- `node --experimental-strip-types --test tests/saas-change.test.ts tests/db/saas-lifecycle.test.ts`: cuatro aprobadas, incluidas tres de base de datos con permisos, capacidad, repetición y caducidad.
- Compilación, `npm run typecheck` y `npm run lint` aprobados; logs en .local/location-expansion.
- `node .local/release-audit/local-env.mjs script node_modules/@playwright/test/cli.js test --config playwright.saas.config.ts`: doce escenarios Chrome y WebKit con Stripe externo Sandbox dedicado y Supabase local. Diez pasaron en la ejecución completa; dos reprodujeron la pérdida de selección al volver. Tras corregir la devolución del estado, los dos afectados pasaron con `--grep 'real month Sandbox quote$' --output .local/location-expansion/selection-results`.
- Casos cubiertos: mensual, anual, 100 % de descuento, 14 días restantes, administrador sin permiso de compra, alta de sede incluida, SCA pendiente, consulta sin factura, renovación sin cambio, una sola suscripción, una sola factura adicional, nombre de sede persistido, ES/EN/PT y ausencia de desbordamiento horizontal.
- El primer fixture parcial usaba una suscripción sin factura inicial y se rechazó correctamente como pendiente. Se corrigió el fixture para pagar una primera factura ficticia. No se relajó el control de acceso.
- Dos pruebas adicionales de Configuración verifican el presupuesto en una columna y la confirmación bonificada con enlace para crear la sede, en Chrome y WebKit. La prueba móvil falló antes de corregir el estilo heredado y ambas pasan después (`--grep 'Settings keeps'`).
- La aserción de punto de pulsación móvil falló porque la navegación inferior tapaba el botón tras desplazarlo. Corregido el scroll-padding inferior compartido. Prueba antes en scroll-before.log; dos recorridos Chrome/WebKit aprobados después en scroll-after.log, con confirmación Sandbox a 0 euros. Compilación, tipos y lint repetidos tras el ajuste.
- Capturas antes/después y revisiones en .local/location-expansion. Foco comprobado por aserción y capturas inspeccionadas. Emulación móvil, no dispositivos físicos.
- Solo cuenta Sandbox `acct_1URcU7LTwBWJk28b`, tarjetas de prueba y correos example.test. Cada escenario cancela su propia suscripción ficticia y elimina su cliente al terminar. La prueba SCA verifica el estado pendiente y no completa el desafío externo.

### Publicación y comprobaciones alojadas

- CI [39242224357](https://github.com/luucabg/gymindex/actions/runs/39242224357)
  aprobada sobre 308ab97: 77 unitarias, 73 PostgreSQL, tipos generados, tipos,
  lint, compilación y exportación. Los cambios posteriores fueron estilos y
  sus regresiones, comprobados con build, typecheck, lint y las pruebas de
  Configuración indicadas arriba. No se atribuye esa CI al commit posterior.
- Despliegues Ready y alias exactos comprobados con
  `node .local/ux-release/vercel.mjs verify 8e9326dc1f2dc6368312d0f6265690f949df5cf4`:
  principal `dpl_6dvNVHnuQnyMZd9sPQZ2MGZjrQhs`,
  staging `dpl_BoyyKXtkDb5885HB4aUKLCXAJ7H1`.
- `node .local/location-expansion/hosted.mjs <main|stage> <iphone|android|desktop> 8e9326dc1f2dc6368312d0f6265690f949df5cf4`:
  main/iphone, main/android, stage/iphone y stage/desktop aprobados. Acceso con
  usuarios ficticios, Equipo y Configuración sin errores de página ni
  desbordamientos. En staging, presupuesto externo Sandbox, filas en una
  columna, botón no tapado y vuelta al selector. No se envía el pago alojado.
- Capturas y resultados en `.local/location-expansion/hosted-*`. Inspeccionada
  la captura final `hosted-stage-iphone/quote-actions-viewport.png`, sin estilos
  inyectados. La prueba exploratoria con estilo inyectado fue solo diagnóstico
  y no se utiliza como evidencia de funcionamiento publicado.
- Copia de revisión previa: `.local/review/2026-10-19T11-05-59-603Z/gymindex-review.zip`.
  Commits y push comprobados sin secretos. No se modificaron datos reales,
  contratos existentes, fechas de renovación, permisos ni precios.
- Límites: móviles emulados, sin prueba física ni lector de pantalla; no se
  completó el desafío SCA externo ni se hizo un cobro real. La cuenta personal
  compartida sigue siendo una propuesta. No activa acceso entre academias.

## 19/10/2026. Revisión general retomada después del apagado

Publicado en gymindex.app y staging.gymindex.app. Código funcional final
`b48cc9e6a8c5bf68e994f175b4922866149f66cc`. CI [39238599343](https://github.com/luucabg/gymindex/actions/runs/39238599343)
aprobada: 77 pruebas unitarias, 73 PostgreSQL, tipos, lint, compilación y
exportación de revisión. Despliegues `dpl_8fuhKxSY8dvUp8mH3HNegfRZBrCR` en principal y
`dpl_8csQpfXd5gU9oVdbwPktZH9wPZcJ` en staging, Ready y alias verificados por identificador.

Tres recorridos alojados aprobados con datos ficticios: iPhone y Android en
principal, iPhone en staging. Once pantallas por recorrido, alta abierta/cerrada,
cinturón de ocho grados y dirección de marcas, sin desbordamientos ni errores de
página en esos estados. Descarga CSV real bajo petición en los tres recorridos,
cero peticiones anticipadas y una al pulsar. La comprobación Android que antes
quedaba pendiente pasa después de corregir el enlace. Sin cambios en alumnos
reales ni cobros. Además, 32 grupos de comprobación pública legal/registro en
los dos dominios y 12 de páginas públicas, redirecciones y API privada. La prueba
pública se ejecutó sobre e25ea1f; la única modificación funcional posterior es
el enlace de exportación de Cobros, verificado sobre b48cc9e.

Capturas navegables: `.local/release-audit/index.html`. Evidencias alojadas en
`.local/release-audit/hosted`, prueba de precarga en android-payments-fixed.log
y logs de CI en ci-39237423541.log y ci-39238599343.log. Las capturas estables
excluyen los fotogramas intermedios de animación; se comprobó opacidad final del
diálogo antes de capturarlo. Los límites de dispositivos y revisión jurídica
descritos debajo siguen pendientes.

La revisión conserva la publicación anterior de cinturones, fotos y auditoría.
Los nuevos cambios corrigen correo, añaden documentación y registran aceptación
contractual. Las tarifas e integraciones permanecen iguales. El usuario autorizó
30 días de conservación exclusivamente para nuevas academias.

Migración 73 aplicada en staging y principal. Copias de esquema, datos y roles
en `.local/release-audit/migration73/{stage,main}`. Comparación transaccional de
23 tablas idénticas, cero aceptaciones retroactivas, biometría desactivada y sin
permiso UPDATE de evidencias para usuarios. No cambió el plazo de cuentas antiguas.
Registro local con Auth y Mailpit confirma que las aceptaciones reales nuevas
guardan versión, idioma, fecha y ámbito, sin depender de metadatos modificables.

Comandos y resultados antes de publicar:

La revisión alojada detectó una precarga incorrecta de CSV en Cobros. Dos
recorridos Android quedaron esperando `/api/reports`; la captura mostraba la
página cargada. Se reprodujo en el servidor compilado local y se corrigió el
enlace, sin relajar la prueba. Detalles en UX_UI_AUDIT.md.
El bloque de exportación pasa en Chrome y WebKit tras aislar la inyección de
fallos del Service Worker, como en la otra suite de red. La descarga conserva
el contenido, la sede y la página actual. Registro del fallo previo y resultado
en export-prefetch-before.log y export-prefetch-final.log.


| Comando o prueba | Resultado |
| --- | --- |
| `npm test` | 77 aprobadas |
| `npm run test:db` | 73 aprobadas |
| `npm run db:types` | Tipos generados de las migraciones |
| `npm run typecheck`, `npm run lint` | Aprobados |
| `node .local/release-audit/local-env.mjs build --payments-disabled` | Compilación aislada aprobada |
| `node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.ux.config.ts` | 70 aprobadas antes del apagado, dos interrumpidas y dos no ejecutadas; se repitieron los casos afectados |
| Bloque compilado de onboarding, registro, horarios y UX | 19 aprobadas inicialmente; seis registros y tres fallos de red repetidos y aprobados tras corregir el montaje de pruebas |
| Registro ES/EN/PT | Seis aprobados, Chrome/WebKit, correo local real, aceptación rechazada si falta, confirmación, prueba y persistencia |
| Casos públicos | 34 aprobados |
| Consentimiento y fotos | 17 aprobados; una cámara física omitida |
| PWA compilada | Nueve aprobados, Chrome/Pixel/iPhone emulados |
| Cuotas manuales, informes y exportaciones | Cuatro y dos aprobados |
| Legal visual | 54 estados medidos en Chrome/WebKit; PDF de cuatro páginas revisado |

Los logs y capturas quedan en `.local/release-audit`, fuera de Git. Consultar
UX_UI_AUDIT para fallos iniciales y correcciones. El dev server sufrió recargas
continuas al ejecutar compilación y capturas simultáneamente; las verificaciones
afectadas se hicieron sobre el servidor compilado estable. No se atribuye ese
fallo del entorno local a producción. La interceptación Playwright de fallos de
red usa `serviceWorkers: block`, conforme a la documentación oficial; PWA mantiene
sus propias pruebas con el worker habilitado.

Auth publicado: se guardó la configuración y el HTML anterior de los seis correos
de principal; se compararon exactamente los cambios y se aplicaron únicamente los
templates. Segundo config push sin diferencias y config pull comparado con copia:
resto de ajustes idénticos. No se reenvió correo a personas para comprobar el estilo.

Arranque local habitual: Docker Desktop, Supabase local y
`node scripts/local-v3.mjs dev --payments-disabled` en 127.0.0.1:3001. El archivo
local-env.mjs de esta revisión añade una identidad comercial ficticia para las
páginas legales; no carga ni publica esa identidad en los servicios alojados.

Pendientes: asesoría jurídica del titular y comprobación efectiva de contratos de
proveedores; exportación de archivos y retención específica para cambio de proveedor;
teléfonos físicos, cámara, lector de pantalla y clientes nativos de correo. No se
han ejecutado cobros, activado biometría ni tocado Aimos. Los documentos no equivalen
a certificación legal universal. Véase LEGAL_REVIEW_2026-10-19.md.

## 19/10/2026. Negro 0 a 10, referencias y publicación

Código funcional cfdf90bff129f74fe7635d25baa24cce2c7759c5, CI 39177871389 aprobada. Vercel principal dpl_7KjveQ7PF7ipvHtsahxWRYutFjWr y staging dpl_A9hgzSKRHAtGZFzTBshsctL2iz8t, Ready, con alias de dominio comprobados por identificador. Publicación autorizada por el titular. No cambia precios, proveedores, dinero, períodos o permisos.

Selector único Negro en BJJ/BJJ Gi, de 0 a 10. Se deriva el nivel físico exacto para el guardado y el dibujo, conservando registros e historial; no se convierten filas anteriores. Siguiente grado mantiene el recorrido 6/7/8/9/10 y no permite 11. La agrupación de gráficos se hace en servidor antes de ordenar y limitar categorías, y no agrupa Judo. Se añaden alias inversos de Negro / Rojo para mantener una identificación coherente entre interfaz y base.

Edición con botones de 48 px, entrada numérica de 16 px, límites y teclado nativos. Se reutilizan lucide y controles existentes sin dependencias nuevas, arrastres o animaciones de dígitos. ActionForm admite resetOnSuccess=false en la corrección del deporte: una respuesta correcta dejaba el selector nativo vacío pese a haber guardado el registro. La regresión falla antes del arreglo y pasa después; una captura de reset confirmó cancelable=true y defaultPrevented=true. Las altas conservan su comportamiento y otro deporte reinicia el control al cambiar sus opciones.

Migración 202610190072_bjj_black_category aplicada primero en staging y después en principal. Copias de esquema, datos y roles, ignoradas, en .local/black-category/release/stage y main, además de las copias iniciales preservadas. Huellas de 21 tablas idénticas inmediatamente antes/después y ACL/prosecdef de belt_key y academy_insights idénticos. Hash SQL SHA256 9659b8f70ea219ea74f229c5ea49e5c5950160566e0660b54b49575893a2057b. No se ha probado restaurar estas copias. Biometría habilitada: cero sedes.

Comprobaciones ejecutadas:

- npm test: 73 aprobadas. npm run test:db: 71 aprobadas, alias, agrupación Negro y Judo, grados e historial incluidos.
- npm run db:types sin cambios de tipos generados; npm run typecheck, npm run lint y node scripts/local-v3.mjs build --payments-disabled aprobados. CI repite instalación, unitarias, PostgreSQL, tipos reproducibles, lint, build y exportación sobre el código publicado.
- Local: student-profile-ux.spec.ts y student-progress.spec.ts con playwright.ux.config.ts, 10 casos distintos en Chrome/WebKit. Primer pase del nuevo editor con 7 aprobados y 3 fallidos: dos por mayúscula incorrecta en la nueva expectativa y uno por aviso nativo de WebKit al reemplazar el documento con una petición pendiente. Se corrigieron la expectativa y la sincronización; los cuatro casos de perfil/catálogo afectados se repitieron y aprobaron, manteniendo las aserciones de cero errores. El fallo original del selector se resolvió en código, sin debilitar la comprobación de persistencia.
- Otros seis casos de ux-audit.spec.ts, filtro students preserve filters, shared location control y lost server response, en ambos navegadores: aprobados. Conservación de filtros/borrador/entradas tras error, desconexión, respuesta perdida, reintento sin duplicado, clase y material con sede explícita.
- Arranque reproducible: Supabase CLI local, node scripts/local-v3.mjs dev --payments-disabled. Ejecución: node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.ux.config.ts con los archivos y filtros indicados. No carga credenciales alojadas ni permite pagos en estas pruebas.
- Playwright CLI ejecutado con estado del propietario ficticio local. Capturas a 1366/390 y comprobación adicional a 320, sin desbordamiento, teclado, botones medidos y movimiento reducido. Impeccable context una vez y detect manual una vez, 56 avisos consultivos de tokens, sin hallazgos no consultivos. Reutilizados borde/radio existentes y 16 px para el campo móvil. Referencias, motivos y limitación de autenticación Arc en UX_UI_AUDIT.md.
- Navegador alojado: .local/black-category/hosted.mjs stage iphone y main iphone/android con el SHA publicado. Tres aprobados, con ascensos 6 a 10, confirmación honorífica, límites, edición 10/9/8/7, previsualización, guardado en 8 y recarga, selector Negro persistente, nivel Red / White exacto, ES/EN/PT, agrupación real de academy_insights y gráfico. Marcas con scaleX(.55), RTL y posiciones decrecientes. Cero errores de página. Capturas de editor y gráfico revisadas. Solo se modifica el alumno sintético de la fixture de publicación anterior, con revisión y organización comprobadas.
- Doce comprobaciones HTTP/navegador adicionales aprobadas en ambos dominios: ocho páginas públicas con 200, dos redirecciones al acceso sin sesión y dos respuestas 401 de la API privada. La primera expectativa HTTP exigía 307; se contrastó con la [documentación oficial de redirect](https://nextjs.org/docs/app/api-reference/functions/redirect) y se comprobó el retorno real al acceso en navegador. Next transmite esta redirección con meta refresh y estado 200 al haber empezado el documento. No fue necesario modificar la aplicación ni sus permisos.

Logs, capturas y resultados en .local/black-category, ignorados; credenciales solo en archivos locales ya autorizados. Los resultados alojados proceden de los dominios publicados y no de respuestas simuladas. Límites: emulación, sin teléfonos/cámara físicos ni lector de pantalla; no declara WCAG, aptitud para graduar ni precisión facial. Sin cargos, correo a alumnos, fotos reales, costes nuevos o cambios en Aimos.

## 19/10/2026. Auditoría, fotos y cinturones publicados

El titular autorizó expresamente publicar todos los cambios pendientes y aplicar la migración. Código funcional final b1cc5f8d89256b97e11d709ca7488c1ed49d62c8, con base funcional de fotos 814eef3545f62b9899f0ab64edc01d035348ebbf y ajustes CSS posteriores de las marcas. Ambos dominios comprobados con la revisión final: gymindex.app, dpl_CsKpmJEfijt6z7scsHukf1ASi6zs, y staging.gymindex.app, dpl_BnnWo3z69RXeuPpDFE7aN7kQG83e, Ready y con sus alias correctos. Los apartados de entrega local que siguen conservan el estado anterior a esta publicación.

Incluye el bloque completo de auditoría de Alumnos, formularios y foco compartidos, conservación de filtros y borradores, estados de matrícula/acceso separados, foto editable sobre el avatar, subida privada optimizada y ascensos BJJ con fecha, confirmación e historial. Grados más finos y franjas de negro, coral y rojo según la referencia documentada. No cambia precios, permisos, contratos ni proveedores activos.

Migración 202610190071_bjj_senior_progression aplicada primero en staging y después en principal, en transacción y con copia previa de esquema, datos y roles. Reconoce BJJ Gi y permite rojo hasta 10. Las 21 tablas comparadas conservaron exactamente sus valores al aplicarla. Una comparación posterior inicial confirmó también los registros anteriores. Principal añadió tres sesiones de horarios existentes, verificadas por sus identificadores. Durante el cierre se observaron dos cambios de graduación del mismo alumno registrados por otro usuario y, en staging, solo last_synced_at actualizado en tres contratos. No se revirtieron esas operaciones ajenas a la prueba ni se alteraron importes, pagos o períodos. Detalle sin datos personales en activity-result.json. Copias y huellas en .local/ux-release/main y stage, ignoradas y confidenciales. No se ha ejecutado una restauración de estas copias.

La inspección alojada de iPhone detectó márgenes dentro de las fotos de alumno por reutilizar el ajuste de logos. Se corrigió el recorte centrado en navegador y servidor solo para student_photo. Una prueba falló antes de la corrección y pasó después. Los logos conservan sus márgenes y las imágenes existentes no se reescriben. Fuente técnica consultada: https://sharp.pixelplumbing.com/api-resize.

Verificación ejecutada:

- CI 39175263909, aprobada sobre 814eef3545f62b9899f0ab64edc01d035348ebbf: npm ci, 72 unitarias, 71 PostgreSQL/PGlite, tipos reproducibles, typecheck, lint, build y exportación de revisión. CI inicial 39174156395 también aprobada sobre f63bb60. Los cambios posteriores afectan CSS, su documentación y las aserciones de dirección del navegador; se validaron con las comprobaciones visuales indicadas debajo y compilación local final, sin repetir la suite financiera intacta.
- Local: 20 recorridos de auditoría/foto/ascenso en Chrome y WebKit, aprobados. Después del ajuste de imagen, dos recorridos de foto repetidos y aprobados, además de npm test, npm run lint, npm run typecheck y node scripts/local-v3.mjs build --payments-disabled. La suite reproducible está en playwright.ux.config.ts; arranque con Supabase local y node scripts/local-v3.mjs dev --payments-disabled.
- Producción, base 814eef3545f62b9899f0ab64edc01d035348ebbf: dos recorridos completos, WebKit con iPhone 13 y Chrome con Pixel 7, con usuarios, sedes, alumnos e imágenes sintéticos. Alta por diálogo, validación, borrador, guardado único, consulta, filtros de vuelta, cambio de sede, cierre exterior, ES/EN/PT, ascensos con cancelación/fecha/historial y secuencia 6 a 10. Sin desbordamiento horizontal ni errores de página en las ejecuciones finales.
- Afinado solicitado después: marcas un 45 % más finas que en la implementación inicial, cerca de un 31 % respecto al primer ajuste. Sentido explícito de derecha a izquierda tras la última corrección del titular. Cuatro recorridos locales de ascenso repetidos y aprobados. Ocho comprobaciones visuales publicadas en iPhone/WebKit y Android/Chrome: blanco, negro, rojo y listado compacto, con posición decreciente de las marcas y primer grado a la derecha. Dos recorridos locales adicionales comprobaron ese orden y los márgenes. Dos compilaciones locales CSS aprobadas; sin cambiar niveles ni secuencias.
- R2 por la interfaz publicada: subida, lectura privada, recarga con imagen decodificada, recorte sin margen, sustitución, retirada y rechazo anónimo. WebP 256 por 256, sin EXIF y dentro de 64 KiB. Se comprueba la revocación inmediata de lectura; el borrado físico de archivos retirados queda al proceso de limpieza existente.
- Staging: recorrido móvil completo, con estado de almacenamiento no disponible. No se habilitó R2 allí. Catorce grupos HTTP aprobados en ambos dominios, páginas ES/EN/PT y trece archivos JavaScript públicos revisados sin coincidencias de las credenciales privadas comprobadas. Capturas reales antes/después e inspección adicional mediante Playwright CLI.

Evidencias locales en .local/ux-release: ci-final.json, ci-final.log, unit-crop.log, crop-browser.log, build-crop.log, rtl-browser.log, vercel-verify.json, main/iphone-result.json, main/android-result.json y capturas. Los estados de sesión, credenciales y copias nunca se versionan. Los destinatarios ficticios de esta comprobación están suprimidos para evitar correo posterior. El primer recorrido WebKit completó las tareas pero registró errores nativos de peticiones al forzar cambios de documento con solicitudes pendientes; se conservó el diagnóstico y se repitió esperando el fin de red, con la aserción de cero errores intacta. No se cambió la aplicación para ocultarlos.

Límites: emulación de navegador, sin prueba con teléfonos físicos, cámara física ni lector de pantalla. No declara conformidad WCAG ni precisión facial. Biometría real sigue desactivada. Sin cobros, correos a alumnos reales, fotos de personas reales, nuevos costes ni cambios en Aimos. Los módulos y límites no cubiertos por esta entrega permanecen en UX_UI_AUDIT.md.

## 19/10/2026. Ficha simplificada y siguiente nivel BJJ, local

Último ajuste de esta entrega: franjas contrastadas con el PDF oficial IBJJF descargado y renderizado. Cuatro recorridos de ascenso repetidos después, aprobados en Chrome/WebKit, con fondos, límites y número de marcas comprobados. Evidencias finales en fringes-browser.log, build-final.log, types-final.log y lint-final.log bajo .local/student-profile-ux. Los límites blancos, plateados o dorados no se cuentan como grados. No hay publicación.

Se conservan los cambios previos sin publicar. Fuera enlaces de salto y desplegable de foto; la imagen abre el selector mediante botón con foco, lápiz y alternativa de cámara. La misma subida mantiene preparación local, bytes pequeños y control privado. Ascenso BJJ en contexto, con vista previa y fecha de la sede antes de confirmar. Usa el RPC, revisión e historial existentes; un reenvío idéntico no aplica otro ascenso. La edición secundaria sirve para corregir o incorporar niveles. Rayas afinadas un 20 % a petición del titular. Negro con franja roja y límites blancos; coral con franja blanca y límites plateados; rojo liso con franja blanca y límites dorados. Grados en blanco sobre negro/roja, en rojo sobre blanca. Referencia oficial y alcance en BJJ_GRADUATION_DISPLAY.md. No hay graduación automática por asistencia ni certificación.

Migración 202610190071_bjj_senior_progression.sql aplicada solo por psql al contenedor supabase_db_gymindex-local. Amplía rojo a 10 y añade alias BJJ Gi sin reescribir datos ni modificar permisos. No aplicada ni marcada en bases alojadas. Si se autoriza publicar más adelante, conservar primero los controles de copia y comparación y aplicar la migración compatible antes de habilitar el registro del grado 10.

Comandos: npm test, 71 aprobadas; npm run test:db, 71 aprobadas; npm run typecheck, npm run lint y node scripts/local-v3.mjs build --payments-disabled aprobados. Navegador: node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.ux.config.ts student-profile-ux.spec.ts student-progress.spec.ts student-photos.spec.ts --payments-disabled. Primera ejecución 8 aprobadas y 4 fallos por revisión inicial de fixture; se corrigió la preparación y se repitió student-profile-ux.spec.ts junto con student-photos.spec.ts, 6 aprobadas. Total 12 casos distintos aprobados, incluyendo reenvío del POST sin duplicación. No se retiraron aserciones. Capturas y logs en .local/student-profile-ux, fuera de Git. Arranque y límites del informe anterior se mantienen; no se usaron datos reales ni servicios externos.

## 19/10/2026. Auditoría UX/UI, entrega local sin publicar

Base 84d46c4, rama codex/square-v4. Respetar el encargo más reciente: no publicar, push, bases alojadas, datos reales, cobros ni Aimos. Los archivos de revisión aportados por el usuario siguen presentes; no se han descartado. No hay migración ni dependencia nueva.

Se completó el mapa antes de implementar y se recorrió la app local con datos sintéticos. Alumnos conserva filtros/página al crear o abrir ficha, exige sede/deporte inequívocos, explica fecha inválida, conserva entradas ante error de transporte, evita cinta para nivel vacío y separa matrícula de acceso. Nombre largo ya no expande la página; tablet usa tarjetas. ActionForm, LocationField y foco de diálogos corrigen causas comunes; guardia de salida de fotos reutilizada para borrador de alta. No cambia dinero, permisos ni contratos. UX_UI_AUDIT.md contiene pasos de reproducción, decisiones y límites por módulo.

Arranque: Supabase local en Docker y `node scripts/local-v3.mjs dev --payments-disabled`, URL http://127.0.0.1:3001. Nueva configuración playwright.ux.config.ts rechaza entorno alojado y proveedores de pago activos. Ejecutar `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.ux.config.ts --payments-disabled` para repetir sus suites. La verificación de esta entrega se ejecutó por bloques, detallados en el informe: 14 casos UX nuevos, 38 de regresión, 4 de recuperación de contraseña y 3 de consentimiento/cámara, total 59 aprobados distintos, una cámara móvil omitida. Las cinco incidencias iniciales de regresión se corrigieron en sus selectores/esperas y se repitieron con éxito. No se rebajaron reglas ni se eliminaron pruebas válidas.

Otros controles: `npm test` 70 aprobadas; `npm run typecheck`, `npm run lint` y `node scripts/local-v3.mjs build --payments-disabled` aprobados. Capturas antes/después, logs y datos ficticios de inspección en .local/ux-audit, ignorado por Git. Credenciales/sesiones locales no deben versionarse. Los documentos vigentes anteriores describen publicaciones anteriores, no estos cambios.

Pendiente: teléfonos/teclados físicos, lector de pantalla, zoom nativo, estudio con entrenadores y los recorridos parciales del informe. Una ampliación CSS exclusiva de texto expone solapamiento de marca lateral; no se declara WCAG. El borrador no tiene recuperación persistente al cerrar sesión/pestaña o usar Atrás en SPA. No se probaron proveedores externos, precisión facial ni jobs publicados. No se necesita ninguna credencial del titular para revisar este bloque local.

## 18/10/2026. Fotos de alumnos, lector PDF y preparación facial

Implementado: foto privada de cada alumno, comprimida a WebP de 256 por 256 y hasta 64 KiB, sin metadatos, con cámara o galería, sustitución y retirada. Visible en ficha, listado y clase. Añadir alumno abre un diálogo accesible, también desde enlaces de otras pantallas; en móvil ocupa la pantalla y conserva el borrador al cerrarlo. Selector de sede más compacto. Grappling ofrece nivel propio opcional, sin imponer el catálogo BJJ. BJJ mantiene sus cinturones y reglas.

El lector abre el PDF exacto que se descarga, con texto ampliado accesible y firma después del final. Las ayudas explican que los cuatro caracteres incluyen la letra final y que el testigo es el entrenador o personal presente. El archivo aportado por el titular contiene literalmente una política antigua de prueba, no un PDF vacío. Se pide revisar los documentos antiguos sin país antes de nuevas firmas. No se alteran condiciones firmadas ni se inventan datos legales.

Preparado, no activado: adaptador AWS Rekognition, referencias vinculadas a foto, alumno, sede y consentimiento vigente; revisión de caras desconocidas, confirmación manual y deduplicación; revocación y cola persistente de borrado, con recuperación de respuestas perdidas. Producción permanece bloqueada en código. No se ha creado ninguna colección, enviado imágenes a AWS ni medido precisión. El SDK se ha probado con transporte interceptado y la revisión usa candidatos sintéticos. Requisitos de cuenta, coste autorizado, región, uso de datos, piloto y privacidad en FACIAL_PILOT.md. El titular confirma adultos autorizados, pero todavía no ha indicado una sede piloto ni aportado archivos para la prueba.

Migraciones 69 y 70 aplicadas en local, staging y principal. Copias privadas de esquema, datos y roles en .local/recognition-ready/publish. Quince tablas comparadas antes y después conservan sus valores existentes. Ninguna sede facial habilitada ni referencia externa creada. El programador facial de staging está preparado, sin instalar.

Verificación local: 69 pruebas unitarias, 71 PostgreSQL, typecheck, lint y build. Veintitrés recorridos de navegador aprobados entre Chrome y WebKit móvil, con una prueba de cámara física no ejecutada. Incluyen fotos, rechazo de acceso ajeno, formulario, progreso por deporte, PDF completo, firma, retirada y asignación sintética. Playwright CLI confirma el diálogo a 390 px, foco, cierre con Escape y ausencia de desbordamiento. Se corrigieron esperas de refresco y selectores de pruebas; no se atribuyen esos fallos a la aplicación. La revisión detectó y corrigió la caducidad infinita al firmar enlaces temporales de R2. Primera publicación d8b4577a96470fef3cf6191de02648f4de2cdd4c completada en ambos dominios; CI 39167214262 aprobada. Catorce grupos HTTP aprobados. R2 real comprobado directamente con un archivo sintético de 344 bytes: subida firmada, lectura de 256 por 256 sin metadatos, acceso privado de 60 segundos y borrado confirmado con 404. No se utilizó la interfaz publicada para esa subida. Staging tiene OBJECT_STORAGE_PROVIDER=disabled; su intento de subida detectó un control que ofrecía una función no disponible. Se ha corregido para mostrar la indisponibilidad y mantener la retirada de fotos cuando la suscripción es de solo consulta. Dos recorridos locales afectados repetidos y aprobados. Ajuste publicado y verificado con código funcional 05374c6d23d7bc9c989b9e5aaf3d3d5d7bc3674a. Principal Ready dpl_32j4KyACgcMNbXiuNYNACAjWJYmm y staging Ready dpl_8B3bqkPTAhuGXToYz2aMK7F3AAvk, con sus dominios. En staging se ha completado alta por diálogo, aviso de almacenamiento no disponible, PDF exacto de cuatro páginas, ayuda de identidad y bloqueo del proveedor facial, a 390 px y sin errores de página. El PDF descargado tiene contenido extraíble en las cuatro páginas y se ha renderizado para inspección. Catorce grupos HTTP y comparación de quince tablas de principal repetidos después de publicar, aprobados. CI final 39167701497 aprobada: 69 pruebas unitarias, 71 PostgreSQL, tipos reproducibles, typecheck, lint, build y exportación de revisión. El commit posterior de documentación no modifica el código funcional verificado.

Comandos: npm test; npm run test:db; npm run typecheck; npm run lint; node scripts/local-v3.mjs build --payments-disabled. Navegador: node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts, con los archivos biometric-consent.spec.ts, student-progress.spec.ts, student-photos.spec.ts y face-review.spec.ts según la prueba. Arranque: node scripts/local-v3.mjs dev --payments-disabled, con Supabase local. Evidencias ignoradas en .local/recognition-ready. Las primeras pruebas de interfaz fallaron por selectores de etiqueta, comprobación anterior al refresco y una columna de prueba inexistente; se corrigieron sin rebajar las comprobaciones de persistencia. Las dos regresiones de base de datos se actualizaron para exigir la nueva habilitación por sede y conservar los datos anteriores excluyendo únicamente la columna nueva inicialmente nula.

Pruebas externas reproducibles: .local/recognition-ready/stage-flow.mjs utiliza solo el propietario sintético y la sede de staging; .local/recognition-ready/r2-live-store.mjs prueba el almacén R2 con una clave aleatoria nueva y elimina el objeto en finally. Evidencias stage-result.json, stage-consent.pdf, stage-pdf.png, stage-help.png, r2-result.json, http-smoke.json y deployments.json, todas ignoradas. Los abortos de navegación de recursos durante cambios de ruta no fueron errores de página; el resultado de la prueba conserva errors vacío. No se han procesado rostros reales ni activado tareas o credenciales AWS.

Pendiente: cuenta AWS y región aprobadas, coste y política de uso de datos, sede piloto concreta, evaluación y condiciones efectivas, validación con proveedor y teléfonos físicos. Para repetir la subida completa dentro del staging alojado haría falta almacenamiento privado aislado; allí sigue desactivado y no se copiaron credenciales de producción. La subida por interfaz se verificó localmente y R2 se verificó directamente, sin presentar ambas pruebas como una única prueba de interfaz alojada.

## 18/10/2026. Portugal, Brasil y Georgia en documentos de consentimiento

Implementación y verificación local terminadas. Se añaden PT, BR y GE a los países por sede, portugués de Brasil y georgiano al lector, firma y PDF, manteniendo ES/EN/PT/DE. Portugal usa RGPD, Lei 58/2019 y CNPD. Brasil sustituye fundamento y derechos por LGPD y ANPD. Georgia usa su ley de datos, consentimiento escrito, reglas de menores y State Audit Office vigente; advierte el requisito estricto de necesidad del artículo 9. La biometría sigue desactivada. Fuentes y límites en CONSENT_JURISDICTIONS.md. No es una validación jurídica de cada academia.

Migración 68 aplicada en local, staging y principal con copias privadas de esquema, datos y roles en .local/consent-six/publish. Las trece tablas comparadas conservan todos sus valores al aplicar la migración en cada entorno. No se reescriben textos firmados, declaraciones ni hashes. Amplía valores permitidos y declaraciones de nuevas firmas, conservando los permisos y funciones anteriores.

Pruebas: 64 unitarias y 69 PostgreSQL aprobadas; diez recorridos de consentimiento en Chrome y WebKit móvil aprobados, con firma, persistencia, PDF y regresiones de idioma, retirada y nueva versión. Repetidos los dos recorridos georgianos tras corregir un fallback de nombres de país del navegador. Tipos reproducibles, typecheck, lint y build final aprobados. Tres PDF firmados sintéticos, de cuatro páginas, renderizados y revisados; comprobación de límites y extracción de caracteres aprobada. Playwright CLI a 390 px confirma selección, idioma y aviso de texto obsoleto. Detector de interfaz: sin hallazgos. No se han probado teléfonos físicos, reconocimiento real ni datos reales de alumnos.

Comandos reproducibles: npm test; npm run test:db; npm run db:types; npm run typecheck; npm run lint; node scripts/local-v3.mjs build --payments-disabled; node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts --grep 'native document|location country|policy, witnessed'. Repetición afectada: mismo comando con --grep 'GE native'. Arranque local: node scripts/local-v3.mjs dev --payments-disabled, requiere Supabase local activo. Evidencias privadas en .local/consent-six: unit-final.log, db.log, browser.log, ge-final.log, build-final.log, PDF y capturas. No versionar copias, sesiones ni credenciales.

Publicado y verificado: código funcional 64b4ab56307632c6dc4e5af7de9c12d5ac4fa124. Principal Ready dpl_7JQNaFbveTSa74X9sDE5ERVBNdab, con gymindex.app; staging Ready dpl_E7PWbFpM6BZpqxyCVH9x2nzHTda2, con staging.gymindex.app. CI 39162635426 aprobada: 64 pruebas unitarias, 69 PostgreSQL, tipos reproducibles, typecheck, lint, build y exportación de revisión. Diez grupos HTTP aprobados. Principal conserva las trece tablas comparadas también después de publicar. En staging se han completado los tres recorridos nativos PT/pt, BR/pt-BR y GE/ka a 390 px: nueva política, lectura, firma, recarga y PDF privado. Los dos documentos firmados anteriores conservan exactamente su contenido y hash. Evidencias en .local/consent-six/stage-results.json, stage-PT.pdf, stage-BR.pdf, stage-GE.pdf y sus capturas, sin secretos en Git. Los commits posteriores de documentación no cambian el código funcional verificado.

## 18/10/2026. Consentimientos por país e idioma

Publicado y verificado: país explícito por documento de sede, separado del país del equipo y del idioma. Bases para España, Irlanda y Alemania; documentos y firma en ES/EN/PT/DE. Otro país requiere texto revisado localmente. Alemania solicita autoridad competente del estado federado y explica el requisito condicionado de delegado. Cambiar contexto exige regenerar o confirmar adaptación. Detalle y fuentes oficiales en CONSENT_JURISDICTIONS.md.

Migración 67 aplicada con copia de esquema, datos y roles en staging y principal. Trece tablas conservan sus valores anteriores, excluyendo únicamente las tres columnas nuevas y vacías de políticas. Las firmas y hashes anteriores no se modifican. Código funcional f7c5fc422fec583a666419261044e454655ff7d0 publicado. Principal Ready dpl_7n2RuwnLioeQBQMAzjvhX4bRC8d1 con gymindex.app y www; staging Ready dpl_3Ptsfb8QUo5zPmfqRVfhKBUpNRXo con staging.gymindex.app. Diez grupos HTTP aprobados y trece tablas de principal conservadas también tras publicar.

Verificación: npm test, 63 aprobadas; npm run test:db, 68 aprobadas; tipos, lint y compilación aprobados. Dos recorridos nuevos de país, idioma y firma alemana en Chrome y WebKit móvil, y dos recorridos de lectura, firma, nueva versión y retirada aprobados. Además, tres recorridos de fotos/cámara sintética aprobados y una cámara móvil omitida. Un selector inicial de la prueba no coincidía con el nombre accesible; se cambió a rol combobox y se repitieron los dos recorridos afectados, sin rebajar aserciones. PDF alemán real de cuatro páginas renderizado y leído; interacción adicional con Playwright CLI a 390 px sin desbordamiento. No hay prueba en móviles físicos ni dictamen jurídico de una academia. Staging externo: nueva versión alemana, aviso de condiciones cambiadas, lectura, firma, recarga y PDF privado comprobados a 390 px. Registro sintético d5a3c6a8-7694-4b00-a18b-11c200124855; contenido y hash de la firma anterior da0587ad-5177-49a5-a7fd-1ee216498746 permanecen idénticos. Ningún dato real de alumnos utilizado. CI 39158171446 aprobada: 63 pruebas unitarias, 68 PostgreSQL, tipos reproducibles, typecheck, lint, build y exportación de revisión. Los commits posteriores de documentación no cambian el código funcional verificado.

Evidencia reproducible ignorada en .local/consent-country: unit.log, db.log, typecheck-final.log, lint-final.log, build.log, browser-country.log y browser-existing-fixed.log. Capturas editor-mobile.png y german-consent-mobile.png; PDF german-consent-mobile.pdf y de-page-1.png a de-page-4.png. Ejecutar node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts con Supabase local iniciado. Los dos recorridos nuevos y el par de regresión se ejecutaron también separados con --grep. Las pruebas remotas se limitan al staging y datos ficticios.


## 18/10/2026. Cinturones seleccionables y revisión del consentimiento

Entrega publicada: 08f6792210c95058491db4225e1b919503b7c25f. CI 39156231649 aprobada. Principal dpl_AFQNR1EeRU5kbdfwdxEacGGEM6bx y staging dpl_AENA6i6WYCwRraM4j9QU8U1zP73L, Ready y con alias comprobados. Catálogo BJJ de veinte opciones, niveles personalizados con color y grados visibles. Nombres canónicos para altas nuevas y agrupación de variantes históricas sin modificar las fichas. Blanco a marrón 0 a 4, negro 0 a 6, grados superiores 7/8/9 y variantes infantiles hasta 11 marcas. Judo conserva límites independientes. No se deducen ascensos ni se corrigen erratas por aproximación.

El generador exige información concreta de destinatarios, transferencias, conservación, copias y delegado si existe. Se explica la alternativa manual, retirada, límites de las fotos, menores y ausencia de exención de responsabilidad. Nuevas evidencias incluyen identidad del alumno, sede, equipo, política y caducidad dentro del hash. Cambiar nombre o nacimiento exige renovar el permiso, sin alterar las condiciones antiguas. Se coordina firma con edición de ficha. La evaluación jurídica y sus límites están en CONSENT_REVIEW_2026_10_18.md.

Evidencias locales: npm test, 62 aprobadas; npm run test:db, 67 aprobadas; repetición de tests/db/belts.test.ts y tests/db/biometric-consent.test.ts, nueve aprobadas. npm run db:types, npm run typecheck, npm run lint y node scripts/local-v3.mjs build --payments-disabled aprobados. node scripts/local-v3.mjs test student-progress.spec.ts, seis aprobadas. node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts, cinco aprobadas y una omitida de cámara móvil. Firma, cambio de versión y retirada persistentes; ninguna prueba usa biometría real. Las pruebas de cámara usan imagen sintética.

Inspección: Playwright CLI con sesión propia y datos locales ficticios, selector de cinturones, límites y móvil de 390 px sin desbordamiento ni errores de página. Capturas ignoradas en .local/belts/profile-v3-desktop.png, profile-v3-mobile.png y cli-mobile-editor.png. PDF sintético generado por el código de la aplicación, cuatro páginas revisadas con Poppler. Archivo y páginas en .local/belts/consent-signed.pdf y consent-page-*.png, fuera de Git.

Migraciones 65 y 66 aplicadas en staging y principal. Copias privadas de esquema/datos/roles en .local/belts/publish/{stage,main}. Trece tablas comparadas inmediatamente antes y después, incluidos perfiles, políticas y firmas: sin cambios. Identidades y contextos verificados: GitHub luucabg, principal wittvlzhyhxenabconnd y staging qvwxeownfajlfqtkrdtr. Prueba autenticada de staging con equipo nuevo: tres variantes blancas forman un grupo, cinco grados en blanco se rechazan y color personalizado persiste. Un primer intento con la antigua identidad de pruebas obtuvo cuatro alumnos por reutilizar su equipo existente; se aisló la identidad y se repitió satisfactoriamente. Solo datos ficticios.

No se activan servicios, pagos ni reconocimiento. No se retocan políticas ya publicadas para aparentar aceptación de cláusulas nuevas. Requiere revisión del responsable de cada sede antes de activar biometría. Diez grupos HTTP aprobados. En staging se completó lectura, firma y PDF privado con el mismo código; registro sintético da0587ad-5177-49a5-a7fd-1ee216498746.

## 18/10/2026. Gráficos, fichas por deporte y documento de consentimiento

Publicado bba95eb8500d2aa947fac3b213a75bd9635a45c1. Principal Ready dpl_6aRim3LaaBiuHM4g7k6L6tgNfVVb y staging Ready dpl_qVyyTGvVeYTPKAd9qw62qVRxtU7S. CI 39152652026 aprobada. Conserva el resumen anterior y añade ingresos de seis meses, movimientos y niveles por disciplina con consultas invoker. La ficha admite varias inscripciones deportivas, grados, fecha del nivel y horas de clases confirmadas, sin estimar experiencia anterior. Datos personales en tabla separada con RLS; no se muestran a instructores. No se sustituyen ni se migran contratos de cobro.

El documento se genera con los datos declarados de la sede y del alumno, se lee en un diálogo y se firma en presencia del responsable. Un PDF real se genera desde la versión vigente o la evidencia firmada. Se conserva el hash, testigo y fecha del servidor; no se acredita una firma cualificada. La firma no activa biometría ni certifica la licitud de su uso. Antes del motor real siguen pendientes los controles descritos en BIOMETRIC_CONSENT.md.

Migraciones 63 y 64, compatibles con el código anterior. Backfill solo del nivel conocido, fechas desconocidas vacías. Exportación completa ampliada y nuevas tablas alcanzadas por el borrado del alumno en cascada, conservando los bloqueos de retención. La ficha personal no puede revertir una graduación guardada por otro usuario. Cambiar el nacimiento exige renovar un permiso firmado. Sin datos de estudiantes reales ni cargos externos.

Verificado: 60 pruebas unitarias, 65 PostgreSQL, tipos generados reproducibles, typecheck, lint, build local y CI aprobados. Pruebas afectadas adicionales de historial completo, RLS, menores, exportación, eliminación y ediciones obsoletas aprobadas. Generación de PDF ES/EN/PT, acentos y nombres georgianos comprobada; PDF de tres páginas renderizado con Poppler y revisado visualmente. Detector Impeccable: cero antipatrones, avisos de escala y paleta documentados en OVERVIEW_DESIGN.md. Auditoría de dependencias de ejecución: cero vulnerabilidades notificadas. Última repetición completa: 18 pruebas de paneles, selector, fichas y gráficos aprobadas; cinco de consentimiento, fotos y cámara sintética aprobadas. Una cámara física no se simula como comprobada: esa prueba se omite en WebKit móvil. Se comprobaron ES/EN/PT, anchos de 320 a 1440 px, contexto de instructor separado, movimiento reducido, lectura completa y firma con persistencia.

Comandos reproducibles:

- npm test
- npm run test:db
- npm run db:types
- npm run typecheck
- npm run lint
- node scripts/local-v3.mjs build --payments-disabled
- node scripts/local-v3.mjs test student-progress.spec.ts overview.spec.ts academy-view.spec.ts
- node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts

Errores encontrados durante la verificación: una espera de prueba buscaba el texto íntegro de una etiqueta que contenía opciones o un textarea controlado. Se corrigió para usar el nombre accesible del control; no se relajaron las expectativas. En WebKit, cambiar las cookies de usuario con peticiones abiertas produjo errores de cancelación de red. La prueba de instructor utiliza ahora un contexto separado, conservando la comprobación de errores y de aislamiento. También se detectó que el selector de fotos podía recibir una selección antes de conectar sus eventos en un dispositivo lento. Se bloquea hasta estar listo, como los formularios existentes, y las pruebas esperan el control habilitado. Las pruebas se repitieron. Las primeras respuestas fallidas no se presentan como éxito.

Publicación comprobada en los dos dominios y migraciones 63 y 64 aplicadas, con copias de esquema, datos y roles previas. Las diez tablas de negocio conservan sus registros al aplicar las migraciones. En principal permanecen idénticas también tras publicar. En staging, la auditoría final detectó una diferencia posterior en student_contracts: solo last_synced_at de cuatro filas, sin cambios de importe, estado ni otras columnas. Se contrastó contra la copia, se documentó y no se revirtió la sincronización. Nueve tablas siguen idénticas. No se utiliza una restauración para aparentar igualdad.

Recorrido alojado con la cuenta ficticia propia de staging: resumen, seis meses seleccionables, alumnos filtrados, ficha, lectura, firma y documento persistido. Descarga real de consent-signed.pdf mediante la interfaz: HTTP 200, 21.843 bytes, tres páginas, firma y huella visibles, no-store y sin copia adicional en R2. PDF servido por Vercel renderizado y revisado con Poppler. Diez grupos HTTP aprobados en ambos dominios, con 16 solicitudes: login ES/EN/PT, acceso privado redirigido sin datos, documentos sin sesión rechazados y cron sin credencial rechazado. No se han probado cargos ni alumnos reales. El primer comprobador de PDF utilizó una ruta relativa sin baseURL de Playwright; se corrigió a la URL de staging y se repitió la comprobación, sin modificar el producto por ese fallo del comprobador.

Copias y evidencia en .local/insights, fuera de Git. release-browser.log y release-consent.log conservan las últimas ejecuciones completas; ci.log, deployments.json, http-smoke.json, los PDF y capturas permiten contrastar el resultado. staging-ui.js reproduce el recorrido con la sesión ficticia guardada localmente. Las claves y sesiones no se versionan. No hay verificaciones visuales privadas en una academia real de producción; la interfaz autenticada se comprueba con datos ficticios en staging y el mismo código publicado. Puede volverse al despliegue anterior dejando las nuevas tablas, funciones y puentes compatibles.


## 18/10/2026. Resumen operativo de la academia

Implementado un resumen con alumnos activos, cobros netos del mes, alumnos distintos con deuda vencida y asistencias de hoy. Los indicadores abren alumnos activos, informes del mes, cuotas vencidas y agenda, conservando la sede. Pasar lista es la acción principal. Próximas clases y accesos habituales preceden a las incidencias completas. El primer uso conserva pasos de configuración con estado explícito.

Los importes incluyen cuotas y material registrados, menos las devoluciones realizadas ese mes, y reutilizan report_summary. No representan beneficio ni liquidación bancaria. La deuda conserva pagos parciales, devoluciones, disputas y bajas. La fecha de vencimiento y las clases de hoy respetan la zona de cada sede. RLS se ejecuta con el cliente del usuario y las funciones nuevas son security invoker. Los profesores no reciben indicadores económicos. La consulta no descarga alumnos ni pagos completos al navegador para agregarlos.

Migración 62, compatible con argumentos anteriores de fee_balances y con filtro de vencidas antes de paginar. No modifica tablas ni registros de negocio. Los datos históricos de una sede no se excluyen al desactivarla. Decisiones y referencias públicas de 21st.dev en OVERVIEW_DESIGN.md. Sin dependencias nuevas ni recuperación de componentes de pago.

Verificación: 59 pruebas unitarias y 62 PostgreSQL aprobadas, incluidos pagos parciales, devoluciones, disputas, vencimientos futuros, alumnos inactivos, paginación y RLS. Catorce recorridos de navegador, tipos, lint y compilación aprobados. La regresión de navegación detectó un fallo de sincronización en el test de conexión: desconectaba la red al cambiar la URL, antes de que apareciera el selector. Se espera ahora a su montaje antes de simular el corte; se conservan todas las comprobaciones de recuperación.

Comandos: npm test; npm run test:db; npm run db:types; npm run typecheck; npm run lint; npm run build; node scripts/local-v3.mjs test tests/integration/overview.spec.ts tests/integration/academy-view.spec.ts. Capturas y registros locales ignorados en .local/overview. Pruebas con datos ficticios en Supabase local y emulación de Chrome/WebKit; no son pruebas en teléfonos físicos ni cobros externos.

Publicación comprobada: código funcional e105b654eda03700fe1f8abceeeb53d0fe1e99ca; principal Ready dpl_DeRVozwnoP9xr6ytxKwx8NN67yJD y staging Ready dpl_9NgeGcmucC9whFykEM9k4zzE7uwp. CI 39148409352 completó pruebas, generación de tipos sin diferencias, typecheck, lint, build y exportación. Migración 62 aplicada en ambos entornos con copia previa y diez tablas de negocio sin cambios. Una comprobación posterior confirma esos mismos registros en principal.

Staging externo: cuenta sintética independiente, un alumno activo, dos cuotas vencidas del mismo alumno por 7 EUR pendientes y 5 EUR registrados manualmente. La interfaz muestra un alumno con deuda y los enlaces abren dos cuotas vencidas, un alumno activo e informes por 5 EUR. Comprobado en navegador a 390 px, sin desbordamiento ni errores de consola. El fixture está identificado como ficticio y se conserva solo en staging para repetir la revisión. No se ha cobrado dinero ni se han utilizado alumnos reales.

Playwright CLI local también registró los dos pagos ficticios de 30 y 20 EUR: la deuda pasó de un alumno a cero y los cobros del mes de 70 a 120 EUR. El contraste mínimo medido de los textos de los indicadores fue 5,53:1, con foco visible y sin desbordamiento a 320, 390, 768 y 1440 px. Ocho grupos HTTP comprueban login, acceso privado y cron sin autorización en los dos dominios. Las redirecciones transmitidas como HTML de Next.js se validan por su destino y ausencia de contenido privado, además del control de caché; no se confunde su HTTP 200 con acceso autorizado.

Evidencia ignorada en .local/overview: browser-final.log, db-final.log, unit-final.log, types-final.log, lint-final.log, build-final.log, cli-desktop-final.png, cli-mobile-final.png, staging-mobile.png, staging-summary.json, http-smoke.json, deployments.json y copias de publish. Los archivos de sesión y credenciales sintéticas permanecen locales y excluidos de Git.

Reversión: el despliegue funcional anterior puede volver a publicarse sin retirar la migración 62, ya que fee_balances conserva los argumentos anteriores y el nuevo filtro tiene valor predeterminado. No hay que restaurar datos ni ejecutar un borrado. Las autorizaciones de cobros de alumnos y de biometría siguen según PROJECT_STATUS.


## Conservación activada y respuesta visual del panel, 18/10/2026

Política activada en principal el 18/10/2026 a las 16:21:34 UTC, exclusivamente para nuevos equipos. Las 511 cuentas SaaS anteriores permanecen sin cambios y sin inscripción retroactiva. Un equipo ficticio creado después recibió siete días de prueba y catorce de conservación. El proceso automático encoló y envió un aviso al correo autorizado; Resend confirmó su entrega. Con fechas aceleradas solo en esa prueba, los procesos alojados eliminaron sus dos objetos R2 y sus registros operativos. Se comprobó la ausencia física de los objetos, la conservación del usuario de acceso y la ausencia de modificaciones en las cuentas anteriores. Después se retiró la identidad ficticia.

La activación usa scripts/activate-new-trial-retention.sql. Bloquea brevemente las tablas implicadas, exige política desactivada y ausencia de inscripciones antiguas, comprueba que no cambian las cuentas y no realiza ningún backfill. Se guardaron copias de esquema, datos y roles en la carpeta local ignorada antes de activarla. Los avisos siguen las cuatro etapas existentes y la eliminación conserva los bloqueos por ausencia del aviso final, pagos, contratos y consentimientos. La identidad de acceso no se borra automáticamente.

El ensayo publicado detectó un fallo no cubierto por la prueba anterior: finish_email elimina el payload al completar el envío, mientras la comprobación del aviso buscaba stage y delete_after dentro de ese contenido. La eliminación se detenía correctamente en held. La migración 61 usa la clave de deduplicación existente, generada en servidor y vinculada al equipo, al propietario y a la fecha exacta. No conserva el cuerpo del mensaje. La regresión ejecuta claim_email y finish_email, comprueba la limpieza del contenido, rechaza un aviso demasiado reciente o con otra fecha y verifica el borrado posterior. Falló antes del cambio y pasó después. Se repitieron las 60 pruebas PostgreSQL y las diez de R2. Los HTTP 503 iniciales quedan documentados; los últimos ciclos finalizaron sin errores.

Interfaz: confirmación con 32 px antes del botón, icono, estado de verificación y acción de 50 px de alto. Selector de sede o equipo mediante transición de React y enlaces nativos de Next.js, sin desactivar prefetch. El indicador permanece visible cuando se cierra el menú y anuncia el destino. Incluye desconexión, teclado y movimiento reducido. Las consultas independientes del contexto se ejecutan en paralelo, con el mismo cliente autenticado y RLS. Onboarding informa de los 14 días y enlaza las condiciones; estas distinguen los equipos anteriores.

59 pruebas unitarias, 60 PostgreSQL, 14 recorridos de navegador en Chrome y WebKit móvil y diez comprobaciones externas de R2 aprobados. Se repitieron los seis registros ES/EN/PT tras ajustar la captura de pantalla. Typecheck, lint y compilación local aprobados. CI 39145580399 aprobada. Doce comprobaciones HTTP después del despliegue; confirmación publicada a 390 px con 32 px de separación y sin desbordamiento.

Comandos ejecutados:

- npm test
- npm run test:db
- npm run typecheck
- npm run lint
- node scripts/local-v3.mjs build
- node scripts/local-v3.mjs test registration.spec.ts academy-view.spec.ts --grep 'public signup|selector closes|scoped staff|pending feedback|location and team' --reporter=line
- node scripts/local-v3.mjs test registration.spec.ts --reporter=line
- node --experimental-strip-types scripts/test-r2-retention.mjs --env=.env.local --env=.env.services.local --bucket=gymindex-dev-private

Arranque: Docker Desktop con Supabase local y node scripts/local-v3.mjs dev en el puerto 3001. El runner aísla credenciales y datos alojados. El test de R2 requiere las credenciales autorizadas y limita las operaciones a sus objetos ficticios. No ejecutar scripts/activate-new-trial-retention.sql otra vez: rechaza una política ya activada.

Publicación: 00c0995243e27e2043180be55c0bf3cdbc6d6966. Principal dpl_5wT13ABS7uFmZTXiVVrXPUa79owL y staging dpl_7qYsbWeH5aSbLpkpd9HMgXjT8SuF, ambos Ready. Migración 61 aplicada en local, staging y principal. Copias previas y diez tablas de negocio comparadas sin cambios en cada entorno alojado. No hay nuevo precio, cargo ni integración activada. Se conservan Stripe, Square y los límites de biometría.

Evidencia local ignorada: .local/retention-activation/activation.json, mail-evidence.json, automation-evidence.json, result.json, public-smoke.json y confirmation-mobile.png. Las copias y el archivo fixture.local.json son privados y no se versionan. El ensayo publicado se ejecutó con .local/activate-retention.mjs; no llamó manualmente a los ejecutores para simular su programación. Las fechas de conservación y envío se adelantaron solo para la prueba. La ventana de archivos se aceleró tras observar el estado purging creado por el ejecutor automático.

Límites: los 21 días naturales y teléfonos físicos siguen sin ensayo. La prueba de correo local usa Mailpit; la del aviso de conservación publicado usa Resend y su evento firmado delivered. Las pruebas R2 usan almacenamiento real con PostgreSQL aislado; el ensayo alojado usa Supabase y R2 de principal con un equipo ficticio separado. Cuentas anteriores conservadas. No hace falta una acción del titular para esta entrega.

## Revisión del registro público y contratación normal, 18/10/2026

El titular ha creado una cuenta nueva mediante el formulario público de gymindex.app, recibido y confirmado el correo y completado equipo y sede desde otro navegador. Auth confirma el usuario verificado; la base confirma onboarding terminado, una sede, siete días exactos de prueba y ninguna suscripción. Sus capturas muestran el plan de 49 EUR y el fin de prueba el 25 de octubre. El alta pública y el proveedor de correo están habilitados; se exige confirmación. La configuración SMTP alojada no presenta diferencias con la prevista. En producción, el correo comercial permite destinatarios normales aunque conserve la lista utilizada por staging; los destinatarios .test siguen excluidos.

Se incorpora tests/integration/registration.spec.ts: enlace de prueba de la landing, formulario real, correo entregado a Mailpit, enlace que no se consume al abrir o recargar, confirmación desde otro contexto de navegador, equipo y sede, siete días de prueba sin cliente ni suscripción Stripe y persistencia al recargar. ES/EN/PT en Chrome de escritorio y WebKit móvil. La primera ejecución detectó que Supabase local usaba su plantilla predeterminada y no admitía el puerto 3001. Se corrigió supabase/config.toml para usar la plantilla de confirmación versionada y admitir ambos puertos locales. Se reinició la pila conservando sus datos. La configuración de Auth publicada ya era correcta y no se modificó.

El onboarding prometía una fecha de borrado en Configuración basándose en que Stripe estaba habilitado, aunque la política de eliminación de principal sigue desactivada. Ahora informa de consulta y exportación al terminar y de que solo se paga al contratar. Los equipos inscritos en la política conservan su aviso específico con fecha. No se ha activado ni aplicado ningún borrado. README y PRODUCT se actualizan para distinguir contratación SaaS real de cobros deportivos y biometría pendientes.

Comprobaciones ejecutadas:

- `node scripts/local-v3.mjs test registration.spec.ts onboarding.spec.ts saas-billing.spec.ts`: 13 aprobadas. Auth, correo capturado, base y navegador reales locales. El transporte de Stripe está simulado en saas-billing.spec.ts.
- `node scripts/local-v3.mjs test registration.spec.ts`: seis aprobadas tras añadir el acceso desde la landing. Capturas sin secretos en .local/v3-test-results, incluidas versiones de escritorio y móvil revisadas.
- `npm test`: 59 aprobadas. `node --experimental-strip-types --test tests/db/saas*.test.ts tests/db/trial-lifecycle.test.ts`: nueve aprobadas en PostgreSQL/PGlite aislado.
- `npm run typecheck`, `npm run lint`, `node scripts/local-v3.mjs build`: aprobados.
- API Stripe Sandbox externa: dos sesiones normales nuevas, sin oferta privada, conservan 0 EUR iniciales durante la prueba y 49 EUR tras terminarla. Repetir cada petición devuelve la misma sesión. No se completaron estas dos sesiones en navegador: el control de navegador informó acceso desactivado incluso después del aviso del titular. Se vencieron solo esas sesiones ficticias sin completar, sin suscripciones ni cargos.
- Consulta fresca de los Checkouts Sandbox anteriores completados: uno conserva el tramo de prueba y otro tiene factura pagada de 49 EUR; ambos asociados correctamente. No se presenta esta consulta como una nueva compra.
- `node .local/stripe-launch/verify-hosted.mjs --runtime`: ES/EN/PT 200, acceso privado sin sesión redirigido y no-store, procesos de cobros y correo 200, sin pendientes ni fallos, peticiones anónimas 401 y webhook sin firma 400. Firma sintética ignorada 200 y once scripts públicos sin secretos configurados. Los procesos se invocaron manualmente en esta comprobación.
- `node scripts/check-stripe-readiness.mjs --live`: 17 controles aprobados; verificación actual no disponible porque la API omite requirements. No acredita un cargo bancario ni una transferencia.

No se hizo un cargo positivo real. Sigue pendiente comprobar el primer pago bancario cuando se produzca con autorización, revisar la apertura de la política de conservación solo para nuevas pruebas y configurar salida manual de soporte si se quiere responder con soporte@gymindex.app. El reconocimiento facial y los cobros reales a alumnos siguen fuera de la oferta operativa. Los teléfonos físicos y la recuperación completa de servicios externos conservan sus pendientes de PROJECT_STATUS.

Publicado ac1f484e5449a745d3f58fb62d5caa17816b9116. Principal Ready dpl_4wRrE7PqEzNcHJo1K37twYRyLNRH y staging Ready dpl_5aeCLG7nKoGRw66j17eqejzBonMj, con sus dominios comprobados. Los seis formularios de registro ES/EN/PT responden 200 después de publicar; esto acredita disponibilidad de las páginas, no apertura de altas en staging. No se modificó la base alojada ni sus políticas. CI 39142757207 aprobada: 59 pruebas unitarias, 60 PostgreSQL, tipos generados sin diferencias, typecheck, lint, build y exportación de revisión.

## Contratación bonificada al 100 %, 18/10/2026

Contratación en e1a4ff48ca16921e95ad1476dfd1b6f59080b9a9 y encabezado en ee630439162740effb38f54dcbcb5bf20598f32a. Oferta privada asignable solo por operador, vinculada al cliente y equipo. Promoción permanente del 100 %, una contratación, sin tarjeta y total cero comprobado antes de redirigir. Checkout versión 3 conserva la promoción para reintentos y recuperación; las operaciones anteriores mantienen sus parámetros. Los precios públicos no cambian. La clave restringida live recibe solo dos permisos nuevos, Coupons y Promotion Codes, autorizados expresamente por el titular.

Verificación local: npm test, 59 aprobadas; npm run test:db, 60 aprobadas; db:types, typecheck, lint y build aprobados. La regresión SQL detectó el orden alfabético de los triggers: el proveedor ahora se ejecuta después de la prueba gratuita para que la oferta permanente empiece de inmediato a cero. Las pruebas comprueban que usuarios y service_role no puedan asignarse descuentos, que otro equipo no pueda utilizarlos y que las operaciones normales conserven sus días restantes.

Staging publicado Ready dpl_9s2qn14kx7Ed3rYiWczhvHPYjPpJ. Checkout externo completado en navegador con usuario ficticio, sin tarjeta. Una sesión tras reintento, una suscripción activa y factura pagada de cero; ningún cargo. Cinco eventos procesados sin fallos al invocar el proceso alojado; no se presenta esa invocación manual como ejecución automática. El propietario ficticio ve Suscripción activa en Configuración. Los correos .test no se envían al exterior. Captura .local/stripe-offer/stage/subscription.png.

Migración 60 aplicada a staging y principal con copias de esquema, datos y roles. Siete tablas de negocio comparadas antes y después, sin cambios. No se ha activado la eliminación de academias en principal. Evidencias y scripts operativos en .local/stripe-offer, excluidos de Git. Comandos: node .local/stripe-offer/manage.mjs stage verify; node .local/stripe-offer/manage.mjs main verify; node .local/stripe-offer/deploy-main.mjs. El modo grant modifica exclusivamente el equipo identificado en su archivo privado; no ejecutarlo sobre otro cliente ni repetirlo como consulta.

Publicado ee63043: principal Ready dpl_2YQ826reY3aCCmbEEYWkh6LJYH54, con gymindex.app y www; staging Ready dpl_aJdKwvvNH7WancNohy5T9M9bAsdP. CI 39139574422 aprobada sobre e1a4ff4: 59 unitarias, 60 PostgreSQL, tipos, lint, compilación y exportación. El cambio posterior del encabezado pasa typecheck y lint; tres pruebas Playwright locales con Auth a 1440, 390 y 320 px comprueban siglas, nombre, enlace y ausencia de desbordamiento, también con un nombre largo. Compilaciones Vercel aprobadas en ambos entornos.

El escudo del equipo se sustituye por sus siglas y el nombre a la derecha, por ejemplo TF y Team FM. Se conservan las imágenes subidas por los equipos. Evidencia local en .local/stripe-offer/logo-1440.png, logo-390.png y logo-320.png. Comando: node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config=.local/logo.playwright.config.ts. Configurar Test comprobado en el navegador de producción.

Checkout live del equipo Test completado con consentimiento explícito del titular. Stripe confirma una suscripción activa y factura pagada de cero, sin tarjeta ni cargo; el navegador vuelve automáticamente a la configuración del mismo equipo. Cinco eventos completados sin errores por el ciclo automático de las 15:32 UTC, HTTP 200, último éxito a las 15:32:06. No se invocó manualmente para completar esa contratación. La asociación con el equipo es correcta y el panel pasa a Suscripción activa sin recarga manual. Portal live comprobado: factura pagada, ningún método de pago y siguiente importe estimado cero. Capturas main/subscription.png y main/portal.png en .local/stripe-offer. No hay autorización para cargos positivos. Una factura de cero no acredita cobro de tarjeta, 3DS ni transferencia bancaria; esas pruebas de tarjeta se realizan en Sandbox, sin exigir una autocompra live.

Correo real de alta enviado por el ciclo alojado de las 15:35 UTC, respuesta HTTP 200. Una salida sent y eventos firmados de Resend sent y delivered al titular autorizado. No se forzó la cola para esta contratación. El comprobador local se corrigió para leer la evidencia de entrega por SQL de operador; service_role carece deliberadamente de lectura directa de esa tabla. No se modificaron sus permisos. Resultado completo ignorado: .local/stripe-offer/main/result.json. Continúan separados los pendientes de Square live, biometría, recuperación completa y activación del borrado para nuevas pruebas.

Después de la entrega automática se ejecutó node .local/stripe-launch/verify-hosted.mjs --runtime: configuración principal correcta, ES/EN/PT 200, acceso privado sin sesión redirigido y no-store, procesos autenticados 200 y anónimos 401, firma ausente 400, firma sintética ignorada 200 y once scripts sin coincidencias con los secretos comprobados. Estas invocaciones posteriores de los procesos son manuales. El auditor node scripts/check-stripe-readiness.mjs --live devuelve 17 controles aprobados y verification_current unavailable porque la API no devuelve requirements; código de salida 1 conservado, sin afirmar aprobación completa de ese auditor.

## Integración SaaS real, 18/10/2026

Implementado el modo real exclusivo de la suscripción SaaS, limitado a cuenta, origen, proyecto y base principales. Cuotas de alumnos y Square conservan Sandbox. Checkout versionado, reintentos idempotentes, días gratuitos restantes, firma y entorno de eventos, recuperación periódica, baja al final del período y avisos con validación del propietario. Condiciones y privacidad ES/EN/PT, datos autorizados en variables privadas. Sin Stripe Tax ni cargos reales ejecutados.

Cuenta propia con cobros y transferencias activos en el panel, cuatro precios, portal, webhook, marca, recibos y recordatorios configurados. La API omite requirements; el auditor lo declara unavailable. El propietario confirmó el correo de soporte reenviado. No se ha configurado un buzón de salida para contestar manualmente como soporte.

Verificación externa en staging: Checkout con días gratis y cero inicial; segundo Checkout con factura de 49 EUR pagada en Sandbox; ambos vinculados al contrato correcto, sin duplicación al reintentar. Retorno al panel y portal comprobados en navegador. Cancelación desde el portal durante la prueba y cancelación de la cuota pagada mediante API Sandbox; conserva acceso hasta el 18 de noviembre. Cuatro correos de estado al destinatario autorizado constan delivered en eventos firmados de Resend. No se atribuye esta evidencia a cobros live.

Se corrigió la interpretación de account.updated de la cuenta propia: sus cambios de perfil no son incidencias de Connect. Dieciséis eventos Sandbox se reprocesaron tras corregir la causa. Ciclo alojado: veinte procesados, cero fallos; siguiente ciclo: uno procesado, cero fallos. Backlog de cobros cero.

Migraciones 58 y 59 aplicadas en local, staging y principal con copias previas; siete tablas de negocio sin cambios. La segunda evita que destinatarios .test consuman cupos de envío externo. Se cancelaron 400 correos sintéticos antiguos de principal conservando sus registros y contenido. Auditoría previa: ningún destinatario pendiente externo. Principal conserva la política de eliminación de pruebas desactivada hasta verificar contratación real; no hay inscripción retroactiva.

Pruebas finales: CI 39136555033 aprobada sobre 7d2f9dde19b208dcf2e23c4edb8ca490016e9c58, con 58 unitarias, 59 PostgreSQL, tipos, lint, compilación y exportación. Cinco recorridos locales Auth/panel con Stripe simulado aprobados. Doce comprobaciones de páginas legales en cada entorno, ES/EN/PT a 390 y 1440 px, sin desbordamiento.

Comandos y evidencia local ignorada: .local/stripe-launch/stage-check.mjs check, check --paid, cron; migrate.mjs stage mail-proof; legal-qa.mjs; scripts/check-stripe-readiness.mjs --live. Capturas sandbox-cancel.png, stripe-subscription-emails.png, legal-stage-390.png. Las sesiones y credenciales solo están en archivos ignorados. La prueba real con tarjeta y transferencia bancaria sigue pendiente de consentimiento del titular. Reembolsos y disputas SaaS requieren revisión operativa; no se resuelven automáticamente.

Publicación final: código 7d2f9dd en principal Ready dpl_8e76suk1TyC3UiFgjix7gWDAhxHW y staging Ready dpl_73NavGSmsTPV2wR3utAXczxZg6YH. Principal configurado con APP_ENV production, SaaS stripe_live y contratación abierta en servidor y base para la cuenta exacta. Cuotas de alumnos y biometría desactivadas. Cero clientes Stripe en la base principal al terminar, ningún cargo real ejecutado. Los commits posteriores solo actualizan documentación. El despliegue del commit documental 6adf006 fue cancelado por ignoreCommand; se publicó explícitamente 7d2f9dd, cuyo código coincide.

Verificación publicada: ES/EN/PT 200; acceso privado sin sesión redirige al login en Chrome y devuelve no-store. En streaming Next.js puede responder 200 con la redirección en el documento; se corrigió el comprobador local para verificar ese comportamiento documentado, sin cambiar los controles de acceso. Correo y cobros 200, cero fallos y pendientes, acceso anónimo 401. Webhook sin firma 400; evento sintético firmado de tipo ignorado 200. Once scripts públicos sin coincidencias con las credenciales privadas comprobadas. Firma sintética y respuestas HTTP no equivalen a una compra live ni a entrega real de un webhook Stripe.

Comandos finales: node .local/stripe-launch/deploy-main.mjs; node .local/stripe-launch/verify-hosted.mjs --runtime; node .local/stripe-launch/legal-qa.mjs https://gymindex.app; node .local/stripe-launch/migrate.mjs main open; node .local/stripe-launch/migrate.mjs main verify. Evidencia: production-verification.json, legal-main.json, main/verify.log y ci-final.log, todos ignorados. La apertura no crea una suscripción ni ejecuta un cobro. El borrado de academias de prueba sigue desactivado en principal hasta comprobar la primera contratación real.

## Preparación para contratación Stripe real, 18 de octubre de 2026

Publicación verificada: código 14228e28cb151b247dbf63ee14fef7bc48bf243f en main y codex/square-v4. CI 39127954371 aprobada: 53 unitarias, 58 PostgreSQL, tipos, lint, compilación y exportación. Vercel Ready dpl_EHWJy1mYFtN4P7b2JyXGZnDXVDpm con gymindex.app y www. ES/EN/PT HTTP 200, www 308, privado sin caché compartida, cron anónimo 401, pagador inválido 400 y trece scripts públicos sin coincidencias con las credenciales privadas comprobadas. Variables efectivas confirmadas tras publicar: principal disabled, staging solo Sandbox. No hay cambios funcionales de contratación ni migraciones en esta entrega. Staging conserva su despliegue anterior porque el cambio es una herramienta local y documentación.

Solicitud: comprobar qué falta y preparar lo posible, sin activar pagos reales. Se inspeccionó la cuenta gymindex `acct_1URcU0L1q22tuLIq`: Stripe sigue mostrando la verificación del negocio. Se dejó el formulario independiente en España sin enviar identidad, banco ni datos fiscales y sin reutilizar Aimos. Captura sin esos datos en `.local/stripe-launch/business-verification.png`.

Se añade `scripts/check-stripe-readiness.mjs`, de solo lectura, y `.env.stripe-live.example` vacía. Cuenta y entorno exactos antes de leer otros recursos, precios coherentes con el producto, marca, portal, webhook y comprobaciones adicionales del negocio para una futura auditoría live. No crea recursos, no cobra y no imprime secretos. Reporta explícitamente que solo comprueba configuración y no acredita el funcionamiento live de gymindex. No se ha modificado código de ejecución de pagos, ni aplicado migraciones, ni instalado credenciales nuevas.

Verificado ahora: `node scripts/check-stripe-readiness.mjs --sandbox`, doce controles aprobados mediante API real de gymindex-dev. `--live` termina con configuration_file_missing sin peticiones. Cuatro pruebas nuevas con respuestas simuladas; `npm test`, 53 aprobadas; `npm run typecheck` y `npm run lint`, aprobados. No se repitieron compras, correo ni una transferencia bancaria. Las pruebas Sandbox de pagos anteriores siguen documentadas, sin atribuirlas a esta revisión.

Lectura efectiva de Vercel: principal APP_ENV staging, pagos disabled y correo Resend limitado a dos destinatarios. Staging conserva stripe_sandbox y square_sandbox. Consulta agregada de la base principal: cero clientes y suscripciones SaaS Stripe, cero eventos y restricción provider_events_environment_check solo sandbox. Evidencia ignorada en `.local/stripe-launch/current-state.json`; helper de solo lectura `node .local/stripe-launch/current-state.mjs`.

El bloqueo no es solo administrativo. Faltan un modo SaaS live con aislamiento en servidor y base, facturación fiscal, condiciones/contacto públicos y apertura comprobada del correo comercial. El Checkout actual no configura cálculo fiscal ni recogida explícita de identificación fiscal. La landing publica precios sin impuestos. No se ha elegido un tipo de IVA ni activado Stripe Tax. Antes de modificar parámetros de Checkout hay que versionarlos para conservar reintentos idempotentes de operaciones antiguas.

El titular debe completar su verificación en Stripe con datos propios, definir con su asesor el tratamiento fiscal y aportar los datos comerciales publicables. Después, autorización explícita para instalar claves live y para una compra con importe acordado. STRIPE_LIVE_LAUNCH.md contiene el alcance, pasos técnicos y condiciones de aceptación. La política de borrado de pruebas en principal sigue desactivada hasta que contratar funcione. No se requiere habilitar Square ni biometría para la suscripción SaaS, pero la descripción comercial debe reflejar su disponibilidad real.


## Conservación y borrado en R2, 18 de octubre de 2026

Código 8321c45ccb3571399fc625b61c848c02fac9a2f3. CI 39126133820 aprobada: 49 pruebas unitarias, 58 PostgreSQL/PGlite, tipos generados, TypeScript, lint, compilación y exportación. gymindex.app Ready dpl_3CWSbB11ksRTyyFdPSHhoko2L6at; staging Ready dpl_DD11ZNqSTFiGACfuAtYDb4UB6oAq. Ambas bases tienen 57 migraciones, con copia previa de esquema, datos y roles y diez tablas de negocio comparadas sin cambios. La política de eliminación de pruebas sigue desactivada en principal, con cero cuentas inscritas.

Dos fallos reproducidos contra R2 con objetos ficticios: una interrupción antes de guardar la clave final dejaba una imagen sin seguimiento, y una URL de subida todavía vigente podía recrear un objeto después de confirmar su borrado. La migración 57 registra el destino antes de escribir. El borrado espera la ventana de subida y la terminación de solicitudes en curso, sin prolongar el acceso desde la aplicación. La API tampoco elimina una imagen confirmada si se pierde la respuesta de finalización. Los tiempos y límites se documentan en R2_RETENTION.md.

Prueba externa reproducible: diez comprobaciones aprobadas, siete objetos pequeños eliminados al terminar y respuestas 404 posteriores. Comprueba conservación sin aviso final, foto de 72 horas, interrupción, fallo parcial y reintento, borrado de organización después del almacenamiento, aislamiento, acceso privado, caducidad real de la URL y rechazo del intento posterior con HTTP 403. R2 fue real; la base PostgreSQL estaba aislada en memoria. Las fechas de conservación, el aviso enviado y un fallo de almacenamiento se simularon expresamente. No es un ensayo de 21 días naturales ni un fallo provocado en Cloudflare.

Prueba publicada en gymindex.app: identidad y clase ficticias nuevas, subida desde Chrome a 390 por 844, imagen revalidada, clave final registrada y persistencia al recargar. El proceso automático de archivos terminó a 2026-10-18 12:18:02.095249+00, procesó dos archivos caducados sin fallos y devolvió HTTP 200. R2 confirmó ausencia de sus tres objetos físicos. La foto vigente siguió disponible. No se llamó manualmente al endpoint para obtener ese resultado. Después se retiraron los objetos, filas e identidad de esta prueba mediante sus identificadores exactos. No se tocaron alumnos reales ni se activó la política global de borrado. Tras retirar los datos ficticios se compararon de nuevo las diez tablas de negocio, sin cambios respecto a la copia inicial. Captura inspeccionada: .local/r2-release/hosted-photo-mobile.png.

Otras comprobaciones ejecutadas: dos recorridos privados con Auth y Supabase locales, en Chrome y Safari móvil emulado, incluidos recarga, aislamiento, repetición y contenido inválido. npm run lint, npm run typecheck, npm run db:types y compilación aislada aprobados. Escaneo de archivos preparados para Git sin secretos y diff limpio. Configuración R2 publicada comparada con la autorizada sin revelar sus claves. Proveedores de pagos de principal desactivados; staging conserva sus Sandbox. Comprobación HTTP posterior: ES/EN/PT 200, www 308, rutas privadas sin caché compartida, cron anónimo 401, pagador inválido 400 y trece scripts públicos sin coincidencias de las credenciales privadas comprobadas.

Comandos: npm test; npm run test:db con TZ=UTC; node --experimental-strip-types scripts/test-r2-retention.mjs --env=.env.local --env=.env.services.local --bucket=gymindex-dev-private; node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config=.local/r2.playwright.config.ts; node .local/build-payment-staging.mjs. Evidencia ignorada en .local/r2-release: regression-red.json, external-retention.json, hosted-config.json, hosted-evidence.json, ci.json, copias y huellas antes/después. El script versionado no utiliza bases alojadas. El preparador publicado .local/r2-hosted.mjs no debe repetirse para consultar resultados, ni reutilizarse sobre otra cuenta.

Límites: no hay prueba en teléfonos físicos, barrido de objetos históricos sin metadatos, restauración completa ni eliminación de copias descargadas. El borrado integral de una academia se verificó con SQL aislado y R2 real, no se habilitó globalmente en principal. La limpieza automática de archivos sí quedó comprobada en la aplicación publicada. No hace falta intervención del titular para esta entrega; habilitar contratación y después la política de bajas de pruebas sigue siendo una decisión separada.

## Prueba sin tarjeta, conservación y primera renovación, 18 de octubre de 2026

Código 15bbf5e4b8dfed5c30384ee2b58def059b47ec12. CI 39124372663 aprobada sobre esa revisión. Staging Ready dpl_3P5tme13GMiZKbVcnXZenudswNnN; gymindex.app y www Ready dpl_Aastpr2N3qwzbnDSXaURpeRL9AfZ. Migraciones 55 y 56 aplicadas a principal y 56 a staging, con copias de esquema, datos y roles y comparación de siete tablas de negocio sin cambios. Ambas bases tienen 56 migraciones. La política está activada solo en staging y únicamente para nuevas pruebas. Principal no programa borrados mientras no permita contratar. Sin Stripe live, Square live, Aimos ni datos reales de alumnos.

Implementado:

- Siete días sin tarjeta desde crear el equipo. Al terminar, lectura y exportación durante catorce días para las nuevas altas inscritas en la política. Fechas explicadas durante el onboarding y en Configuración. ES/EN/PT conservados.
- Avisos deduplicados dos días antes de terminar la prueba, al terminar, siete días antes del borrado y tres días antes. El envío vuelve a validar al propietario y descarta avisos si ya se contrató.
- Borrado con bloqueo de nuevas operaciones, espera de limpieza de archivos y transacción explícita. Se suspende por falta de aviso final, obligaciones económicas, relaciones externas o consentimientos firmados. No cancela contratos de alumnos ni borra cuentas anteriores. Conserva el usuario de acceso y distingue copias de seguridad.
- Exportación del propietario en CSV de alumnos o JSON de 31 tablas de registros. Paginas de 500 filas, columnas permitidas y comprobación de permisos en cada petición. No incluye fotos, adjuntos, credenciales ni enlaces privados. Una petición fallida no descarga un archivo incompleto.
- Stripe guarda el fin original en la operación idempotente y usa ancla de facturación sin prorrateo. Admite menos de 48 horas restantes. La URL de retorno no concede acceso. El panel reconoce una suscripción confirmada que aún conserva días gratis y retira el aviso de contratar.

Verificación local: npm test, 49 aprobadas; npm run test:db con TZ=UTC, 56 aprobadas; tipos, lint y compilación aislada aprobados. Cinco integraciones mediante Auth y Supabase local aprobadas, incluida descarga móvil, interrupción y reintento, petición caducada, espera automática y confirmación manual. Las fechas, Stripe y liquidaciones de esa suite son artificiales. El borrado local conserva otra academia, bloquea nuevos Checkout y espera confirmación de archivo; no se presenta como borrado R2 real. Capturas local y alojada inspeccionadas.

Verificado externamente en staging:

- Checkout mensual con 24 horas restantes y anual con siete días. Ambos completos con no_payment_required, total 0, medio de pago guardado y ninguna factura inicial. Vuelta normal al panel conservando sesión. La conciliación de las 11:37 UTC vinculó las suscripciones y conservó trialing y la fecha original.
- Test Clocks avanzados al fin original más una hora. Stripe generó y pagó una factura de 49 EUR mensual y otra de 490 EUR anual. Un Checkout, una suscripción y una factura por cliente; ningún cargo real. Webhooks auténticos y conciliación alojada de las 11:42 UTC marcaron active. No se esperó un mes ni un año naturales.
- Reintento abandonado con fecha ya caducada. Stripe devuelve StripeInvalidRequestError sin param y con un mensaje específico. Se reprodujo y corrigió esa diferencia; la petición recuperó un único Checkout de 49 EUR, sin completar ni cobrarlo. La operación anterior se retiró solo después de comprobar que no tenía sesión externa. Una primera versión del test omitía customer en su respuesta simulada; se corrigió el fixture, manteniendo el control de asociación.
- Aviso real generado por el proceso de las 11:37 UTC y enviado a lucabenidze2@gmail.com por el cron de las 11:40. Un intento, sin errores; webhook Resend delivered. Acredita aceptación por el servidor destinatario, no lectura del correo. La fecha del fixture se adelantó deliberadamente; no se esperaron siete días. Un primer preparador reutilizó el equipo del usuario de prueba por la idempotencia existente: se restauraron exclusivamente esas filas sintéticas y se creó otra identidad para el aviso. No se tocaron academias reales.
- Copia JSON completa descargada desde la aplicación alojada en navegador de 390 por 844, 31 tablas, una organización y una sede sintéticas, sin desbordamiento. Confirmación de suscripción visible y ausencia de botón para repetir contratación.

Comandos reproducibles en TRIAL_LIFECYCLE.md. Evidencia ignorada en .local/trial-release: stripe-before-renewal.json, stripe-final-evidence.json, boundary-evidence.json, mail-evidence.json, hosted-export.json, ci-final.json y copias de ambos entornos. Helpers de lectura: node .local/trial-stage.mjs prove y node .local/trial-stage.mjs mail-check. No repetir prepare, boundary, advance o preparadores de correo para consultar resultados. Capturas sin secretos: stripe-short-zero.png, stripe-annual-zero.png, stripe-annual-active.png y hosted-export-mobile.png.

Comprobaciones posteriores en gymindex.app: ES/EN/PT HTTP 200, www 308, rutas privadas sin caché compartida, cron anónimo 401, pagador inválido 400 y exportación anónima 401 con private, no-store. Trece scripts públicos sin coincidencias de las credenciales privadas comprobadas. Configuración efectiva: principal disabled, staging exclusivamente stripe_sandbox y square_sandbox. Staging: once scripts sin coincidencias, webhook sin firma 400 y aviso de otro entorno ignorado. La comprobación de publicación confirmó el commit exacto y ambos alias principales en estado Ready.

Límites: altas públicas de staging cerradas; las identidades de QA se crearon expresamente en su base aislada, por lo que no es una nueva prueba del registro o SMTP de Supabase. No hay prueba nueva en teléfonos físicos ni borrado alojado de fotos en R2. Exportación sin archivos binarios y sin instantánea transaccional entre páginas. Los casos retenidos por obligaciones requieren revisión, y las copias de seguridad conservan su ciclo propio. No se necesita una credencial nueva para esta entrega; los cobros reales y la activación de la política comercial siguen pendientes de una entrega autorizada separada.

## Staging: reembolsos, disputas, renovación y retorno Stripe, 18 de octubre de 2026

Código 949fb2d150cbadce42efbe8b42a66d60fde18e19. CI 39082985125 aprobada sobre esa revisión: 46 unitarias, 52 PostgreSQL/PGlite, tipos generados, TypeScript, lint, compilación y exportación. Staging Ready dpl_3F95QaePBNdiFi2x7PPS9snruJCr. gymindex.app y www Ready dpl_91SKYrB3PtZuXjHyZJZAvLDTDvp9, mismo código. No se añadió ninguna migración: staging conserva 55 y principal 54.

Recorridos externos nuevos comprobados con datos ficticios:

- Devolución de 3 EUR y después 9 EUR sobre un único cobro Square de 12 EUR. Repetir cada petición reutilizó su devolución. Webhooks y programador alojado persistieron exactamente dos devoluciones, sin duplicar pago ni saldo. Incidencia de falta de cobertura visible. La prueba ejercita devoluciones iniciadas en Square, no un nuevo botón en gymindex.
- Disputas de 88,03 EUR en España e Irlanda. Abierta conserva revisión; aceptada en Sandbox se refleja como perdida. Otra pasó a WON mediante el PDF sintético oficial evidence_won.pdf: se recuperó la cobertura, saldo cero y cierre automático de la incidencia. El panel publicado confirma Pagado. Las acciones del vendedor se hicieron desde su acceso ya existente en API Explorer, sin ampliar los permisos de gymindex. Los estados los genera el simulador oficial de Square, no un banco real ni una respuesta inventada por la prueba.
- Renovación de las dos conexiones por el proceso alojado de las 00:17 UTC. Se adelantó solo la antigüedad guardada de esos fixtures; Square renovó realmente los tokens. Revisión 1 a 2, cifrado actualizado, caducidad nueva y misma aplicación, vendedor y permisos comprobados por API. No se esperaron treinta días.
- Stripe Checkout de 78 EUR ficticios para dos sedes. Retorno automático normal al panel, sesión conservada y suscripción activa tras conciliación, sin trasladar manualmente el callback. Una sesión completa, una factura pagada y una suscripción; cuatro eventos completados y livemode false.

Corrección: la espera del retorno Stripe duraba dos minutos, menos que el ciclo de conciliación de cinco. Ahora espera hasta seis minutos y consulta cada quince segundos solo con la pestaña visible. No ofrece repetir un pago pendiente. Al agotar el plazo conserva la comprobación manual. Tres pruebas de integración con Auth y base locales aprobadas, dos de ellas en navegador. La nueva regresión reprodujo el fallo a los cuatro minutos antes del cambio y pasó después; reloj y liquidación de ese test son artificiales. Se corrigió además una carrera en la prueba manual, esperando el final de la última petición antes de cambiar el fixture.

Verificación local adicional: npm test, npm run typecheck, npm run lint y node .local/build-payment-staging.mjs aprobados; git diff --check limpio. Detector Impeccable sin hallazgos para el componente modificado. El panel alojado se abrió y se comprobaron saldos y avisos después de publicar en staging. El ciclo automático de las 00:32:07 UTC procesó tres trabajos sin error; cero eventos fallidos y cero operaciones Square que requieran atención técnica. Las incidencias económicas abiertas de fixtures son resultados esperados y no errores de la cola.

Comandos y referencias exactas en PAYMENT_STAGING.md. Evidencia local ignorada: adjustment-partial-open-evidence.json, adjustment-final-evidence.json, refresh-evidence.json, stripe-normal-return-evidence.json, return-regression-red.log, return-regression-final.log y adjustments-ci.log. Capturas sin secretos: adjustments-published-panel.png y refund-published-panel.png. Los helpers de solo lectura conservan aserciones; antes del ciclo automático algunas fallaron por estado todavía pendiente y pasaron después. No repetir los preparadores o cargos para comprobar estado.

Comprobación posterior a la publicación principal: ES/EN/PT HTTP 200, www 308, rutas privadas no-store, cron anónimo 401 y pagador inválido 400. Trece scripts públicos sin coincidencias de las credenciales privadas comprobadas. Variables efectivas verificadas en ambos proyectos: principal disabled y staging solo stripe_sandbox y square_sandbox.

Límites: no se ensayaron pagos reales, caducidad natural de credenciales, teléfonos físicos ni un ciclo mensual futuro. R2 de staging y registro público/SMTP siguen fuera de estas verificaciones. No se necesita intervención del titular para estos cuatro recorridos. No se tocaron Aimos ni datos reales de alumnos. Los proveedores de gymindex.app siguen desactivados y staging solo admite Sandbox.

## Staging: cuota pagada, tarjeta, baja y cola resuelta, 18 de octubre de 2026

Encargo completado en el entorno aislado con datos de alumno ficticios y el correo del titular expresamente autorizado. Código 5f057edff6ffe65b09964c5692378cc84cfc0dc1, CI 39080862576 aprobada sobre ese commit. Staging Ready dpl_7MWjVD8r1JZfWPap9SkLBigFA5bS. gymindex.app y www verificados Ready en dpl_FgNp6E7d2uXFSHUgk5neqkep3FDr, mismo commit.

Se aplicó la migración 55 solo a Supabase staging. La base principal conserva 54 migraciones y sus proveedores de cobro desactivados. El nuevo código no llama a las funciones Square nuevas cuando el proveedor está desactivado; aplicar 55 en la base principal forma parte de una futura habilitación autorizada, no de esta prueba. No se cambió ninguna credencial, cuenta real, contrato comercial ni Aimos.

Correcciones comprobadas:

- Validación del correo antes de crear la operación de checkout, dentro de la transacción. Se admiten contactos de prueba con buzón real solo en el proyecto, origen, base y aplicación Sandbox autorizados, y solo desde la lista de destinatarios de correo configurada. Local continúa limitado a example.test. Usuarios de academia y anónimos no pueden invocar la función privilegiada ni ampliar la lista.
- Los avisos sin vinculación consultan la referencia exacta del cliente en Square. Solo se clasifican como externos si el contrato no existe en esta base y tampoco existen cliente ni recurso vinculados localmente. Se conserva la evidencia y auditoría. Referencias ausentes, ambiguas o contratos conocidos siguen pendientes de conciliación; no se asocian por correo ni importe.
- Se revisó la operación histórica rechazada antes de llamar al proveedor. La búsqueda exacta de su contrato en Square devolvió cero clientes; la base no tenía recursos, cuotas ni pagos. Reparación acotada y auditada en staging: intento expirado y baja cerrada sin inventar un pago. Los 14 avisos antiguos de España e Irlanda quedaron clasificados y conservados. El ciclo automático de las 23:57 UTC procesó 22 trabajos sin errores; cero solicitudes Square que requieran atención.

Recorrido externo nuevo, contrato sintético 3a1c6376-f82b-46c7-bb32-b4ed6d35cf16:

1. Cuota mensual de 12 EUR, formulario real de Square, Visa ficticia y desafío 3DS completados en el navegador normal. Suscripción 09259be6-37ff-4d09-a278-6c749a972b7a. API externa: factura PAID, pago COMPLETED, una suscripción y un solo pago. Conciliación automática, cobertura del 18 de octubre al 18 de noviembre exclusivo.
2. Código enviado por Resend, estado Delivered y eventos firmados recibidos en staging. Se obtuvo del mensaje real, se introdujo en el navegador y se habilitó la gestión del pagador. No se usó un código extraído de la cola de la base.
3. Sustitución por una Mastercard ficticia mediante el formulario. La API de Square confirmó otro card_id en la misma suscripción; factura, pago e importe permanecieron exactamente iguales. No se creó una segunda suscripción ni se saldó deuda mediante un cambio de tarjeta.
4. Baja al final del período desde la página del pagador. Justificante con logo enviado por el programador alojado a las 00:00 UTC y entregado. El ciclo de conciliación de las 00:02 UTC procesó siete trabajos sin error; renews false y cancellation_sync_pending false. Square devuelve una acción CANCEL para el 17 de noviembre, último día activo, mientras el límite exclusivo del período de gymindex es el 18. La primera comprobación comparaba ambas fechas como si fueran equivalentes y falló; se contrastó la definición oficial y la acción programada. No se cambió la cobertura para hacer pasar esa comparación. Consulta con permisos normales: 17 de noviembre covered, 18 ended. No se adelantó el calendario del proveedor.

Verificaciones: 46 pruebas unitarias, 52 PostgreSQL/PGlite, tipos, lint, generación de tipos y compilación aislada aprobadas. La CI exacta también incluye compilación y exportación. Las pruebas locales de transporte son simuladas y se distinguen de las consultas y cobros externos anteriores. Peticiones reales sin verificación rechazan cambio de tarjeta y baja; repetir el cargo devuelve confirmation_pending y conserva el único pago. Playwright CLI comprobó ES/EN/PT a 390 y 412 píxeles: sin desbordamiento, enlace privado retirado del fragmento y actualización de estado HTTP 200. Esto no acredita un teléfono físico. El error HTTP 400 al abrir /pay sin enlace en una sesión vacía corresponde al rechazo esperado de esa petición.

Comprobación posterior a la publicación: ES/EN/PT HTTP 200, www 308, privado no-store, cron anónimo 401 y pagador inválido 400. Trece scripts públicos inspeccionados sin coincidencias de las credenciales privadas comprobadas. Vercel principal mantiene PAYMENTS_PROVIDER disabled y las variables específicas ausentes, cuyo valor efectivo es disabled; staging tiene únicamente los dos proveedores Sandbox. La primera comprobación de variables exigía una clave explícita y falló al estar ausente; se verificó el valor predeterminado en el código sin modificar configuración. Seis correos entregados y doce eventos en staging. Lectura de la base principal: conserva seis eventos históricos y no incorpora los cuatro nuevos de este recorrido. A las 00:07 UTC, conciliación sin fallos, sin eventos fallidos pendientes y cero operaciones Square que requieran atención.

Delivered acredita aceptación por el servidor destinatario, no lectura en Gmail. Renovación de tokens, reembolso, disputa, teléfonos físicos y retorno automático normal de Stripe mantienen los límites anteriores; no son fallos nuevos ni se han presentado como ensayados aquí. No hace falta intervención adicional del propietario para esta entrega. Cobros reales siguen desactivados.

Comandos y artefactos sin secretos en PAYMENT_STAGING.md. Los helpers que preparan o reparan fixtures no se ejecutan para comprobar estado.

## Staging: DNS, Irlanda y correo, 18 de octubre de 2026

El acceso normal a staging.gymindex.app quedó comprobado a las 23:25 UTC del 17 de octubre, 01:25 del 18 en Madrid. Los registros de Namecheap ya eran correctos. Los dos resolutores del proveedor de Internet conservaban NXDOMAIN con un SOA anterior; tras caducar esa respuesta, DNS del sistema, HTTPS con validación TLS y navegador habitual funcionaron. Se vació la caché local. No se cambiaron DNS del PC, hosts ni controles de seguridad.

Irlanda: conexión OAuth completada desde el navegador normal, con retorno automático a staging y sin trasladar el callback. Se reutilizó el consentimiento existente del mismo vendedor Sandbox. Credenciales cifradas, local irlandés y EUR comprobados por API. Sede vinculada y preferencia Square guardadas en el panel. Una mensualidad ficticia de 12 EUR se cobró mediante el nonce público Sandbox, no introduciendo otra tarjeta en el navegador. El ciclo automático de las 23:32 UTC recibió y procesó los avisos, registró una factura pagada y un pago, y activó la cobertura. Preparar dos veces reutilizó la operación; repetir el cargo fue rechazado con confirmation_pending. Una nueva consulta confirmó que seguía habiendo un solo pago. El pagador muestra acceso autorizado en el navegador normal.

Correo: con autorización expresa se crearon una clave Resend de envío limitada al dominio gymindex.app y un webhook independiente de staging con siete eventos. Credenciales solo en archivos ignorados y Vercel gymindex-staging; envíos limitados a las dos direcciones autorizadas del titular. El programador alojado envía correo elegible cada cinco minutos y no hace peticiones en vacío. A las 23:20 UTC envió la invitación y el justificante de baja sin errores ni invocación manual del worker. Un código de verificación anterior también fue entregado. Resend y los avisos firmados confirman tres mensajes entregados, cada uno con un intento. Esto acredita aceptación por el servidor destinatario, no lectura en Gmail.

Recorridos: código obtenido del mensaje real en Resend, verificación del pagador y comunicación de baja; invitación obtenida del correo real, aceptación y acceso como instructor limitado a la sede asignada. Las consultas con ese usuario normal devolvieron solo su sede y ningún contrato financiero. Su identidad de prueba se preparó en la base aislada porque las altas públicas están cerradas; no es una prueba nueva del registro público o de Supabase SMTP. La primera prueba de correo en navegador usó la resolución pública aislada anterior al arreglo DNS. La conexión y la cobertura de Irlanda sí se probaron después con DNS normal.

Correcciones: etiquetas de instalación en Resend y filtro tras verificar la firma, para separar entregas y rebotes de pruebas. La comprobación de Vercel encontró APP_ENV=staging en ambos proyectos: se conservan esas restricciones y se deriva el identificador de correo del APP_URL canónico, que sí es distinto. Solo gymindex.app admite mensajes antiguos sin etiqueta. El caso falló primero y quedó cubierto por regresión. Una lectura de la base principal detectó seis avisos anteriores de envío/entrega procedentes de staging, sin rebotes, que se conservan como auditoría; no se borraron datos. Se retiró el botón de los correos de código y justificante, que abría /pay sin el enlace privado necesario; el código indica volver a la página donde se pidió. Logo y ES/EN/PT conservados.

Código final d6713bee9a5738142cd1e212e3ac12b02f96f742, que incluye 8a1dad9. Vercel Ready: staging dpl_ES1QRMWP6EvKP2XntFwhn6YB8YpU; gymindex.app dpl_wPcMLTjJ8TmG4MpEYG6YaDzrL9Zg. Sin migraciones nuevas ni cambios manuales de datos de negocio en producción. Pagos reales y proveedores de cobro de gymindex.app siguen desactivados.

Verificaciones: npm test, 43 aprobadas; seis pruebas PostgreSQL dirigidas de correo/invitaciones aprobadas; tipos, lint y compilación aprobados. CI 39079841792 aprobada sobre el commit exacto d6713be, incluida la suite completa de base de datos, generación de tipos, compilación y exportación. Se verificaron rechazos HTTP 401 del cron anónimo y 400 del webhook sin firma; un evento sintético firmado de otro entorno fue ignorado y no persistió. No se presenta ese evento artificial como entrega de Resend. Once scripts públicos de staging y trece de producción sin coincidencias de las credenciales privadas inspeccionadas. ES/EN/PT, redirección www y ausencia de caché compartida privada comprobadas en producción.

Pendientes observados, sin ocultarlos: siete avisos Square corresponden a un contrato de la antigua prueba local, identificado en .local/square-fixture.json y ausente en la base de staging. Quedan en square_unmapped_resource; no se asociaron por correo ni se copiaron sus contratos. Además, el contrato sintético usado para probar correo no llegó a cobrar: su dirección autorizada fue rechazada por el requisito Square @example.test antes de crear recursos externos. La baja dejó square_cancellation_requires_review. Por ello la cola global de conciliación aún muestra atención requerida y respuestas 503; esto no invalida el pago irlandés confirmado, pero impide afirmar que toda la cola esté limpia. Falta tratar explícitamente estos residuos de pruebas y repetir cambio de tarjeta y baja con un contrato pagado y correo entregado en el mismo recorrido, sin retirar los controles de destinatarios. R2 de staging continúa desactivado. El retorno automático normal de Stripe y la renovación de tokens, devolución y disputa alojadas no se repitieron en esta sesión.

Comprobación posterior al despliegue final: segundo código entregado a las 23:42 UTC, con logo, instrucciones corregidas y sin botón a /pay. Validado en el navegador normal usando el mensaje recibido en Resend. Total: cuatro correos entregados y ocho eventos de envío/entrega en staging. La base principal mantuvo sus seis eventos históricos, sin incorporar los dos nuevos; una prueba artificial de rebote firmada con etiqueta staging también fue ignorada allí, sin persistencia. CI exacta 39079841792 aprobada y ambos alias verificados Ready.

Comandos de comprobación de solo lectura y capturas sin secretos en PAYMENT_STAGING.md. No se necesita una credencial adicional del propietario para los pendientes técnicos indicados. No hubo cobros reales ni cambios en Aimos.

## Staging de pagos, 18 de octubre de 2026

Autorización expresa para staging.gymindex.app y proyectos separados gymindex-staging. Supabase Free Frankfurt, 54 migraciones sobre una base nueva, tres organizaciones sintéticas y altas públicas desactivadas. Vercel separado, variables Sandbox protegidas y barreras de proyecto, dominio, base e identidades de proveedor. No se copiaron datos de producción ni se activaron planes, facturación nueva, biometría o cobros reales. Aimos no se modificó.

DNS y certificado configurados. El error inicial al guardar el webhook de Square desapareció al reintentar después de disponer de HTTPS. Webhook Enabled, 15 eventos, firma instalada solo en staging. OAuth conserva el callback alojado. Stripe tiene un webhook independiente. La conciliación está programada en Supabase cada cinco minutos; se observaron ejecuciones de pg_cron, respuestas HTTP 200 de pg_net y actualización real del estado económico, sin ejecutar el worker desde el PC.

Verificado externamente en staging:

- Stripe mensual 49 EUR y anual 490 EUR: Checkout alojado, tarjetas ficticias, sesiones complete/paid, una suscripción activa por cliente, ocho eventos recibidos automáticamente y procesados. Paneles mensual y anual muestran Suscripción activa y una sede contratada.
- Square España: OAuth del vendedor Sandbox existente, credenciales cifradas persistidas y asignación de sede guardada mediante el panel. Formulario real de tarjeta, tokenización y desafío 3DS Sandbox completados para una mensualidad. Segunda mensualidad del mismo correo de pagador y mes suelto cobrados usando el nonce público de pruebas de Square por la API alojada. Esto último es una prueba de integración externa, no una segunda prueba de introducción de tarjeta en navegador.
- Tres contratos con un pago cada uno, dos suscripciones distintas y un pago único sin suscripción. Avisos externos recibidos con firma y procesados por el programador alojado. La repetición de preparar conserva la operación; repetir el cargo devuelve confirmation_pending sin crear otro cobro. No se han inyectado eventos falsos como prueba de entrega.
- Pagador a 390 por 844: cobertura activa visible, ancho sin desbordamiento y enlace secreto retirado del fragmento. El simulador 3DS de Square emite un TypeError propio; el desafío y el cobro concluyeron. No equivale a probar un teléfono físico.

Límite de navegador: el DNS predeterminado del PC y el navegador de esta conversación no resuelven staging.gymindex.app. El usuario confirmó finalmente que tampoco le carga. DNS públicos y servicios externos sí resuelven, certificado válido y HTTPS 200. QA usó el registro público de Vercel solo en su navegador aislado, manteniendo validación TLS. La vuelta OAuth de España se abrió en la sesión original de QA, conservando comprobación de cookie/state; no se omitieron controles. El retorno automático completo en un navegador normal sigue pendiente. Irlanda no quedó conectada en staging por este bloqueo. No se cambiaron DNS del sistema, hosts ni protecciones del navegador.

Baja al final del período comprobada con el usuario normal de la academia ficticia. El ciclo automático de las 22:57 UTC la sincronizó con Square. La API del proveedor confirma cancelación programada; gymindex muestra renews false y cancellation_sync_pending false, con el pago conservado. Consulta de la regla de asistencia: 17 de noviembre cubierto, 18 de noviembre finalizado. Se comprobaron esas fechas mediante p_at, sin cambiar el reloj ni esperar un mes.

Código cc5685fbac0d367a081a5f37a1e1347ae4e57989 publicado Ready: staging dpl_qYtS7k4KYwcPGZDphaqjATKQTycL y gymindex.app dpl_G4kWB8J5FswBWNm5WvHofXE75WGG. Los proveedores de la web principal siguen desactivados. Smoke posterior: ES/EN/PT 200, www 308, privado no-store, cron anónimo 401, pagador inválido 400 y trece scripts públicos sin coincidencias de las credenciales privadas inspeccionadas. En staging, webhook Square sin firma devuelve 400.

Verificaciones de código: 40 pruebas unitarias, 52 PostgreSQL/PGlite con TZ=UTC, tipos, lint y compilación aislada aprobados. CI real 39075190406 aprobada sobre 83c8c62. Antes fallaron tres fixtures que confundían la fecha UTC con la de Madrid; se reprodujeron y corrigieron manteniendo sesión SQL UTC y aserciones. cc5685f solo ajustó el script de provisión y documentación: ruta SQL absoluta, diagnóstico privado redactado, lint y ejecución real del script correctos. No se presenta la CI anterior como CI de ese commit posterior.

Reproducción, archivos de evidencia y pendientes concretos en PAYMENT_STAGING.md. Correo y R2 están desactivados en este entorno: no se verificó entrega de correos ni autoservicio que exige código por correo. Renovación de credenciales, reembolso y disputas siguen con evidencia local previa; no repetidos en staging. No confundir pruebas Sandbox con autorización comercial.

## V5 B, primera entrega de importación

Continuación autorizada por el propietario tras V5 A. Migración compatible 54 y recorrido Alumnos, Importar CSV. Máximo 250 filas y 128 KB, revisión en páginas de 25, errores por fila y confirmación antes de persistir. IDs ligados a organización, sede y origen; reserva de la sede para concurrencia y capacidad. El CSV no se almacena. Se conservan cambios manuales y se señalan conflictos sin sobrescribir. No se crean contratos ni importes y no se envían invitaciones. El proceso de incidencias existente puede generar el resumen habitual al responsable.

La revisión encontró y corrigió la etiqueta de paginación, la posición de la casilla y la lectura de errores en móvil. Las pruebas detectaron un resumen económico generado por el worker existente; se ajustó la comprobación al requisito de no enviar invitaciones, manteniendo el resumen y sin ocultar envíos de otro tipo. Se corrigió además una espera de navegación de la prueba WebKit que confundía la tabla anterior con la pantalla de destino.

Verificación automática real en GitHub de la base V5 A: https://github.com/luucabg/gymindex/actions/runs/39068371887, éxito. No usa secretos. Resultados nuevos de B: 38 pruebas unitarias, 52 pruebas PostgreSQL/PGlite, tipos, lint y compilación aprobados. Navegador con Auth local en escritorio Chrome, iPhone WebKit y Android Chrome: tres recorridos completos aprobados. Incluyen revisión sin escritura, filas inválidas, nombres coincidentes, caída de red, repetición, corrección, idiomas y dos confirmaciones concurrentes que crean un solo registro. Datos sintéticos y proveedores desactivados. Capturas en .local/v5b/screenshots. Publicados fd79ad1 y el ajuste final 25a35781ce37862a5705c91e3ecefe99607b769e. Este ajuste conserva sede y nombre de lista al corregir el archivo; se repitieron los tres recorridos, tipos y lint, y Vercel compiló la versión exacta. CI del importador fd79ad1 aprobada: https://github.com/luucabg/gymindex/actions/runs/39069929363. No se presenta como ejecución de CI del ajuste posterior.

Publicación de 25a3578 comprobada en GitHub/Vercel, Production, despliegue dpl_22dxT65ZPxPp45XA2Be6dNnBrpEY. Copia previa de esquema, datos y roles en .local/v5b/publish. Migración 54 aplicada sin cambiar filas de negocio; trece tablas conservan recuentos y huellas. La ruta privada de importación exige sesión y no permite caché compartida. ES/EN/PT, redirección www, cron sin secreto y enlace de pagador inválido comprobados por HTTP; trece scripts públicos inspeccionados sin coincidencias de credenciales privadas. El recorrido autenticado con escrituras se probó en Supabase local, no sobre datos alojados.

El lote máximo de 250 filas creó 250 alumnos sintéticos en Supabase local; repetirlo creó cero y reconoció los 250 existentes. Primera operación: 759 ms en ese PC, sin extrapolar rendimiento alojado. El caso de volumen y el rechazo de 251 filas quedan también en tests/db/student-import.test.ts.

Estado histórico de esta entrega B: staging aún no estaba autorizado. La autorización y los recursos posteriores figuran en la sección inicial.

Backlog posterior: importación de saldos y cobertura con procedencia; contactos/tutores y recepción. Biometría y cobros reales siguen desactivados.

## Entrega anterior V5 A

V5 etapa A, 17 de octubre de 2026. Matriz vigente en PROJECT_STATUS.md. Historial previo en STATUS_HISTORY.md y Git. Esta entrega conserva Stripe, Square, interfaz, idiomas, precios y PWA.

## Implementado

Migraciones compatibles 52 y 53. Incidencias paginadas con total, filtros y RLS. La lectura ya no carga todos los nombres ni recalcula toda la academia. Actualización por alumno afectado y ciclo temporal existente. Contacto auditado separado del pago y del cierre económico.

Limpieza con lotes continuados, reserva por objeto, límite temporal y de volumen, timeout y reintentos. Un fallo no impide borrar otros objetos. Métricas de correo, conciliación y archivos en el panel de plataforma con MFA. Correo y conciliación con mayor capacidad acotada; fallos de correo dejan de devolver éxito HTTP.

Aviso SaaS explícito sin inventar gracia. Validación de configuración para staging sin activar proveedores. Exportador existente ampliado, CI reproducible, ensayo aislado de restauración y plan B sin implementación.

## Comprobaciones nuevas ejecutadas

- Node v24.19.0.
- npm test: 36 aprobadas.
- npm run test:db: 50 aprobadas. Incluye deuda anterior tras pago reciente, cobertura, bajas, permisos, deduplicación y recuperación por conciliación con datos/dobles locales.
- Pruebas dirigidas operations-v5 y saas-lifecycle: seis aprobadas tras la revisión final. 45 incidencias entre sedes; alumno/contacto/estado/fecha; instructor y otra organización sin información financiera; auditoría sin resolver causa.
- Limpieza: 205 archivos caducados más uno vigente, bytes locales reales y un fallo de almacenamiento inyectado. Primera ejecución, 200 procesados y 199 borrados; segunda, cinco borrados; tercera, recuperación del pendiente. Reservas concurrentes, finalización con reserva falsa y vigencia comprobadas. No es una prueba de fallo de R2.
- npm run db:types, npm run typecheck, npm run lint, npm run build y git diff --check: correctos.
- Playwright operations-v5: escritorio Chrome, iPhone WebKit y Android Chrome aprobados. Recorrido con Auth y base Supabase locales, navegación, filtros, contacto, ES/EN/PT, sin desbordamiento y cron sin secreto rechazado. Son emulaciones, no teléfonos físicos.
- Playwright platform: MFA real de Auth local, tres filas operativas, invitación piloto y navegación, aprobado. Ajustado el selector del listado de academias porque ahora existe también una tabla de procesos; no se ha rebajado el resultado esperado.
- node scripts/restore-rehearsal.mjs: dump/restore PostgreSQL en dos bases nuevas, permisos y cuarentena de correo aprobados; cero llamadas externas. Auth mínimo de prueba, no una recuperación integral de Supabase.
- node scripts/export-review.mjs: ZIP generado y listado verificado, incluye vercel.json, CI y documentos V5; sin rutas excluidas ni patrones de credenciales reconocidos. El archivo está en .local/review y no se sube a Git.

Durante la revisión se corrigió un error UTF-8 del nuevo aviso y se ajustaron selectores ambiguos de las pruebas. No se silenció ninguna comprobación. Capturas sintéticas: .local/v5/screenshots/inbox-desktop.png, inbox-iphone.png, inbox-android.png y operations-platform.png.

## Límites de aceptación

A01 a A05, A10, A11, A12 y A14 tienen comprobaciones locales nuevas pertinentes. A06 demuestra borrado físico local y preservación de archivos vigentes; la política HTTP de caducidad existente no se modifica, y no se ha ensayado pérdida/recuperación completa de R2 en V5. A08 pasa en pruebas locales de eventos y conciliación, sin repetir pagos externos. A07 solo puede confirmarse para ejecutores ya alojados; los pagos alojados siguen desactivados y no se ha hecho una prueba apagando físicamente el PC. A09 tiene evidencia posterior al despliegue de invocación programada de conciliación, resultado HTTP y métrica persistida, además del rechazo de los tres endpoints sin secreto. A13 queda parcial: esquema/datos/RLS sintéticos restaurados, no Auth completo, Vault ni almacenamiento externo.

## Publicación

Comprobada antes de publicar la identidad del repositorio privado luucabg/gymindex y el proyecto Vercel gymindex en lucabenidze10-6756. La API usada para inspección de Vercel devolvió 403 por credencial antigua; se verifica mediante la sesión web existente, sin ampliar accesos.

Código db7b5fe88fdeb3f3b2dd5f04661536e2d65cd904 publicado por GitHub main. Vercel dpl_CtqUpq5K4Jd2bmuuFCnSVgPWBx76, Ready y dominio gymindex.app asignado, comprobados en la sesión web correcta y en el estado de commit de GitHub.

Copia previa de esquema, datos y roles en .local/v5/publish. Migraciones 52 y 53 aplicadas; trece tablas de negocio conservan sus recuentos y huellas, descontando solo las nuevas columnas de mantenimiento. No se cambió ninguna variable alojada ni se instalaron credenciales Sandbox.

Actualizado el programador existente de archivos a `3-59/5 * * * *`, con comprobación de trabajo elegible antes de hacer HTTP. POST de limpieza publicado: 200, cero pendientes, cero fallos, métricas persistidas. No se atribuye a esta llamada un borrado físico de R2: no había objetos caducados. El cron diario de Vercel sigue como respaldo.

Comprobación HTTP nueva: ES/EN/PT 200, redirección www 308, acceso anónimo privado remitido a login con no-store, cron sin secreto 401. Trece archivos JavaScript públicos inspeccionados sin coincidencias con credenciales privadas configuradas. Esto no sustituye una auditoría integral de seguridad.

Observación posterior al despliegue, 17 de octubre, horas UTC: correo despachado a las 20:20, conciliación a las 20:22 y archivos a las 20:23. La conciliación terminó sin error a las 20:22:01 y dejó su métrica con cero avisos procesados y cero fallos. Correo y archivos no hicieron una nueva petición HTTP porque no había trabajo elegible; su despacho no se presenta como entrega de mensajes ni borrado externo. Las doce respuestas de pg_net disponibles de la última hora eran 200. Los POST sin secreto a files, mail y billing dieron 401; un enlace de pagador inválido dio 400. Evidencias locales en .local/v5/hosted-after.json, cron-unauthorized.json y .local/qa/v3-publish-check.json. No se han repetido pagos Sandbox externos ni activado cobros alojados.

## Arranque y siguientes pasos

Comandos y recuperación en OPERATIONS_V5.md. Usar el runner con --payments-disabled para estas pruebas locales. No conectar trabajadores a una base restaurada sin cuarentena y conciliación.

No hace falta una nueva credencial para el trabajo local de A. Quedan decisiones humanas para un staging de pagos separado y la política comercial de gracia. No habilitar live ni instalar las claves locales en Vercel. Etapa B, solo plan en STAGE_B_PLAN.md.
