# Estado actual de gymindex

## Publicación verificada e icono de Stripe, 17 de octubre de 2026

Código 786ccb2 publicado en gymindex.app, Vercel READY, despliegue dpl_C8GiudE1fx8UxiEGq1nnCf6czG2N. Icono configurado en la cuenta gymindex y su Sandbox; guardado comprobado. Pasan 35 pruebas unitarias, tipos y lint. Dominio, ES/EN/PT, protección de rutas y navegación pública hasta login y registro comprobados. Sin nuevas migraciones ni cambios de variables alojadas. Stripe sigue en Sandbox local y la contratación alojada continúa deshabilitada; publicar código no habilita pagos reales. Detalles y evidencias en HANDOFF_LATEST.

## Stripe Sandbox conectado y comprobado, 17 de octubre de 2026

Cuenta gymindex creada por el titular y verificada en España. Sandbox independiente gymindex-dev, con clave dedicada autorizada, cuatro precios y portal configurados. Contratación mensual y anual, rechazo y recuperación, ampliación con 3D Secure, reintentos sin duplicados, factura anulada, renovación fallida y recuperada y baja al vencer el periodo comprobados contra la API real de Sandbox y Supabase local. Webhooks reales entregados por Stripe CLI con firma y procesados por la cola. Aimos intacto; sin live, banco, claves en Git, configuración alojada ni despliegue en esta entrega.

Corregida la vuelta de Checkout: espera acotada con actualización automática y comprobación manual si tarda; la URL nunca concede acceso. La ampliación confirma el resultado cuando la base ya lo ha conciliado. Tres pruebas unitarias dirigidas y dos de integración con Auth/DB reales aprobadas; los dobles y el reloj simulado se distinguen en HANDOFF_LATEST. Compilación, TypeScript, ESLint dirigido y diff comprobados. Sigue pendiente activar cobros comerciales de gymindex con verificación del titular, actividad, banco y autorización live; la aplicación sigue bloqueando claves live deliberadamente.


## Correcciones implementadas, 17 de octubre de 2026

Checkout sin sustitución mientras pueda aceptar pagos, cambio seguro de intervalo, ampliación de sedes con presupuesto y conciliación, prioridad de correo urgente, cambio de correo con doble confirmación y alta desde los botones de precios. Se conserva el registro antes del pago y los precios actuales. Migraciones locales 46 a 51.

Verificado: 34 unitarias, 46 PostgreSQL/PGlite, 52 casos de la revisión de navegador aprobados contando las repeticiones dirigidas, seis PWA y cinco de consentimiento; un caso de cámara sintética omitido en WebKit. Última compilación con cuatro recorridos críticos aprobados, lint y tipos correctos. Stripe de estos casos es sintético; Auth, base y SMTP local son reales. Publicado c454a64 en gymindex.app, Vercel READY, con las 51 migraciones alojadas y copia previa. Trece tablas existentes sin cambios de registros. HTTP y registro desde precios comprobados en el dominio real. Resultado final, comandos y límites en la sección más reciente de HANDOFF_LATEST.

Pendientes Stripe Sandbox para el nuevo recorrido y activación posterior autorizada, motor facial, teléfonos físicos y validación comercial. Los fallos de la revisión histórica siguiente quedan corregidos en código; el alta después del pago se sustituye deliberadamente por alta verificada antes del pago.

## Revisión de contratación y recorridos, 17 de octubre de 2026

Revisión sin cambios de aplicación ni precios. La versión publicada sigue siendo `0f67724`. Pasan 32 pruebas unitarias, 43 de base, lint, tipos y compilación. Los tres grupos de navegador suman 50 aprobadas, 11 fallidas y una omitida; no se considera completa la validación. Hay pruebas antiguas de interfaz y cámara, interferencia de trabajos previos en dos pruebas de conciliación y bloqueo de códigos del pagador al alcanzar el presupuesto local de 80 correos diarios. Detalle y comandos en la primera sección de HANDOFF_LATEST.

Prioridades antes de cobrar: impedir dos checkouts SaaS simultáneos en la ventana entre 23 y 24 horas, permitir sustituir una sesión no pagada al cambiar de mensual a anual y completar ampliaciones de sedes sin duplicar suscripciones. Reproducciones PostgreSQL aisladas, sin operaciones Stripe. Reservar capacidad para correos urgentes, completar pago y activación por correo y cambio seguro de correo. La tarifa y el cierre público vuelven a demos; el reconocimiento se anuncia aunque sigue desactivado. Los 49/29 EUR, 490/290 anuales, 500 alumnos por sede y siete días son coherentes, pero no prueban precio óptimo ni rentabilidad. No se modifica ninguna decisión comercial.

## Fotos y documentos de consentimiento, 17 de octubre de 2026

Implementados cámara web con confirmación, caducidad de nuevas fotos a las 72 horas, eliminación anticipada sin borrar asistencia y consentimiento versionado por sede/alumno. Firma presencial con ratón o dedo, testigo, identidad minimizada, copia imprimible, retirada y purga. La firma no activa reconocimiento ni certifica cumplimiento legal.

Migración 45 aplicada en local y base alojada tras backup; trece tablas existentes sin cambios de registros. Publicado `0f67724` en gymindex.app, Vercel `dpl_GdEVNYko8LpyWjymttiuZPCToqWP`, Ready. Cron horario activo y despacho protegido real con HTTP 200: cinco archivos caducados borrados. Dos recorridos publicados adicionales pasan con Auth y R2 reales y datos sintéticos. Pasan 32 unitarias, 41 pruebas de base completas más siete casos dirigidos que incluyen dos nuevos, dos pruebas concurrentes con Auth local, cinco recorridos nuevos de navegador y cuatro de regresión de fotos de perfil. El caso de cámara sintética de Chrome no se ejecuta en WebKit; no hay prueba de cámara física. Lint, tipos y build correctos. Evidencias y comandos en la primera sección de HANDOFF_LATEST.

Faltan condiciones revisadas por Felipe o su asesor, proveedor/motor real, referencias y borrado, evaluación y piloto, además de teléfonos físicos. AWS no se ha configurado. Los permisos se pueden recoger una vez preparada la política; el reconocimiento sigue desactivado. Ver `docs/BIOMETRIC_CONSENT.md`.

Actualizado: 17 de octubre de 2026.

## Preparación del reconocimiento, 17 de octubre de 2026

Publicado `b3cb3e5` en gymindex.app, Vercel `dpl_H1GNG91oP4yEMaC36ocNLkPJaDh9`, Ready. Dominio y compilación alojada verificados. Supabase tiene las 44 migraciones.

Migración 44 aplicada en Supabase local y en la base de gymindex.app, con copia previa. La cola rechaza resultados fuera de plazo, fotos vencidas o retiradas, clases canceladas, operadores sin acceso y configuraciones deshabilitadas o sin revisión. Los intentos agotados terminan como fallidos. Retirar una autorización cancela el trabajo pendiente de la sede y elimina sus propuestas; conserva las asistencias confirmadas. Revisión y retirada se serializan por organización.

Verificado: 32 pruebas unitarias, 36 PostgreSQL/PGlite, lint, tipos y compilación local. Una prueba adicional sobre Supabase Auth y PostgreSQL 17.11 local comprueba los dos órdenes de confirmación y retirada con transacciones concurrentes. Solo metadatos sintéticos, sin imágenes ni motor facial. En la base alojada se conservan exactamente los registros de trece tablas antes y después de la migración; cero organizaciones con reconocimiento habilitado y cero trabajos faciales. Web ES/EN/PT y protección de rutas privadas comprobadas por HTTP.

El propietario no tiene acceso al Square de Mislata. La conexión real requiere que Felipe o una persona autorizada complete OAuth. La cuenta AWS sigue sin verificar; no se ha creado ni conectado ningún recurso. El propietario refiere documentación firmada sobre reconocimiento biométrico e imagen, gestionada por Felipe, pero su texto no se ha revisado. Eso no se registra como validación completada. Pendientes motor real, alta y borrado de referencias, política de conservación, revisión de la documentación y piloto autorizado. El reconocimiento permanece desactivado. Comandos y límites en la primera sección de HANDOFF_LATEST.

## Publicación anterior y autorización permanente

Publicado `793297d` en https://gymindex.app. Vercel `dpl_4CBtZBHVaLvsmiLEFgQFA6M352st`, Ready, desde GitHub `main`. Supabase alojado tiene las 43 migraciones. La comparación previa y posterior confirma conservación exacta de registros en nueve tablas, incluidas cuotas, pagos, contratos, archivos y asistencias. Copia previa de esquema, datos de aplicación y roles en una carpeta local excluida de Git. No se ha ensayado una restauración completa de esa copia.

Verificación nueva: 32 pruebas unitarias, 33 de PostgreSQL, lint, tipos y compilación Vercel correctos. Ocho recorridos de navegador sobre gymindex.app aprobados con Auth y R2 reales, datos sintéticos, Chrome y WebKit móvil emulado. Cubren logos independientes, compresión, persistencia, cierre del selector, navegación, idiomas, permisos y falta de acceso anónimo. Revisión visual adicional con Playwright CLI. Web pública ES/EN/PT y redirección www correctas. Sin pruebas físicas en teléfonos ni medición comparativa de latencia.

El propietario autoriza desde ahora publicar los cambios terminados y verificados, incluido push y migraciones compatibles necesarias. No autoriza pagos reales, costes nuevos, operaciones destructivas, datos reales de alumnos para pruebas ni Aimos. Se mantiene `APP_ENV=staging`, pagos desactivados y biometría desactivada. Las nuevas variables de proveedores y las credenciales Square locales también quedan bloqueadas por la comprobación de despliegue. Square sigue siendo exclusivamente Sandbox local; publicar su código no habilita cobros ni OAuth en el dominio público. El correo conserva su lista de destinatarios permitidos.

La entrega de logos y selección de sede ya puede usarse en producción. No se necesita intervención del propietario para esta publicación. Los límites de cobros, países y monedas siguen vigentes. Las secciones siguientes describen el estado histórico anterior a este despliegue; comandos, pruebas y recuperación en HANDOFF_LATEST.

## Identidad del equipo y vista por sede, implementación previa

El panel muestra el logo del equipo junto a los idiomas, con un emblema de iniciales cuando no hay imagen. Configuración permite guardarlo o quitarlo; es independiente de las fotos de cada sede. El selector lateral contiene Vista general y las sedes autorizadas con sus propias imágenes. Se cierra al pulsar fuera, salir de la ventana, usar Escape o navegar.

La sede se conserva en la URL, navegación, historial e idiomas. Filtra alumnos, clases, cuotas, incidencias, inventario, contratos, informes, CSV y recordatorios. La vista general reúne las sedes permitidas. Configuración y Sedes y personal siguen siendo módulos del equipo. Estructura de navegación persistente, contexto compartido durante cada petición y respuesta visual al navegar. No se ha medido una mejora porcentual de velocidad.

Migraciones 42 y 43 aplicadas exclusivamente al Supabase Docker local. Logos privados de 256 por 256 píxeles y hasta 64 KiB, sin metadatos; sustitución y retirada con caducidad para limpieza. Verificados 32 tests unitarios, 32 PostgreSQL, 18 recorridos de interfaz Chrome/WebKit móvil y cuatro regresiones de configuración de cobros. Tipos, lint y compilación local correctos. Ningún dato real, cuenta de proveedor, base alojada, push o despliegue modificado. Pendientes dispositivos físicos y autorización de publicación con las migraciones locales aún no alojadas. Detalles y comandos en HANDOFF_LATEST.

## Configuración de cobros por titular, última entrega local

Vista propia desde Cuotas y cobros para configurar Stripe, Square o registro manual. Preferencia persistente por titular, sedes asociadas y opciones filtradas por conexión y tipo de plan en la ficha del alumno. Se conservan contratos, tarjetas, períodos y Stripe SaaS. Migración 41 aplicada solo a Docker local, sin push ni publicación.

Verificado: 31 pruebas unitarias, 30 de PostgreSQL, cuatro recorridos reales de interfaz con datos sintéticos en Chrome y WebKit móvil, tipos, lint y build. Las conexiones de la suite son metadatos sintéticos sin llamadas a proveedores; se limpian al terminar. Prueba real previa de Square y sus límites en la sección siguiente. Stripe Connect para alumnos continúa sin habilitar ni validar en este entorno. El proceso local conserva ocho eventos Stripe pendientes y avisa `provider_not_configured`.

No hay soporte mundial ni multimoneda confirmado: Square sigue restringido a Sandbox ES/IE y las cuotas a EUR. Faltan validación Stripe Sandbox, dispositivos físicos y autorización específica antes de alojar esta entrega. Decisiones, comandos y evidencias en la sección más reciente de [HANDOFF_LATEST.md](HANDOFF_LATEST.md).

## Square V4, entrega local vigente

Implementación en `codex/square-v4`, sobre 78b0db4. Square Sandbox conectado mediante OAuth a vendedores de España e Irlanda, con credenciales cifradas, renovación comprobada, enlaces individuales, tarjeta del proveedor y conciliación persistente. Stripe SaaS y sus contratos se conservan. Migraciones 27 a 40 aplicadas exclusivamente al Supabase Docker local, sin reiniciar la base. La versión pública y su base siguen en la entrega V3 anterior.

Comprobados contra Square: mensualidades de 75 y 120 EUR en ambos países, mes suelto, matrícula, dos hijos con el mismo pagador y precio, rechazo y recuperación, cambio de tarjeta ES, baja ES desde gymindex, baja externa IE, devolución parcial ES y disputas ES/IE. Navegador Chrome móvil emulado con SDK real y 3DS en ambos países. Los eventos reales llegaron firmados por el webhook temporal; 100 eventos Square completados en la comprobación de cierre. El fallo de período al cruzar medianoche UTC se reprodujo y corrigió. Las pruebas de respuesta perdida y determinadas carreras usan transporte sintético, no fallos bancarios provocados.

Verificación: lint, tipos, build local, 30 unitarias, 29 PostgreSQL y 34 pruebas públicas aprobadas. Regresión V3: cuatro casos pasan y dos se detienen al esperar el código de correo, porque se agotaron los 80 primeros envíos locales por 24 horas. El límite no se ha alterado. La gestión Square con código obtenido de su propia cola sintética verifica permisos y persistencia, pero no entrega de correo. El webhook temporal quedó desactivado y el túnel cerrado. Resultados finales, comandos y capturas en [SQUARE_V4_STATUS.md](SQUARE_V4_STATUS.md) y [HANDOFF_LATEST.md](HANDOFF_LATEST.md).

Pendiente: correo externo de estos recorridos, revocación real de OAuth, carga prolongada, dispositivo físico y aceptación de Felipe. El checkout alojado no se ensayó para reutilización; se eligió Web Payments SDK para mantener operación, cliente y creación de suscripción bajo idempotencia del servidor. No hay activación alojada, pagos reales, migración de suscripciones ni autorización de publicación. No se necesita otra clave para continuar en local.

Las secciones siguientes describen publicaciones y entregas anteriores; sus referencias a cuentas Square pendientes quedan sustituidas por este estado local.

## V3 y portada publicados

Publicados en gymindex.app: estado económico por período, bajas, incidencias, avisos de clase, QR individual y mayor separación bajo las acciones de portada. Migraciones 18 a 26 aplicadas con copia previa. Programador alojado cada cinco minutos comprobado con HTTP 200 automático y salud persistente. Detalles, límites y despliegue en HANDOFF_LATEST.md.

Verificación nueva: 20 unitarias, 26 PostgreSQL, lint, tipos, compilación Vercel, 34 pruebas públicas y cuatro recorridos privados sobre el dominio en Chrome y WebKit móvil. Código del pagador y justificante comprobados en cola sintética, sin afirmar envío externo. Regresión de presupuesto de correo reproducida y corregida, con límites de invitaciones y envío conservados.

La publicación mantiene los controles de staging y el correo limitado a destinatarios autorizados. Tarjetas Stripe/Square y biometría siguen desactivadas. Faltan cuentas sandbox, entrega externa de los nuevos correos, aceptación de Felipe, dispositivos físicos, separación de base de producción y restauración ensayada. El límite diario de invitaciones ya alcanzado por pruebas anteriores sigue vigente hasta que caduque su ventana. No se eliminó historial para eludirlo.

## Fotos por sede y demostración del panel, publicadas

El propietario confirmó una foto opcional por sede. Se configura en Sedes y personal, Editar sede, Foto de perfil. Reutiliza el almacenamiento privado y los permisos de propietario/administrador. Preparación local a 256 por 256, validación y eliminación de metadatos en servidor, WebP final de hasta 64 KiB. Una sede no altera la foto de otra. La sustitución y retirada expiran la anterior para el limpiador existente; la imagen activa no vence por la retención de otras fotos. Caché privada del navegador de cinco minutos, sin caché compartida ni optimizador de Vercel. Las fotos de clase mantienen no-store.

Migración 17 aplicada mediante la CLI autenticada solo a gymindex-dev, referencia wittvlzhyhxenabconnd. Cambio aditivo, sin reinicio ni modificación de cuentas reales. Ensayo previo con una única migración pendiente. El entorno alojado sigue usando este proyecto de desarrollo.

Portada sustituida por la fotografía aportada y versiones estáticas de 16 y 57 KB. Demo pública alineada con nombres, grupos y acciones del panel: alumnos y grados, asistencias manuales, horario semanal, cuotas pendientes y sedes. Comparte la definición de navegación con el panel privado. Datos de ejemplo locales, sin consultas a academias ni procesamiento biométrico. ES/EN/PT y precios conservados.

Publicado b987c77 en gymindex.app y www.gymindex.app, despliegue dpl_3LmqYGdaxNjo25KeAxUkbvnFpgqy confirmado Ready. Sobre el dominio han pasado 34 pruebas públicas y seis de fotos de perfil en Chrome, móvil emulado y WebKit, con Supabase Auth y R2 reales. Comprobadas caché de ambas imágenes públicas, redirecciones y ausencia de valores privilegiados en los trece archivos JavaScript examinados. Falta probar en dispositivos físicos y seleccionar las fotos de las sedes reales; no requiere nuevas credenciales. Evidencias y límites en HANDOFF_LATEST.md. Los documentos de cobros V3 añadidos por el propietario permanecen intactos y fuera de este cambio.

## Acceso desde la web pública, publicado

La cabecera sustituye «Explorar gymindex» por un botón azul de inicio de sesión, visible en escritorio y móvil sin abrir el menú. ES/EN/PT, controles táctiles de al menos 44 píxeles y selector de idioma dentro del menú móvil. Escape cierra primero el idioma y después el menú; en pantallas bajas el menú permite desplazarse.

Publicado 8cd5625 junto con la navegación privada en gymindex.app. Las 32 pruebas públicas y de acceso están aprobadas también en el dominio alojado. Inspección visual en Chrome y WebKit, 21 combinaciones locales de idioma y anchura sin desbordamiento, lint, tipos y compilación correctos. No cambia la autenticación ni se introducen dependencias. Falta comprobar el nuevo acceso con el profesor. Evidencias en HANDOFF_LATEST.md.

## Navegación por módulos, publicada

El menú privado conserva Resumen arriba y agrupa las rutas existentes en Academia (Alumnos, Clases y asistencias), Gestión (Cuotas y cobros, Material y ventas, Informes) y Equipo (Sedes y personal, Configuración). Se mantiene el lenguaje visual claro de gymindex. No se crean pantallas sin funcionalidad ni destinos duplicados para planes, asistencias, inventario o ventas. Los grados permanecen en la ficha de alumno.

Escritorio y móvil comparten orden, traducciones ES/EN/PT y permisos comprobados en servidor. El menú móvil completo mantiene los accesos inferiores habituales, la sección activa y el cierre accesible. Reconocimiento facial pasa a Configuración; continúa desactivado y accesible desde las clases.

Corregidos el desbordamiento del resumen con una tabla en portugués y el retorno de foco al cerrar el menú en WebKit. Sin cambios de base de datos, dependencias, precios ni cuentas del propietario. Publicado 8cd5625, despliegue dpl_EjzxqKrUxKFDiBiP6JgtCtYzam7T confirmado Ready en gymindex.app y www.gymindex.app. Nueve pruebas de navegación aprobadas sobre la compilación local y otras nueve sobre el dominio, con Chrome, móvil y WebKit, usando datos sintéticos. Se conservan los cuatro recorridos del alta verificados en la entrega anterior. Lint, tipos, compilación y 17 pruebas unitarias correctos. Comprobados HTTPS, redirecciones, caché privada y ausencia de credenciales privilegiadas en los doce archivos JavaScript públicos examinados. Evidencias y limitaciones en HANDOFF_LATEST.md.

## Alta de equipos y sedes

El alta distingue ahora tres pasos: Tu equipo, Tus sedes y Horarios. Muestra un ejemplo de equipo con dos academias, permite añadir y editar sedes numeradas, y elimina la encuesta de tamaño que no hacía falta para empezar. Cada sede conserva su zona horaria; el selector muestra países y ciudades reconocibles.

Se pueden corregir el nombre del equipo desde Configuración y las sedes desde Sedes y personal. El nombre del equipo no cambia su identificador, URL, suscripción ni relaciones. La migración 16 añade la fecha de creación de las sedes para mantener su orden y una operación de cambio de nombre con permisos y auditoría. Aplicada exclusivamente a gymindex-dev, sin reiniciar los datos existentes.

Los avances del alta anterior se adaptan a los tres pasos sin borrar el progreso. Las altas ya completadas siguen entrando al panel. Los logos privados enlazan al resumen del equipo o al inicio del administrador, según el contexto. Corregido el solapamiento entre logo y selector de equipo a 320 píxeles.

Publicado d6238aee04efacb557e7273814b0b11c2b13b8a5 en gymindex.app. Vercel confirma READY para dpl_2aSJXnPnPp8PDVNxb12NmJgeRmnz y los dominios gymindex.app y www.gymindex.app. Ocho pruebas alojadas aprobadas; las comprobaciones y límites están en HANDOFF_LATEST.md.

## Alcance vigente

El propietario amplió expresamente el trabajo a la aplicación privada y a recursos de desarrollo. Se conservan web pública, marca gymindex, ES/EN/PT, siete días de prueba y precios: 49 EUR/mes primera sede, 29 adicionales; 490 y 290 EUR/año. El límite es de 500 alumnos activos por sede.

El propietario autorizó después la publicación en Vercel y la configuración de gymindex.app. Ha elegido activar Pro más adelante y activó personalmente la suscripción R2. Siguen prohibidos contratar planes desde el agente, Stripe live y datos reales. El entorno publicado es staging con Supabase dev; no se declara lanzamiento comercial.

Excepción posterior expresamente autorizada: alta de una cuenta de academia con la dirección indicada por el propietario, sin enviar correos. Acceso alojado y formulario de cambio de contraseña comprobados. En el momento de la provisión no tenía rol de plataforma ni academias asignadas y llegaba al inicio del onboarding. El propietario ha continuado el alta posteriormente. La propiedad del buzón sigue sin verificar. Evidencia local ignorada en .local/barao-account-provisioning.json. Esta autorización no amplía el tratamiento de datos de alumnos.

## PWA y móvil

- Página web en ordenador e instalación PWA para iPhone y Android. Guía ES/EN/PT, manifiestos localizados con identidad común, iconos propios, modo independiente y arranque en la academia. Acceso desde login, Configuración y menú móvil. Sin programas de escritorio, extensiones ni aplicaciones para tiendas.
- Navegación inferior, menú accesible, áreas seguras, campos táctiles y protección de formularios durante la carga inicial. Cámara y galería separadas, vista previa, preparación local de fotos y reintento idempotente de confirmación. Las vistas de fotos fallidas se recuperan al volver la conexión y permiten reintento manual.
- Caché limitada a una pantalla offline pública y un icono. Sin fotos, datos privados, API, Auth o cambios pendientes guardados offline. No se añaden notificaciones externas ni reconocimiento real.
- Comprobación local: nueve escenarios PWA en Chrome, Android emulado y WebKit; 24 de web pública y acceso; 17 unitarias y 14 de base de datos. Archivos y horarios comprobados con Supabase y almacenamiento reales. Compilación, lint y tipos correctos. Inspección de 320 a 1440 píxeles y secretos ausentes de 24 scripts públicos.
- Publicado 38dbfe4 en gymindex.app, deployment READY. Nueve pruebas PWA alojadas correctas tras corregir una vista de foto que no se recuperaba de una desconexión en Chrome. Cabeceras, noindex y once scripts públicos revisados sin secretos. Evidencias en HANDOFF_LATEST. La comprobación física de instalación y cámara en iPhone/Android sigue pendiente. Diseño, límites y pasos en PWA.md.

## Horarios semanales y avisos de clase

- Horario por sede en el cuarto paso del alta y en Clases. Reglas de varios días, hora local, duración y aviso configurable, diez minutos por defecto.
- Sesiones persistentes generadas para los próximos 35 días, ampliadas por un trabajo privado de Supabase. Cambios individuales, fotos y asistencia protegidos; cancelaciones puntuales conservadas.
- Avisos dentro de la aplicación, foto recibida, sin foto y cierre manual de lista. Una foto no registra asistencia ni activa reconocimiento real. No hay avisos con la aplicación cerrada.
- Migraciones 13 a 15 aplicadas en gymindex-dev, 38 tablas públicas con RLS. Costes, límites, permisos y reversión en SCHEDULES.md. Publicación 24cb699 READY en gymindex.app; generación por pg_cron observada como succeeded. Diez pruebas de acceso y siete privadas alojadas correctas. La octava se bloquea al invitar por el límite de 80 entradas de correo/24 h; no se ha eludido. Todas las pruebas alojadas de horarios, avisos y fotos pasan. Verificación completa en HANDOFF_LATEST.

## Revisión de experiencia del 16 de octubre

- Retirados avisos internos de desarrollo del acceso y los paneles. Los requisitos operativos siguen en documentación y configuración: staging, datos sintéticos, destinatarios limitados, noindex, Stripe y biometría desactivados.
- Acceso con ayuda secundaria de confirmación, campos ocultos hasta desplegarla, autocompletado, carga específica y errores que conservan los datos y reciben foco. Cambiar contraseña confirma el resultado al volver a entrar.
- Idiomas conservan avisos, contexto de invitación y parámetros válidos. Parámetros repetidos de acceso y pasos no enteros del onboarding ya no rompen la pantalla. Las invitaciones incompletas ofrecen una salida útil.
- Corregido el retorno de confirmación inválida: conserva la invitación original. La revisión alojada detectó además un 404 genérico ante un enlace de verificación incompleto; ahora ofrece recuperación localizada. Errores inesperados tienen recuperación localizada y reintento que vuelve a consultar el servidor.
- Formularios Stripe ocultos cuando el proveedor está desactivado; limitación visible y cobros manuales conservados. Estados de suscripción traducidos y modo de consulta distinguido de prueba vencida.
- Versión final b26d6c0 publicada y Ready en gymindex.app. Regresión: 26 pruebas privadas locales con Supabase real y 14 alojadas; tras el último ajuste, diez pruebas de acceso y seis de alta invitada/recuperación alojadas correctas. Resultados completos en HANDOFF_LATEST. No cambia ninguna política RLS, migración, precio, clave ni destinatario autorizado.

## Correo e invitaciones del 16 de octubre

- MAIL_PROVIDER=resend operativo en gymindex.app. Invitación por interfaz y otra por el programador entregadas a direcciones autorizadas. No se envían contraseñas.
- Plantillas de Auth ES/EN/PT con logo y asunto localizado aplicadas a Supabase. Recuperación real Delivered. Prefijos PKCE admitidos y confirmación explícita para que una previsualización no consuma el enlace.
- Webhook firmado con siete eventos, sent y delivered reales persistidos. Supabase programa la cola cada cinco minutos y solo llama a Vercel cuando hay trabajo. Una ejecución real obtuvo HTTP 200 y envió una invitación una sola vez; payload borrado.
- Reenvío desde Sedes y equipo y desde administración para propietarios de pilotos. Enlace anterior invalidado, límites por minuto y academia, sin duplicar academias ni permisos.
- Migración 12 aplicada. 37 tablas públicas con RLS. Cola con lease, cinco intentos, idempotencia estable, límite de 80 nuevos intentos por 24 horas y corte de incertidumbre a las 22 horas. Auth limitado a diez correos por hora y un minuto por usuario.
- Código publicado: 2f25b27 y 1faeac4. Lint, tipos, build, 17 unitarias y 12 DB correctos. Plataforma local en escritorio/móvil y tres recorridos finales de alta/recuperación correctos. Regresión final alojada: diez pruebas correctas en escritorio/móvil, más una que comprueba Entregado en el panel para el correo del programador. Endpoints protegidos, replay real sin duplicado y 21 archivos JS públicos sin secretos.
- En staging la cola sigue limitada a los dos buzones autorizados. Rebotes y quejas comprobados con pruebas sintéticas, sin provocar rechazos en buzones humanos. No se afirma haber verificado correos posteriores a un pago Stripe.

## Despliegue del 16 de octubre (histórico de hosting)

- https://gymindex.app operativo con TLS válido, ES/EN/PT y redirección 308 desde www. Proyecto dedicado en la cuenta Vercel autorizada, conectado al repositorio privado; funciones en Frankfurt y Node.js 24.
- Landing estática en CDN con HIT comprobado. Paneles privados sin caché compartida. Previews protegidas sin credenciales de servicios. No se cambian marca, idiomas ni precios.
- Supabase Auth apunta al dominio, conserva callbacks locales y usa SMTP Resend. Dominio verificado, TLS obligatorio y clave de envío limitada a gymindex.app. Un correo real de recuperación fue solicitado desde la web y figura Delivered en Resend, sin abrir el enlace ni cambiar la contraseña del propietario.
- R2 privado europeo conectado. Subida directa, validación WebP, tamaño exacto firmado y lectura temporal privada. Se comprobó un rechazo 403 por tamaño distinto y una subida válida.
- Limpieza diaria de archivos caducados con CRON_SECRET, lote máximo de 50 y tiempo acotado. Reintento y conservación de archivos vigentes comprobados. El endpoint publicado rechaza solicitudes no autorizadas y acepta la credencial correcta.
- Validación nueva: lint, tipos, build y 15 pruebas unitarias correctos. Dos recorridos completos de academia en el dominio y dos pruebas de archivos R2 en escritorio y móvil. Dos pruebas locales de archivos adicionales. Pruebas reales de mantenimiento y lectura/escritura R2 correctas. No se repiten ni se atribuyen aquí las 64 pruebas de la revisión anterior.
- Commits de aplicación: 746e629, a9707d2 y abdd2a2. Secretos excluidos, staged scan y diff comprobados antes del push. Detalle de operación y pendientes en HANDOFF_LATEST.
- Cierre sobre abdd2a2: deployment Ready verificado, pruebas alojadas de archivos repetidas en escritorio y móvil, dos correctas en 30 segundos. HTTPS, caché pública, redirección www, sesión privada y cron comprobados otra vez. Cron Enabled verificado en Vercel, con ventana Hobby entre 03:00 y 04:00 UTC.

## Implementado y límites

- Repositorio privado luucabg/gymindex creado. Navegador y GitHub CLI verificados como luucabg. Base 5b1d8dd y aplicación 93d3a21 subidas a main. Secretos, archivos locales y artefactos excluidos. Revisión de 113 archivos preparados y comprobación de diff correctas.
- Aplicación privada Next.js/TypeScript con Supabase Auth SSR y dieciséis migraciones. Onboarding por pasos con guardar y salir, invitaciones ligadas al correo, roles y ámbito por sede, administrador de plataforma con MFA, alumnos, clases y asistencia.
- Cuotas, pagos manuales, devoluciones y anulación con historial. Agregación de saldos antes de paginar. Inventario con variantes, reservas, pago, entrega, retorno de material y traslados. Informes y CSV acotado.
- Archivos privados con validación de bytes y copia WebP inmutable. Adaptadores local y R2, limpieza de caducados y outbox de correo con reintentos.
- Código Stripe exclusivamente sandbox: identidad de cuenta, Connect v1, checkout SaaS y de alumnos, portal, cancelación, reembolso, webhook firmado y conciliación duradera. No se ha ejecutado contra Stripe.
- Preparación facial con permisos, cola y revisión humana. Las pruebas usan candidatos sintéticos y no procesan caras. Motor real desactivado y todavía sin validar.
- La web pública mantiene su demo ilustrativa. Se añade acceso a login y registro desde la oferta de prueba.

La aplicación está conectada a gymindex-dev. Las primeras once migraciones se aplicaron tras comprobar el esquema y el dry-run. La migración 12 añade el seguimiento de correo; ahora las 37 tablas públicas tienen RLS. Las pruebas privadas utilizan Supabase Auth y PostgREST reales, sin sustituir llamadas de red. PGlite sigue siendo una comprobación independiente del esquema.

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
| Supabase | CLI verificada como luucabg, proyecto gymindex-dev Healthy en Frankfurt. Dieciséis migraciones, 38 tablas con RLS y Auth configurados. Pruebas de esta entrega en HANDOFF_LATEST. |
| Docker | Instalado, sin daemon operativo. Fallo de socket sailor-ingest.sock; no se ha borrado configuración ni restablecido el entorno. |
| R2 | Suscripción activada por el propietario. Bucket privado UE, claves limitadas, integración real y limpieza diaria desplegadas. |
| Resend | Dominio verificado y SMTP de Supabase conectado. Recuperación entregada. Invitaciones API, reintentos alojados y webhook de entrega comprobados; correos con logo ES/EN/PT. |
| Stripe | Falta crear la cuenta independiente gymindex y sandbox por el titular. No se han utilizado claves, productos ni configuraciones de Aimos. |
| Vercel | Proyecto GitHub desplegado en gymindex.app con HTTPS. Hobby observado; el propietario activará Pro antes de uso comercial. |

Las identidades exactas y referencias de recursos permanecen en docs/RESOURCE_MAP.local.md, fuera de Git. Las credenciales están en archivos locales ignorados y almacenes de proveedores. No se muestran ni versionan valores secretos. Stripe sigue pendiente; R2 y SMTP ya están comprobados.

## Verificación histórica anterior al despliegue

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

Supabase, R2, SMTP y los recorridos alojados están desbloqueados. El propietario ya completó MFA; puede entrar en https://gymindex.app/es/platform con su cuenta. Quedan Stripe sandbox, dos cuentas Connect de prueba y sus correos de pago. Las invitaciones ya usan el outbox alojado. El ensayo de concurrencia anterior es acotado y no acredita carga sostenida. La entrega del correo de recuperación está comprobada; no se ha cambiado la contraseña humana.

Los hitos A, B, C y D no están cerrados. La aplicación está desplegada para pruebas con datos sintéticos. No hay piloto con clientes, reconocimiento real, pagos externos comprobados, pruebas de carga sostenida ni recuperación de copias ensayada. Antes del uso comercial quedan Pro, entorno de producción separado, alertas de consumo y reconciliación de objetos huérfanos. Noindex se mantiene hasta preparar ese lanzamiento.
