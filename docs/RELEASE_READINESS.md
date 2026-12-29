# Preparación del piloto de gymindex

## 29/12/2026 · Preparación de Connect

**Los cobros reales a alumnos siguen bloqueados.** Stripe Connect está configurado en Sandbox con firma exclusiva de staging. Los pagos de prueba en Stripe, la recepción de avisos y la reanudación del alta no acreditan el recorrido completo de una cuota contratada en Gymindex. El titular de pruebas sigue sin finalizar el alta. Se mantienen los controles de apertura en el servidor y por titular en la base de datos. Véase la [lista de comprobación](STRIPE_CONNECT.md). Esta preparación no cambia la contratación SaaS ni habilita biometría.

El aviso legal mantiene los datos obligatorios del titular accesibles sin cuenta. Un desplegable y las indicaciones a buscadores reducen la exposición visual, sin garantizar confidencialidad. Se mantiene la identificación en privacidad según el rol. Antes de cobrar, revisar el encaje fiscal y contractual del prestador y las academias.

## 28/12/2026 · Captura supervisada y verificación de producción

La versión de aplicación [`1123c3b`](https://github.com/luucabg/gymindex/commit/1123c3b3a448226870438a86f905480e22bef2c0) añade la cámara supervisada, los permisos de un solo uso y la verificación del usuario IAM por entorno. La migración `202612280117_supervised_capture` añade una tabla privada y funciones. No modifica filas de alumnos, cuentas, facturas o asistencias. La copia de código previa a la publicación y las referencias de los dos despliegues anteriores se conservan en `.local/production-117/`. No se exportaron datos de las academias.

En local pasaron 177 pruebas unitarias, 146 de base de datos en PGlite, tipos, lint y compilación. Se actualizaron dependencias transitivas fijadas. `npm audit --package-lock-only --ignore-scripts` dejó cero avisos en el momento de la comprobación. El ensayo local usó dos adultos ficticios, imágenes sintéticas, almacenamiento temporal y transporte de AWS simulado. Una propuesta y un caso sin coincidencia dieron cero asistencias antes de revisar y dos después de confirmar dos veces. La retirada con cupo agotado permitió tramitar el borrado simulado. Se retiraron los archivos de prueba locales. El ensayo comprueba la lógica, sin medir la precisión del reconocimiento.

Se cotejaron los 909 archivos del candidato local `b1a8491` con el árbol Git `749cbee1897da3a5ac54c28dafd16183f4797a63`. Se probó primero en `dpl_HpPz4pyhRhXLa48vwjpsMVa2dy2N` con 29 recorridos públicos de Playwright en Chrome de escritorio, Chrome móvil emulado y WebKit. Incluyen alta de academia y acceso de alumno en tres idiomas, condiciones de prueba, disponibilidad, demo simulada, movimiento reducido, teclado y páginas de producto. No se enviaron registros ni pagos. La integración de GitHub publicó en main el mismo árbol con metadatos de commit distintos. [GitHub Actions 52385680184](https://github.com/luucabg/gymindex/actions/runs/52385680184) terminó correctamente.

Los proyectos de Vercel asociados a Git completaron la verificación en `dpl_3a36rsMwSTvpTk31ZZ54gku6BC3W` para staging y `dpl_95712EVEJDUvSQCKwqwfFoq4hj7z` para producción. Se verificaron ambos dominios. En producción pasaron 26 casos de Playwright al primer intento. Las tres variantes restantes esperaban la etiqueta anterior a la ampliación de las previsualizaciones para buscadores. Se corrigió la prueba para exigir `max-image-preview:large`, verificar la página de cuotas y conservar `noindex, nofollow` en la entrada privada. Las tres variantes pasaron en cada entorno. No cambió la aplicación al corregir la prueba. Evidencias locales en `.local/production-117/smoke-*.log`.

Supabase mantiene tres categorías de asesoría. El aviso por RLS sin políticas incluye la tabla privada de permisos, sin concesiones directas a los tres roles de la aplicación. El aviso de funciones con privilegios del definidor incluye `available_facial_locations`, `supervised_capture_permit` y `reserve_supervised_capture`, invocables con sesión y sujetas a las comprobaciones del actor y la sede. Las dos últimas exigen segundo factor. La identidad anónima carece de ejecución. Finalización, limpieza y diagnóstico se reservan al servicio. La [protección de Supabase contra contraseñas filtradas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) sigue desactivada. Requiere Pro o superior. Se mantuvo el plan contratado.

La versión de esquema quedó alineada con el nombre de la migración en ambos entornos. El último control agregado del entorno público devolvió cero sedes habilitadas, cero aprobaciones activas, cero capturas aprobadas y cero firmas vigentes. La aplicación y la base siguen cerradas al análisis. Pendientes la revisión de la sede, el cupo de AWS, la autorización de los participantes, la configuración del proveedor y del ejecutor, el primer ensayo supervisado en un iPhone y la prueba de borrado físico. La suite privada local de Supabase Auth requiere Docker y credenciales de desarrollo, ausentes en este equipo. Sin pagos reales de alumnos ni activación de campañas.

## 28/12/2026 · Revisión 2 de las condiciones

En local pasaron 15 pruebas de documentos y regiones, 18 de base de datos y 4 recorridos de Chrome. El esquema de staging ya admite la revisión 2. El despliegue a producción requiere comprobar primero staging, el árbol publicado y los permisos de la base. El catálogo de 34 países se limita a gestión, información legal y preparación documental. Véanse [requisitos locales pendientes](MARKETS_2026_12_28.md). No habilitar biometría, cobros reales ni contratación de consumidores que requiera controles adicionales por el mero hecho de seleccionar el país.

## 28/12/2026 · Verificación de la publicación de academias

El árbol Git 048d833a820d6144d881c0c50ce74c9733194ba7 se validó en staging con dpl_5wBpf6o183JWP2vsV1oKDeV7hu95 y se publicó con el commit 98923eaaf8ad9f4268baaf6294b543f8814942e2 en dpl_AQJcgnRvWukVCEpwKbomJzJtCeYi. Se contrastaron los 805 archivos del paquete con Git y se conservó una copia de la versión anterior sin credenciales. Ambas entregas pasaron la configuración, 165 pruebas unitarias, 141 pruebas de base de datos, generación de tipos, TypeScript, lint y compilación. El aviso de lint observado en staging corresponde al script de la barra de herramientas generado por Vercel. No consta una ejecución independiente de GitHub Actions en el momento de la comprobación.

En los dos dominios pasaron 42 controles HTTP de portada, idiomas, manifiestos, archivos de la PWA, acceso, registro, textos legales, redirecciones privadas e imágenes de correo. Chrome recorrió el panel interactivo y la simulación con foto, comprobó la navegación por teclado y que se habilitan los formularios después de cargar la aplicación. En producción se validó a 390×844 y en staging a 1440×940 y 320×640, con los formularios también a 390 px. No hubo envíos de formularios con datos reales, cargos ni análisis facial. La verificación autenticada anterior de staging figura en HANDOFF_LATEST.md y no se repitió en esta revisión.

Tras la publicación en producción seguían desactivados el control facial y todas las sedes, sin análisis pendientes. Persistían tres bloqueos de conservación, sin eventos live por completar ni correos pendientes durante más de 30 minutos fuera del dominio de pruebas. No se alteraron las retenciones.

## 28/12/2026 · Comprobaciones previas a la apertura

Base de retorno 4fadddce0 en Git. Antes del cambio se comprobaron los alias de staging (dpl_BPNrQVQ21PUbfyi6u37Au6JywRgr) y producción (dpl_EEFbKAvYML3vWoaDeHYDH8eicraL). Los entornos están separados. No se requieren cambios de esquema ni de configuración de proveedores. Los dos ficheros de pruebas específicas pasan con Node 24, diez pruebas en total.

Lectura agregada de producción sin leer fotos ni fichas. Ninguna sede habilitada para análisis, control global desactivado y sin autorizaciones de sede. Ningún trabajo biométrico pendiente. Sin eventos live pendientes ni correos no sintéticos atrasados en la consulta. Hay tres retenciones de cuentas con borrado bloqueado por los controles de conservación. Mantener el aviso y revisar los casos con el responsable. Los mensajes de @example.test quedan excluidos del envío.

La apertura cubre la asistencia manual, el archivo temporal de fotos y el registro de importes recibidos. No se ha certificado identificación real, facturado alumnos ni validado un ciclo comercial real. Los pasos de activación siguen en RECOGNITION_PRODUCTION_PREPARATION.md y SQUARE_V4_STATUS.md.

## 30/11/2026. Diploma de graduación y preparación de la copia diaria

| Recorrido | Comprobación | Estado |
| --- | --- | --- |
| Diploma de la academia | Tras el ascenso de blanco a azul, la ficha ofrece confirmar el profesor y el ascenso. El diploma descargado en WebKit tiene una página A4. Chrome imprimió en una sola página la vista para nombres que requieren fuentes del navegador. | Aplicación local con Auth y PostgreSQL de staging. Migración aditiva `202611300113`. |
| Diploma en el portal | WebKit a 320 px descargó el PDF del alumno vinculado y obtuvo 404 tras retirar la confirmación. Una sesión anónima obtuvo 401. PostgreSQL comprueba que el permiso de consultar historial compartido no concede esta descarga. | Datos ficticios en staging y `tests/db/student-accounts.test.ts`. El historial archivado sigue disponible según sus permisos. |
| Copia de la base | PostgreSQL 17 y GnuPG restauraron alumnos, usuarios, segundo factor, permisos y versión de esquema en una base aislada. Las sesiones antiguas se excluyeron y un volcado fallido dejó el destino vacío. Se subió el cifrado a R2 de staging, se comprobó su huella y se retiró el archivo de prueba. | Guion disponible. Pendiente del alojamiento del ejecutor, el destino privado y la comprobación de la primera copia programada. [Procedimiento](OPERATIONS_V5.md). |

Evidencia ficticia en `.local/diploma-20261130`. La academia emite su propio diploma. El trámite federativo corresponde al organismo que acredita el grado. [Certificación de la IBJJF](https://help.ibjjf.com/black-belt-certification/).

La versión `fd3dab9` está publicada en gymindex.app y staging.gymindex.app. La migración `202611300113` coincide en ambas bases. GitHub y la compilación de cada despliegue aprobaron ese commit. En staging se repitieron el ascenso, la descarga y la retirada con Chrome y WebKit móvil. En producción respondieron la portada, el acceso y el manifiesto. La ruta del diploma devolvió 401 sin sesión y marcó la respuesta como privada. [Verificación de GitHub](https://github.com/luucabg/gymindex/actions/runs/46326483162).

La primera copia cifrada de la base de producción se guardó en Windows y se comprobó con la clave de recuperación. El ensayo de restauración utilizó datos ficticios. La copia diaria alojada sigue pendiente. [Operación](OPERATIONS_V5.md).

La versión `fc3ec4b` amplía el cinturón de los diplomas y dibuja los grados registrados. Se revisaron seis PDF A4 y la vista imprimible. WebKit móvil descargó el diploma de una ficha ficticia en la compilación de producción local y Chrome comprobó una sola página al imprimir. GitHub y la compilación de Vercel de ese commit aprobaron. Se verificó su publicación en gymindex.app y el 401 sin sesión en la descarga. [Verificación de GitHub](https://github.com/luucabg/gymindex/actions/runs/46330647158).

## 29/11/2026. Graduación de BJJ hasta el 9.º

| Recorrido | Implementación y prueba | Entorno y evidencia |
| --- | --- | --- |
| Ascenso del 8.º al 9.º | Confirmación desde la ficha y desaparición de «Siguiente grado» al llegar al 9.º. Pruebas de los grados superiores y sus alias. | `tests/belts.test.ts` y Playwright con Chrome y WebKit. |
| Registro manual del 10.º | Campo obligatorio en el alta y la corrección de nivel. La base rechaza un nombre vacío y los reintentos conservan un único registro. La federación figura en la ficha, el historial y la exportación. La academia registra el nombre de la federación. | `tests/db/belts.test.ts`, capturas y recorrido con alumnos ficticios de staging en `.local/bjj-tenth-20261129`. |
| Historial anterior y copia personal | La migración conserva los grados previos y exige federación si se corrige un 10.º anterior. La copia personal conserva la federación al volver a enlazar la cuenta. | `tests/db/student-archive.test.ts` y migración `202611290112`. Las tres columnas nuevas son opcionales para los registros previos. Se comprobó el esquema y los permisos en Supabase de staging. |

Producción sirve `64c4cef6c1658a888e3630f32de026afe0034fe8`, despliegue `dpl_4F7nxL7b5CsJDySgTLkVmDvK6jKd`. La migración está aplicada en ambos entornos y conserva los permisos de las tablas. Pasaron 148 pruebas unitarias, 139 de base de datos, tipos, lint y compilación con `node scripts/verify-release.mjs`. La portada, el acceso y el manifiesto respondieron HTTP 200 en el dominio publicado. [CI del mismo commit](https://github.com/luucabg/gymindex/actions/runs/46320523047).

El recorrido privado se verificó con la aplicación local y la base aislada de staging. Al cerrar la entrega, el despliegue de la web de staging todavía se estaba construyendo.

## 18/11/2026. Renovación Square de Dublín

| Recorrido | Implementación y prueba local | Sandbox alojado | Entorno publicado, bloqueo y evidencia |
| --- | --- | --- | --- |
| Renovación de 12 € tras el cambio de hora | `square-evidence.ts` exige que la factura pertenezca al historial ordenado por Square y que su posición y la fecha facturada indiquen el mismo período mensual. La regresión reproduce el rechazo original y falla si hay fechas, importes o relaciones incompatibles. | La factura que Square ya había cobrado el 17/11 UTC quedó conciliada con el ejecutor corregido. La cobertura se amplió del 18/11 al 18/12. Quedaron dos períodos y dos pagos, uno inicial y uno de renovación. | `dublin-replay-local.local.json`. No requiere migración. El caso corresponde a otra suscripción que la del iPhone. |
| Aviso repetido y fallo recibido después del pago | El conciliador consulta la factura y los pagos de Square; solo el importe confirmado concede cobertura. Una prueba de DB comprueba que un período rechazado queda en revisión, y pasa a autorizado cuando se confirma el pago, incluso si se repite la conciliación. | El receptor alojado aceptó dos entregas idénticas por aviso y guardó una fila por identificador. Se procesaron tanto el aviso de pago como el fallo tardío simulado contra la factura ya pagada en Sandbox. Hubo dos pagos en total tras ambas operaciones. La firma inválida recibió HTTP 400. | `dublin-replay-local.local.json` y `tests/db/square-ledger.test.ts`. Se conserva el fallo original para auditoría. |
| Tarjeta rechazada en el alta | El intento rechazado se retira y permite probar otra tarjeta. | Chrome con tamaño de iPhone en staging y tarjeta oficial de Sandbox. La página indicó el rechazo, ofreció reiniciar el pago seguro y, al actualizar el estado, la cuota seguía sin confirmar. La base confirma cero cobros, cero suscripciones y cero cobertura. | `dublin-decline-result.local.json` y capturas en `.local/iphone-acceptance-20261118`. Se simuló el rechazo en una renovación automática en la base aislada. El rechazo externo corresponde al alta. |

La verificación local completó 148 pruebas unitarias, 138 pruebas de base de datos, tipos, lint y compilación. La salida está en `renewal-final-gate.log` en la misma carpeta de pruebas.

Publicado el commit `d1b526d013515db4d4845e5688865bcfd3679d62` en gymindex.app y staging.gymindex.app. Vercel completó la verificación del mismo commit y asignó ambos alias. Se comprobaron 18 respuestas públicas. El receptor de Square real respondió HTTP 503 y staging rechazó la firma inválida. Despliegues `dpl_7DHXMC4GnupDKJ5YuJj2ALojwf76` y `dpl_AbBcyNoxJFqBCLdEWbG1EESxsHXF`. [CI del commit](https://github.com/luucabg/gymindex/actions/runs/44356713081).

En staging publicado, el ejecutor programado procesó el aviso tardío simulado en un intento, unos cuatro minutos después de recibirlo por duplicado. La lectura posterior de Square y de la base confirmó los mismos dos pagos de 12 € y la cobertura hasta el siguiente vencimiento, el 18/12. La cobertura del 17/11 seguía correspondiendo al período anterior. Evidencias en `dublin-replay-hosted.local.json`, `published-http.local.json` y `publish-release.local.json`.

El análisis previo encontró 60 avisos fallidos históricos en Sandbox, de los cuales 17 procedían de esta suscripción. La comprobación por recursos encontró cero en la cuota del iPhone. Se recuperó la factura concreta de Dublín y se conservaron las incidencias históricas. Antes de abrir cobros reales queda verificar la sede, el vendedor y el primer abono de producción con autorización específica. [Condiciones para activar](SQUARE_PRODUCTION_PREPARATION.md#condiciones-pendientes-para-activar).

## 18/11/2026. Primera clase y Square en un iPhone físico

Las capturas del titular muestran la presencia marcada durante la desconexión, la marca conservada al volver la red y «Lista guardada» con 1/1. En staging se comprobó el alta terminada, la clase realizada y una sola presencia manual en la base.

El iPhone completó un pago ficticio de 12 € y mostró «Acceso autorizado» después de la conciliación, unos cuatro minutos después de confirmarse el pago en Square Sandbox. El cambio de la Visa de prueba a la Mastercard quedó en la misma suscripción. Se comprobaron una factura pagada, un pago y una sola suscripción. Gymindex y Square muestran la baja al final del período el 18/12/2026. Se conserva el período pagado y el justificante figura como enviado.

Una primera apertura mostró el aviso de enlace caducado. Se reprodujo el mismo texto en una sesión nueva que abre la página sin el enlace completo. El enlace de esta cuota siguió vigente en las comprobaciones posteriores y permitió completar el recorrido. La causa exacta de la primera apertura queda sin confirmar.

El ensayo se realizó en staging con datos ficticios y Square Sandbox. El titular confirmó la apertura desde el icono instalado en el iPhone. La activación de cobros reales requiere completar la verificación del vendedor propio en Square. [Guion y registro técnico](RELEASE_ACCEPTANCE.md).

## 18/11/2026. Vídeo, demo por foto y alta hasta la primera clase

El commit `dd4e8887b91f45984b19b504c48e3c37dabb8af4` está publicado en gymindex.app y staging.gymindex.app. Ambos alias apuntan a despliegues que completaron la verificación de ese commit. Producción usa `dpl_BPbbvceLMMHFRzeL1w1BygcD3PRA` y staging `dpl_CWWMmVyern8AivpjCH3UuV1emyRB`. [CI del commit](https://github.com/luucabg/gymindex/actions/runs/44315429471).

La portada ofrece dos acciones. La prueba con foto usa datos ficticios y el vídeo se carga cuando se abre su reproductor. El alta termina al guardar una sede y abrir el panel. El horario semanal sigue disponible y se puede retomar. No requiere migración.

Pasaron la verificación local de 147 pruebas unitarias, 138 de base de datos, tipos, lint y compilación. En Playwright pasaron 80 pruebas públicas y 32 casos privados e internacionales entre Chrome y WebKit. Se repitió en Chrome la prueba integrada de primera clase y permisos tras un fallo en la consulta de alumnos. La repetición aislada pasó. Los cuatro casos internacionales pasaron con su servidor de datos legales ficticios. La verificación privada usó datos ficticios y no envió solicitudes a pasarelas de pago externas.

En el dominio de staging se dio de alta una academia ficticia desde WebKit a 320 px. Se guardaron la primera sede, el primer alumno y una clase de Kickboxing sin configurar el horario. Tras recargar la lista se comprobó una única presencia y la prueba gratuita quedó sin suscripción de Stripe. Pasaron 16 comprobaciones HTTP entre ambos dominios y 18 pruebas de portada en producción con Chrome y WebKit.

En gymindex.app, la animación en móvil emulado pasó de cuatro clips y 245 kB a un clip y 84 kB durante la medición inicial, una reducción del 66 %. La comparación usó caché vacía, 150 ms de latencia, 200 kB/s, CPU a un cuarto de velocidad y 10,5 segundos de observación tras cargar la página. Con movimiento reducido se descargaron cero clips. Ninguna de estas cargas solicitó el vídeo. También pasaron nueve combinaciones de tamaño e idioma en producción. La prueba móvil se hizo con emulación. Capturas y registros en `.local/onboarding-release-20261118`. [Auditoría de interfaz](UX_UI_AUDIT.md).

## 18/11/2026. Primera lista y fotos pendientes

El código `0b63752b9e9df1c2d5a2e6a3a541c7337e8326bd` está publicado en gymindex.app y staging.gymindex.app. Se comprobaron los alias y la verificación del mismo commit en ambos despliegues. Producción usa `dpl_GaxdL8iowg2rmqjWKQy9aHWNkKNC` y staging `dpl_6Q1UDTjzkWJcUY3JtXbvsR6FsqwX`. [CI del commit](https://github.com/luucabg/gymindex/actions/runs/44208579098).

La verificación local completó 147 unitarias, 138 de base de datos, tipos, lint y compilación con Next.js 16.4.6. La auditoría de dependencias de producción salió sin avisos. Pasaron 14 recorridos privados sobre esa compilación y seis de PWA. La primera clase se creó desde la interfaz con datos ficticios. A 320 px en WebKit se recuperó una marca tras desconectar y recargar, se confirmó y se volvió a consultar. Otra prueba perdió la respuesta después de guardar y encontró una sola asistencia confirmada. Se comprobaron el borrador en ES, EN y PT y el aviso de salida cuando el almacenamiento de la pestaña estaba bloqueado.

En el dominio de staging se repitieron la pérdida de red, el cambio de pantalla y la recarga. Se confirmó una presencia ficticia y el segundo alumno quedó sin registro. El buscador dejó de ocultar Fotos pendientes. Pasaron 16 comprobaciones HTTP entre los dos dominios y siete recorridos públicos de WebKit en producción. La prueba privada se ejecutó en staging y en local con equipos ficticios. El móvil se comprobó con emulación. La entrega usa el esquema vigente.

Registros en `.local/class-release-20261118`. [Auditoría y capturas](UX_UI_AUDIT.md).

## 14/11/2026. Dispersión de puntos en el contorno

El efecto usa el contorno del fotograma para orientar hacia fuera los puntos cercanos al cursor. En Chrome, la comparación de fotogramas a 1440 px comprobó la salida en el borde, un recorrido máximo de 8,5 px en esa zona y el retorno al retirar el ratón. [Auditoría y capturas](UX_UI_AUDIT.md).

Producción y staging sirven el commit `22990469c356bbbae494965adf0500b3ad617f19`. Se verificaron ambos dominios, las comprobaciones de Vercel y la [CI del commit](https://github.com/luucabg/gymindex/actions/runs/43623356752). Pasaron 18 pruebas del reproductor y de la animación sobre gymindex.app. La prueba geométrica en los dos entornos confirmó la salida y el retorno de los puntos, la respuesta limitada al área del cursor y la imagen sin desplazamiento al tocar. Se usó WebKit emulado para la comprobación móvil.

## 14/11/2026. Puntero sutil y volumen de la demo

Se comparó el movimiento del puntero en Chrome. En la muestra de escritorio, los puntos cercanos se desplazaron hasta 6,16 px, volvieron a su posición y conservaron su tamaño. Toque, pausa y movimiento reducido conservan su comportamiento. [Capturas y comprobaciones](UX_UI_AUDIT.md).

El vídeo v3 pasó de −14,1 a −26,3 LUFS en español, inglés y portugués. El audio coincidió en tiempo con la pista original y la imagen se copió sin recodificar. Cloudflare sirve la versión `2fe4bc23-18bf-4e0a-a1ee-f295d6499360`. El verificador comparó 23 recursos por bytes y pasó las peticiones por rangos, HEAD, errores y caché. Los archivos de vídeo v2 siguen disponibles para clientes con la versión anterior de la web.

Producción sirve `96fa18970066bce3236dfb6b8282d80fa9c80db0` en `dpl_A665cYr3TdV6srzzxUKct9Kx5FZ1`. Pasaron la [CI del commit](https://github.com/luucabg/gymindex/actions/runs/43620842955) y las comprobaciones de Vercel. Se completaron 18 recorridos del vídeo y la animación sobre gymindex.app en Chrome y WebKit, además de una medición del puntero en la web publicada. Queda pendiente la reproducción en un iPhone físico.

## 14/11/2026. Portada animada y anuncios de asistencia por foto

La portada dibuja movimientos de once disciplinas a partir de grabaciones de archivo. La ilustración responde al ratón y tiene pausa y una alternativa estática. Se verificaron los once WebP y los nueve recursos del reproductor en la versión `04b6fb4a-1943-47eb-b0a4-601044279ccd` de Cloudflare. Los WebP suman 611 008 bytes. Se cargan al mostrarse la ilustración y se sirve una imagen estática con la preferencia por movimiento reducido.

La puerta local completó 147 pruebas unitarias, 138 de base de datos, tipos, lint y compilación. Se probaron el movimiento y los controles en escritorio y emulación móvil. El documento de [auditoría UX/UI](UX_UI_AUDIT.md) indica dónde consultar las capturas y qué falta probar en un dispositivo físico.

Producción sirve `c0926f553a40e6f3779689328a57687ecd97dc8f` en `dpl_45eoUdJiM4F9B6msUJjB29MyfBNs`. Se comprobaron el dominio, la puerta del mismo despliegue y la [CI del commit](https://github.com/luucabg/gymindex/actions/runs/43616603842). Pasaron 77 recorridos sobre la compilación local y 24 sobre gymindex.app. El navegador confirmó el origen de las ilustraciones, la publicación de sus créditos y la reproducción del vídeo por idioma. Al registrar esta evidencia, staging compilaba el mismo commit en `dpl_7vUieFaCxAanU3u8T1nSSySp59Xy`.

En los tres idiomas la demo confirma la lista de ejemplo a partir de la foto y omite una cara desconocida. Las quince exportaciones verticales enseñan ese recorrido, mantienen el aviso de simulación y se entregan como MP4. Los informes de grabación y sonido están en `.local/gymindex-meta-photo-20261114`.

## 14/11/2026. Introducción alojada en Cloudflare

El Worker `gymindex-media` sirve los tres MP4, tres subtítulos y tres pósteres. La versión `c3eb4a48-9c7c-403b-aea0-4c088a514055` se verificó por igualdad de bytes, tipos de archivo, CORS, caché y doce peticiones parciales, incluidas las de dos bytes. Los archivos se sirvieron por HTTPS desde Cloudflare.

La aplicación local pasó los 74 recorridos públicos con el alojamiento externo. Playwright CLI reprodujo y adelantó el vídeo en cuatro tamaños. La captura de red confirma que las peticiones de los archivos empiezan al abrir el diálogo. Queda pendiente comprobarlo en un iPhone físico.

Producción sirve `cddc1c239c57186ad3374cb0a6cdef7365980d21` en `dpl_FGXHrxoPz4PEsjyGJ3aip9C9tEhT`. Pasaron la [CI del mismo commit](https://github.com/luucabg/gymindex/actions/runs/43608368773), la puerta de Vercel con 147 pruebas unitarias, 138 de base de datos, tipos, lint y compilación, y 15 recorridos sobre gymindex.app. Las seis rutas antiguas de los MP4 en Vercel devuelven 404. El navegador descarga el contenido directamente de Cloudflare. El registro de red y las capturas publicadas están en `.local/gymindex-intro-cdn`.

Staging sirve el mismo commit en `dpl_8mPBQ93Nph9kaXB1k4Yb3cTivhDz`. Pasaron la puerta de Vercel y doce pruebas del reproductor en staging.gymindex.app.

Los cinco anuncios nuevos tienen versiones en español, inglés y portugués. FFmpeg decodificó las quince entregas en 1080 × 1920. La revisión de fotogramas comprobó las acciones, textos y cierre en cada idioma. Earshot midió el audio a −14,0 LUFS, con picos entre −2,8 y −2,1 dBTP. Las páginas de registro devuelven 200 en los tres idiomas. El rendimiento de la campaña se medirá con altas reales cuando se publique en Meta. Archivos y guía en el Escritorio, carpeta `Gymindex - Anuncios Meta - Campana 02`.

## 14/11/2026. Introducción en vídeo de la portada

La primera publicación del reproductor fue `94ff6ef629fe834ed7392f31e1cac4cbac443c7a` en `dpl_F9vNPkjMrCRejtcAoygrLJvwabBG`. Se comprobaron el alias, la puerta de Vercel y la [CI del mismo commit](https://github.com/luucabg/gymindex/actions/runs/43566530344). Pasaron 147 pruebas unitarias, 138 de base de datos, tipos, lint y compilación. Esta entrega no requiere migraciones.

Pasaron 74 recorridos públicos en la compilación local y 15 sobre gymindex.app. Se reprodujeron y adelantaron los vídeos en Chrome con vista de escritorio, móvil y paisaje. En WebKit de Windows se verificaron el diálogo, el foco y el aviso de error simulado. Queda pendiente la reproducción en un iPhone físico.

Los nueve archivos del reproductor coinciden con el commit por SHA-256. Los tres MP4 responden por rangos y pesan entre 1,41 y 1,45 MB. El vídeo se descarga al abrir el diálogo. La prueba de asistencia por foto es una simulación. Capturas y registros de publicación en `.local/gymindex-films-20261114`.

## 14/11/2026. Portada, asistencia por foto y contacto

Producción sirve `0da16f46f6812a875904403e4b7413eb897eca89` en `dpl_FJoBoteiGvBTMrYCqMYfGs447DCH`. Se verificaron el alias gymindex.app, la puerta de Vercel y la [CI del mismo commit](https://github.com/luucabg/gymindex/actions/runs/43558730153). Pasaron 147 pruebas unitarias, 138 de base de datos, tipos, lint y compilación.

Pasaron 62 recorridos públicos sobre la compilación local y 15 sobre gymindex.app en Chrome de escritorio, Chrome con emulación de iPhone y WebKit. Se comprobaron las once ilustraciones, los tres idiomas, el orden de aparición de los marcos, el correo de contacto y la alternativa al portapapeles. Las capturas publicadas están en `.local/landing-20261114/published`. Gmail abrió la pantalla de acceso con el destinatario y el asunto conservados. Queda fuera de esta entrega el envío de un mensaje, la prueba en dispositivo físico y la validación del piloto biométrico. La demo es simulada.

## 13/11/2026. Primera pantalla completa y demostraciones

Producción sirve `72f8cf2278584d34efa8cdba91245d545e0946e5` en `dpl_8PG8wifR8DqpSCtsmBg3uDRYbpf8`. El alias y la puerta de Vercel se comprobaron junto a la [CI del mismo commit](https://github.com/luucabg/gymindex/actions/runs/43348073603). La entrega no requirió migraciones.

Pasaron 147 unitarias, 138 pruebas de base de datos en la puerta de publicación, tipos, lint, compilación y los 56 casos públicos en local. Los 12 casos sobre la compilación y sobre gymindex.app aprobaron, incluido el reintento de descarga con un contexto sin caché previa. En producción se comprobó el final del inicio a 320, 390, 768 y 1440 px en los tres idiomas y se capturaron el móvil, el barrido y el panel interactivo. Las pruebas usan la foto ficticia y registros de ejemplo en memoria. Evidencia en `.local/landing-20261113`.

## 13/11/2026. Portada y demostración de asistencia

Producción y staging sirven `c391cfbbd4cd491a453b79c78947a7b5abcbc67a` en `dpl_69ntsSSXfzcBRdngfzBT8M9UmAHU` y `dpl_8QVdXbN73A1vgmCSasDinDW4CiVP`, respectivamente. Se comprobaron ambos alias, la verificación propia de Vercel y la [CI del mismo commit](https://github.com/luucabg/gymindex/actions/runs/43338964886). La compilación intermedia de producción se canceló después de la última corrección de textos. No hay migración.

La prueba local final cubrió 147 pruebas unitarias, tipos, lint, compilación y 56 recorridos públicos. La puerta de publicación ejecutó también las 138 comprobaciones de base de datos. Playwright CLI revisó 21 combinaciones de ancho e idioma, con capturas de escritorio y móvil. Pasaron nueve pruebas de precio, portada y demo en gymindex.app y tres en WebKit contra staging. La revisión de la foto se completó con datos ficticios en ambos dominios. Evidencia y comandos en `.local/landing-20261113` y [auditoría de interfaz](UX_UI_AUDIT.md).

La oferta enumera funciones disponibles y la simulación se identifica junto a la foto. Reconocimiento real y Square conservan sus controles de activación. Sin prueba en teléfono físico ni medición de conversión en esta entrega.

## 12/11/2026. Pausa de mensualidades y textos de operación

La versión `86e8ec3069710eea0245f2fecd2628b6352c9eec` está publicada en gymindex.app desde `dpl_8bP56WRY8VZpA7HDr5oqegr8xpEV`. La CI previa, la de `main` y la verificación de Vercel aprobaron el mismo código. La migración 111 se aplicó primero en staging y después en producción. Las definiciones anteriores quedaron guardadas y se comprobó la conservación de 11 tablas en cada base. [CI previa](https://github.com/luucabg/gymindex/actions/runs/43257215475) y [CI de main](https://github.com/luucabg/gymindex/actions/runs/43259103667).

En local pasaron 147 pruebas unitarias, 138 de base de datos, tipos, lint y compilación. Pasaron 18 recorridos en Chrome y WebKit a 320 px sobre la compilación, además de diez comprobaciones de regresión en Chrome. Se redujo la altura del diálogo y se repitió el recorrido de pausa en los dos navegadores. La prueba alojada de base de datos de staging programó y anuló una pausa con acceso pagado en ambos estados.

Staging sirve el mismo commit en `dpl_Hvu1ojTmnR7jn9ZzhLrpXTs5987Y`. Pasaron diez comprobaciones HTTP entre ambos dominios y coincidieron seis definiciones de base de datos. En staging se programó una pausa ficticia con WebKit a 320 px, sin desbordamiento y con acceso pagado vigente. El ejecutor de producción llegó a la revisión de conservación tras preparar las cuotas. Registró el aviso previo `trial_retention_requires_review`.

El botón se aplica a mensualidades manuales. Las cuotas automáticas se gestionan en su pasarela. Las comprobaciones de producción son de lectura. Las pruebas de acciones usan una academia ficticia en local o staging. [Reglas de la pausa](BILLING_V3.md) y [revisión de interfaz](UX_UI_AUDIT.md).

## 10/11/2026. V2 de asistencia por foto publicada

La portada, Hoy, la lista manual y la separación de precios y contratos se publicaron en gymindex.app y staging desde `382419670ba17286f5901452dc1e9702b263512a`. Producción `dpl_F9JTya4JErPeDkBcsAoPqGLQscXz` y staging `dpl_3jYAqA1AphhvaLxecTQw9uMMKZHw` quedaron listos, con su propia verificación y alias comprobados. [CI de main](https://github.com/luucabg/gymindex/actions/runs/42738060431).

Migraciones 108 a 110 aplicadas en ambos entornos, con conservación comprobada de 21 tablas. Trece comprobaciones HTTP, nueve recorridos públicos en producción y guardado de una lista ficticia a 320 px en staging. La evidencia por criterio y los comandos están en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md). El reconocimiento real requiere validar la captura, la privacidad, el proveedor y el borrado antes de habilitarse. Square real sigue desautorizado.

## 09/11/2026. Portada, identificación pública y deportes

| Recorrido | Implementación | Prueba local | Sandbox externo | Entorno publicado | Validación humana pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Entrada a gymindex | Portada con prueba y demo como acciones principales. El acceso personal sigue en la navegación | 14 pruebas de entrada y 15 combinaciones de anchura e idioma. Chrome y WebKit, de 320 a 1440 px | No corresponde | 56 casos públicos en producción, más las 15 combinaciones visuales. Catorce casos de entrada en staging | Lectura en un móvil físico | Capturas y comprobación de anchura en `.local/launch-20261109` |
| Identificación del prestador | NIF y domicilio solo en el Aviso legal vigente, accesible desde el pie y marcado noindex. Otras condiciones muestran nombre y correo de contacto | 33 respuestas en ES/EN/PT comprobadas con marcadores ficticios, incluidas versiones archivadas. La prueba unitaria conserva la exigencia de datos aprobados para Checkout | No corresponde | 33 rutas comprobadas por dominio. Staging muestra datos ficticios. Producción conserva el aviso público sin caché | Confirmar cualquier futuro cambio de domicilio o titular | El aviso permanece público. [Artículo 10 de la LSSI](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758#a10) |
| Editar deportes | Configuración, Deportes. Permite añadir y retirar disciplinas con permisos de propietario o administrador. Si hay horarios, clases futuras, alumnos activos o cuotas asociadas, exige gestionarlos antes. El historial permanece | Regresión SQL con permisos y datos anteriores. Dos recorridos de navegador con Auth de staging, aviso, cancelación desde la sesión y retirada. Se probó también un formulario desactualizado | No corresponde | Migración 107 en ambos entornos. Dos recorridos en staging publicado con una academia ficticia, en Chrome y WebKit | Recorrido con un entrenador | Bloqueo en base de datos, enlaces de resolución y capturas en `.local/launch-20261109` |

Los enlaces directos a los grupos de Configuración conservan sus destinos. Los fragmentos apuntan a elementos visibles para evitar que el navegador abra el grupo antes de la hidratación. El pago de la suscripción conserva sus controles y su configuración.

La comprobación completa local aprobó configuración, 143 unitarias, 135 DB, tipos, lint y compilación. Dieciséis casos privados de configuración, roles, acceso gratuito, exportación y navegación pasaron entre la ejecución inicial y la repetición dirigida. Dos casos iniciales cambiaban de sede antes de completar la navegación a Cuenta. La repetición espera ese paso y conserva todas las comprobaciones. El ejercicio de Deportes también espera el guardado de la clase antes de navegar. Se conserva el primer fallo de carga de WebKit al reemplazar el documento durante el guardado, junto a la repetición aprobada sin filtrar errores.

Migración 107 validada en PostgreSQL local, staging y producción. En las bases alojadas se compararon los registros de trece tablas en la misma transacción. Se guardó una copia acotada del catálogo y las definiciones afectadas antes de aplicar en producción. Las variables identificativas de staging se sustituyeron por datos ficticios antes de iniciar el nuevo despliegue. Ambos proyectos conservan protección de las URL generadas de Vercel.

Primera publicación `7bef5e20e17390575339c9fce365367b25eeaa21`, CI `42547392962`. Producción `dpl_71y7K34K9AXkEtXieffgiUHcZ9dv` y staging `dpl_7nBRL7Bw2aPLAjBuZNK848tbWWAf`. Ambos dominios sirvieron ese código y pasaron su control del mismo commit. Diecisiete comprobaciones HTTP y el esquema 107 confirmados. Los recorridos públicos se repitieron después de sustituir un selector obsoleto. Seis registros con correo local y seis comprobaciones públicas de PWA aprobados. Sin pruebas privadas con datos reales en producción.

Cierre publicado `d9e111a4e8f51a15dc3dc2e30b99728387bb3308`, CI `42548994257` aprobada. Producción `dpl_49j5vyyCzzQxsJbmM5cK8LZ2LmfY` y staging `dpl_CY3LbAQSu9rmQPojB1LeoXr5BUkd`. Ambos alias sirven esta versión y ambos despliegues pasaron su control del mismo commit. Solo cambian las dos pruebas de navegador respecto de la primera publicación. Repetidas 33 comprobaciones de identificación por dominio, 15 de composición en producción y 17 controles HTTP sobre los alias finales. Confirmado el esquema 107, la tarea alojada activa y las activaciones de Square real y biometría cerradas. Los resultados se guardaron en `.local/launch-20261109/follow-up` y en los informes de privacidad y composición de la carpeta superior.

## 09/11/2026. Comprobación operativa y pagos

Stripe SaaS está activo en gymindex.app. La consola del prestador muestra Pagos y transferencias activos y ninguna tarea de verificación pendiente. La auditoría de API confirmó los cuatro precios, el portal y el webhook de la cuenta de Gymindex. El campo de requisitos no estaba disponible mediante esa clave y se comprobó en la consola. La base publicó 96 eventos Stripe reales completados y cero pendientes en la observación de salida. Este recuento es de avisos, no de cobros bancarios.

Los dos ensayos de pago utilizaron staging y cuentas Sandbox de Gymindex con datos ficticios. En Stripe se reutilizó una sesión, se pagó una factura de 49 EUR, el retorno mostró la suscripción activa y la baja al vencimiento se concilió conservando el período. En Square se observó una factura PAID, un pago COMPLETED y una cuota de 105 EUR con matrícula. El aviso firmado se concilió en el alojamiento. La baja dejó la cobertura hasta el 09/12/2026 y la renovación desactivada. El simulador de autenticación de Square volvió a emitir un TypeError, aunque terminó la prueba. Este fallo sigue en la evidencia. Los dos ensayos corresponden a la aplicación publicada 4888e21 y al esquema 106.

El monitor de producción retuvo una cuenta por aviso final cancelado con recipient_suppressed. La consulta acotada confirmó la supresión del destinatario. La cola de Stripe estaba al día. El expediente requiere revisar el aviso antes de cualquier borrado.

El monitor de staging conserva cuarenta eventos de Square Sandbox del 08/11 con cinco fallos. Las consultas de cuotas individuales y preparación de pagos devolvieron cero incidencias nuevas. Se conserva la alerta para investigar esos avisos anteriores por separado. El nuevo cobro y su baja quedaron conciliados.

El borrador del webhook Square Production contiene el destino publicado, la versión de API del cliente y los quince eventos que admite la aplicación. Falta registrar el receptor y comprobar su firma. Square real sigue pendiente de un vendedor elegible, su autorización y la validación inicial. El titular de Mislata conectará su cuenta más adelante. La preparación técnica de su colección facial está comprobada y sigue vacía. El responsable de la academia puede completar la evaluación, el documento y los permisos. También falta autorizar el cupo inicial.

Evidencia privada y comandos reproducibles en .local/launch-20261109. [Salida de Stripe](https://docs.stripe.com/get-started/checklist/go-live), [webhooks Square](https://developer.squareup.com/docs/webhooks/movetoprod) y [criterio biométrico de la AEPD](https://www.aepd.es/informes-y-resoluciones/criterios-juridicos-aepd/adecuacion-y-proporcionalidad-sistemas-biometricos-para-autenticacion).

## 08/11/2026. Portada, entrada y PWA pública

Alcance acotado a la web comercial, su navegación, demo, precios y entradas a cuenta. Sin cambios de planes, contratos, datos o activaciones. Evidencia y revisión en [qa/20261108-public-entry/review.md](qa/20261108-public-entry/review.md). No hay porcentaje global de preparación.

| Recorrido | Implementación | Prueba local | Sandbox externo | Entorno publicado | Validación humana pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Academia conoce y prueba | Hero con registro visible, condiciones sin tarjeta, coste posterior y demo directa; FAQ de inicio e incorporación | ES/EN/PT, registro sin enviar formulario, ida y vuelta, 320 px y teclado. 56 recorridos públicos totales aprobados sobre compilación final | No corresponde: no se inicia Checkout ni se invoca una pasarela | Publicado en gymindex.app y staging, mismo commit y alias comprobados | Comprensión de un entrenador y lectura en iPhone físico | Capturas antes/después y tests/e2e/public-entry.spec.ts |
| Alumno encuentra su acceso | Soy alumno en portada y menú; conserva destino personal al entrar o registrarse | Comprobado en tres idiomas y dos motores. Sin crear cuentas ni enviar correos | No corresponde | Publicado y probado en ambos dominios | Primera entrada real desde una invitación, fuera de este cambio | No se ha repetido la prueba de una cuenta con dos academias; el código privado se conserva |
| Precios e inclusiones | Menos énfasis en ahorro repetido, mismos importes, sedes, períodos e inclusiones; activaciones pendientes explícitas | Cálculo hasta diez sedes y anual, sin peticiones a Stripe/Square, movimiento reducido | No repetido: transporte y contratos no cambian | Publicado y probado en ambos dominios | Confirmar comprensión de precio por sede | Stripe SaaS conserva su configuración. Square deportivo real y biometría siguen cerrados |
| Navegación móvil y PWA | Cierre fuera y Escape, tipografía legible y etiquetas separadas; instalación y caché existentes | Seis comprobaciones públicas de PWA aprobadas. Siete anchuras medidas y capturas abiertas, sin desbordamiento | No corresponde | Publicado y probado en ambos dominios | Safari instalado y teclado físico real | WebKit de Windows no es un iPhone físico. La suite privada completa de PWA no se ejecuta aquí |
| Descubrimiento público | Metadatos indexables y canonical/idiomas solo en producción principal; privado mantiene noindex | Metadatos locales y de acceso comprobados; build final aprobado | No corresponde | ES/EN/PT: principal index/follow con canonical correcto; staging noindex/nofollow | No hay evidencia de indexación efectiva en buscadores | No cambia permisos de acceso; indexar no es un control de privacidad |

Verificación local: node scripts/local-v3.mjs verify --payments-disabled, con 142 unitarias y 134 DB. Ajuste posterior acotado a CSS/metadatos: build, tipos y lint repetidos y navegador final aprobado. CI y puertas propias del mismo commit publicado aprobadas. Fuente reproducible nueva: playwright.public.config.ts, que permite solo orígenes explícitos y nunca envía formularios ni cobra. Comandos y límites en RELEASE_ACCEPTANCE.

Cierre de publicación: código 4888e214b22276fddb83cf5451efdb2539fba4b7, CI 42524396727 aprobada. Producción dpl_DQAcRLwpaTnADvsh6bmzZ8kcky7L y staging dpl_BJhnkpysPPd1Cc1ALbU8AgGwoKUQ, ambos READY, puerta propia del mismo commit aprobada y alias comprobados. Diecisiete controles HTTP, metadatos ES/EN/PT y esquema 106 comprobados. Veintiocho recorridos públicos adicionales aprobados en los dos dominios, Chrome y WebKit, sin enviar formularios. Toques de WebKit comprobados en producción para registro, alumno, menú y precio anual de dos sedes. Sin errores de página. No equivale a iPhone físico, nueva contratación real ni una prueba privada completa. Square deportivo real y biometría siguen cerrados.

Evidencia saneada de publicación y toques en qa/20261108-public-entry/review.md. Captura publicada conservada en .local/conversion-20261108/published-mobile.png. Producción sin atención operativa y sin revisión de precio pendiente en esta observación; cinco funciones de precio/pagador coinciden entre bases. No se modifican datos ni se aplica una migración nueva.


## 08/11/2026. Precio mensual individual

Decisión confirmada por el propietario: aplicar el nuevo importe desde la próxima renovación, conservando el período pagado. El plan general y el importe original del contrato no se reescriben. Un precio especial puede durar sin fecha de fin o hasta un día incluido. Un último período mixto combina días a cada precio y redondea una vez en céntimos; después vuelve al precio original del contrato. La confirmación muestra importes y fechas, y registra la declaración del profesor de haberlo acordado con el pagador. No es una firma atribuida al alumno.

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Entorno publicado | Validación humana, bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- |
| Profesor cambia el precio de un alumno | student-price.tsx y student-price-actions.ts. Vista previa, acuerdo, espera, conservación de borrador, historial y anulación con confirmación | 3 recorridos completos con compilación de producción, Auth y base aislados de staging. Chrome escritorio, WebKit iPhone y Chrome a 320 px; ES/EN/PT y desconexión. Segundo alumno del mismo pagador conserva 75 EUR | Dos alumnos ES con mismo correo de pagador y una suscripción IE. Suscripciones y clientes independientes | Migraciones 105 y 106 aplicadas en ambas bases. Código publicado y comprobado en ambos dominios, según el cierre de esta sección | No se ha probado este cambio en iPhone físico. Capturas antes del cambio en staging publicado y después en compilación local, en docs/qa/20261108-student-price |
| Dinero, períodos y permisos | student_prices.sql. Cotización de 15 minutos, confirmación idempotente, acceso financiero por organización/sede, SaaS editable, importe por período compartido con conciliación y cuotas manuales | 2 pruebas DB con múltiples aserciones: deuda y período pagado, otro alumno, importe mixto y vuelta al general, meses cortos y bisiestos, extranjero, instructor, consulta, vencimiento, leases, facturas emitidas y exportación. Son escenarios PostgreSQL, sin proveedor real | Factura inicial de 75 EUR conservada y confirmada, con cobro ficticio. Portal del pagador muestra el siguiente precio acordado | Migración 105 con copia de cinco funciones y comprobación transaccional de 24 tablas conservadas por entorno. 106 añade retirada de cambios futuros al comunicar la baja | No se modifican cuotas actuales. El precio especial no aumenta por encima del importe original del contrato; no incluye cambio de plan, crédito ni devolución del período corriente |
| Square programa y recupera el cambio | Variación propia por operación, fases STATIC, SwapPlan para próxima renovación, búsqueda exacta de acción y fecha, cola con lease y recuperación. Nunca crea una segunda suscripción para cambiar el precio | 8 pruebas de transporte simulado: respuesta perdida, envío incierto, calendario, identidad, acciones ajenas, catálogo alterado, retirada y recuperación tardía | ES e IE aceptan la variación y la acción en la misma suscripción. ES recupera una respuesta perdida de forma deliberada. Anulación del cambio comprobada en ES e IE; lote cerrado | Square deportivo real sigue desactivado. El ejecutor de facturación procesa un cambio pendiente por ciclo, además de las confirmaciones inmediatas, y detecta atrasos o revisiones | Próxima renovación observada en los casos: 08/12/2026. No ha transcurrido: no se presenta la factura futura de 50 EUR ni la vuelta automática como cobros observados. Fases verificadas en catálogo y cálculos verificados en DB. Evidencia saneada en sandbox-evidence.json |
| Verificación de esta entrega | Sin dependencias nuevas. El lint excluye los directorios generados .next-* igual que los anteriores directorios de compilación | Puerta completa: 142 unitarias, 134 DB, tipos generados y de rutas, TypeScript, lint y build aprobados. Pruebas DB dirigidas y tipos/lint repetidos tras revisión | Cuatro suscripciones del lote de aceptación cerradas y acciones de precio retiradas; los intentos anteriores fallidos de preparación también se cancelaron | CI, puertas propias y alias del mismo commit comprobados, según el cierre de esta sección | La suite versionada tests/integration/student-price.spec.ts queda preparada para Supabase local. Docker no arranca por sailor-ingest.sock, por lo que esa variante no se ejecutó. El recorrido equivalente sí se ejecutó con Auth real y datos ficticios en staging |

Limitación de navegador: las recargas completas forzadas con una petición de recordatorios en curso reproducen el aviso nativo de WebKit ya documentado. La instrumentación lo localiza al reemplazar documentos, no al guardar el precio ni al volver de desconexión. Los tres recorridos con navegación habitual de la aplicación pasan sin errores de página. No se han filtrado errores ni modificado controles de acceso para obtener ese resultado.

Incidencias del ensayo: la primera preparación pidió un cambio antes de conciliar el alta y fue rechazada; el guion se corrigió para esperar estado activo. Otra preparación utilizó un tipo de evento interno en la entrada de webhooks y fue rechazada; se corrigió a subscription.updated. Una comprobación compitió con el ejecutor alojado por el mismo evento; se documentó el procesamiento alojado sin atribuirlo al código local. Ninguno de estos ajustes reduce las aserciones de dinero o identidad. El primer lint incluyó por error un nuevo caché de Next local: se excluyen solamente compilaciones generadas; el código y las pruebas siguen revisándose.

Sigue pendiente la activación de un vendedor real autorizado por academia, sus credenciales, sede, eventos y primera operación real autorizada. No se activan pagos de alumnos, biometría ni nuevos servicios en esta entrega. No se toca Aimos. El alcance anterior de RELEASE_READINESS conserva sus bloqueos.

Revisión final: una regresión roja y verde comprueba que la ausencia de una acción tras su fecha de efecto no permite borrar un precio histórico. Se conserva y se pide revisión. Los cobros ordinarios sin precio individual conservan el camino de importe constante, sin otra consulta por factura. El pagador ve importe del período y fecha final inclusiva, para distinguir cuotas mixtas o con matrícula de una tarifa mensual permanente.

Regresiones adicionales de interfaz: la repetición sin salir de la ficha detectó un estado de éxito que ocultaba el formulario después de anular. Se eliminó esa condición y se reinicia la operación al recibir su resultado. El foco se mueve tras el commit de React, en vez de depender del siguiente fotograma. Prueba roja conservada y tres recorridos verdes con dos cambios consecutivos, anulación y reapertura; acuerdo desmarcado al preparar otro cambio.

Cierre de publicación: ceed77c61f008cf5412dd0923c1cb7291a195ebb, CI 42508389175 aprobada. Producción dpl_3yzmt3i13WP1GsGmubW4UtoQE7sE y staging dpl_CCwRvHg9vWPnC6FppVrmmePZ5euR, ambos READY, puerta propia del mismo commit aprobada y alias comprobados. Once controles HTTP y esquema 106 verificados; cinco funciones de precios/pagador coinciden entre bases. Producción sin atención operativa y sin cambios de precio pendientes de revisión. Square real y biometría siguen cerrados.

Prueba adicional en staging publicado: WebKit móvil completó desde la web el cambio de 75 a 50 EUR, consulta del pagador y anulación a 75 EUR en 21,2 segundos. Lectura independiente de Square confirma la misma suscripción, ancla original y retirada de su acción. Quinta suscripción sintética de aceptación cerrada. Dos repeticiones adicionales de la interfaz local en WebKit aprobadas. El servidor local de QA se ha detenido. La renovación futura no ha transcurrido; los límites de iPhone físico y Auth local se conservan.

## 08/11/2026. Avisos repetidos de recuperación en staging

Versión del cambio: migración 202611080104 y prueba de regresión en operation-alerts.test.ts. Ambas bases tienen la migración aplicada, con copia previa de las dos funciones y comprobación transaccional de veintiuna tablas conservadas. No se cambian cuentas, fechas de borrado, consentimientos ni registros financieros.

| Recorrido | Implementación | Prueba local | Sandbox externo | Entorno publicado | Validación humana, bloqueo y evidencia |
| --- | --- | --- | --- | --- | --- |
| Revisión de conservación | advance_trial_retention devuelve las retenciones pendientes de todos los lotes, conservando el máximo de 25 cuentas procesadas y sus protecciones | Regresión roja con 51 academias ficticias: el segundo lote declaraba cero retenciones. Corregida: seis ciclos mantienen una apertura y la conversión confirmada genera una sola recuperación | No requiere una llamada nueva a Stripe, Square o AWS | Migración 104 aplicada a staging y producción; veintiuna tablas sin cambios comprobadas en cada base | Hay cuentas de staging retenidas por records_require_review. Su revisión no se resuelve borrando sus evidencias ni desactivando el monitor |
| Aviso al propietario | Asunto Conservación de datos y explicación del borrado retenido. La recuperación conserva el mismo contexto de la apertura | Aviso sin identificadores de cuentas; deduplicación, errores, permisos y reintentos anteriores conservados | El monitor alojado envió una apertura con el texto corregido; entregada por Resend y encontrada en Gmail | Ejecuciones naturales de staging observadas, sin invocar cobros ni fabricar fallos | Evidencia y tiempos en .local/alert-noise-20261108; las observaciones sucesivas no equivalen a vigilancia indefinida |
| Verificación de la entrega | Migración compatible, sin dependencias ni cambios de interfaz | 134 unitarias, 132 DB, tipos de base y rutas, TypeScript, lint y build aprobados. Trece casos dirigidos de alertas, conservación y permisos aprobados | No se repiten pagos ni reconocimiento | Copias, versión y registros conservados en sendos migration-verified.local.json | CI, despliegues y alias se comprueban en release.local.json. El guion final de observación exige al menos diez minutos y monitor posterior a la ejecución más reciente |

Causa comprobada: el error trial_retention_requires_review dependía únicamente de las cuentas incluidas en cada lote. Con una revisión pendiente, los lotes que no la incluían devolvían éxito y el monitor enviaba una recuperación falsa. Los avisos de staging alternaban cada cinco minutos. En la consulta inicial de producción no había alertas activas. Se conservan la cuenta retenida y el sistema de alertas; Square real y reconocimiento de producción siguen cerrados.

Comandos y resultados: regression-red.log, alerts-green.log, affected-db.log y gate.log. La fixture se ajustó antes de reproducir el defecto para respetar fechas válidas y disponer de 51 propietarios distintos. No se rebajó la aserción que detecta una recuperación falsa. La comprobación alojada no modifica alumnos ni firma documentos.

Cierre de publicación: código 27d28d68e4812c21819e020665a2a0d12f07c820, CI 42495712265 aprobada y puertas propias del mismo commit aprobadas. Producción dpl_F8LrEyFDMP9hgdQG16RpRQc5NrBo y staging dpl_HB557PK8f3sgrUPxssTMeSpByEE5, ambos READY con alias comprobados. Diez controles HTTP aprobados y reconocimiento de producción desactivado también con ejecutor autenticado. No quedan avisos anteriores pendientes de reenvío; producción no muestra incidencias operativas activas en esta comprobación.

Las lecturas alojadas mantienen una sola apertura entregada y ninguna recuperación falsa. Inicialmente había una retención; otras dos pruebas pasaron a revisión durante la publicación, con sus datos protegidos y el plazo más reciente a las 15:49 UTC. El guion local de observación fijaba incorrectamente el total en uno: se ajusta a la condición real de revisión pendiente, conservando las exigencias de un solo aviso y cero recuperaciones falsas. La prueba de regresión versionada no cambia. Observaciones, motivos y plazos en stage-hold-transitions.local.json y stage-observation-published.local.json; recepción en Gmail y autenticación del dominio contrastadas.

## 04/11/2026. Incorporar alumnos que ya pagaron fuera

dee33f13e02db1350e8e1d93ada397d545629e42 publicado en producción y staging. CI 41880281607 aprobada, puertas del mismo commit aprobadas y alias comprobados. Producción dpl_HxmZ5ChcDLrGJLW5Dpvkd2YuguQ1; staging dpl_77NsVWfXmRjVEcYBVpt9s5N2DVEf, ambos READY. Migración 202611040103 aplicada en ambos, con copia previa de funciones y comprobación transaccional de que veinte tablas mantienen sus registros.

| Recorrido | Implementación | Prueba local | Sandbox externo | Publicado | Validación humana, bloqueo y evidencia |
| --- | --- | --- | --- | --- | --- |
| Período ya pagado individual | Ficha, Cuota y acceso, Ya ha pagado fuera de gymindex. Procedencia, primer día y último incluido. Confirma el cese de renovación antes de guardar | Permisos financieros, aislamiento, solo lectura, reintento, conflicto y auditoría. Conserva cobertura sin crear deuda, ingreso ni contrato | Dos alumnos ficticios de staging | Código y migración publicados en ambos entornos | El profesor comprueba fechas y detiene la renovación anterior. Gymindex no cancela otra plataforma |
| Nueva cuota | Inicio posterior al período anterior, mínimo en formulario y rechazo en base. Matrícula seleccionable. Fecha e importe visibles | Mensualidad 75 EUR, matrícula de 30 EUR pagada fuera: primer importe 75 EUR. El ciclo anterior al inicio no genera cuotas | Square ES/IE: tarjeta ficticia, suscripción PENDING el 01/12/2026 en Madrid/Dublín, sin facturas ni cuotas. Una suscripción por contrato. Reintento previo conserva operación; prepare posterior se rechaza | Square deportivo real sigue deshabilitado | Cancelación del ensayo aceptada para el 01/12/2026. Siguen PENDING; no se afirma CANCELED ni un cobro futuro verificado |
| Pagador | Explica cobertura anterior y próximo pago. Square mensual puede guardar tarjeta; los caminos que cobran inmediatamente esperan al inicio, también en servidor | Oferta, intentos de prepago, fin de mes, dos contratos con el mismo correo sin mezclar identidades | Respuesta real de Square, sin cargos positivos | Cuatro recorridos publicados de ficha y pagador comprobados en staging con Chrome/WebKit; cobertura y baja visibles, sin botón para volver a contratar | Cada pagador autoriza la nueva tarjeta. No se importan tarjetas o suscripciones previas. El enlace de pago único puede necesitar renovarse al llegar su fecha |
| Regresión y móvil | Conserva CSV, bajas, historial, idiomas y componentes | 134 unitarias, 131 DB, tipos, lint y build aprobados. Sesión final: 14 recorridos Chrome/WebKit a 320 px aprobados, con conexión, ES/EN/PT, CSV, cobertura y permisos | Sin alumnos reales ni biometría | Ambos artefactos publicados con puerta propia y CI aprobada | Evidencia en .local/paid-period-20261104. La emulación no prueba un iPhone físico |

Fallos conservados: prueba antigua de baja con octubre fijo, corregida para un período vigente sin cambiar sus exigencias. Primera sesión dev con recargas, sustituida por servidor compilado. En el ensayo nuevo se corrigieron selectores anidados, espera de guardado y token. Un clic CSV WebKit no quedó estable y pasó al repetirlo sin rebajar controles. El script externo corrigió ruta, expectativa de prepare ya completado y consulta student_id en payments; no eran fallos de la aplicación.

Límites: no reconstruye facturas o ingresos anteriores, no migra contratos reales ni calcula otro prorrateo. Cobertura inicial de la disciplina principal y sede, según el modelo existente. CSV conserva el camino por lotes; se añade el individual. Contratos, deudas o excepciones anteriores exigen revisión y no se sobrescriben.

Referencia comprobada con Context7: [Square, inicio futuro de suscripciones](https://developer.squareup.com/docs/subscriptions-api/manage-subscriptions). PENDING y ausencia de facturas comprobados además en Sandbox.

Comprobación posterior: seis recorridos públicos móviles por dominio, ES/EN/PT en Chrome y WebKit, con acceso de alumno, instalación y PWA; doce aprobados. Cuatro recorridos adicionales de ficha y pagador en staging, con datos ficticios. Producción mantiene Square deshabilitado con 503 y reconocimiento deshabilitado también ante un ejecutor autenticado. Los avisos sin firma, el origen ajeno y las rutas privadas anónimas se rechazan.

Limitación conservada: el primer smoke de producción reprodujo el aviso nativo WebKit al sustituir documentos con solicitudes pendientes. La comprobación de navegación mediante enlaces reales y páginas independientes pasó seis casos sin pageerror. No se ha corregido ni ocultado ese aviso; main-smoke.log conserva el fallo y published-main-functional.local.json el recorrido aprobado. Las pruebas privadas nuevas y el recorrido publicado de cuotas no lo reprodujeron. Un iPhone físico sigue fuera de esta verificación.

## 01/11/2026. Consumo de Vercel y navegación privada

0765be8 publicado en gymindex.app y staging.gymindex.app. CI 41327947739 y
puertas propias del mismo commit aprobadas. Producción:
dpl_3pLmhybZhjDMCuUzBz72NyLXXo7i. Staging:
dpl_F2uZ6ZCXW4aKJLvQzfVwLguwQsX6. Ambos READY y alias comprobados.
Doce recorridos públicos posteriores aprobados. Limpieza alojada aplicada y
verificada, sin migración ni activaciones.

| Recorrido | Implementación | Prueba local | Sandbox externo | Publicado | Validación humana, bloqueo y evidencia |
| --- | --- | --- | --- | --- | --- |
| Conservación de versiones | Siete días en ambos proyectos, con las protecciones de Vercel y todos los alias activos | Inventario anterior, comprobación individual de proyecto, propietario, edad y alias, registro reanudable y comprobación posterior | No requiere pasarela | Retiradas 93 READY de producción y 71 de staging mediante borrado recuperable. Las últimas tres READY y ambos dominios se conservan | Otras 21 versiones antiguas tienen alias activo y se conservan. No hay una cifra nueva de GB facturados verificada |
| Navegación privada | AcademyLink carga al elegir, conserva el indicador de espera y permite una precarga explícita donde se justifique | Configuración pasa de ocho precargas a cero en Chrome y de cuatro a cero en WebKit móvil. Al pulsar Alumnos hay una solicitud de la pantalla elegida | Sin llamadas a pasarelas | Artefactos 0765be8 publicados y comprobados | La sesión privada se comprueba en local. No se afirma una mejora de latencia o capacidad concurrente. Medición comparativa y capturas en el directorio del bloque |
| Documento PDF | Worker público de PDF.js prerenderizado, 1.264.342 bytes idénticos a la dependencia instalada. Los documentos siguen siendo privados | Manifiesto con compute=static, comparación de bytes, cabeceras públicas sin cookies y lectura, firma y retirada reales sobre Auth/base locales | Sin biometría ni participantes reales | Los dos dominios responden 200, bytes idénticos, cabecera pública de un día sin cookies, primero PRERENDER y después HIT | SHA-256 y metadatos en pdf-static.local.json y published-optimization.local.json. No se cambia el service worker ni la caché de datos privados |
| Regresión | Dos cambios de ejecución, sin dependencias, migración ni modificación financiera | 133 unitarias, 128 DB, tipos, lint y build aprobados. PWA: 38 aprobadas y una omitida por teclado táctil en escritorio. Otros 36 recorridos Chrome/WebKit a 320 px aprobados. Seis casos nuevos repetidos tras reforzar la comprobación de caché | No se repiten pagos ni reconocimiento externo en este bloque | CI y puertas propias aprobadas. Doce recorridos públicos posteriores, entrada de alumno, instalación, PWA y controles anónimos comprobados | Siguen pendientes el dispositivo físico y los requisitos de activación anteriores |

Ambos despliegues siguen publicando cuatro paquetes de funciones en Frankfurt.
El PDF servido desde caché acredita la mejora de entrega; no se declara una
reducción del número o tamaño total de paquetes por ese cambio. La retirada de
versiones y el consumo futuro se documentan por separado. Producción conserva
Square con respuesta 503 y reconocimiento desactivado también con autenticación
del ejecutor. En staging, los avisos sin firma y el origen ajeno se rechazan.
No se interpreta esta comprobación como un cobro o reconocimiento real.

Comandos ejecutados: `node scripts/local-v3.mjs verify --payments-disabled`;
`$env:PWA_BASE_URL='http://127.0.0.1:3001'` y
`node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.pwa.config.ts`;
la misma entrada con `--config .local/vercel-optimization-20261101/playwright.config.mjs`
comprueba navegación, sedes/equipos, alumnos, firma y trabajo del profesor.
Todos utilizan servidor compilado, Auth y base locales con datos ficticios.
Las simulaciones de ciclo de vida y teclado no son un ensayo físico de iPhone.

Evidencia privada en `.local/vercel-optimization-20261101`: verify.log, pwa.log,
browser.log, measurements.local.json, cleanup-verification.local.json,
inventarios anteriores/posteriores, respuestas de retención y capturas.
El primer intento del nuevo caso PWA utilizó por defecto una compilación anterior
en el puerto 3100 y falló por precargas. La aceptación final usa expresamente la
compilación actual en 3001; no se cambia la exigencia de cero precargas privadas.
Dos interrupciones ECONNRESET detuvieron la limpieza y se reanudaron desde el
registro, sin repetir las retiradas confirmadas. Las mediciones de tiempos del
guion comparativo incluyen una espera fija y no se usan como prueba de rapidez.

El consumo observado del panel era 5,11 GB para gymindex y 4,79 GB para staging.
La documentación oficial relaciona Functions Storage con versiones, tamaño y
regiones. No equivale a crecimiento por alumno ni permite declarar escalabilidad.
La reducción histórica en GB, el barrido automático y la carga real con usuarios
necesitan observación posterior. Procedimiento y fuentes en OPERATIONS_V5.
Sin cambios en los planes contratados, cobros deportivos o activación facial.

## 01/11/2026. Acceso a Vercel y preparación de la activación

8f9c3a0 publicado en gymindex.app y staging.gymindex.app. CI 41321145590
aprobada y puertas propias del mismo commit aprobadas en ambos proyectos.
Producción dpl_7VvmK7kYFyFVYpd67TjRhXd912r6 y staging
dpl_5E3NMB2cKcaS5cugGtiFXnj2FZBH, ambos READY y alias comprobados.
No habilita cobros deportivos ni procesamiento facial de producción.

| Alcance | Implementación y comprobación | Entorno y límite pendiente |
| --- | --- | --- |
| Administración de Vercel | El 403 se reproduce con una sesión CLI caducada. La CLI oficial 64.4.0 renueva la sesión existente y la misma consulta posterior confirma ambos proyectos, despliegues READY y alias correctos. El helper compartido local usa ahora vercel-access, que comprueba caducidad, renueva sin mostrar secretos y rechaza una renovación fallida | No se cambia cuenta, repositorio, plan ni permisos. Las cancelaciones de commits documentales son omisiones previstas; no fallos de la aplicación |
| Informes de activación | Los auditores separan pending.preparation de autorización, participantes o vendedor. Conservan configurationPassed y activationAllowed=false. Square rechaza identificadores malformados antes de leer la base | Una preparación técnica aprobada no autoriza procesar fotos, cobrar ni ignorar requisitos pendientes |
| Reconocimiento de Mislata | Auditor de producción: preparación del candidato local aprobada. Identidad AWS comprobada, colección existente vacía. Vercel sin credenciales reales nuevas y ejecutor autenticado cerrado | Documento local, permisos, fotos de referencia, revisión de organización y sede y cupo pendientes. No se instalan claves ni se usa la aprobación del ensayo privado |
| Square | Veinticuatro lecturas de Sandbox confirman ES/IE y tres contratos anteriores pagados y dados de baja, sin renovación. Mislata no tiene una entidad cobradora asignada en la consulta acotada | Faltan titular cobrador, vendedor elegible, webhook Production, instalación autorizada y ensayo real acotado. Sin cobros nuevos ni cambios de cuotas |

El propietario no tiene aún los datos legales de Mislata. Se dejan pendientes,
sin suplantar al titular con el nombre de Gymindex o del usuario que creó el
equipo. El formulario requiere persona o empresa responsable, dirección y correo
de privacidad. Es información del documento del alumno, separada de la aceptación
de condiciones de Gymindex. La preparación y publicación no requieren recoger
ahora las firmas de los alumnos. El uso biométrico posterior mantiene todos los
controles y la revisión de sus condiciones aplicables.

Evidencia privada en .local/activation-preparation-20261101. Reproducción de los
informes en readiness-red.log; primera repetición detecta un secreto ausente en
la fixture y types.log detecta el tipo demasiado amplio de spawnSync. Se corrigen
ambos sin cambiar los controles financieros ni de activación. Puerta completa
aprobada: 133 unitarias, 128 DB, generación de tipos, TypeScript, lint y build.
Treinta y dos recorridos sobre servidor compilado aprobados en Chrome y WebKit
a 320 px, sin omisiones. Incluyen firma de varios trazos, fallo de conexión,
retirada, asignación de desconocidos, permiso retirado y guardado sin duplicados,
STORE/CHARGE y recuperación de tarjeta. Square y resultados faciales se simulan
en estos casos; Auth y base son locales reales. Capturas móviles inspeccionadas.
No se afirma una prueba física de iPhone ni un cobro o análisis Production.
La inicialización adicional con una ruta CLI local incorrecta falló sin modificar
la base; el servicio local ya respondía 200 y los 32 recorridos usaron ese entorno.
Logs readiness-green.log, gate.log y browser.log, y comprobación acotada
inspection.local.json. No hay migraciones, mutaciones financieras ni análisis.

Aceptación publicada: seis recorridos de producción y seis de staging aprobados,
Chrome y WebKit a 320 px, ES/EN/PT, entrada de alumno, PWA e instalación con regreso.
En staging se añaden cambios de idioma por los enlaces reales y se comprueba que
no se sustituye el documento. Rutas anónimas y origen ajeno denegados, webhooks sin
firma rechazados; Square en producción conserva 503. El ejecutor facial autenticado
sigue cerrado y la política de Square de la base mantiene live_authorized=false.

Limitación preservada: dos pasadas del guion de staging con sustituciones completas
de documento emiten un aviso nativo de WebKit sobre una precarga RSC interrumpida.
El diagnóstico local existente reproduce la misma familia de aviso sin errores de
window y con la petición rechazada antes de salir. La observación publicada sucede
al iniciar la siguiente navegación, con precargas del documento anterior canceladas.
La atribución al mismo mecanismo nativo es una inferencia; no se declara corregido
WebKit ni aprobado ese guion de sustituciones. La aceptación funcional usa contextos
independientes y enlaces reales de idioma y conserva la exigencia de cero pageerror,
sin filtros de mensajes. Seis recorridos de staging así comprobados pasan completos.
El fallo y diagnóstico quedan en published-stage-first-failed.log,
stage-network-diagnostic.local.json y native-diagnostic-current.local.json.
Resultados finales en release.local.json, published-main-smoke.local.json y
published-stage-functional.local.json. ci-watch.log conserva un corte transitorio
del seguimiento; la consulta posterior confirma success del mismo SHA.

## 01/11/2026. Simplificación de móvil y PWA

6a0b43d publicado en gymindex.app y staging.gymindex.app. CI 41285846511 y las
puertas propias del mismo commit aprobadas. Producción:
dpl_5Lysyh5HxERzy2yPbnKeR51vFHog. Staging:
dpl_B65WA6Xty2b4We6rS39xzPD7Q8Rd. Ambos alias comprobados. Sin migración,
cambios de precio ni activaciones. La sección siguiente conserva la versión
anterior.

Resultado reproducible: pasada general de 112 casos con 109 aprobados y tres
fallos del arnés. Dos aún buscaban los idiomas anteriores y uno no retenía la
precarga antes de leer el estado pendiente. Repetición complementaria de doce
casos aprobada. Después de las correcciones finales, treinta casos sobre la
compilación actual aprobados, incluidos los tres anteriores, acceso de alumno,
idiomas, sede, guardado y horario. No se presenta la primera pasada como una
ejecución íntegramente aprobada. Evidencias release-final.log, retest-final.log
y ui-final.log en .local/usability-20261101.

| Alcance | Implementación | Prueba local | Sandbox externo | Publicado | Validación pendiente, evidencia y versión |
| --- | --- | --- | --- | --- | --- |
| Orientación del personal | Selector de idioma compacto, equipo legible, cuenta y cierre de sesión en el menú móvil | Conservación de sede y filtros, teclado, clic fuera o salida de ventana, roles y consultas sin escritura; treinta casos finales aprobados | No requiere proveedor externo | 6a0b43d en ambos dominios | UX_UI_AUDIT y .local/usability-20261101; validación de comprensión con entrenador pendiente |
| Foto y asistencia | Clase seleccionada sin cabeceras repetidas; elegir, guardar y revisar separados; aviso directo y sin repetición dentro de Fotos | Una imagen tras reintento, ninguna asistencia automática, cámara accesible a 320 px, recuperación de respuesta perdida e imágenes privadas | Sin nuevos análisis AWS ni subidas R2 externas | 6a0b43d en ambos dominios | Capturas antes/después y registros locales; cámara e instalación física en iPhone pendientes |
| PWA e instalación | Instrucciones según dispositivo, alternativa accesible y regreso seguro a la tarea | 32 casos aprobados y uno omitido por corresponder a teclado táctil en proyecto de escritorio. Chrome, Android emulado y WebKit; red, guardado, actualizaciones, caché y ES/EN/PT | No crea accesos ni envíos | 6a0b43d en ambos dominios | pwa-final.log; ciclo de actualización se inyecta de forma controlada, no demuestra una actualización entre dos despliegues reales |
| Integridad y compilación | Código y dependencias existentes conservados | 129 unitarias y 128 DB aprobadas; tipos, lint y build repetidos y aprobados tras corregir el ámbito de una variable del arnés | No se repiten pagos externos porque no cambia su integración | 6a0b43d en ambos dominios | gate.log, gate-final.log y build-final.log. La primera compilación del arnés ajustado falló y se conserva. Square deportivo real y procesamiento biométrico mantienen los bloqueos anteriores |

La evaluación cognitiva usa fuentes verificadas de NN/g y W3C, detalladas en
UX_UI_AUDIT. No equivale a una prueba de usabilidad con personas. Arc consultado;
21st.dev no autenticado en esta pasada. No hay dependencias nuevas.

Verificación posterior: doce casos públicos aprobados, seis por dominio, con
Chrome y WebKit a 320 px. Incluyen entrada como alumno, instalación desde ese
acceso, regreso al área personal, idioma y ausencia de desbordamiento. También
se comprueban rutas privadas anónimas, origen ajeno y webhooks sin firma. El
ejecutor facial autenticado de producción devuelve recognition_disabled, sin
análisis. No se ha usado una sesión administrativa privada de producción; sus
recorridos están comprobados sobre compilación local con datos ficticios.
Evidencias release.local.json, published-main-smoke.local.json y
published-stage-smoke.local.json en .local/usability-20261101.

## 01/11/2026. Regresión operativa sobre compilación de producción

457d4c2 publicado en gymindex.app y staging.gymindex.app. CI 41279511458 y las
puertas propias del mismo commit aprobadas. Producción: dpl_AtNuH9QrFAxd2AjYcBjToBEniPmf.
Staging: dpl_BhDXwoHYQcSKXMjZa8LVG1vHgBa6. Ambos alias verificados.
Sin migración ni cambios de reglas financieras, permisos o precios.

| Alcance | Implementación | Prueba local | Sandbox externo | Publicado | Validación pendiente y evidencia |
| --- | --- | --- | --- | --- | --- |
| Alumnos, clases, cobros manuales, inventario, fotos y firma | Funciones existentes conservadas; nuevo comando de aceptación con servidor compilado | 60 casos aprobados en Chrome y WebKit a 320 px, incluidos dos equipos, tutor con dos alumnos, retirada, reintentos, importación y última unidad | Esta pasada no procesa fotos en AWS ni completa pagos deportivos | 457d4c2 en ambos dominios | Safari/PWA físico sigue separado. release-built-browser.log y RELEASE_ACCEPTANCE |
| Disponibilidad Square | Una sede asignada muestra Cobros no habilitados si el proveedor está cerrado | Prueba roja previa y regresión ES/EN/PT aprobada en ambos navegadores; cuatro recorridos de configuración aprobados con conexión simulada y sin peticiones Square | No se abre Production ni se conecta vendedor | 457d4c2 en ambos dominios | Webhook, vendedor elegible, instalación autorizada y prueba real acotada siguen pendientes |
| Stripe SaaS | Se conservan contratación EUR, prueba restante y ampliaciones con prorrateo; precios simulados aislados entre pruebas | 26 casos de retorno, exportación y ampliaciones aprobados; las ampliaciones usan Stripe Sandbox externo, los transportes simulados se identifican en las pruebas | Cuenta real devuelve charges_enabled y payouts_enabled; precios, portal y webhook correctos. Auditor sale 1 porque requirements no está disponible | 457d4c2 en ambos dominios; SaaS habilitado | No se acredita un cargo positivo ni un ingreso bancario real en esta revisión |
| Separación de ensayos Stripe | Las suscripciones de prueba manuales incluyen origen local, comprobado también en la factura | Sin cambio en la conciliación del producto | 72 avisos contrastados con Stripe y operaciones locales, sin operación ni cuenta correspondientes en staging; clasificados con RPC existente. Cero pendientes posteriores en el conjunto, sin mutaciones financieras | Arnés 457d4c2; clasificación aplicada solo a staging | Los eventos y la prueba de procedencia se conservan en stripe-origin-proof.local.json y stripe-origin-result.local.json |
| Biometría de Mislata | Preparación publicada anterior y motor cerrado conservados; firmas independientes de AWS | Asignación desconocida, retirada y aislamiento usan respuestas simuladas | No hay nuevos análisis ni referencias. Ensayo privado anterior sigue cerrado | 457d4c2 conserva la preparación de f069614 | Documento de sede revisado, permisos y cupo autorizado antes de abrir el procesamiento |

Puerta completa: 129 unitarias, 128 DB, tipos, lint y build aprobados. Tipos y
lint repetidos tras ajustar el arnés. Dos clientes vacíos del Sandbox, creados
antes de validar los precios durante el primer fallo del arnés, retirados tras
comprobar ausencia de suscripciones y facturas. No se modificaron cuentas reales.

Fallos conservados en .local/release-completion-20261101: la primera selección
mezcló pruebas que requieren pasarelas con un servidor desactivado, además del
rango fijo de octubre. Otra repetición reveló precios simulados compartidos.
La pasada de desarrollo tuvo 59 de 60 correctos y un bloqueo de estabilidad en
el segundo inicio de sesión de WebKit; tres repeticiones aisladas pasaron sin
cambios. Se interrumpieron dos suites durante recargas continuas del servidor
de desarrollo. La pasada final compilada sí tiene los 60 casos aprobados.
Esto no demuestra la causa interna de WebKit ni sustituye un iPhone físico.
Las repeticiones finales sobre servidor compilado terminaron con 26 de 26
casos SaaS y cuatro de cuatro de configuración de cuotas. La revisión posterior
de eventos Sandbox sigue sin pendientes en el ámbito del ensayo. Evidencias en
saas-built-final.log, tuition-built-final.log y stripe-origin-inspection-after.local.json.

Square Production: retorno y secreto existente guardados en el candidato local
ignorado, con cifrado propio. Sin webhook nuevo, vendedor conectado o instalación
de claves reales. RELEASE_ACCEPTANCE contiene los comandos reproducibles;
SQUARE_PRODUCTION_PREPARATION y RECOGNITION_PRODUCTION_PREPARATION delimitan
la activación pendiente. Las firmas posteriores no bloquean publicar el código.

Doce controles públicos posteriores aprobados en Chrome/WebKit a 320 px, con
PWA, entrada personal, ES/EN/PT y ausencia de desbordamiento horizontal. Las
rutas privadas anónimas y el origen ajeno se rechazan. Stripe sin firma devuelve
400; Square sin firma devuelve 503 en producción cerrada y 400 en Sandbox.
El ejecutor facial de producción, autenticado, devuelve recognition_disabled
con 503, sin analizar fotos. DNS de correo correcto; DMARC en observación p=none,
sin comprobar una entrega nueva. No se ha repetido una sesión privada de usuario
en producción. Evidencias published-main-smoke.local.json y published-stage-smoke.local.json.

## 01/11/2026. Preparación facial y cierre del ensayo privado

f069614 publicado en gymindex.app y staging.gymindex.app. CI 41272382277 y puertas propias del mismo SHA aprobadas.
gymindex: dpl_F4qieu4TsAoB5rfjZFgdi5TGor4m. gymindex-staging: dpl_G22n6YnP1mDH6uVN2JGPkuvczVyw.
Esta sección sustituye las instrucciones
anteriores para el lote privado. No se debe reabrir con sus firmas retiradas.
Las firmas de Mislata se recogerán más adelante por indicación del propietario;
no bloquean publicar la preparación, pero sí el procesamiento de sus participantes.

| Recorrido | Implementación | Local | Externo | Publicado | Validación pendiente y evidencia |
| --- | --- | --- | --- | --- | --- |
| Preparación de producción | Instalación exacta, autorización de versión cerrada, rechazo a claves AWS de producción sin apertura autorizada | Candidato, entorno ajeno, credenciales y sedes inválidas probados | STS y colección vacía de Mislata comprobados; acceso a otras colecciones rechazado | f069614 en ambos dominios, sin migración nueva | Documento y activación supervisada separados. config.ts, check-deployment y recognition-readiness.test.ts |
| Recogida de firmas | Documento base, firma presencial y remota existentes, independientes del motor | Firma, recuperación de red y retirada a 320 px; no crea referencias al firmar | Diez justificantes del lote cerrado conservan huella y fecha | f069614, ambos dominios | Responsable local revisa hechos y permisos antes del uso. consent-usability y biometric-consent |
| Auditoría operativa | Solo lectura de una sede, cuenta AWS, documentos, permisos, fotos y cupo | Siete pruebas y rechazo de datos caducados, retirados y ajenos | Configuración de proveedor y R2, identidad y exclusión AWS confirmadas; preparación de uso bloqueada como corresponde | f069614, script incluido en el código publicado | No acredita identidad, cobertura de la foto, precisión ni ejecutor de producción |
| Cierre privado | Permisos retirados, sede deshabilitada y cupo agotado, clase de ensayo cancelada | Regresiones de revocación, límites y aislamiento | Seis referencias borradas, AWS sin vectores, siete objetos borrados, catorce claves R2 ausentes y ocho asistencias retiradas | Estado aplicado solo a staging | Diez justificantes siguen su plazo firmado; originales del propietario no borrados |
| Square | Se conservan modo real cerrado, OAuth, cifrado, conciliación y bajas | Diez recorridos SDK/API simulados Chrome/WebKit aprobados | Veinticuatro lecturas: ES/IE, tres pagos anteriores y bajas coherentes; cero mutaciones financieras. Retorno Production guardado y secreto existente copiado al candidato local ignorado | Código existente; no apertura comercial ni claves reales instaladas | Webhook Production, vendedor real y autorización de apertura pendientes. No se ha probado un cargo real |

Evidencia privada en .local/production-preparation-20261101. La clave nueva de AWS
está solo en .env.rekognition-live.local y no está instalada en Vercel. La aprobación
del propietario para crear ese acceso no incluye consumo. No hay nuevos análisis, cargos ni datos de producción
modificados por el cierre del ensayo. RECOGNITION_PRODUCTION_PREPARATION.md
separa preparación técnica, firma posterior y autorización para procesar.

Puerta local completa aprobada mediante node scripts/local-v3.mjs verify
--payments-disabled: 129 unitarias, 128 DB, tipos generados, TypeScript, lint y
compilación. Cuatro recorridos de firma/entrada actuales, catorce documentales
en la pasada inicial y seis verificaciones finales de dimensiones PT/BR/GE en
Chrome/WebKit aprobados. Dos pruebas de cámara se omiten en esa configuración
acotada; no se declaran ejecutadas. Las veinticuatro regresiones de revisión,
fotos y firma y las diez de Square de la preparación previa conservan sus logs.
El filtro inicial de una repetición no encontró pruebas; se corrigió el selector
y se ejecutaron los casos, sin retirar aserciones. No acredita Safari físico ni
una integración Production habilitada.

Doce controles públicos posteriores aprobados en Chrome/WebKit a 320 px: ES/EN/PT,
PWA, entrada personal y rutas anónimas denegadas. El webhook Square sin firma
permanece rechazado. El ejecutor de reconocimiento de producción devuelve
recognition_disabled con autenticación válida, sin lanzar análisis. La copia
firmada se verificó con datos ficticios en local; la comprobación alojada adicional
no se ejecutó porque el arnés no encontró un justificante retenido dentro de su
selección de fichas ficticias. No se usaron justificantes reales para sustituirlo.

## 01/11/2026. Ampliación internacional

Versión fbb329e. CI 41252267267 y puertas propias aprobadas.
Producción dpl_71v9TUwuDNLnJ2N1tvczVtxMxbhk.
Staging dpl_4KgEWmrgv8TjsuDrr48hTth4Hv2p.
Ambos READY y sus alias comprobados.

| Recorrido | Implementación | Local | Sandbox externo | Publicado | Pendiente o límite |
| --- | --- | --- | --- | --- | --- |
| Alta y hora local | ES, IE, PT, DE, FR, PL, IT, NL, BR, GE, US, GB | Doce países y zonas PostgreSQL, recuperación y Chrome/WebKit | Auth/base locales reales | fbb329e, altas alojadas FR y GE comprobadas | iPhone físico |
| Documentos y aceptación | Versión 2026-10-31 y archivo íntegro 2026-10-19, notas locales | Inmutabilidad, aislamiento, registro y ES/EN/PT | Auth real de staging verifica ambas versiones | Migración 102, veinte grupos preservados por entorno, 104 páginas públicas aprobadas | Revisión jurídica y traducciones completas |
| Contratación SaaS | Tarjeta y precios EUR, información de conversión | Retorno, reintentos, prueba restante y exportación | Ocho aperturas API y dos recorridos finales alojados con Stripe Sandbox real | fbb329e, apertura alojada y limpieza comprobadas | Pago completo por mercado, fiscalidad y facturación |
| Conservación | Aviso calculado con las fechas guardadas | 14 y 30 días comprobados, 26 recorridos de la suite | Cuenta nueva alojada con plazo de 30 días | fbb329e, captura y aserción correctas | Derechos y situaciones jurídicas particulares requieren revisión |
| País del titular | Catálogo compartido, conserva el país real | Fallo US/ES reproducido y cuatro regresiones aprobadas | Sin activación de proveedores nuevos | FR y GE guardados desde la interfaz de staging, guardas Square comprobadas | Cobros deportivos siguen con su alcance vigente |
| Funciones reguladas e idiomas | Controles existentes, interfaz/correos/contrato ES/EN/PT | 122 unitarias, 128 DB, tipos, lint y build | Sin ampliación biométrica por este encargo | fbb329e | Validación jurídica local, estados de EE. UU. y traducción integral |

Italia y Países Bajos se añadieron como decisión reversible por su marco europeo
compartido. El precio EUR y la gestión fiscal manual conservan la configuración
anterior mientras responde el titular. La preparación técnica no acredita
cumplimiento integral por país. INTERNATIONAL_REVIEW.md contiene las fuentes
y los datos fiscales y decisiones aún necesarios.

La versión 901bb72 fue bloqueada por las pruebas de cambio de mes. Los fixtures
se corrigieron conservando las exigencias y la versión fbb329e superó de nuevo
las puertas completas. Evidencias en .local/international-20261031.

## 31/10/2026. Invitación inicial y asistencias del alumno

| Recorrido | Implementación | Local | Externo | Publicado | Humano pendiente y límites |
| --- | --- | --- | --- | --- | --- |
| Invitar desde el alta | Correo opcional, etiqueta del botón según la acción, ficha e invitación atómicas, reintento sin duplicar ni sobrescribir | Dos academias y una identidad, correo local, pérdida de respuesta, mayoría de edad y alta sin correo aprobados en Chrome y WebKit | Alta e invitación aceptada por cuenta ficticia en staging, Chrome y WebKit; entrega externa del correo no repetida | Migración 101 y 5865ecd en ambos dominios; CI y puertas propias aprobadas | Cuenta personal desde 18 años; el destinatario verifica su correo y acepta |
| Mis asistencias | Proyección privada de fichas vinculadas, filtro por academia, 30 registros por página y fecha de la sede | Totales, Madrid/Dublín, paginación, aislamiento frente a otras personas y profesores y desvinculación comprobados | Dos academias de responsables distintos, una cuenta personal por navegador, filtro y retirada inmediata comprobados en staging | 5865ecd en ambos dominios | Safari físico; la consulta no crea un archivo permanente de asistencias |
| Soy alumno | Control visible en login y registro, conserva el destino personal | ES/EN/PT a 320 px, objetivo táctil mínimo de 44 px y retorno personal comprobados | Doce controles públicos en Chrome/WebKit aprobados en producción | 5865ecd en gymindex.app | Observación en iPhone físico |

24 recorridos de regresión, dos comprobaciones finales entre academias y seis
repeticiones de recuperación aprobados. 120 unitarias y 126 pruebas de base de
datos aprobadas, junto con tipos, lint y build en la puerta completa. Se corrigieron un estado de correo tras
error de validación y una palabra partida en móvil, con comprobación posterior.
Evidencias privadas en .local/student-portal-20261031. La entrega local
de invitaciones usa transporte de archivos y no demuestra recepción externa.
Las pruebas y este encargo no activan reconocimiento o cobros deportivos reales.

CI 41242721211 aprobada para 5865ecd. Producción
dpl_9uJcWKfiNLJRrtk74piJqCmwHnWK READY, puerta propia y alias verificados.
Staging dpl_8njJPjC7dvcTg69bASUQYMR7BjkJ también READY, con puerta propia y alias
verificados para el mismo SHA. La comprobación directa de RPC en staging
rechazó una invitación de menor y revirtió su ficha, y devolvió solo la
proyección personal propia. Los dos recorridos privados alojados posteriores
están aprobados, sin errores de página ni desbordamiento. Se cerraron las áreas
personales ficticias y se comprobaron borrado de sus fichas y clases y mensajes
cancelados sin payload. La academia adicional y los accesos de fixture quedan
identificados fuera de Git para futuras pruebas. No se usan fichas reales.
Evidencia final en hosted-verified.local.json y public-verified.local.json.

## 30/10/2026. Gestión de alumnos y sedes

Runtime 12a6d15 publicado en ambos dominios. CI 40994799377 y puerta propia de
cada despliegue aprobadas para ese mismo commit. Este bloque no
declara terminado el piloto facial o los cobros deportivos reales.

| Alcance | Implementación | Local | Sandbox externo | Publicado | Validación humana | Bloqueo y evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Alta con grados | Cinturón y grados en el alta, vista previa, límites existentes y una única situación inicial | RLS y valores inválidos probados; ES/EN/PT en Chrome y WebKit, blanco/azul y negro hasta diez, mínimo del rojo en Personalizado | No requiere una pasarela | 12a6d15 en ambos dominios. Alta con dos grados y una entrada inicial comprobada en staging, Chrome y WebKit | Safari/PWA físico de esta entrega | Sin bloqueo funcional observado. Migración 100 y student-management.test.ts |
| Retirar deporte | Lo separa de los actuales y permite recuperarlo sin borrar sus registros ni tocar cuotas | Historial intacto, revisión obsoleta rechazada y reintento seguro, incluido el único deporte | Sin llamadas de pago | Retirada y recuperación comprobadas en staging, Chrome y WebKit | Entrenador confirma claridad de Deportes anteriores | source remove_student_discipline y pruebas de ficha |
| Eliminar alumno | Nombre obligatorio, comprobación de permisos, archivo personal conservado, fotos caducadas para su limpieza | Borrado real local, conservación de archivo independiente y bloqueo de cuotas, saldos, ventas y firmas | No se repite borrado físico R2 en esta entrega | Confirmación y borrado comprobados en staging con fichas ficticias sin foto, Chrome y WebKit | Entender cuándo desactivar en vez de borrar | Las historias protegidas impiden borrado definitivo, por diseño. No es una acción de borrado universal de datos |
| Ordenar y volver | Cabeceras pulsables en escritorio, selector móvil, paginación posterior al orden y contexto conservado | Conjunto de más de 25 alumnos, ámbitos por sede, orden creciente/decreciente y página vacía probados | No aplica | Cabecera Nombre en Chrome, selector WebKit y retorno a la ficha comprobados en staging | Usabilidad en teléfono real | RPC student_directory con RLS, sin cliente administrativo |
| Contacto y textos | Persona encargada opcional, sin permisos nuevos. Menos texto en fotos, alta y sedes | Guardado, validación, límite de sedes y rechazo a profesores comprobados | Migración 100 aplicada en staging, trece grupos de datos iguales | Migración 100 y runtime en producción. Contacto guardado y restaurado en staging, Chrome y WebKit | Confirmar el dato de cada sede al usarlo | El campo no acredita representación ni identidad |

26 recorridos de navegador aprobados y cuatro pruebas adicionales tras revisar
los detalles finales. Nueve repeticiones aisladas de navegación y borrador.
La búsqueda usa navegación cliente, sin cambio de performance.timeOrigin.
Las cancelaciones forzadas de recordatorios pasan sin errores de página. Una
prueba antigua de clases apuntaba al recorrido anterior; se actualizó el acceso
y el interceptor sin quitar los casos de fallo, recuperación y guardado único.
Una prueba de migración omitía el nuevo campo opcional; ahora comprueba su valor
vacío y conserva la comparación completa de los datos previos. Puerta local
completa aprobada: 120 unitarias, 124 de base de datos, tipos, lint y build.
Comprobación alojada terminada: los dos navegadores pasan el recorrido completo,
sin errores de página ni desbordamiento. Se eliminan solo las altas ficticias y
se restaura el contacto de la sede de prueba. Login de producción comprobado
por HTTP, sin operar sobre fichas reales. Evidencias privadas en
.local/student-management-20261030: release.local.json, hosted-verified.local.json,
capturas hosted-delete y pruebas de migración. Cobertura visual en UX_UI_AUDIT.

Un primer guion alojado forzaba page.goto después de borrar y WebKit notificaba
como errores las precargas canceladas por la recarga completa. Se conserva esa
evidencia: requestfailed indica Load request cancelled. El guion final navega
desde el menú real y sigue exigiendo cero errores, sin ocultarlos. Esto no se
presenta como un fallo de guardado ni como una corrección del motor WebKit.

## 30/10/2026. Reinicio de una cuenta con gratuidad autorizada

Alcance limitado a la cuenta indicada y a los equipos que cree su identidad.
No se publica aquí el correo ni el identificador de la cuenta. No es una oferta
comercial nueva ni concede a otros usuarios potestad para eximir suscripciones.

| Recorrido | Implementación y prueba local | Externo y publicado | Validación pendiente |
| --- | --- | --- | --- |
| Gratuidad permanente | Migración 99, concesión privada sin permisos para usuarios ni service_role, activación solo para el creador autorizado. Pruebas de aislamiento y recreación aprobadas | Migración aplicada en staging y producción, tablas existentes intactas. Concesión individual guardada solo en producción | El cliente creará su nuevo equipo al volver a entrar; no se crea en su nombre |
| Acceso e interfaz | saas-access.ts admite infinity sin convertirlo en una fecha JS inválida. Estado gratuito ES/EN/PT, sin checkout, con bloqueo adicional en base de datos | 58eead3 publicado en gymindex.app; CI 40979724412 y puerta de su propio checkout aprobadas. Staging terminando el mismo despliegue | No se ha usado la contraseña del cliente. WebKit emulado no sustituye Safari físico |
| Reinicio solicitado | Ensayo transaccional revertido antes de la ejecución. Guardas de identidad, membresías y ausencia de datos financieros o de alumnos | Ejecución real confirmada: equipo, dos sedes y 60 clases retirados. 55 tablas con cero filas del equipo; identidad, contraseña y otras academias conservadas | Sin bloqueo del reinicio solicitado |
| Archivos | Claves exactas del equipo y configuración R2 contrastadas con Vercel, sin listado ni borrado de prefijos amplios | Seis claves verificadas ausentes tras borrar la única imagen restante. Tres registros de archivos retirados | Las copias históricas del proveedor mantienen su ciclo de retención |

Verificación completa local: 120 unitarias, 119 pruebas de base de datos, tipos
generados sin cambios, TypeScript, ESLint y build. Seis recorridos adicionales con
Supabase Auth local real en Chrome y WebKit móvil, ES/EN/PT. Comprueban prueba
antigua vencida, acceso gratuito sin fecha límite, uso de Alumnos, ausencia del
botón de contratación, ausencia de desbordamiento y de errores de página.
La suite de base comprueba también que una identidad gratuita no exime al equipo
de otro propietario ni puede autoconceder permisos.

No hubo llamadas de pago ni análisis biométricos. El borrado R2 es externo real;
las pruebas locales no se presentan como pagos Sandbox. No se reescriben los
pendientes del piloto facial o de Square. Evidencias y capturas en el directorio
ignorado .local/account-reset-20261030. Se retiran la copia temporal cifrada y sus
exportaciones de inspección después de verificar el reinicio. Solo se conserva
la evidencia mínima del resultado y la concesión necesaria para mantener acceso.

## 29/10/2026. Comparación del lote privado aceptada

El propietario confirma el recorrido desde su iPhone. La observación alojada
confirma un trabajo Rekognition completado en un intento, ocho caras, cinco
propuestas correctas y tres desconocidos. Las posiciones y asignaciones coinciden
con el TXT aportado. Ocho presentes con método reviewed, sin duplicados y sin
asignación a la referencia ausente. Nueve operaciones consumidas y cupo restante
cero. No se ha observado directamente el dispositivo físico.

Evidencia privada: .local/facial-preparation-20261029/accepted.local.json y
acceptance-observation.local.json. La preparación inferior pasa a histórico;
la comparación alojada y la confirmación humana ya no están pendientes.

Pendientes para la siguiente fase: cerrar el lote y comprobar borrado físico de
las seis referencias y siete archivos temporales, retirar las asistencias de
prueba y terminar los permisos conservando justificantes el mes previsto. No se
ha ejecutado aún ese cierre. Las firmas actuales son de un lote privado, no una
autorización de uso habitual en una academia. Producción facial sigue bloqueada
por código y sin credenciales o habilitación de producción.

Square deportivo real continúa cerrado; siguen pendientes vendedor habilitado,
OAuth/credenciales/eventos Production y validación autorizada del recorrido real.
La respuesta de soporte no es un requisito autónomo. La configuración Stripe SaaS
se ha releído sin mutaciones: cobros, transferencias, cuatro precios, portal y
webhook pasan. verification_current figura unavailable porque la API omite ese
campo; el comprobador no lo convierte en aprobación. No se hace un cargo positivo.

## 29/10/2026. Lote facial privado preparado para el iPhone

Esta sección sustituye el bloqueo anterior de firmas. Nueve permisos adultos
vigentes según la aplicación: política activa, evidencia, responsable presente,
nombre y nacimiento de la copia y huella comprobados. Una fecha incorrecta se
corrigió por indicación del propietario y el participante volvió a firmar como
adulto; su original de tutor permanece retirado. No se reescriben justificantes.

| Alcance | Preparación y evidencia | Verificación pendiente |
| --- | --- | --- |
| Referencias | Seis retratos de la primera foto subidos mediante la sesión del propietario; seis altas reales por el worker alojado. Doce operaciones AWS. ListFaces confirma exactamente los seis vectores y sus referencias, en Frankfurt | Retirada y comprobación de borrado al cerrar el lote |
| Foto de contraste | Segunda foto distinta, ocho personas, R2 privado y sesión puntual. Cero comparaciones y asistencias | Lanzar y revisar: cinco coincidencias, tres desconocidos y una referencia ausente son objetivos, todavía no resultados de este recorrido alojado |
| Desconocidos | Tres participantes con permiso, sin foto individual ni vector. Correspondencia con el TXT aportado y los UUID actuales de staging | Asignarlos manualmente o elegir No registrar al revisar |
| Móvil | Imagen cargada, confirmación que habilita el botón, controles contenidos y cero errores de consola a 390/320 px | Safari y PWA físicos. La comprobación de ventana no los sustituye |
| Límite | Solo una sede privada, umbral 99 y nueve operaciones para la comparación. Cupo, foto de grupo y seis retratos caducan el 01/11/2026 a las 21:15, Madrid | No rellenar el cupo por rutina; comprobar borrado físico tras el cierre o caducidad |

Diecinueve pruebas dirigidas aprobadas: adaptador, preparación y permisos. Su
transporte está simulado; las seis indexaciones y ListFaces son externos reales.
Producción conserva cero sedes y cupos faciales. Salud de correo, cobros, archivos
y reconocimiento sin pendientes, fallos ni avisos en ambos entornos. No cambia
código ni migraciones; la aplicación sigue en fadd978. Sin cargos deportivos.
En staging se ha comprobado además que otra academia no puede leer los objetos,
referencias ni consentimientos de este lote, ni consultar su lista facial.
La foto rechaza acceso anónimo con 401. Son lecturas alojadas con un usuario
ficticio de otra organización, sin crear datos ni enviar análisis.

Evidencia privada en .local/facial-preparation-20261029: consent-audit, prepared,
before-enrollment, provisioned, hosted-state, ready, aws-verified, targeted-tests
y mobile-check, con capturas. Originales, recortes, firmas e identificadores
privados fuera de Git. Las firmas, sus huellas, fechas y plazos siguen intactos.

La comprobación es técnica; no acredita identidad real ni revisión jurídica
independiente. Ocho justificantes llevan solo el nombre de pila y uno un nombre
corto del responsable presente. Revisar la identificación completa antes de
reutilizar este procedimiento en una academia, sin reescribir lo firmado.
Ocho fichas carecen de nacimiento: no inventarlo ni completarlo automáticamente,
porque cambiar los datos de una ficha firmada exige renovar el permiso.

Fallos del arnés corregidos: sintaxis y columna en dos consultas, lectura de
entorno sin UTF-8 y dos selectores. Una espera venció antes de actualizarse una
referencia: se comprobó su estado y se continuó sin repetir la indexación.
No se alteraron permisos ni pruebas para conseguir el resultado.

## 29/10/2026. Anexo para firma por correo

Alcance: permitir nuevas firmas remotas del documento presencial sin sustituir
los nueve permisos ya firmados del piloto privado. No amplía participantes,
finalidades, vigencia ni procesamiento facial autorizado.

| Recorrido | Implementación | Local | Externo y publicado | Validación humana pendiente |
| --- | --- | --- | --- | --- |
| Habilitar firma por correo | RPC con revisión y auditoría, anexo inmutable, reintento y aislamiento | Preserva filas completas de evidencia y condiciones; bloquea anónimo, instructor y otra academia; nueva versión principal sigue cerrando permisos | Migración 98 y código publicados y verificados en ambos proyectos | Revisar modalidad y condiciones de cada sede; el propietario autoriza adaptar este piloto |
| Recibir, leer, firmar y retirar | PDF con anexo exacto, correo y revisión posterior existentes | Seis casos Chrome/WebKit/Android, más dos repeticiones del editor actualizado; correo local, firma larga, caída de red, tutor y dos hijos separados | Correo real con datos ficticios recibido y recorrido completo aprobado en staging | iPhone físico, identidad real y representación no se sustituyen por estas pruebas |
| Documento y firmas anteriores | Render remoto condicional; originales intactos | Siete pruebas de PDF, seis idiomas, texto íntegro; cuatro páginas del piloto inspeccionadas | Nueve firmas comparadas antes y después: originales, fechas y huellas intactos | Ocho fichas sin nacimiento; una figura como menor y queda fuera del piloto adulto |

Puerta local aprobada: 118 unitarias, 118 DB, tipos, lint y build. Migración 98
aplicada en staging y producción con copias, comparación de todas las evidencias,
políticas y solicitudes y comprobación de permisos de la RPC. Cero sedes con
reconocimiento habilitado.

Evidencias: .local/remote-pilot-20261029. Fallos de prueba conservados: limpieza
PDF.js usaba un método retirado del objeto documento; se usa loadingTask.destroy.
Extracción de texto necesitó excluir pies de página y normalizar espacios para
comparar el anexo completo en georgiano. El entorno local ya tenía DDL de 97 sin
anotación: se contrastó íntegramente con el catálogo y se reparó solo su registro.
El arnés alojado rechazó un firmante ficticio distinto del nombre de la ficha;
se corrigió el dato sintético, sin relajar signer_mismatch.
Una repetición con build completó firma y retirada, pero WebKit registró cuatro
errores de precargas RSC tras un salto completo forzado desde el editor. Se cambió
el recorrido de prueba para pulsar los enlaces reales de listado y ficha; dos
repeticiones con la misma aplicación compilada pasaron sin errores. No se filtraron
errores ni se desactivó la precarga. La comprobación alojada conserva esa aserción.

Segunda pasada: el aviso de la ficha todavía pedía publicar nueva versión para
habilitar correo. Se dirige al anexo en ES/EN/PT y explica que conserva permisos.
El arnés alojado se corrigió para comprobar el nombre adulto de solo lectura y
su casilla específica, distinta de la del tutor. Las observaciones de columnas
protegidas de solicitudes y eventos se hacen con consulta limitada a la ficha
ficticia y SQL de solo lectura; no se amplían permisos de la aplicación. Se
conservan los fallos y se retoma el estado guardado, sin reenviar el correo.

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

## 29/10/2026. Corrección del guardado de firmas y acceso del alumno

Publicado 3c3c2d8 en gymindex.app y staging.gymindex.app. CI 40884249744
y las dos puertas de publicación aprobadas para el mismo commit. Comprobación
alojada en staging con WebKit a 320 px: firma de 64294 caracteres,
guardado único, PDF descargado y retirada persistida; sin errores de ejecución.
Entrada Alumno, ES/EN/PT, PWA y acceso privado comprobados en ambos dominios con
Chrome y WebKit. Sin análisis AWS, cargos ni correos nuevos a participantes.

Defecto confirmado: una firma de varios trazos generó 52.158 caracteres en
Chrome. La validación anterior de 22.000 la rechazaba como vacía; la API por
correo también limitaba todo el cuerpo a 25.000 bytes. Se admite PNG acotado a
600 por 300 píxeles y 262.144 caracteres, se comprime sin pérdida y se distingue
firma vacía, ilegible y demasiado grande. La migración 97 amplía solo el límite
de evidencia y su recepción remota. No reescribe firmas ni cambia permisos.

| Recorrido | Implementación | Local | Externo y publicado | Validación pendiente |
| --- | --- | --- | --- | --- |
| Firma presencial y retirada | Validador compartido, trazo preparado, responsable editable rellenado desde su perfil o responsable documental si es propietario | Error reproducido y corregido; firma larga, vacío, falta de red, conservación del trazo y retirada | Migración 97 aplicada en ambos proyectos con copia, evidencia y ACL intactas. Interfaz 3c3c2d8 publicada y comprobada | Repetir con firma auténtica en iPhone |
| Firma por correo | Correo primero, identidad y firma cumplimentadas por destinatario; revisión posterior conservada | Seis recorridos Chrome/WebKit/Android: tutor, PDF, firma larga, pérdida de red, retirada y dos hijos separados | Sin correo nuevo a participantes. Documento presencial existente exige revisar una versión para firma por correo | Validación del documento concreto del piloto si se quiere firma remota |
| Móvil y alumno | Campos y botones contenidos a 320 px; retirada legible; instrucciones redundantes de foto retiradas; elección Academia/Alumno al entrar y registrarse | 23 aprobados, una omisión de cámara WebKit; acceso personal y registro ES/EN/PT. Se suman seis casos remotos distintos | 3c3c2d8 publicado; entrada personal comprobada en ambos dominios | Safari y PWA físicos |

Puerta general: 117 unitarias, 116 DB, tipos, lint y build aprobados. Prueba
local con Supabase Auth y PostgreSQL reales; correo entregado al buzón local,
sin proveedor de correo externo ni biometría. Evidencias en
.local/consent-usability-20261029. No representa validación de personas reales.
La primera matriz tuvo cuatro fallos del arnés: selector de alerta ambiguo y
navegación sin esperar al registro. Se corrigieron los selectores y la espera,
sin retirar controles; se conservan los logs originales.
WebKit emite avisos de precarga CSS también en staging publicado, no solo en
desarrollo. No impidieron guardar, descargar y retirar; su impacto de rendimiento
no se ha medido. La repetición con build aprueba seis casos en Chrome y WebKit. Revisión manual Playwright CLI de campos,
firma, correo y retirada, con capturas. Sin desbordamiento de los controles a
320 px. No se activan cuotas deportivas ni biometría real.

## 29/10/2026. Revisión facial, permisos y móvil

Estado de este bloque: c9661de publicado y comprobado en producción y staging,
con CI 40794987410 y las dos puertas propias aprobadas.
No cambia migraciones, contratos,
precios ni permisos. La biometría de producción sigue cerrada. Esta sección
actualiza solo el alcance indicado y conserva el resto de bloqueos anteriores.

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Revisar una foto antes de guardar | No permite confirmar sin imagen cargada; reintento conserva las asignaciones; cada cara tiene su vista cercana sin otra descarga | Regresión roja y verde, 40 casos móviles distintos Chrome/WebKit del bloque; seis repeticiones con build aprobadas | Auth y R2 reales en staging; WebKit a 320 px, búsqueda recuperada, respuesta perdida y dos asistencias sin duplicados. Imagen lisa y candidatos sintéticos, sin AWS | c9661de en ambos dominios | Lote autorizado con fotos distintas e iPhone físico | face-review.tsx, actions.ts; photo-red, review-green-2, mobile-matrix, mobile-retry, build-browser y hosted-review-result |
| Historial completo de revisiones | Cinco trabajos por página, orden estable y candidatos solo de trabajos pendientes; acceso directo a una revisión | 1.202 candidatos sintéticos repartidos en dos páginas, sin truncado; filtro de sede conservado | Sin análisis nuevo | c9661de en ambos dominios | Ninguna para paginación | recognition-page.tsx; history-red y mobile-matrix |
| Firma, retirada e aislamiento | Reglas existentes conservadas; mensajes de error específicos y enlaces inválidos sin contenido ajeno | PDF, idiomas, firma presencial y remota, tutela, dos hijos, retirada, archivos privados; 26 casos DB dirigidos y dos carreras en PostgreSQL real aprobados | Caso ficticio alojado cerrado; archivo ausente físicamente en R2. No sustituye las firmas de los nueve participantes | c9661de en ambos dominios | Firmas auténticas y validación de identidad del piloto | database-targeted, concurrency, mobile-matrix y hosted-cleanup |
| PWA y cámara | Sin rediseño ni dependencias nuevas; presentación de revisión adaptada a 320 px | 32 casos PWA aprobados; uno omitido por teclado virtual en escritorio. Cámara sintética: captura, apagado de pistas y subida explícita aprobados. Playwright CLI interactivo sin errores | Doce controles públicos móviles en ambos dominios, ES/EN/PT, PWA, origen y acceso privado. No acredita cámara ni instalación física | c9661de en ambos dominios | Safari y PWA en el dispositivo del propietario | pwa, camera, cli-desktop, cli-mobile, cli-saved-mobile y published-main/stage-smoke |

Puerta completa: 116 unitarias, 115 DB, tipos generados, TypeScript, lint y build
aprobados. Veintidós pruebas dirigidas de proveedor simulado, firma y PDF también
aprobadas; están incluidas en las unitarias, no se suman como cobertura adicional.
Evidencias en `.local/facial-review-20261029`, fuera de Git y sin fotos reales.
Las imágenes lisas permiten comprobar interfaz y transporte, no precisión facial.
`npm audit --omit=dev` repetido el 29/10: cero vulnerabilidades conocidas.

Fallos de verificación conservados: la primera matriz terminó con 37 aprobados,
tres fallos y dos omisiones de cámara. Dos fallos exigían un HTTP 404 aunque Next
ya había enviado una respuesta progresiva 200; ahora se comprueba pantalla de
denegación, ausencia de formulario y ausencia de datos ajenos en la respuesta.
El tercero no inyectaba el fallo de imagen en WebKit porque reutilizaba la imagen
ya cargada. La interrupción se instala antes de cargarla y se exige comprobar
que interceptó una descarga. Los cuatro casos repetidos aprueban. No se han
retirado controles de la aplicación ni ocultado fallos.

El aviso de hidratación observado en desarrollo señalaba el estilo
`caret-color: transparent` añadido por la captura automatizada. La repetición
con build de producción, incluida la firma alemana, no presenta ese aviso.
Detector Impeccable: 43 avisos informativos, 42 del CSS anterior y uno por los
14 px de la nueva explicación de cada cara. Se conservan intencionadamente:
mejoran la lectura frente a los 13 px heredados y coinciden con las notas del
documento y la firma existentes. Sin avisos de los componentes modificados.
No se retoca CSS ajeno.

Salud alojada consultada en modo lectura: migración 96, cuatro ejecutores sin
avisos, pendientes ni fallos en ambos entornos; cero sedes y cupos faciales
habilitados. No se repite recuperación completa, renovación mensual ni una
prueba financiera. La preparación alojada rechazó correctamente el usuario de
pruebas cuya prueba gratuita había vencido, también al intentar otra academia.
Se crea una identidad ficticia nueva sin ampliar aquel plazo. Los intentos
fallidos de preparación se conservan y no afectan al equipo de participantes.

Prueba alojada aprobada en WebKit: dos vistas cercanas desde una imagen de R2,
fallo de búsqueda inducido, recuperación del foco y respuesta de guardado perdida
con dos asistencias persistentes sin duplicados, cero errores de página. Después,
permisos ficticios retirados, configuración de fixture cerrada y archivo ausente
en R2. Los nueve participantes conservan cero permisos concedidos, fotos listas
y referencias activas; su equipo no se modificó. Salud posterior sin avisos,
pendientes ni fallos, sedes y cupos faciales cero. Evidencias hosted-browser,
hosted-cleanup, hosted-review-result, health/stage y pilot-status.
El intento de seguimiento del despliegue con token caducado recibió 403; el CLI
renovó su sesión existente sin permisos nuevos ni intervención del titular.

Publicación final: producción dpl_6kZgjCEzPJ2zdg7GtxCP5TDJVNHe y staging
dpl_4CtNDYmSzMQU2bo7SDFdhsoeDhBZ sirven exactamente c9661de. Puertas completas
de ambos despliegues comprobadas en sus logs. Seis controles móviles por dominio
aprobados, con PWA controlando la página, redirección de rutas privadas sin
sesión y rechazo de origen ajeno. Square sin firma se rechaza con 503 en
producción, donde sigue cerrado, y 400 en Sandbox. Salud posterior de ambos
entornos sin pendientes ni fallos. No se probaron sesiones privadas ni datos
reales de producción; el recorrido privado alojado utiliza solo staging ficticio.

Square respondió en el foro: recomienda Sandbox para desarrollo y una cuenta
real separada para la validación final con cargo y devolución. No aporta un
arreglo para el error STORE. La reproducción externa estricta del 28/10 sigue
fallando por `purchaseDetails`, aunque devuelve un token; no crea pagos.
Se conservan la recuperación ya publicada y la exigencia de validación externa.
Referencia: https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325/5.
No se autoriza ni ejecuta el cargo real sugerido por el proveedor.

## 28/10/2026. Revisión de fiabilidad y recuperación del pagador

Versión 1d35127 publicada y comprobada en producción y staging, con CI
40689638213 y ambas puertas propias aprobadas. Incluye la
corrección funcional 748e3e1, las cuatro pruebas actualizadas de d33e0ad y el
ajuste de compatibilidad de herramientas. Migración 96 instalada y verificada
en ambos entornos, con copia previa y huellas de 15 tablas sin cambios.
Esta sección actualiza los apartados anteriores solo en el alcance indicado;
los demás bloqueos se conservan.

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Segunda sustitución de tarjeta | Una operación completada exige nueva verificación para otro cambio; conserva la confirmación de un reintento perdido | Regresión DB roja y verde; otra identidad, roles, rechazo, lease, segunda operación y caducidad | Sin nuevas llamadas financieras; no se repite la contratación anterior | Migración 96 y 1d35127 verificados en ambos entornos | Completar el cambio con correo y tarjeta Sandbox en iPhone | square-ledger, card-complete-red/green y payer-verification; 748e3e1 |
| Verificación caducada | Vuelve a mostrar el envío de código y retira el formulario inválido; ninguna baja o tarjeta se da por cambiada | Baja con Supabase Auth, correo local, nuevo código y cobertura conservada; 22 casos Chrome/WebKit con API/SDK simulados, ES/EN/PT y 320 px | No acredita un cambio externo de tarjeta | 1d35127 verificado en ambos entornos | Safari físico y recorrido de tarjeta alojado | payer-auth-final y payer-browser; dos fallos de selectores de prueba conservados y corregidos sin quitar comprobaciones |
| Academia, alumno y clases | Funciones existentes conservadas | 60 casos privados distintos: registro, recuperación, aislamiento, importación, historial, cinturones, horario, inventario, fotos, deuda, documentos y correos | Sin datos reales ni cobros externos; configuración Square probada con conexión ficticia local | 1d35127 verificado en ambos entornos | Prueba de recepción y clase en dispositivo real | private-mobile, payer-auth-final, operations-private/retry y collections-retry; capturas revisadas |
| Archivos, colas y permisos | Sin cambio de reglas; función nueva solo ejecutable por servidor | 115 pruebas DB incluidas en la puerta completa; recuperación de archivos y asistencia sin duplicados en navegador | Salud alojada: cuatro tareas por entorno, cero pendientes y fallos | Migración y permisos comprobados en ambos proyectos | Firmas del piloto facial y posterior lote autorizado | health/main, health/stage y migration/main, migration/stage. No se vuelve a ensayar R2 o recuperación alojada completa en esta sesión |

Puerta local aprobada: 116 unitarias, 115 DB, generación de tipos, tipos de rutas,
TypeScript, ESLint y build. Tipos y lint repetidos tras ajustar las pruebas.
Tres repeticiones dirigidas de navegación Chrome/WebKit y cinturones con build
de producción aprobadas, sin los avisos de streams observados en desarrollo.
`npm audit --omit=dev` informa cero vulnerabilidades conocidas; no acredita
ausencia de vulnerabilidades no publicadas.
La primera ejecución privada no arrancó por la posición de `--project`; se
corrigió el comando. La prueba de baja detectó un selector ambiguo por el
anunciador de Next y otro que apuntaba a la antigua ubicación de incidencias.
Ahora comprueba Resumen, «Revisar avisos», deuda y baja en la página vigente.
La ampliación a otros veinte casos tuvo cuatro fallos iniciales: fixture de
miembros sin privilegios, etiquetas antiguas de tarifa/configuración y posición
anterior de exportación. Se usa el aprovisionamiento local protegido existente,
sin conceder permisos al servidor, y se recorren los controles actuales.
También se acota el éxito del formulario frente al resumen del primer pago.
La selección de Square exige servidor local con Sandbox habilitado; su intento
con proveedores desactivados falló correctamente. Repetida con la configuración
Sandbox local existente y metadata ficticia, aprobada sin crear pagos.

Compatibilidad de herramientas: ESLint se fija en 9.39.5, versión admitida por
eslint-plugin-react 7.37.5 y la configuración instalada de Next. `npm ci`
termina; `npm ls eslint --all` no presenta dependencias inválidas y `npm audit`
informa cero vulnerabilidades conocidas, también en desarrollo. No cambia
ninguna dependencia de producción ni se desactiva ninguna regla. La repetición
de la puerta completa está en `release-compatible-eslint.log`.
Riesgo pendiente: ESLint 9 está fuera de mantenimiento desde el 06/08/2026,
según [su política de soporte](https://eslint.org/version-support/). Su
complemento React todavía declara compatibilidad solo hasta la versión 9.
Actualizar ambos conjuntamente cuando exista una combinación admitida; no
forzar dependencias ni presentar esta solución de compatibilidad como definitiva.

No se afirma ausencia de errores futuros. Se mantienen el fallo estricto del
simulador STORE, la discrepancia del recurso antiguo de Madrid y la validación
humana pendiente. No se abren cobros deportivos reales ni biometría de producción.

Publicación verificada: CI 40689638213; producción
dpl_52taMacAHFwx777w1dyzwwsrvwHx y staging dpl_6UikWGbuVFL6BKKNkP2CwxVuiKrW.
Ambos aliases sirven 1d35127 y cada despliegue aprobó su propia puerta.
Doce comprobaciones públicas móviles Chrome/WebKit, ES/EN/PT, PWA, rechazo
de origen ajeno y acceso privado aprobadas. Capturas de acceso móvil revisadas.
Evidencias published-main-smoke.json y published-stage-smoke.json; no acreditan
una sesión privada de producción ni un iPhone físico.

## 27/10/2026. Estado vigente tras publicar ff57543

Actualiza los pendientes de publicación inferiores, que se conservan como historial.
CI 40520816272 y puertas propias de producción y staging aprobadas para ff57543.
Migración 95 compatible instalada con copias y datos existentes intactos.

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Recuperación fechada y rechazo de autenticación | Vinculación exacta del recurso existente; retirada tras rechazo definitivo | 116 unitarias, 115 DB, tipos, lint y build aprobados | Recuperación UTC/Madrid sin nuevas suscripciones; nuevo rechazo retirado automáticamente | ff57543 en ambos dominios, CI y puertas propias aprobadas | Safari físico | calendar-recovery y webkit-reject-fixed. El error del simulador STORE sigue registrado |
| Alta y baja con matrícula | Misma mensualidad desde el alta y matrícula inicial | Reglas y permisos conservados | Tres altas, Madrid/Dublín: una suscripción, cuota y pago PAID/COMPLETED 105 EUR por contrato. Bajas conciliadas por el ejecutor alojado y cobertura hasta 27/11, sin renovar | Contratación alojada en staging; producción deportiva cerrada | Renovación futura y Safari físico | cancellations-final y cancellation-evidence. No altera el recurso antiguo con fecha discrepante |
| Sustituir tarjeta rechazada | Generación nueva solo tras rechazo definitivo; tarjeta anterior y reintentos inciertos conservados | DB con roles y leases; 16 casos móviles simulados ES/EN/PT, seis de recuperación a 320 px | Migración 95 y permisos comprobados. Correo real recibido, SPF/DKIM/DMARC correctos; código oculto por el conector | ff57543 y migración 95 en ambos proyectos | Introducir código real y completar tarjeta; Safari físico | management-delivery y management-failure: espera agotada antes de verificar identidad. Cambio alojado completo pendiente |
| Entorno y publicación móvil | Respuesta explícita del entorno del SDK; controles reales conservados | Tipos, build y pruebas del mismo commit aprobados | Respuesta environment=sandbox y SDK STORE renderizado sin tarjeta ni cobro | Doce controles públicos móviles Chrome/WebKit, ES/EN/PT, PWA, origen y acceso privado aprobados en ambos dominios | Dispositivo físico | published-sdk-context y published-main/stage-smoke. Producción real sigue cerrada |

Salud alojada sin avisos de atención en las cuatro tareas de ambos proyectos.
Staging conserva un trabajo pendiente normal y cero fallos. La respuesta de
soporte es una vía adicional, no un requisito por sí sola. Siguen los requisitos
de vendedor, alcance validado y autorización antes de abrir cobros reales.

## 27/10/2026. Contratación comprobada y recuperación de tarjeta

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Dos primeras correcciones | Recuperación fechada exacta y rechazo definitivo | 116 unitarias, 115 DB, tipos, lint y build; CI 40515242457 aprobada | Dos altas Madrid/Dublín: PAID, COMPLETED 105 EUR, una suscripción, cuota y pago; matrícula 30 y mensualidad 75. Nuevo rechazo retirado automáticamente | dd1e90d en ambos dominios, puertas propias aprobadas | Safari físico y renovación futura | paid-evidence-final y webkit-reject-fixed. Error ACS externo conservado, no equivale a consola limpia |
| Reintento de tarjeta rechazada | Migración 95, generación privada y nueva clave solo tras rechazo; tarjeta anterior conservada | Regresión DB con roles, otra persona y leases; 16 casos móviles simulados, incluidos seis de recuperación a 320 px, aprobados | Migración aplicada y permisos comprobados; 15 tablas intactas en ambos proyectos | Código del segundo bloque pendiente; migración compatible instalada | Cambio de tarjeta con rechazo y posterior éxito en la app alojada; Safari físico | Sin nueva identidad ni coste; no se limpian fuentes inciertas o tarjetas parciales |
| Entorno del SDK | Se conserva el entorno explícito producido por el servidor en el contexto público de contratación | Tipos y build aprobados; controles de modo real conservados | Comprobación de respuesta alojada pendiente de segundo bloque | Modo real cerrado | Vendedor y autorización real independientes | No se presenta Sandbox como conexión Production |

## 27/10/2026. Recuperación y autenticación de Square

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Repetición con fecha antigua | Ante INVALID_DATE recupera solo la suscripción exacta y única; misma petición, fecha y clave | Regresión roja y verde, ocho casos negativos; quince pruebas dirigidas aprobadas | UTC/Madrid: código local contra API Sandbox recupera los dos recursos originales, sin crear otros ni cambiar respuestas | Pendiente de publicación de este bloque | Ninguna para la corrección acotada | calendar-replay y calendar-green. Los recursos tienen cuatro días; no acredita la ventana interna de idempotencia de Square |
| Rechazo de autenticación bancaria | CARD_DECLINED_VERIFICATION_REQUIRED usa la retirada de intento existente; no clasifica SOURCE_USED globalmente | Regresión roja y verde antes de cualquier suscripción o pago | El caso alojado en la versión anterior no creó tarjeta ni suscripción y reprodujo los reintentos incorrectos | Verificación alojada del arreglo pendiente | Safari físico | webkit-reject y fila aplazada con copia y auditoría, origen y contadores intactos; cerrar solo ese caso sintético tras publicar |
| Simulador STORE | Flujo oficial conservado; sin parches, cambio de intención o degradación a verifyBuyer | Tres reproducciones estrictas siguen rojas; moneda e importes adicionales rechazados | Cancelar el desafío no envía square_charge. Un token no acredita un cobro; error externo registrado | Sin activación real | Safari físico y validación final del alcance | baseline-2 y options-2. Error en HTML de Square sobre purchaseDetails ausente; no se declara arreglado |

## 27/10/2026. Diagnóstico de Vercel

Runtime 92d4e20 publicado y comprobado en ambos dominios, CI 40438648262 y
puertas de despliegue aprobadas. Doce controles públicos móviles ES/EN/PT en
Chrome/WebKit, PWA, acceso privado y origen ajeno aprobados. Sin errores de
ejecución o desbordamiento en las pantallas comprobadas. Migración 94 aplicada
y cuatro tareas saludables en ambos proyectos. Square real continúa cerrado.
No se repite una sesión administrativa con datos de producción.

| Recorrido y alcance | Implementación | Prueba local | Servicio externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| GitHub y selección de rama | Configuración existente de main conservada; exclusión de las demás ramas con `**` | vercel.json y commits 40d41c5/2984c75 contrastados | Ambos proyectos enlazan el repositorio correcto. Push 92d4e20 crea solo los dos despliegues esperados, ambos READY | La selección de rama está aplicada; sin cambio de cuentas o secretos | Ninguna para la conexión observada | Los seis errores encontrados eran vistas previas antiguas sin configuración. No demuestra el estado de cuentas no accesibles |
| Omisión de documentación | ignore-build conserva el último despliegue de aplicación | Logs y diferencias de las versiones contrastados | CANCELED documentales indican salida 0 del comando de omisión | Dominio conservado en la aplicación verificada | Ninguna para este comportamiento | No confundir cancelación intencionada con ERROR; no se desactivan avisos de fallos reales |
| Soporte Square | Misma integración y controles conservados | Nuevas reproducciones del 27/10, criterio estricto todavía rojo | Seguimiento público autorizado, post 4 de 28325, sin identificadores privados; lectura posterior confirma la publicación | No cambia el runtime financiero ni abre cobros reales | Respuesta del proveedor y Safari físico | Captura square-followup-published.jpg y reproducciones privadas; ambas incidencias siguen abiertas |

## 27/10/2026. Correo disponible y continuidad del piloto

Actualiza estos recorridos, conservando el resto de evidencias del bloque de
fiabilidad inferior. Base 01762d1 limpia; migración 94 compatible. No hay cambios
de precios, contratación real, proveedor o reglas de acceso comerciales.

| Recorrido y alcance | Implementación | Prueba local | Servicio externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Capacidad de correo | Límites preventivos y prioridad existentes conservados | Lectura de cuota interna y reintentos; no implica reserva global en Resend | Panel correcto de gymindex: Free, 82/3.000 mensuales y 0/100 diarios; saldo 2.918 y 100 al consultar | Cuenta existente sin contratar ni cambiar ajustes | Revisar capacidad antes de altas masivas o más academias | EMAIL_OPERATIONS; el saldo comparte producción, staging y SMTP. No es una cuota por academia |
| Alarma tras un período sin trabajo | Migración 94 ajusta el latido del monitor según la edad de la cola condicional | Regresión roja y verde; 113 unitarias, 115 DB, tipos, lint y build aprobados. Atrasos, fallos reales y latido continuo de cobros conservados | Staging: la misma prueba pasa de alarma a saludable; transacciones deshechas, cero mensajes enviados | Migración 94 aplicada en ambos proyectos; permisos, configuración y horarios intactos, salud sin incidencias | Ninguna para el arreglo acotado | idle-monitor-red.log, release-verify.log y pruebas SQL de migración; sin cambios de interfaz |
| Square del iPhone | Oferta original intacta salvo fecha de prueba todavía sin usar | Cero intentos y condiciones sin aceptar | Chrome/WebKit móviles abren 12 EUR Sandbox, inicio 27/10; dos incidencias externas siguen reproduciéndose | Staging, cobros reales cerrados | Completar pago ficticio, correo, tarjeta y baja en el iPhone; respuesta de Square | phone-offer.log, dates.log y sca.log; no se confunde token OK con prueba estricta aprobada |
| Firmas y acceso del laboratorio | Prórroga de siete días solo del equipo privado de staging, con copia y auditoría | Misma cuenta, nueve alumnos, sin relaciones de pago; conservación posterior de 30 días intacta | Acceso hasta 03/11 a las 16:11 de Madrid; nueve firmas pendientes y cero referencias | Staging privado; las cuentas comerciales no cambian | Firmar individualmente y después probar fotos distintas y caras desconocidas | private-pilot-before/after.local.json. No se generan firmas ni se activa biometría de producción |

## 25/10/2026. Seguimiento de Square y prueba del propietario

Actualiza estos recorridos; el resto conserva la verificación de fiabilidad
del bloque inferior. Runtime a32eced, documentación base f871487. Sin cambio de
aplicación, esquema, configuración o contratos actuales.

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Desafío de tarjeta STORE | Integración recomendada conservada | Tres páginas aisladas: el criterio estricto de cero errores sigue fallando | Chrome con y sin contacto y WebKit reciben OK y un TypeError cada uno; cero escrituras financieras | Runtime existente, sin activación real | Respuesta de Square; Safari físico | Hilo 28325 y notificaciones del foro sin respuesta; sca.log conserva el fallo, no se declara corregido |
| Fechas y reintentos | Se mantienen cobertura pagada, parámetros congelados y controles vigentes | Estado de cambio de día simulado en SQL: dos reintentos conservan una operación y un intento; aprobado | GET con dos versiones de API conserva Madrid 23/11 frente a baja 22/11; UTC coincide | Runtime existente; sin ajuste de fechas | Square debe aclarar el límite del período | dates.local.json y midnight-retry.log. La prueba local no acredita la respuesta externa después de medianoche |
| Prueba iPhone del pagador | Cuota existente de 12 EUR Sandbox e inicio 25/10 conservada | Botones y tarjetas contrastados con el código y la documentación oficial | Oferta abierta en Chrome y WebKit móvil sin iniciar pago, cero errores y sin desbordamiento | staging.gymindex.app | Pago ficticio, correo, cambio de tarjeta y baja en el iPhone | PILOT_IPHONE y guía privada; condiciones sin aceptar, cero intentos. Si cambia el día debe revisarse solo la fecha de esta prueba |
| Firmas del piloto | Documento ya autorizado y nueve fichas conservados | Sin nuevas firmas ficticias | Nueve alumnos, cero consentimientos firmados y cero referencias activas | Staging privado | Firma presencial de cada participante | No se procesa otro lote ni se activan referencias antes de las firmas |

## 25/10/2026. Revisión de fiabilidad ante interrupciones

Base 89dbe8c limpia, runtime anterior f480341. Revisión dirigida por riesgo:
reintentos, permisos, vencimiento SaaS, archivos, colas y recuperación. No es una
garantía de ausencia de errores futuros. Verificación local aprobada: 113
unitarias, 114 DB, tipos, lint y build. PWA: 21 aprobadas y una omisión prevista
del teclado virtual en escritorio; WebKit sí lo comprueba. Migraciones 92/93
aplicadas en ambos proyectos, con copia previa, permisos comprobados y datos
existentes intactos. Runtime final a32eced publicado y comprobado en ambos dominios,
con CI 40220020840 y puertas de despliegue aprobadas. Primera publicación 1924c96
también aprobada, CI 40218984542. El ajuste del monitor está aplicado y probado
en ambos proyectos. Los dos avisos de recuperación constan entregados.

| Recorrido y alcance | Implementación | Prueba local | Externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Foto interrumpida y respuesta perdida | Migración 92, permiso temporal por intento, recuperación de bytes idénticos, rechazo de conflictos y reintento de fallos temporales | Fallo original reproducido con HTTP 400; recuperación, concurrencia, permisos y respuesta perdida comprobados en DB, Chrome y WebKit | WebKit móvil en staging y R2 real: subida, 409 durante reserva vigente, recuperación tras interrupción, repetición 200 y bytes idénticos, imágenes renderizadas, anónimo 401 | 1924c96 comprobado; migración 92 aplicada en ambos proyectos | Cámara y red de un iPhone físico | staging-files-result.json; cuatro objetos 404 tras limpieza y cuenta ficticia retirada. Los intentos antiguos sin identificador temporal se conservan |
| Ficha con prueba o cortesía caducadas | Migración 93 permite consultar el estado de matrícula conservando el permiso económico y el bloqueo de escrituras | Fallo original trial_expired reproducido; consulta, roles, escritura denegada y ficha con retirada de foto comprobados | Ficha y Cuota y acceso visibles en WebKit alojado después de caducar la prueba de la cuenta ficticia | Migración 93 aplicada; recorrido de staging aprobado | Ninguna para la corrección acotada | enrolment-readonly.test.ts, student-photos.spec.ts y staging-files-result.json; no se amplía la cortesía ni se cambia dinero |
| Pruebas privadas aisladas | Configuración y fixtures rechazan todos los Supabase alojados; lanzador local en puerto 3001, sin pagos externos | Antes se aceptaba la URL de producción con flags de desarrollo. Reproducción sin peticiones de red; ahora se rechaza antes de crear el cliente | No procede | Herramientas del repositorio | Ninguna | local-environment.test.ts. No se usó la base publicada para fixtures |
| Avisos tras caducar registros temporales | El monitor conserva el resultado HTTP ya confirmado cuando pg_net elimina su copia temporal | Regresión roja y verde; HTTP 500, fallo de transporte y petición nueva sin respuesta siguen generando aviso; 114 DB repetidas y aprobadas | Ambos avisos recuperados por el ciclo normal; proveedor confirma entrega de los dos correos de recuperación | Función reinstalada con copia previa; horarios y permisos intactos | Ninguna para la corrección acotada | operation-alerts.test.ts, monitor-red.log, monitor-green.log y health.json privados; no se borran alertas ni se ejecutan trabajos manualmente |
| Pagos, inventario, importación y permisos | Lógica existente conservada | Eventos duplicados/desordenados simulados con DB real local; última unidad concurrente, devoluciones, importación repetida, JWT de dos academias y recuperación de contraseña | No se hizo un nuevo pago externo | Conserva el alcance previamente publicado | Las incidencias Square y prueba en móvil físico siguen abiertas | journeys.log privado distingue fallos iniciales del ensayo posterior corregido |
| Consentimiento y reconocimiento | Controles existentes conservados | Firma concurrente y retirada frente a confirmación con bloqueo real PostgreSQL; desconocidos y respuestas perdidas con proveedor ficticio | Sin nuevas llamadas AWS ni fotos de personas | Biometría de producción cerrada | Firmas individuales y lote autorizado de staging | No equivale a reconocer personas reales desde el recorrido alojado |

Evidencias privadas en `.local/reliability-20261025`. Las pruebas iniciales
también detectaron selectores de pruebas incompatibles con el nombre del
proyecto y carga del formulario. Se corrigieron usando el dispositivo real de
Playwright y el selector de archivos disponible al usuario, sin silenciar errores.
No se modifican precios, contratos, límites de consentimiento ni datos actuales.
El primer guion alojado falló al limpiar las relaciones de la cuenta ficticia.
Se corrigió usando el orden explícito del borrado existente, sin desactivar claves
foráneas. Repetición aprobada, con los archivos y las cuentas sintéticas retirados.
Doce comprobaciones públicas móviles, ES/EN/PT, PWA y rutas privadas aprobadas
entre ambos dominios. No se hizo una sesión administrativa con datos de producción.

El inventario npm de dependencias de producción devuelve cero vulnerabilidades
conocidas en esta fecha. No demuestra ausencia de vulnerabilidades desconocidas.
Square conserva sus dos incidencias externas; no hay respuesta nueva de soporte
en la lectura del foro realizada en este bloque. DMARC sigue en observación.

## 25/10/2026. DMARC y comprobación del correo

Matriz vigente de este bloque. La ausencia de DMARC registrada en los apartados
históricos está resuelta. La CI documental anterior 40150696444, de 558e345,
terminó correctamente. Publicado f480341 en gymindex.app y staging, con CI
40153069339 y las verificaciones de ambos despliegues aprobadas. 112 unitarias,
111 DB, tipos, lint y compilación aprobados. Doce controles públicos móviles
y PWA en Chrome/WebKit, ES/EN/PT aprobados; también las rutas privadas y el
rechazo de origen ajeno. Sin migraciones ni activación de cobros deportivos
reales o biometría.

| Recorrido y alcance | Implementación | Prueba local | Externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| DMARC del dominio | TXT único, política none, alineación relajada y destino propio | Verificador Node, negativos de duplicados, destino ajeno, DKIM revocado y null MX | Google, Cloudflare y DNS autoritativo coinciden | DNS de gymindex.app aplicado y verificado | Revisar informes reales antes de endurecer | EMAIL_OPERATIONS y result.json privado; modo de observación, sin afirmar rechazo de suplantaciones |
| Buzón de informes | Alias propio con el destino verificado del soporte, conservando el anterior | Un mensaje idempotente con deliverMail y plantilla real | Gmail confirma recepción en inbox y SPF/DKIM/DMARC pass, con From y DKIM alineados | Reenvío operativo en Namecheap | Todavía no se ha recibido un informe agregado real | received-mail.local.json privado. El mensaje prueba el buzón y autenticación, no la generación de informes de cada proveedor |
| Comprobación operativa | check-mail-domain.mjs sin dependencias nuevas ni secretos | 112 unitarias, 111 DB, tipos, lint y build aprobados | Lectura de DNS con dos resolutores y del autoritativo | f480341 en ambos dominios; CI 40153069339 y puertas propias aprobadas | Ninguna para la herramienta acotada | CLI distingue DNS correcto de entrega no comprobada; sin cambios de permisos o reglas financieras |
| Incidencias Square | Controles existentes conservados | Reproducción aislada estricta mantiene su fallo | Tres variantes STORE devuelven OK y TypeError; cero peticiones de cobro. API de fechas conserva Madrid 22/11 frente a cobertura 23/11, dos versiones coinciden | Real deportivo cerrado, sin alteración del piloto | Respuesta del proveedor, firmas e iPhone | square-sca-strict.log y square-dates.json privados. No se ha inventado un ajuste de fecha o suprimido el error |

## 25/10/2026. Correo y OAuth tras la recuperación

Matriz vigente de esta continuación. Corrige el alcance atribuido a la prueba
anterior de permisos: RLS no acreditaba todos los permisos de ejecución. No se
reactivan colas ni se abre Square real. Publicado aa4b23f en gymindex.app y staging, con CI 40150050921 y las puertas propias de ambos despliegues aprobadas. 109 unitarias, 111 DB, tipos, lint y compilación aprobados. Doce controles públicos móviles Chrome/WebKit en ES/EN/PT, PWA, rutas privadas y origen ajeno aprobados. Sin migración en las bases existentes ni activación de cobros deportivos reales o biometría.

| Recorrido y alcance | Implementación | Prueba local | Sandbox o servicio externo | Publicado | Humano pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Permisos tras restaurar | Se retiran permisos predeterminados del destino antes del volcado; se preservan sus GRANT/REVOKE | Regresión roja y verde, 109 unitarias y 111 DB, tipos, lint y build | PostgreSQL gestionado: prueba con rollback y reparación del destino; 912 combinaciones por tres roles coinciden con origen | aa4b23f en ambos dominios, puertas propias y CI 40150050921 aprobadas | Ninguna para el arreglo acotado | scripts/prepare-hosted-recovery.mjs y tests/db/recovery-permissions.test.ts; permission-repair.json y managed-defaults-regression.json privados. Sin migración en las bases existentes |
| Correo de acceso recuperado | SMTP y plantillas de Gymindex reconfigurados en destino aislado | Pruebas de correo y Auth existentes conservadas | Mensaje real recibido en Gmail, SPF/DKIM, enlace al destino y marca correctos | App temporal fuente 236f7b0 con excepciones de instalación explícitas, después retirada | Safari físico y otros destinatarios sin comprobar | smtp-delivery.json y mail-mobile.json. Precarga no consume; enlace usado rechazado. Cambio de clave ficticia por API; formulario mostrado, envío final del formulario no ejercido aquí |
| Continuidad OAuth existente | Cifrado autenticado, reserva y renovación reales de Square conservados | Pruebas de OAuth, permisos, cifrado y reintentos aprobadas | Vendedor IE Sandbox: contexto restaurado, renovación en Vercel de revisión 3 a 4, segundo intento no renueva y token original aún válido | Sonda privada temporal, protegida y retirada; ninguna sonda nueva en producción | Autorización nueva si cambia el dominio de callback | square-refresh.json y token-cleanup.json. No equivale a nuevo consentimiento OAuth ni a un pago; no se cambia la conexión original |
| Retorno OAuth en móvil | Origen, sesión, nonce seguro y consumo único existentes | Sin cambio del callback | Chrome y WebKit: inicio real, origen y estado ajenos rechazados, cancelación simulada y repetición sin completar | Solo aplicación temporal; controles del producto conservados | iPhone físico | oauth-return.json. SameSite=lax por HTTP; metadato WebKit informa None. Se conserva esa discrepancia; navegación de retorno real aprobada |
| Limpieza del ensayo | Se retiran acceso nuevo, SMTP, datos ficticios y app temporal | Validaciones de alcance y recuentos | Token nuevo revocado de forma individual; concesión original válida. Vercel 404 y doce recuentos cero | Supabase Free aislado retenido con controles cerrados | Ninguna para la limpieza | cleanup.json. Origen, producción, nueve participantes y prueba Square del iPhone intactos |
| Entregabilidad del dominio | Remitente actual conservado | Sin cambio de DNS | SPF/DKIM aprobados en el correo; dos resolutores no encuentran TXT DMARC | No se ha cambiado la configuración publicada | Validar una política DMARC antes de endurecer su aplicación | Mejora pendiente de entregabilidad; no invalida el mensaje recibido ni acredita otros buzones |
| Incidencias Square | Controles y bloqueos conservados | No se inventan ajustes de fechas ni se oculta el error STORE | Foro 28325 sin respuesta; solo aviso Editor | Cobros deportivos reales cerrados | Firmas, iPhone y respuesta del proveedor | HOSTED_RECOVERY_REHEARSAL y seguimiento oficial. No se presenta el piloto completo como cerrado |

## 25/10/2026. Recuperación alojada comprobada

Esta es la matriz vigente del bloque de recuperación. Las secciones anteriores
en fecha conservan el histórico; el límite de dos proyectos de la cuenta original
ya no bloquea este ensayo. No se modifica el alcance pendiente del piloto facial
ni se abre Square real.

Publicado b52a68d en gymindex.app y staging, con CI 40144145960 y las puertas propias de ambos despliegues aprobadas. 109 pruebas unitarias, 110 de base de datos, tipos, lint y compilación aprobados. Sin migración en las bases existentes ni activación de pagos deportivos reales o biometría de producción. La app temporal de recuperación se comprobó con 06d826a; el ajuste posterior de casillas añade seis pruebas de navegador con API y SDK simulados.

| Recorrido y alcance | Implementación | Prueba local | Externo | Publicado | Validación humana | Límite y evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Recuperación de proyecto | Copia cifrada, destino vacío y colas retenidas antes del acceso | Constructor SQL, validación de destino y archivo caducado tras copia | Supabase nuevo Free en Frankfurt: 23 tablas con datos, 91 migraciones, dos identidades, contraseña, TOTP original, RLS, claves foráneas, Vault y nueva auditoría | App aislada 06d826a pasó su puerta completa y después se retiró | Ensayo completado; repetir exige destino nuevo y acceso autorizado | Ensayo pequeño, misma región. Sin recuperación de producción ni garantía de tiempo o pérdida de datos. HOSTED_RECOVERY_REHEARSAL |
| Sesiones y permisos | Claves de firma nuevas; no se importan sesiones ni refresh tokens | Rechazo de destino existente y ajeno | JWT del origen aceptado allí y rechazado en destino estando vigente; aislamiento entre dos academias | Acceso real desde dos motores móviles a la app aislada | Safari físico no acreditado | jwt-isolation.json y mobile-result.json |
| Archivos y retención | Se revalida caducidad, propiedad, clave, tamaño y hash al restaurar | Caso de archivo que caduca tras la copia y rechazo de contenido corrupto | R2 real: activo recuperado por hash; vencido ausente; lectura privada denegada a otro propietario y anónimo | Corrección de 06d826a incluida en b52a68d | No se utilizan fotos reales | Tres objetos ficticios retirados y 404 comprobado. cleanup.json |
| Configuración y secretos | PAT temporal de 24 h solo en archivo local ignorado, limitado a la organización de recuperación | Protecciones de destino y configuración | Sin acceso del PAT a producción o staging; claves nuevas de destino y secreto Vault ficticio cifrado con su clave | App sin Stripe, Square, AWS ni correo habilitados; sin conexión Git ni cron | Revisar y reaprovisionar cada proveedor antes de reanudarlo tras una recuperación real | SMTP y OAuth tras desastre no verificados. Supabase Free bloqueó plantillas sin SMTP; no se hizo una ampliación de plan |
| Publicación y operación | Puertas del mismo checkout conservadas | 109 unitarias y 110 DB, tipos, lint, build; seis recorridos de casillas con API/SDK simulados | Seis comprobaciones públicas móviles por dominio, ES/EN/PT, PWA, origen ajeno y rutas privadas; monitor alojado comprobado | b52a68d en gymindex.app y staging | No se prueba sesión administrativa de producción | published-main-smoke.json, published-stage-smoke.json y health de ambos entornos |
| Square y prueba iPhone | Integración existente y deuda conservadas | Sin nuevas reglas de fechas o cobro | Relectura: una suscripción y un pago ficticio, cambio de tarjeta y baja conciliados. Cuota iPhone no usada, fecha local actualizada al 25/10 | Sandbox de staging; real cerrado | Firmas, Safari físico y respuesta de Square | Dos incidencias abiertas. Guía privada del 25/10; no nuevo cargo ni firma generada |
| Casillas de autorización | Estilo compartido, texto al lado y etiqueta táctil, sin selección inicial | Seis recorridos con API y SDK simulados, incluido toque de etiqueta y el flujo de importe y petición única | Oferta Sandbox leída en Chrome y WebKit, tres casillas sin marcar, sin enviar contratación | b52a68d en ambos dominios | Safari físico y formularios privados que comparten la clase sin recorrido nuevo | checkbox-hosted.json y UX_UI_AUDIT. No cambia autorizaciones o cuotas |

Evidencias privadas en .local/hosted-recovery/managed-20261025: result.json, jwt-isolation.json, mobile-result.json, deployments.json, ci-result.json, cleanup.json y retired-app.json. Copia cifrada y clave separada en managed-source-20261025. No versionar estos archivos.


## 24/10/2026. Recuperación con origen alojado y seguimiento Square

Matriz histórica de este bloque. Las filas anteriores conservadas más abajo
son evidencia histórica. El resto del alcance mantiene la versión a39ce3e.
Publicado f4fd270 en gymindex.app y staging. CI 40123536918 y puertas propias del mismo checkout aprobadas: 108 unitarias, 110 DB, tipos, lint y build. Doce controles públicos móviles y PWA aprobados; dominios verificados por alias. Sin migraciones, cobros deportivos reales ni biometría de producción.

| Recorrido | Implementación | Prueba local | Sandbox externo | Publicado | Validación humana | Bloqueo y evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Copia con origen alojado | Exportación acotada, cifrado autenticado, validación de destino y restauración retenida | Esquema alojado y 23 tablas de dos academias restaurados en Supabase nuevo local. Auth, MFA original, JWT ajeno rechazado, RLS, secuencias, Vault, R2 y dos navegadores móviles aprobados | Copia del staging y R2 reales con datos ficticios; origen limpiado | f4fd270 en ambos dominios; no existe destino cloud restaurado | Elegir recurso alojado o ventana autorizada | Dos proyectos gratuitos ocupados. HOSTED_RECOVERY_REHEARSAL.md; native-0454f38bd04f, mobile-result.json y cleanup.json. No equivale a una recuperación regional |
| Fecha local en Square | Protección existente conservada; sin desplazar fechas | Regresión de fecha pasada: cero intento de checkout, aceptación de condiciones nula y vínculo del contrato intacto | Casos antiguos siguen discrepando. La prueba original usó el día anterior local en Madrid; no aísla la zona horaria | Sin cambio de reglas de cobro | Aclaración de Square sobre límites del período | Seguimiento público 28325/3 enviado sin IDs. No hay respuesta ni causalidad confirmada |
| Desafío Square STORE | SDK recomendado conservado | Comprobación estricta aislada sigue fallando por el error del proveedor | Chrome con dos variantes y WebKit: OK con TypeError de purchaseDetails; cero peticiones financieras | Integración existente; no se suprime el error | Respuesta o corrección de Square e iPhone físico | .local/cloud-recovery/square-sca-strict.log. No se activa Square real |

## 24/10/2026. Recuperación, avisos externos y drenaje de colas

Matriz anterior de este bloque, conservada como evidencia. Fuente a39ce3e.
Publicado a39ce3e en gymindex.app y staging, con CI 40116786714 y puertas propias del mismo checkout aprobadas. Migración 91, monitor nativo activo y comprobaciones públicas móviles aprobadas en ambos dominios. Las entregas reales de avisos se han probado en staging; en producción se ha verificado configuración y ejecución del monitor, sin introducir un fallo artificial.

| Recorrido y alcance | Implementación | Prueba local | Externo | Entorno publicado | Humano pendiente | Evidencia y límite |
| --- | --- | --- | --- | --- | --- | --- |
| Recuperación aislada | Dos instalaciones nuevas, copia cifrada, Auth, configuración, Vault y archivos; colas retenidas antes de abrir acceso | Auth real: misma identidad y contraseña, contraseña errónea rechazada, RLS entre dos academias, login móvil | R2 europeo de staging: copia cifrada descargada y descifrada, contenido restaurado por hash y archivo vencido ausente | Herramienta reproducible; no restaura una base alojada | Ensayo de desastre del proyecto alojado y sus credenciales | .local/recovery/ad81d2174ece, cero fallos de limpieza. No equivale a recuperar una región o el proveedor completo |
| Avisos operativos | Monitor nativo cada minuto, independiente de Vercel y de la cola ordinaria; episodio, recuperación y reintento idempotente | Privilegios, aislamiento, tareas retenidas, 429, confirmación perdida, límite de reintentos y ventana de 24 h | Señal de fallo ficticia en staging, envío y recuperación reales entregados a Gmail. Repetición con mismo ID, un solo correo de apertura | Migración 91 y aprovisionamiento explícito; activo en ambos proyectos; entrega real acreditada en staging | Confirmar utilidad de los avisos en uso habitual | operation-alerts.test.ts, stage/probe-status.json. Una caída total de Supabase o Resend puede impedir avisar |
| Cola de proveedores | Cursor y reparto existentes conservados | 340 trabajos ficticios, 22 cuentas; cada cuenta obtiene turno antes de repetir; reserva abandonada y trabajador antiguo rechazado | No se llaman pasarelas en la carga | Código existente sin activar cobros | Renovación futura y dos incidencias externas Square conservadas | operation-capacity.test.ts. El tiempo SQL local no mide una pasarela externa |
| Cola de correo | Reservas y repetición existentes conservadas | 160 trabajos ficticios, dos academias, 80 por academia; recuperación de reserva | Cero envíos de la carga. Dos avisos operativos reales probados aparte | Sin cambiar límites de destinatarios ni SMTP | No valida carga de 160 entregas reales | operation-capacity.test.ts y Gmail. No confundir completar SQL con entregar correo |
| Archivos alojados | Ejecutor existente, límite temporal, reintentos y reservas | Regresión de 205 archivos y fallo individual conservada | 221 WebP de color plano, dos academias. Dos ciclos reales: 138 y 83, sin errores; primera vuelta 69 por academia. Reserva abandonada recuperada. Todos los objetos devuelven 404 en R2 y cuentas ficticias eliminadas | Ejecutores nativos sin proceso local de trabajo | Sin evidencia de carga de otras escalas | stage/file-load.json. Último borrado a 555 s de encolar y 675 s de caducar; sin garantía de rendimiento |
| Panel y móvil | Misma salud que el monitor, causas completas y estado de entrega; distingue configurado, atrasado y verificado | Tres recorridos completos con Auth y MFA reales: escritorio, WebKit iPhone y Android; capturas revisadas, sin desbordamiento de página | Pruebas del aviso real independientes de los estados ficticios de UI | a39ce3e en ambos dominios | iPhone físico y lectura de tabla desplazable | platform.spec.ts y operations-alerts-*.png; Impeccable sin hallazgos en el componente |
| Próximas pruebas del propietario | Guion y enlaces de staging comprobados | Oferta Square consultada sin iniciar cobro; nueve fichas y documento aprobado intactos | Oferta 12 EUR Sandbox, sin consumir; nueve firmas pendientes, cero referencias | Staging, separado de producción | Firma presencial, después lote facial; pago ficticio, cambio de tarjeta y baja en iPhone | PILOT_IPHONE.md; enlace del pagador solo en guía privada. No se activan pagos ni biometría reales |

## 24/10/2026. Publicación y avisos de Vercel

| Alcance | Implementación | Local | Sandbox externo | Publicado | Humano pendiente | Evidencia y bloqueo |
| --- | --- | --- | --- | --- | --- | --- |
| Despliegues Git | Solo main genera despliegues automáticos; puerta completa conservada | Regresión roja y verde con ramas anidadas; 106 unitarias, tipos y lint | No se realizan pagos ni nuevas pruebas del proveedor | 2984c75, CI 40095106709 y puertas propias aprobadas en ambos dominios: 106 unitarias, 106 DB, tipos, lint y build. Doce controles públicos móviles Chrome/WebKit ES/EN/PT, PWA, rutas y origen | Ninguna para este ajuste. No acredita iPhone físico ni sesión administrativa de producción | .local/deployment-audit/final-verification.json: ambos READY, un despliegue desde main por proyecto y cero Preview para el commit. Webhook 503 principal y 400 staging. Sin migración ni activación; pendientes del piloto conservados |


## 24/10/2026. Preparación explícita de Square real publicada

Actualiza la adaptación técnica de las entradas anteriores. Su evidencia
histórica no acredita funcionamiento real ni resuelve los bloqueos externos.

| Alcance | Implementación | Local | Sandbox externo | Publicado | Humano pendiente | Evidencia y bloqueo |
| --- | --- | --- | --- | --- | --- | --- |
| Entornos y conexión | Cliente, OAuth, SDK/CSP, cifrado y conciliación explícitos; real cerrado por código y política | 106 unitarias y 106 DB, tipos, lint y build; dos hijos, repetición, devolución y rechazo de otro entorno | Auditoría de identidad, credenciales y sedes Sandbox aprobada | f5bc3f7 en ambos dominios; CI 40091018699 y puertas del mismo checkout aprobadas | Vendedor habilitado, secretos/OAuth Production y autorización separada | SQUARE_PRODUCTION_PREPARATION; sin claves ni cargos reales |
| Conservación | Política Sandbox inicial, conexiones no se convierten | Regresiones completas | Copia y comparación de 15 tablas previas por base sin cambios | Migración 202610240090 en ambas bases; real cerrado | Ninguna para preparación | .local/square-live-prep/stage y main; no restauración completa |
| Pagador móvil | Recorrido existente con entorno explícito | Quince casos Chrome/WebKit, SDK/API simulados, capturas revisadas | SDK real Sandbox cargado en ambos motores y dominios con ofertas simuladas; sin introducir tarjeta o tokenizar | Seis comprobaciones públicas móviles, PWA, protección de rutas y origen; SDK y webhook 503 principal/400 staging | iPhone físico; no sesión administrativa de producción en esta entrega | browser-fixed.log, production-smoke.json, sdk-main/stage.json, webhook-guards.json |
| Conciliación alojada | Evento de repetición sobre una cuota ficticia cancelada, distinta de la física | Aislamiento e idempotencia aprobados | Ejecutor alojado completa un intento, cuota y pago intactos; lecturas Square reales, evento encolado por prueba | Staging f5bc3f7, 24/10 12:12 UTC; no trabajador local | No acredita webhook nuevo ni banco | hosted-replay-result.json; sin duplicados ni cambios financieros |
| Incidencias externas y soporte | No desplaza fechas ni suprime errores | Cobertura y bajas conservadas | Fechas discrepantes; desafío repetido, tres OK con TypeError y prueba estricta fallida | [Consulta autorizada sin IDs](https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325) | Respuesta y canal privado de Square; Safari y renovación futura | Paquete privado no enviado; vendedor y ensayo bancario siguen pendientes |

## 24/10/2026. Seguimiento y preparación de cobro deportivo real

| Alcance | Implementación | Prueba local | Sandbox externo | Publicado | Validación humana pendiente | Bloqueo y evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Avisos ajenos de otra localización | Identidad del recurso y localización verificadas contra el mismo vendedor; contrato externo exacto auditado, sin asiento | Regresión roja y verde; 101 unitarias, 19 Square/DB, tipos y lint | Dos localizaciones reprodujeron la cola fallida; ocho avisos recuperados por el ejecutor alojado tras reanudación auditada, sin reiniciar fallos ni crear filas financieras | 8a7d20d en ambos dominios; CI 40045399303 y puertas propias, 101 unitarias y 104 DB. Producción pública móvil y cierre Square verificados | Ninguna para esta corrección; Safari físico del pagador sigue pendiente | hosted-recovery.json, ciclo sano 24/10 01:02 UTC; SQUARE_SANDBOX_INCIDENTS |
| Desafío STORE | Integración recomendada conservada | Tres reproducciones aisladas, cero llamadas de creación financiera | OK con un error propio de Square en Chrome/WebKit; sigue abierto | SDK Sandbox existente | Safari físico y respuesta o corrección de Square | sca-isolated.local.json; no se ha autorizado enviar a soporte |
| Fechas de baja y renovación | Cobertura de Gymindex conservada | Último minuto y límite exacto probados | Casos antiguos siguen discrepando; dos controles nuevos PAID coinciden, una baja antes de factura no concede período | Sin cambio de fechas | Contraste del cruce UTC/Madrid o aclaración de Square | matched-zone.local.json y followup-inspect.local.json; no renovación futura observada |
| Square real | Cerrado por código, SQL, SDK y políticas de entorno | Rechazo de producción conservado | Solo Sandbox; no acredita vendedor real | Desactivado, webhook 503. App Production existe; OAuth Redirect URL None, sin webhooks | Titular del vendedor, OAuth y autorización del importe de prueba | Faltan adaptación y migración, instalación segura de credenciales Production existentes, webhook, validación de ejecutores y ensayo real. No se ha autorizado contacto con soporte; detalle en SQUARE_SANDBOX_INCIDENTS |

## 24/10/2026. Incidencias Square

| Recorrido | Implementación | Prueba local | Sandbox externo | Publicado | Humano pendiente | Evidencia y bloqueo |
| --- | --- | --- | --- | --- | --- | --- |
| Baja con recarga fallida | Corregida renovación contradictoria y oferta de pago tras aceptación | Seis casos Chrome y tres WebKit ES/EN/PT, respuestas simuladas; fallo previo reproducido | Baja por UI WebKit, tarjeta nueva y un pago | 8feb1c5 en ambos dominios; CI 40039980738 y puertas propias aprobadas. Tres casos WebKit simulados por dominio y seis accesos públicos móviles en producción | iPhone físico; sesión administrativa de producción no probada | payer-cancellation.spec.ts, sin cambio financiero ni migración. 100 unitarias y 104 DB; SQUARE_SANDBOX_INCIDENTS.md conserva también los fallos del guion |
| Último día pagado | Se conserva modelo existente | DB Madrid/Dublín, ACTIVE/CANCELED, último minuto y límite exacto; 18 controles dirigidos aprobados | Control UTC/Madrid confirma desfase del proveedor | Cobertura vigente en staging | Aclaración de Square antes de cobro real | SQUARE_SANDBOX_INCIDENTS.md; fecha externa intacta |
| Verificación de tarjeta | STORE correcto para guardar antes de suscribir | Errores externos sin filtrar | Alta sin desafío y cambio de tarjeta aprobados; desafío sigue emitiendo error propio | Código existente en ambos entornos, Square real desactivado | Simulador de Square y Safari físico | purchaseDetails inexistente en HTML de Square |

## 24/10/2026. Mensualidad desde el alta y matrícula única

| Alcance | Implementación | Prueba local | Sandbox externo | Entorno publicado | Humano pendiente | Evidencia, versión y límites |
| --- | --- | --- | --- | --- | --- | --- |
| Tarifa y asignación con matrícula | Importe opcional, decisión expresa, exención registrada y primer recibo desglosado | 100 unitarias, 103 DB, tipos, lint y build; Chrome y WebKit móvil ES/EN/PT, conservación de cuotas anteriores | 105 EUR con matrícula y 75 EUR exento; mismo pagador y alumnos separados; fases reales de una sola suscripción | b5bce56, migración 89 y controles propios aprobados en ambos entornos | Safari físico y comprensión del entrenador | .local/enrolment; no se modifican cuotas existentes ni se activa Square real |
| Cobro inicial y baja | Matrícula una vez, reintentos sin duplicado, baja conserva cobertura y deuda | Períodos de fin de mes Madrid/Dublín, aislamiento y duplicados | Cuatro contratos, una factura y pago por contrato; ejecutor concilia el pago y la baja, cobertura hasta 24/11. Square devuelve baja 23/11; diferencia pendiente | Staging Sandbox. Producción contiene el código con cobro deportivo desactivado | Renovación futura no esperada; Safari físico y contraste de fecha de baja Square pendientes | square-inspected-cancellation.local.json; dos contratos vía API y dos por SDK/3DS. El simulador 3DS emite TypeError propio, ensayo de cero errores fallido y documentado |
| Publicación compatible | Copia acotada de tablas y funciones; comparación de 11 tablas | CI 40034326572 sobre b5bce56 y controles de cada despliegue | UI privada en staging; ningún alumno real utilizado | gymindex.app y staging Ready; acceso público móvil ES/EN/PT y protección de rutas principal comprobados | Sesión administrativa en producción no probada | production-smoke.json; no es ensayo completo de restauración ni validación global del piloto |

## Actualización 23/10/2026. Ensayo físico listo para el titular

| Recorrido | Implementación | Prueba local | Sandbox externo | Publicado | Validación humana pendiente | Evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Cuota iPhone actual | Flujo existente; mantenimiento de fixture sin consumo, fecha 23/10 | 28 controles dirigidos aprobados en conjunto; transportes simulados identificados | API del pagador confirma inicio vigente y sin consumo; apertura Chromium y WebKit, cero errores; nueva guía delivered | Staging d43cc8c; sin código nuevo | Pago, cambio de tarjeta y baja en Safari físico | .local/payment-staging/iphone-date-before-20261023.local.json; guía privada del 23/10 y capturas |
| Ensayo Square anterior | Sin otra contratación | No repetir el cargo de prueba | Lectura nueva: PAID, COMPLETED, una suscripción y pago, tarjeta cambiada, baja conciliada; cobertura hasta 22/11 | Staging, Sandbox | No equivale al teléfono físico | check-iphone.mjs --after-card --cancelled |
| Firmas y próximo lote facial | Documento aprobado y nueve fichas preservados; plan del lote sin ejecutar | Originales y etiquetas verificados; seis recortes validados en memoria, sin guardar referencias nuevas | Dos ejecutores activos; cero sedes, cupos, referencias y trabajos. Nueve firmas pendientes; lector individual accesible | Staging d43cc8c; producción facial cerrada | Nombres completos, firma presencial y después lote alojado | next-hosted-lot.local.json; verify-prepared.mjs; readiness-current.json |

El lote facial anterior ya se limpió; su comprobador falla al buscar recortes
retirados y ese fallo se conserva. La preparación nueva no afirma precisión ni
ejecución integrada. Sin nuevo consumo AWS, migraciones o cambios de aplicación.

## Actualización 23/10/2026. Claridad del panel

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Entorno publicado | Validación humana pendiente | Evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Inicio, foto, lista y avisos | Acciones primero; clases antes de informes; aviso abre detalle real | App compilada, Chrome y WebKit, Auth/base staging ficticia; contador contrastado con RPC y sede conservada | No se realizan operaciones Square o Stripe | Producción y staging d43cc8c; recorrido móvil alojado comprobado | Comprensión por entrenador en iPhone | admin-clarity.spec.ts; .local/admin-ux |
| Ajustes, cuenta y exportación | Apartados nativos; anclas abren su contenido sin borrar borradores | Apertura, reapertura, teclado, retorno de Checkout sin cobro y descarga CSV con prueba caducada aprobados | Ninguna contratación nueva | Producción y staging d43cc8c; anclas y reapertura alojadas comprobadas | Safari físico | settings-sections, academy-link; export-check.log |
| Menú y roles | Día a día, Administración, Equipo; Menú móvil explícito | ES/EN/PT, foco, cierre, 320/390/720/1280 px; propietario, instructor y encargado; denegación de módulos verificada | Auth y RLS de staging reales, identidades ficticias | Producción y staging d43cc8c; acceso público ES/EN/PT comprobado | Tareas reales sin asistencia del desarrollador | navigation.spec.ts; roles.log |

Versión publicada: d43cc8c, base inicial 92ed878. CI 39875718148 aprobada y ambos
despliegues Ready. Evidencias: .local/admin-ux/published-smoke.json, ci.log y capturas
alojadas. Esta sección no acredita cobros, biometría ni Safari físico. No migración.
Los recorridos privados alojados se probaron en staging. En producción se verificó
el despliegue del mismo commit y el acceso público; no una sesión administrativa.
Las capturas WebKit en Windows muestran pesos de fuente más finos que Chrome;
queda contrastar la tipografía en Safari físico, según UX_UI_AUDIT.

## Actualización 22/10/2026. Square en iPhone y recogida de firmas

| Recorrido | Implementación | Prueba local | Sandbox externo | Entorno publicado | Validación humana pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Nueva cuota de prueba para iPhone | Flujo de pagador existente, 12 EUR ficticios, separado del ensayo automatizado | 20 casos dirigidos aprobados; apertura móvil Chromium y WebKit sin desbordamiento ni errores | Enlace personal enviado y evento delivered; cero pagos, facturas, suscripciones y bajas en esta cuota | Solo datos ficticios en staging, aplicación 9cfde44 sin cambios | Pagar con tarjeta Sandbox, cambiarla y pedir no renovar en Safari físico | Correo privado y .local/payment-staging/iphone-20261022.local.json; inicio 22/10, actualizar fixture si se prueba más tarde |
| Comprobación independiente de pago y cambio de tarjeta | Controles y asociación de contrato existentes | Permiso previo rechazado antes de verificar; número de tarjeta ausente de peticiones de la aplicación | SDK y 3DS reales de Sandbox; COMPLETED, PAID, una suscripción, factura y pago; tarjeta nueva sin duplicados; baja sincronizada automáticamente y justificante delivered | Staging; sin cobros reales | Teléfono físico; el simulador 3DS emite un TypeError propio, conservado en evidencia | iphone-before-card.local.json, iphone-current.local.json, capturas y diagnóstico privado; CANCEL al 22/11, período pagado conservado |
| Baja tras una revisión de la misma hora | Migración 88 separa la intención de baja del trabajo horario completado; reintentos reutilizan su trabajo | Regresión reproducida antes del cambio y aprobada después; suite completa 101 DB y 98 unitarias, lint, tipos y build aprobados | Rechazo del límite de seis minutos antes del arreglo; baja conciliada por el ejecutor a las 20:42 UTC tras migrar, sin llamada manual al cron; pantalla final WebKit aprobada | c6bd064 en ambos dominios, CI 39851757559 y puertas aprobadas; alias Ready verificados; migración 88, 73 tablas y permisos previos intactos | iPhone físico; sin activar Square real | square-cancellation-queue.test.ts; .local/square-iphone-release/migration88, published-status.local.json y capturas |
| Acceso a nueve firmas presenciales | Política aprobada conservada; fichas y lector existentes | PDF de cuatro páginas y bloqueo de lectura contrastados en navegador actual; no nuevas firmas sintéticas | Correo con enlaces individuales delivered; cero permisos, archivos y referencias en el piloto | Staging privado, sin nueva migración; producción facial cerrada | Nombre completo, comprobación presencial y firma auténtica de cada adulto | Documentos privados, ready-to-sign-20261022.png y estado alojado; conservar justificantes un mes tras el cierre |

La lectura del correo Square se confirmó también en Gmail. El conector limitó
consultas posteriores; la entrega de las dos guías y del justificante se acredita
además mediante los eventos firmados del proveedor. No confundir delivered con
lectura humana. Los fallos de los primeros selectores del guion se conservaron
como fallos de prueba; no se cambiaron reglas de negocio ni permisos para aprobar.

Comprobación posterior a la publicación: WebKit en staging revisó cuota reservada
y baja confirmada; producción ES/EN/PT sin errores ni desbordamiento, con rechazo
de origen ajeno y de documentos anónimos. Sin nuevas activaciones. No equivale
al ensayo físico del titular ni a un análisis facial de personas reales.

## Actualización 21/10/2026. Firmas del piloto privado

| Recorrido | Implementación | Prueba local | Entorno externo | Publicado | Validación humana pendiente | Evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Documento privado para los nueve participantes | Se reutiliza el flujo existente; titular autoriza versión 1, presencial y archivo de un mes tras finalizar | PDF base de cuatro páginas renderizado y revisado; sin cambio de código | Guardado con sesión y RLS normales; texto persistido contrastado; nueve fichas ofrecen documento y PDF, una copia alojada descargada; lector, bloqueo y formulario comprobados a 390 px | Documento solo en staging privado; base funcional 9cfde44, sin migración ni activación facial | Completar nombre y apellidos, comprobar identidad real y recoger cada firma; Safari físico; condiciones aplicables antes del análisis | .local/facial-pilot-input/documents; cero permisos, fotos y referencias individuales |
| Preparación del siguiente análisis | Ejecutores y límites existentes conservados | Sin nuevas llamadas AWS ni pruebas de precisión | Latidos recientes, cero sedes habilitadas, cupos positivos, referencias activas o trabajos pendientes | Producción facial cerrada | Nueve permisos reales, comprobación de requisitos y lote alojado supervisado | FACIAL_PILOT.md; readiness-current.json |

## Actualización 20/10/2026. Firma a distancia

| Recorrido | Implementación | Prueba local | Sandbox externo | Publicado | Validación humana pendiente | Evidencia y bloqueo |
| --- | --- | --- | --- | --- | --- | --- |
| Enviar y firmar permiso sin cuenta | Enlace personal, PDF exacto, firma pendiente, revisión y retirada | Tres dispositivos emulados; aislamiento, edad, dos hijos, validación, pérdida de conexión y reintentos; 98 unitarias, 100 DB en CI del código publicado | Tres recorridos completos alojados, Auth real, firma y verificación ficticias; enlaces recibidos en Gmail, tres eventos delivered; escritorio, WebKit iPhone y Chrome Android; cero errores y desbordamiento | 9cfde44 en ambos dominios, CI 39499619464 y puertas aprobadas; migraciones 86 y 87 con copia, 72 y 73 tablas anteriores conservadas; control público ES/EN/PT aprobado | Academia comprueba identidad y tutela, revisa su documento; iPhone físico | REMOTE_BIOMETRIC_CONSENT.md; .local/remote-consent-release/stage-browser.json, mail-delivery.json, deployments.json y capturas |
| Caducidad y limpieza de solicitud | Expira a siete días, borra solicitud y secreto del correo, conserva evidencia aceptada por su ciclo | Casos DB y limpieza por lotes | Cuarta ficha ficticia, endpoint de limpieza alojado 200, solicitud y token retirados; no se espera un nuevo ciclo automático | Ruta y ejecutor existentes conservados; código 9cfde44 | Distinguir caducidad del enlace y vigencia del permiso | .local/remote-consent-release/hosted-cleanup.json |
| Retirada repetida | No invalida un permiso posterior; panel y enlace | Dos fallos reproducidos con 86; ambos corregidos con 87; módulo de 19 casos y suite completa de 100 DB en CI aprobados | Tres permisos ficticios revisados y retirados, huella original intacta; sin análisis facial nuevo | 9cfde44, datos previos conservados mediante comparación transaccional | No sustituye el piloto facial | tests/db/remote-consent.test.ts; stage-browser.json |
| Reconocer caras | Se conserva control previo y revisión humana; no se baja el umbral ni se aprende de una asignación automática | Regresiones existentes y preguntas de revisión | No se abren cupos para esta entrega | Continúa desactivado | Permisos reales, lote integrado en staging e iPhone | FACIAL_PILOT.md |

## Actualización 20/10/2026. Documento base

| Recorrido | Implementación | Local | Sandbox externo | Entorno publicado | Validación humana pendiente | Bloqueo, evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Permiso hasta retirada y archivo separado | Implementado: nuevo modo, fechas separadas, baja, condiciones nuevas, retirada y copia inmutable; antiguas firmas preservadas | 95 unitarias, 94 DB; lint, tipos y build aprobados; 15 casos Chrome/WebKit locales y una cámara omitida | Staging real: tres recorridos completos con Auth y firmas ficticias en escritorio, WebKit iPhone y Chrome Android; sin AWS ni cargos | 931c92d en ambos dominios, migración 85 con copia y 72 tablas previas intactas; CI y puertas aprobadas | Firma física y revisión del piloto; el documento no habilita análisis | consent-text.ts, consent-policy-editor.tsx, migración 85, biometric-consent.test.ts; .local/consent-lifetime-release |
| Preparar el documento de una sede | Texto y condiciones técnicas precompletados; lectura y edición opcionales; datos reales del responsable y revisión requeridos | 94 unitarias, 90 DB, lint, tipos, build; 15 casos de navegador y una cámara omitida; CLI móvil sin desbordamiento | No se ejecutan análisis ni se crean firmas reales | 92af25f verificado en ambos dominios | Verificar identidad del responsable, país, plazos y adecuación del uso; no hay aprobación jurídica universal | consent-defaults.ts, consent-policy-editor.tsx, biometric-consent.spec.ts; .local/consent-default-final-browser.log y .local/qa |
| Leer y conservar documentos firmados | Texto guardado conservado; historial cargado al abrirlo; revisión se desmarca al cambiar datos | Firmas sintéticas, copia inmutable, nueva versión y retirada verificadas en Chrome y WebKit | Sin nuevo consumo externo | Compatible con migración 85, permisos finitos y continuados; copias anteriores intactas | Prueba física de lectura y firma en iPhone | Primeros tres avisos WebKit conservados; repetición completa aprobada sin filtrar excepciones |
| Siguiente lote privado | Continúan los controles actuales, sin cupos abiertos | No se repiten análisis | Autorización oral comunicada, no convertida en firma | Biometría de producción cerrada | Revisar documento privado y firmar cada participante presente antes de usar referencias | signing-preparation.json ignorado; ver FACIAL_PILOT |

## Actualización 20/10/2026. Acceso y preparación de firma presencial

| Recorrido | Implementación | Local | Externo | Publicado | Validación humana y bloqueo | Evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Recuperar contraseña | Conserva recovery en el retorno predeterminado y distingue el texto de confirmación | Fallo reproducido antes de corregir; 18 casos de Auth aprobados en escritorio y WebKit móvil, incluidos registro ES/EN/PT e invitación | Staging SMTP Resend y seis plantillas aplicados; correo nuevo delivered con marca y enlace directo; abierto hasta Guardar contraseña | 97f9939 en ambos dominios; seis comprobaciones ES/EN/PT, no-store, sin desbordamiento, acceso anónimo bloqueado | El titular introduce la contraseña; no se registra ni se afirma auditar su valor | recovery.spec.ts; .local/facial-pilot-input/published-recovery.json y capturas; CI 39444930992 |
| Firma interna presencial | Flujo existente con PDF y copia vinculada a la versión | Dos recorridos completos con identidades ficticias, escritorio y WebKit iPhone | Titular autenticado; equipo y sede privados, nueve fichas creadas mediante RLS normal | Motor facial de producción cerrado; no hay firmas reales recogidas | Revisión del borrador privado, nombre completo y firma auténtica de cada persona, identidad comprobada por el titular presente | FACIAL_PILOT; signing-preparation.json ignorado; sin migración |
| Análisis del próximo lote | Se mantienen el adaptador y los controles existentes | No se repite análisis para esta preparación | Cron y limpieza activos; cero sedes, cupos, referencias y trabajos activos | Sin activar AWS en la aplicación ni abrir producción facial | No abrir el lote hasta revisar condiciones y recoger permisos; cámara física pendiente | readiness-current.json; contador privado 45/80 |

Ambos despliegues superan su puerta con 93 unitarias, 90 DB, tipos, lint y build.
El primer correo tras configurar staging todavía llevaba el contenido anterior;
se comprobó un segundo mensaje real y su destino antes de continuar. La ausencia
de diferencias en configuración no se considera por sí sola prueba de correo.
La importación de permisos externos queda como alternativa futura, no como
dependencia de este piloto si se recogen las nuevas firmas internas.

## Actualización 20/10/2026. Fotografías independientes autorizadas

| Recorrido | Implementación | Local | Externo | Publicado | Validación humana pendiente | Evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Coincidencia entre dos grupos | Adaptador existente, umbral 99 | Recortes de referencia, etiquetas y comparación de resultados; programa local con techo de 25 llamadas | AWS Frankfurt y R2 de staging reales: seis referencias, ocho caras, cinco coincidencias correctas, tres desconocidos, cero falsas y ausente sin asignar; 21 llamadas | Código 44328d4 existente; este ensayo no usa el worker alojado | Más condiciones y poblaciones; no inferir precisión general | FACIAL_PILOT; .local/facial-pilot-input/pilot-summary.json y pilot-report.json |
| Borrado del lote real | Adaptador y almacén existentes | Copias derivadas retiradas; originales del propietario conservados | Seis vectores retirados y colección vacía; siete objetos R2 con 404 | Sin habilitar sedes ni cupos de la aplicación | Ninguna para este cierre | pilot-state.json; .local/aws-pilot/hosted/readiness-current.json |
| Permisos externos y asistencia alojada | Firma interna existente; incorporación de justificantes externos pendiente | No se fabrican firmas ni se saltan RLS o requisitos de consentimiento | Documentos firmados declarados por el propietario; contenido no revisado ni importado | Producción facial bloqueada | Evidencia externa, vía revisada de incorporación y recorrido real en móvil | Sin permisos ni asistencias de estas personas creados en la base |

No se cambian código de producto, migraciones o configuración. La aceptación
técnica de esta imagen no sustituye el flujo completo, la revisión jurídica ni
la prueba de cámara física. El lote anterior de cinco retratos queda sustituido.

## Actualización 20/10/2026. Revisión facial y lote privado

| Recorrido | Implementación | Prueba local | Externo | Publicado | Validación humana pendiente | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Revisión y recuperación | Búsqueda reintentable, foco conservado y texto preciso sobre la asistencia | Nueve recorridos con Auth y PostgreSQL locales en escritorio, WebKit iPhone y Chrome Android; coincidencias sintéticas y fallos de red inducidos | WebKit alojado con Auth, base y R2 reales; recuperación de búsqueda y respuesta perdida inducidas; dos asistencias persistentes sin duplicados; cero errores de página | 44328d4 en ambos dominios, CI y puertas del mismo commit aprobadas | Fotos independientes y cámara física | face-review.spec.ts; .local/recognition-ready/review-browser.log, hosted-review-result.json y capturas |
| Ejecución alojada | Ejecutores existentes y cupos cerrados | 19 pruebas dirigidas de adaptador y base aprobadas; SDK interceptado | Cron facial y limpieza activos, endpoint autorizado 200 idle; archivo adicional ficticio borrado y 404 en R2; cero cupos positivos, sedes habilitadas, referencias activas y trabajos pendientes al cerrar | Staging 44328d4 comprobado; sin habilitar análisis AWS | Ninguna para esta preparación técnica | .local/aws-pilot/hosted/readiness-current.json; hosted-review-fixture.json |
| Lote privado | Contexto confirmado y cinco retratos con dos grupos definidos | Guion documentado | Sin ejecutar | Producción facial bloqueada | Fotos, permisos individuales reales y prueba física | FACIAL_PILOT.md; RELEASE_ACCEPTANCE.md |

Interpretar los latidos según el ejecutor: reconocimiento ocioso llama como máximo
cada 15 minutos; limpieza solo cuando vence un objeto o permiso. Ejecutar el cron
SQL no acredita por sí solo un análisis facial. Las entradas siguientes son históricas.
CI 39434555061 y ambas puertas: 93 unitarias, 90 de base, tipos, lint y build.
Producción: acceso, manifiesto ES standalone y rechazo 401 de cron sin credencial
comprobados. La coincidencia alojada es fixture explícito; no mide precisión AWS.

## Actualización 20/10/2026. Red de la PWA

| Recorrido | Implementación | Local | Externo | Publicado | Validación humana y límite | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Recordatorios y conexión | Pausa, cancelación, petición única, recuperación y actualización agrupada | Nueve casos nuevos, dentro de 32 PWA aprobadas y una omitida; tres flujos de clase aprobados; 93 unitarias, tipos, lint y build | API y trabajador PWA reales en staging, tres cortes por motor sin consultas offline, recuperación 200 única; sin errores de página | cb09c22 en ambos dominios, CI y puertas aprobadas | iPhone físico, suspensión y retorno | photo-reminders.spec.ts; .local/pwa-network/hosted.json y deployments.json |
| Diagnóstico del aviso WebKit | Reproductor local independiente de la aplicación | Control 200; navegación rechaza sin llegar al servidor y emite aviso nativo pese a catch | Incidencia oficial 43120 contrastada | No se sustituye el motor del teléfono | La corrección nativa sigue dependiendo de WebKit | scripts/diagnose-webkit-navigation.mjs; engine-diagnostic.json |

No se declara eliminado todo aviso de WebKit. Se corrigen las consultas
innecesarias y la recuperación del producto. No se relajan las comprobaciones
de errores del navegador ni los controles de acceso.
Código completo: cb09c22f78983ec6cf7db9240c992836be50cc31. CI 39427974216 y
ambas puertas con 93 unitarias y 90 DB aprobadas. La prueba pública de producción
pasó instalación, caché y recuperación en ambos motores. Sin migraciones.

## Actualización 20/10/2026. PWA y móvil

| Recorrido | Implementación | Prueba local | Externo | Publicado | Validación humana pendiente | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Instalación y conexión | ES/EN/PT breve, aviso persistente, menú adaptado a instalación | PWA: 23 aprobadas, una omitida en escritorio; ocho comprobaciones finales de CSS | No necesita proveedor | 3e16d3c en ambos dominios; instalación, manifiesto, pérdida de conexión y recuperación comprobados en WebKit y Chrome móviles | Instalar y reabrir en iPhone físico | tests/pwa; .local/pwa-polish/pwa-final.log, pwa-css-final.log y hosted-*.json |
| Teclado y actualizaciones | Modal usa altura visual, protege borradores y fotos al actualizar | Geometría y ciclo de actualización simulados explícitamente; Auth y formularios reales locales | No necesita proveedor | Código 3e16d3c publicado; no se ha provocado una sustitución real del trabajador en dispositivos instalados | Teclado, giro, cámara y actualización físicos | mobile-experience.spec.ts, keyboard-*, before-* y after-* |
| Navegación y operaciones | Componentes existentes y protección de formularios compartida | 21 aprobadas en escritorio, WebKit iPhone y Chrome Android; permisos de instructor y manager, cuotas, material y fotos | No se han repetido pagos externos | 3e16d3c en ambos dominios; sesión ficticia, configuración y menú comprobados en staging | Uso cotidiano por el entrenador | navigation.spec.ts, operations-ux.spec.ts, operations-final.log y hosted-staging.gymindex.app.json |

Puerta local: 93 unitarias, 90 de base, tipos, lint y build aprobados. Sin
migraciones ni cambios en permisos de negocio. Caché privada sin cambios.
La emulación y las capturas no certifican compatibilidad con todos los móviles.
CI 39421570637 aprobada para 3e16d3c242a622ff0e9bc9e58f24b2e9c7fed2c1.
Ambos despliegues READY superaron también su propia puerta del mismo commit.
La prueba alojada final pasó sin filtrar excepciones. Un intento anterior
registró un error intermitente de red de WebKit en el recorrido sin conexión, sin pérdida
de la interfaz; sigue pendiente contrastarlo en Safari físico. Detalle en HANDOFF.

## Actualización 20/10/2026. Preparación de staging sin caras

| Recorrido | Implementación | Prueba local | Externo | Publicado | Validación humana pendiente | Evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Cupo facial y recuperación | Cerrado por defecto; reserva por llamada y caducidad; hasta tres intentos transitorios; borrado independiente | 93 unitarias, 90 DB, tipos, lint y build; SDK interceptado | Tres RPC concurrentes en PostgreSQL alojado, una sola reserva; cupo final cero | Migración 84 y código 6efe884 comprobados en ambos dominios | Lote de fotos y contexto de permiso | facial-budget.test.ts, face-preparation.test.ts, rekognition.test.ts; .local/aws-pilot/hosted/budget-report.json |
| Pausas y errores | Texto distinto para pausa, mala foto y fallo del servicio | Navegador con Auth real y errores inducidos; escritorio, iPhone y Android emulados; capturas sin desbordamiento | Subida y recuperación de red reales en staging; imágenes lisas | 6efe884 comprobado | iPhone físico | .local/aws-pilot/hosted/ui-report.json |
| Ejecución sin PC | SQL de cron facial con latido y limpieza preparados | Puerta local aprobada | Cron facial real con una imagen lisa, recuperación y latido con tiempos inducidos; seis archivos retirados físicamente de R2 | 6efe884; cron instalado solo en staging y cupos cerrados | Ninguna para preparación técnica | scripts/provision-recognition-staging.sql |

Las entradas anteriores conservan su alcance histórico. Una prueba con SDK
interceptado o un estado de error inducido no acredita funcionamiento de AWS.

## 20/10/2026. Preparación facial con AWS

| Alcance | Implementación | Prueba local | Proveedor externo | Publicado | Validación humana y bloqueo | Evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Permisos y creación de colecciones | Etiquetas, ARN, alta concurrente y reintentos acotados tras creación; borrado contrasta Describe y ListFaces | 11 pruebas de SDK interceptado; puerta con 91 unitarias y 89 DB aprobada | Cinco referencias ficticias indexadas, retirada individual y cero vectores finales comprobados sin ampliar IAM | e278119 publicado y comprobado en ambos dominios; CI y puertas del mismo commit aprobadas; procesamiento desactivado | Retraso transitorio observado; no sustituye pruebas de precisión | FACIAL_PILOT; .local/aws-pilot/portrait/report.json, attempt-1-report.json, build-evidence.json y published-smoke.json |
| Exclusión del uso para mejora de servicios | Política exclusiva de Rekognition | No simulada | Organizations creado con permiso, política efectiva optOut sin errores | Configurada en AWS y variables de staging; principal sin credencial | Avisos de gasto creados y destinatario verificado; entrega por umbral no provocada; primer lote autorizado hasta 1 USD, sin corte automático | rekognition-opt-out-effective.png, opt-out-verification.json y budget-email-verified.png |
| Recorrido facial con fotografías | Referencia, desconocidos, revisión y retirada | Supabase Auth y PostgreSQL reales locales; Playwright escritorio, WebKit iPhone y Chrome Android emulados, seis asistencias sin duplicados | AWS detecta seis personajes ficticios, cinco coincidencias y uno desconocido; 1.823 ms en este grupo; R2 real; retirada y limpieza completas | Motor general desactivado en ambos entornos; no ejecutado como flujo alojado | Autorizados hasta 1 USD; estimados 0,0276 USD. Faltan fotografías independientes, validación de sede, teléfonos físicos y ejecutor alojado. La misma foto no mide precisión real | .local/aws-pilot/portrait/report.json, ui-report.json, capturas y verify-release.log; FACIAL_PILOT |
| Almacenamiento aislado del piloto | Bucket EU privado y credencial exclusiva; CORS solo staging | Adaptador real y limpieza SQL en PGlite; fechas y avisos simulados | Seis comprobaciones de acceso y diez de conservación aprobadas; siete objetos de conservación borrados | e709ca6 con configuración final; subida, lectura y borrado desde navegador, 404 de objetos en R2 | Cámara física y cron de limpieza de este entorno no comprobados aquí | .local/aws-pilot/r2-scope-check.json, r2-ui-check.json; .local/r2-release/external-retention.json; datos ficticios |
| Vendedor propio de Square | Sandbox existente, real bloqueado | Sin nuevos pagos en esta entrega | Inicio de sesión real, incorporación incompleta | No se activó Square real | Titular no autónomo/empresa; Square debe confirmar categoría aplicable | square-business-category.png; no usar cuenta de Felipe |

El propietario confirma uso básico en iPhone. Cámara, firma y reconocimiento en
teléfono físico siguen sin prueba completa. No se declara cerrado el piloto.

## 19/10/2026. Actualización de horario y documentos

Comprobación final del 20/10/2026. Publicado y comprobado:
297457ba20e9d35689f2a7dc7dd4b2ededbc9417 en gymindex.app y
staging.gymindex.app. CI 39330998475 aprobada. Cada despliegue superó
85 pruebas unitarias, 89 de base, tipos, lint y compilación. Migración 83 aplicada
con copia y comparación de las 71 tablas previas.

| Recorrido | Implementación | Local | Sandbox externo | Publicado | Humano pendiente | Evidencia y versión |
| --- | --- | --- | --- | --- | --- | --- |
| Clase con varios horarios | Identidad por sede, color, revisión y guardado atómico | 85 unitarias y 89 de base sin fallos; 21 recorridos en tres navegadores | No requiere proveedor de pagos | Verificado en ambos dominios, 297457b | Validar claridad en móvil físico | Migración 83, tests/db/class-programs.test.ts, tests/integration/timetable.spec.ts |
| Fotos y asistencia | Búsqueda ascendente, filtros y retorno; sesión independiente | Fotos, recordatorio sin foto y lista manual persistente aprobados | Biometría no activada ni probada aquí | Publicado en ambos dominios, 297457b; recorrido de fotos comprobado localmente | Cámara física y posterior piloto biométrico autorizado | tests/integration/schedules.spec.ts |
| Identificación pública | Datos completos solo en aviso legal; archivo histórico mantenido | Tres idiomas, escritorio e iPhone emulado | No corresponde | Verificado en ambos dominios, 297457b | Dirección alternativa válida si el titular desea sustituir la actual | LSSI art. 10; captura y comprobación local en .local/timetable |

Límites: los horarios duplicados anteriores no se eliminan automáticamente.
Se agrupan por título normalizado y disciplina de la misma sede. Cambios puntuales,
asistencia y fotografías se conservan. No cambia dinero, acceso deportivo ni
permisos de instructores. No se declara cerrado el conjunto del piloto.

Limitación de navegador: ejecuciones finales alojadas aprobadas, pero la prueba
WebKit en Windows también registró errores intermitentes al cancelar precargas
durante cambios de documento. No se declara resuelto por una repetición aprobada.
UX_UI_AUDIT conserva los fallos y referencias; falta contrastarlo en Safari de
un iPhone físico. El ajuste del aviso de foto se comprobó además a 320 y 412 px.


Fuente única de preparación vigente. PROJECT_STATUS y HANDOFF conservan la
cronología; una entrada histórica no acredita la versión actual.

Base inspeccionada: 88fa333, árbol limpio al iniciar el 19/10/2026. La revisión
externa sobre f754023 precede a las mejoras de cobros, material y fotos.
Versión publicada al iniciar: 28b3969 en principal y staging, según entrega
anterior. La verificación de esta entrega se registra por bloque más abajo.

## Matriz

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Publicado | Validación humana | Bloqueo y evidencia | Versión inspeccionada |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Registro, correo, prueba y suscripción SaaS | Existente, Stripe separado de cobros deportivos | Evidencia histórica; pendiente repetición de aceptación | Historial en HANDOFF | Stripe live, contratación a 0 € documentada; no acredita cargo bancario | Validar contratación y soporte | No se autorizan cargos positivos de prueba en esta entrega | ba51e39 |
| Plataforma, búsqueda y estado de servicios | RPC paginado sobre todas las academias; separa Stripe SaaS live, configuración y contratación habilitada | 225 academias sintéticas, búsqueda literal, paginación, MFA y aislamiento aprobados; navegador ES/EN/PT | No es una prueba de cobro | Migración 77 aplicada; interfaz ba51e39 comprobada | Administrador con MFA | tests/db/pilot-operation-links.test.ts y platform.spec.ts | ba51e39 |
| Alumnos, filtros, ficha e historial personal | Existentes | Recorrido de ficha, filtros, borrador, roles y respuesta perdida repetido en tres navegadores | No corresponde a CRUD | Publicado previamente | Recepción y alumno | No confundir varias inscripciones deportivas con acceso contratado | ba51e39 |
| Importación de fichas y situación inicial | Procedencia, deuda vencida EUR, plan anterior, corte y período pagado; guardado atómico e idempotente | Seis pruebas dirigidas, 30 ejecuciones de navegador; puerta con 84 unitarias y 88 DB aprobadas | No se llama al proveedor ni se acredita un cobro | Migración 82 y aplicación comprobadas en ambos dominios | Validar CSV sintético del origen, totales, corte y cese del sistema anterior | Un período por ficha, sin créditos ni migración de contratos; student-opening.test.ts y student-opening.spec.ts | 668e33e |
| Contactos, pagadores y tutores | Contratos individuales y acceso de pagador existentes; modelo de contactos por contrastar | payer-access existente | Padre con dos contratos consta en SQUARE_V4_STATUS | No habilita cobros deportivos reales | Confirmar autoridad del tutor por alumno | Correo coincidente nunca acredita tutela | ba51e39 |
| Clase puntual, horario y asistencia | Página propia de alta, disciplina explícita, conservación de filtros; horario existente | Guardado persistente, error de cambio de hora y retorno aprobados en los tres navegadores | No corresponde | ba51e39 comprobado | Profesor en móvil físico | academy-pages.tsx, core/actions.ts, pilot-readiness.spec.ts | ba51e39 |
| Fotos de clase | Cámara/galería, R2 privado, permisos y limpieza existentes | Evidencia anterior con imágenes sintéticas | Acceso AWS comprobado con colección vacía; R2 aislado probado sin análisis de fotos | Producción comprobada en entrega anterior; staging e709ca6 con subida, lectura y borrado de imagen ficticia por interfaz verificados | Cámara en iPhone/Android físico | Biometría desactivada; fotos, coste y validación del piloto pendientes | Código e709ca6; comprobación AWS/R2 20/10/2026 |
| Cuotas, impagos, bajas y cobertura | V3/V4 existentes; revisar matriz de combinaciones | Suites PostgreSQL y recorrido de pago parcial y devolución aprobados | Evidencia histórica ES/IE | Proveedor deportivo live bloqueado | Reglas de pausa, matrícula y cambios de plan no se inventan | Comprobar casos y límites antes de ampliar el piloto | ba51e39 |
| Comprador, reserva y venta de material | Alumno de sede o venta sin ficha explícitos; tarjeta externa con referencia y movimientos trazables; entrega y devolución existentes | Comprador persistente, permisos, reintento, parcial, entrega, devolución y última unidad concurrente aprobados | No se llamó a una pasarela; registrar una tarjeta externa no la cobra | Migraciones aplicadas; comprador y justificante comprobados en ambos dominios | Recepción valida venta, justificante, entrega y devolución | inventory.spec.ts, pilot-readiness.spec.ts, inventory-receipts.test.ts. Venta sin ficha no crea un contacto nominal. El listado reciente mantiene su límite de 200 | ba51e39 |
| Impago de gymindex y recuperación | Cortesía de 72 horas por episodio nuevo; aviso inicial, últimas 24 horas y vencimiento; panel y servidor coherentes | PostgreSQL, plantillas ES/EN/PT y Auth local aprobados; cuenta anterior sin reactivación | Esta política nueva aún no se ha provocado mediante un impago externo | Migración 79 y código publicados en ba51e39 | Validar comprensión del aviso | SAAS_DELINQUENCY.md. No cambia deuda deportiva ni programa borrado | ba51e39 |
| Square deportivo | Sandbox existente, controles de identidad y eventos | Suites existentes | Ver SQUARE_V4_STATUS por escenario | Solo staging sandbox | Vendedor real, sede y autorización específica | Cuenta propia examinada el 20/10/2026, incorporación pendiente; clasificación con Square sin resolver. No activar live ni retirar guardas | Código ba51e39; consola revisada 20/10/2026 |
| Ejecutores, alertas, atrasos y recuperación | Cron y latidos existentes; filtro antiguo del correo de producción corregido | Prueba SQL del despacho aprobada con transporte simulado | 228 eventos de pruebas locales identificados y clasificados con evidencia; conservados sin efectos financieros | Cron principal activo, conciliación reciente sin fallos ni cola; correo excluye direcciones .test | Contacto y validación de alertas externas | Medición de carga y alertas externas pendientes; no equiparar esta conciliación con un ensayo de capacidad | ba51e39 |
| Restauración completa | Ensayo PostgreSQL parcial existente | Auth era esquema ficticio, archivos por separado | No corresponde | No restaurar producción | Validar procedimiento de recuperación | scripts/restore-rehearsal.mjs no demuestra restauración completa | ba51e39 |
| Publicación del mismo commit probado | Vercel ejecuta verify-release sobre su propio checkout antes de compilar; CI también en push a main | Fallo real de tipos y fallo por artefactos generados detuvieron la compilación. Causas corregidas. Unit, DB, tipos, lint y build posteriores aprobados | No corresponde | Puerta ejecutada con éxito en ambos proyectos para ba51e39 | Ninguna para controles gratuitos dentro de permisos | scripts/verify-release.mjs, verify.yml y vercel.json. Las pruebas de navegador y proveedores siguen siendo una comprobación separada, no parte del bloqueo automático | ba51e39 |

## Clasificación de hallazgos

Defectos confirmados: falta de comprador en reserva; plataforma usa detector de
Stripe sandbox; filtro de academias aplicado después del límite de 200; alta de
clase permanente bajo el listado; ejemplos de incorporación usan nombres del
cliente piloto. No están ausentes Añadir producto, SKU opcional ni Fotos de clase.

Hipótesis de usabilidad: una página de alta puntual reduce la confusión entre
agenda y edición. Se validará por recorrido, preservación de filtros y móvil;
no se presenta como resultado de un estudio con entrenadores.

Decisiones de negocio abiertas: reglas comerciales de pausas, cambios de plan,
matrículas y accesos combinados. Conservar los controles actuales mientras se
documentan; no aplicar nuevas condiciones a contratos existentes.

## Combinaciones admitidas y límites contrastados

| Caso | Comportamiento actual y límite |
| --- | --- |
| Una persona paga a dos alumnos | Contrato, enlace y operación separados por alumno. El correo puede coincidir, pero no une identidades ni da permisos administrativos. `create_student_contract` crea un registro de pagador para cada contrato; no existe aún una agenda reutilizable de contactos. |
| Representación legal de un menor | El pagador no se convierte en tutor por pagar ni por compartir correo. No se acredita un recorrido completo de registro y comprobación de tutela. |
| Un alumno practica BJJ y Judo | La ficha admite inscripciones y progreso separados. El contrato guarda una disciplina al crearse. El índice `active_contract` permite un contrato vigente no destinado a matrícula por ficha, no dos cuotas independientes simultáneas. |
| Acceso a varias sedes | Los contratos y la cobertura están asociados a una sede. No se ofrece una tarifa conjunta entre sedes por el mero hecho de pertenecer al mismo equipo. El historial compartido del alumno tampoco concede ese acceso. |
| Mensualidad y mes suelto | Existen tipos `month` y `once`. El mes suelto no renueva; los períodos tienen inicio incluido y final excluido. No se interpreta una deuda sin período como cobertura. |
| Matrícula | Existe el tipo `enrolment`, independiente de la cobertura deportiva y excluido del índice de contrato activo ordinario. Su precio y condiciones deben fijarlos la academia; no se inventan reglas de cobro. |
| Parcial, devolución y baja | Se conservan movimientos, deuda y períodos por separado. Una baja no borra deuda y devolver material no devuelve dinero automáticamente. Pruebas locales de inventario y V3 aprobadas; el Sandbox externo conserva su evidencia histórica por caso. |
| Pausa, reanudación y cambio de tarifa | No se acredita todavía un recorrido integrado con el proveedor que conserve fecha, cobertura, saldo y aceptación de condiciones. No se presenta una excepción de acceso o un nuevo contrato como sustituto de ese recorrido. |

Contraste: migraciones 18, 22 y 28, `src/modules/billing/actions.ts`,
`src/modules/core/import-actions.ts`, pruebas `payer-access`, `coverage` e
`inventory`. Los límites de una ficha de academia son independientes de la cuenta
personal de alumno, que puede vincular varias academias con los permisos existentes.

## Bloques y evidencia de esta entrega

Bloque 2 implementado, con las ampliaciones directamente relacionadas de
justificantes externos de material, cortesía SaaS y control de publicación.
Migraciones 77 a 81 aplicadas en local, staging y principal. Versión final publicada
en ambos dominios: ba51e39036347cb4b0bca2a0969cca176e86c057. CI 39285088465 aprobada.

Pruebas de esta versión: 83 unitarias y 85 PostgreSQL aprobadas. Tipos, lint y
compilación aprobados. Suite de navegador con Supabase Auth local y pasarelas
desactivadas: comprador, alta de clase, inventario, incorporación, MFA y cortesía
SaaS, incluyendo escritorio, WebKit iPhone y Chrome Android. Los resultados
definitivos de la repetición de academia completa se registran en HANDOFF.

La repetición final aprobó 24 ejecuciones de piloto y nueve de navegación.
Se añadieron 24 comprobaciones de fichas, importación, familia y recuperación:
21 aprobadas inicialmente y tres corregidas y repetidas. Se repitieron también
las tres ventas completas tras aclarar la presentación de devoluciones.
Total de escenarios distintos ejecutados en los tres navegadores: 57.
Los correos de cortesía se revisaron en ES/EN/PT, tres etapas y anchos 320, 390 y
768, con 27 comprobaciones de diseño. Se renderizaron localmente, sin enviar correo.
Se corrigió además un cierre prematuro del menú móvil durante la inicialización.
Las migraciones 77 a 79 se aplicaron a staging y producción tras copia de esquema,
datos y roles, con comparación transaccional de 36 tablas sin modificar sus
registros anteriores. Las pruebas RPC alojadas verificaron comprador, referencia,
reintento idempotente y rechazo de plataforma sin MFA, con datos ficticios.

La inspección alojada encontró que `dispatch_due_mail` de producción todavía
limitaba el despacho a dos buzones de prueba, aunque el servidor ya admitía los
correos de clientes. `scripts/provision-production-mail.sql` corrige ese filtro
con comprobación de la instalación live de gymindex, reutiliza Vault y conserva
la exclusión de direcciones .test. Aplicado y verificado: cron activo y ninguna
petición HTTP en vacío. Staging conserva su lista de destinatarios autorizados.
Su prueba PostgreSQL usa sustitutos de pg_net y cron; no acredita un correo nuevo
entregado. Los 137 correos pendientes de producción y 14 de staging observados
eran íntegramente destinatarios sintéticos excluidos del envío externo.

Los 228 eventos fallidos se rastrearon con lecturas de Stripe Sandbox: 36
suscripciones canceladas, todas asociadas a operaciones locales y ninguna a
staging. Se conservaron como atendidos con disposición `other_sandbox_installation`,
sin efectos financieros. La migración 80 y los metadatos congelados de procedencia
separan los nuevos eventos. Los casos sin procedencia conocida siguen la
conciliación normal. Live no admite esta clasificación. Las operaciones preparadas
antes conservan sus parámetros originales para evitar conflictos de idempotencia.

Comprobación externa repetida sobre ba51e39 en staging: se creó un Checkout desde
la aplicación local con procedencia congelada y se expiró antes de completarlo.
Stripe Sandbox entregó `checkout.session.expired` al webhook publicado; la firma
y la clasificación automática se verificaron contra el evento persistido.
No hubo tarjeta, suscripción ni cargo. Evidencia local sin secretos en
`.local/pilot/origin-webhook-result.json`. Esta prueba no acredita una renovación
pagada ni un impago bancario.

Cinco casos adicionales de `saas-billing.spec.ts` aprobaron con Auth y base reales
locales, proveedor simulado y configuración Sandbox en el servidor: reintentos
paralelos, cambio de período, fecha de prueba vencida, exportación interrumpida y
retorno con confirmación retrasada. Primer intento con pagos desactivados: tres
aprobados y dos fallidos porque no se mostraba la contratación. Con la configuración
correcta apareció un selector ambiguo entre el estado del menú y el del pago.
Se acotó al contenido principal, sin eliminar comprobaciones. Repetición: cinco
aprobados. No se atribuyen estos resultados al proveedor externo.

La revisión de reintentos reprodujo un fallo adicional: un evento clasificado
que conservaba un diagnóstico anterior rechazaba su siguiente entrega. La
migración 81 compara la procedencia y la operación conservando el resto del
diagnóstico. La prueba falló con la versión anterior y aprobó con la corrección.
Se aplicó a ambos entornos tras nuevas copias, sin alterar registros de 37 tablas.
En local, la migración 80 ya estaba aplicada, pero faltaba en el historial de la
CLI. Tras verificar sus tres funciones, columna, procedencia y disparador, se
registró esa versión y la CLI aplicó la 81. No se reinició ni vació la base.

El alta de clase y la selección de sede también se probaron con un fallo de red.
Se corrigieron selectores antiguos de pruebas y se creó el producto previo que
requiere el ajuste de existencias. No se cambió la interfaz para acomodar una prueba.
La revisión visual de material detectó un pendiente engañoso tras una devolución:
en ventas entregadas se muestran cobrado neto y unidades devueltas, sin generar
deuda nueva ni modificar los movimientos. Capturas alojadas de comprador,
justificante y alta de clase revisadas en iPhone staging y Android principal.

La puerta de Vercel compara cambios con el último despliegue correcto. Solo puede
omitir un nuevo artefacto si cambian README o documentos Markdown de docs.
Cambios en pruebas, código o configuración exigen la puerta completa. Sin historial
fiable o al volver a desplegar el mismo commit también se compila. Los controles
se ejecutaron en ambos proyectos de Vercel para ba51e39, con 83 unitarias y 85
pruebas PostgreSQL aprobadas, tipos coherentes, lint y compilación. GitHub Actions
39285088465 también aprobó ese commit. Las compilaciones intermedias de bf90b19 y
b0af4f7 se cancelaron al quedar sustituidas; se conservó la versión publicada
mientras la siguiente pasaba los controles.

Fallos observados y corregidos: exportación del justificante buscaba una función
en el esquema incorrecto; varias pruebas conservaban selectores de formularios
antiguos y recargaban antes de completar la navegación; el paso inválido de
incorporación debía reanudar el estado guardado. La comprobación de tipos detectó
una variable eliminada de una prueba. Lint detectó un directorio temporal de
tipos generado para un ensayo; se archivó fuera de las fuentes. Ninguna prueba
se desactivó para ocultar estos fallos.

Capturas sintéticas iniciales y finales en `.local/pilot`. Las de página completa
en WebKit mostraron un artefacto de posición en el diálogo. Se contrastó con una
captura del área visible, geometría DOM y estado modal: enlace de salto fuera de
pantalla, botón de cierre visible y diálogo en la capa modal. No se retocó CSS
para ocultar un artefacto de captura. Emulación no equivale a dispositivo físico.

La restauración completa, la importación financiera, los contactos reutilizables,
las alertas externas y la medición de capacidad siguen pendientes. No se acreditan
por estas correcciones ni por las pruebas históricas. La operación deportiva real
requiere además conexión del vendedor autorizado de la sede y validación humana.

## Criterio para autorizar el piloto

Solo los recorridos con evidencia vigente, entorno identificado y límites
aceptados pueden formar parte del piloto. No se declara preparado el conjunto.
Guion de validación y comprobaciones reproducibles: RELEASE_ACCEPTANCE.md.

## Segundo bloque: situación inicial

Implementación y límites en la entrada más reciente de HANDOFF_LATEST y
STAGE_B_PLAN. No se crean pagos ni contratos. Deuda y cobertura son independientes.
Corrección auditada de cobertura y exportación completa incluidas.

84 pruebas unitarias, 88 de base, tipos, lint y compilación aprobados. Treinta
ejecuciones de navegador con Auth local: tres del nuevo recorrido y 27 regresiones
de fichas, importación, roles, familia e inventario. Seis pruebas dirigidas
repetidas después de reforzar la integridad de ambas fechas. No hay pruebas
externas de pasarela nuevas en este bloque.

Migración 82 en local, staging y principal. Copias previas de esquema, datos y
roles; comparación transaccional de las 70 tablas previas, sin alterar registros.
El ajuste posterior de la restricción de fechas en staging solo cambió el esquema.
La primera comprobación completa detectó un error de tipos de la prueba nueva;
corregido y repetido. Una orden SQL local de ajuste fue rechazada por contener
dos comandos; se ejecutó como una sola operación ALTER TABLE. No se borraron datos.

Publicado y comprobado: 668e33e7d43379aa460e0017fecdf54b906f6766 en gymindex.app y staging.gymindex.app. CI 39315446506 aprobada. Ambos despliegues ejecutaron la puerta de su propio commit, con 84 unitarias y 88 pruebas de base, tipos, lint y compilación.

Recorrido alojado aprobado en Android y WebKit iPhone emulados en producción,
y WebKit iPhone emulado en staging. Cada caso importó una ficha ficticia, repitió
el archivo sin duplicados, comprobó deuda y cobertura, y retiró esta última con
motivo. No cambió el número de pagos, contratos ni operaciones del proveedor.
Sin errores JavaScript ni desbordamiento horizontal. Capturas de área visible
inspeccionadas, incluidas confirmación y ficha después de corregir cobertura.

El primer intento alojado se detuvo en un selector de etiqueta de sede. Se
contrastó el formulario y se usó su rol de lista desplegable; no hubo cambio
de aplicación ni de criterios. Los tres recorridos posteriores aprobaron.

Ensayo PostgreSQL adicional de conservación: la deuda importada exige revisión
y una academia elegible sin deuda elimina la cobertura sin registros huérfanos.
Se ajustaron las cuentas y fechas del ensayo para usar el proceso de borrado
existente, tras rechazos esperados por integridad en la preparación inicial.
No se ejecutó borrado en entornos alojados.

En WebKit sobre Windows la tipografía se ve más fina que en Chrome. Ambos cargan
Manrope y calculan peso 650 en títulos y botones. No se atribuye al código una
causa sin comprobarla; queda contrastar legibilidad en Safari de un iPhone físico.
Evidencias en .local/pilot-import, fuera de Git. No acredita cobros externos nuevos.
