# Estado vigente de gymindex

## 29/12/2026 · Saldo de la academia en Stripe Sandbox

El cobro directo en la cuenta vinculada dejó 12,06 € disponibles. Una mensualidad independiente de 12,50 € por Checkout dejó 12,06 € pendientes en otra academia ficticia. En cada prueba Stripe descontó 0,44 € y Gymindex recibió 0 €. La conciliación local de la mensualidad registró un pago único incluso con avisos repetidos y en orden inverso.

El alta del titular se simuló solo en la base local. Las dos cuentas vinculadas en staging permanecen restringidas. Falta autenticar al titular en Stripe, completar el alta y verificar el recorrido del alumno en staging. [Pruebas y movimientos](STRIPE_CONNECT.md).

## 29/12/2026 · Cuotas comprobadas en staging

Dos alumnos ficticios pagaron mediante Square Sandbox una mensualidad y un mes suelto de 12,50 € cada uno. Se completó 3D Secure en ambos casos. Los avisos y la conciliación automática dejaron un solo pago por contrato, deuda cero y acceso autorizado hasta el 28 de enero incluido. [Evidencia en staging](PAYMENT_STAGING.md).

La cuenta española vinculada en Stripe Connect sigue pendiente de alta. Stripe no habilitó el cobro con tarjeta ni las transferencias. [Comprobación de Connect](STRIPE_CONNECT.md). Se mantienen cerrados los cobros reales de alumnos con ambos proveedores.

## 29/12/2026 · Connect para cuotas de academias y datos del prestador

La petición del propietario amplía Stripe a las cuotas con Connect, separado de la suscripción SaaS. La migración 118 prepara el cobro directo por titular, con selección de proveedor, matrícula, mensualidades, meses sueltos, conciliación y ruta de avisos independiente. Se conserva Square. El permiso de producción de cada titular está vacío y la apertura real está desactivada en el servidor.

La versión [353ec19](https://github.com/luucabg/gymindex/commit/353ec19664a884d2cb93d011fd1dc62c9975cd6a) y la migración 118 están en staging y producción. Pasaron 183 pruebas unitarias, 148 de base de datos, generación de tipos, TypeScript, ESLint y compilación. Se volvió a desplegar solo staging para cargar la firma de Connect.

En staging se verificaron la creación y reanudación del alta, la firma de eventos, la deduplicación y el aislamiento de una cuenta sin vincular. En Stripe Sandbox se probaron Checkout, renovaciones, baja, rechazo, devoluciones y disputa con datos ficticios. Falta completar el alta del titular de pruebas y conciliar una cuota iniciada desde un contrato de Gymindex. [Pruebas, límites y siguientes pasos](STRIPE_CONNECT.md).

El domicilio y el NIF continúan accesibles en un apartado del aviso legal vigente. Se reducen las repeticiones del nombre y se distingue la responsabilidad de la cuenta personal de la de la ficha deportiva. Se conserva la versión y el contenido de los acuerdos.

## 28/12/2026 · Captura supervisada publicada con la biometría desactivada

[Versión de aplicación 1123c3b](https://github.com/luucabg/gymindex/commit/1123c3b3a448226870438a86f905480e22bef2c0) y migración 117 en staging y producción. Con autorización, la ficha permite tomar una referencia individual y la clase una foto del grupo. Cada captura requiere un supervisor con segundo factor, un permiso de un uso, una sede aprobada, adultos con consentimiento vigente y cupo. La asistencia solo se guarda tras la revisión. Las fotos de perfil y las subidas ordinarias siguen separadas.

La sede piloto sigue pendiente de autorización, participantes verificados, aprobación del gasto y ensayo externo. La demo pública se mantiene simulada y la lista manual disponible. El [estado de las pruebas](RELEASE_READINESS.md) y el [procedimiento para el primer ensayo](RECOGNITION_PRODUCTION_PREPARATION.md) distinguen lo publicado de lo pendiente. Sin activación de Square real ni cambios en la suscripción SaaS.

## 28/12/2026 · Búsqueda y entrada a la demo

La portada y seis recorridos por idioma cubren academias de BJJ, asistencia, cuotas, varias sedes, portal del alumno y material deportivo. Cada página abre la función correspondiente del panel ficticio. El sitemap y los enlaces canónicos se limitan a las 21 páginas públicas en el dominio de producción. Cada versión tiene idioma, título, descripción, enlaces equivalentes, datos de sitio y una imagen propia para compartir. Sin cambios en cuentas, base de datos, proveedores, publicidad ni analítica. La comprobación de indexación y resultados en buscadores requiere datos posteriores a la publicación.

## 28/12/2026 · Presentación de la portada

«Ver presentación» abre una pieza de 36 segundos en español, inglés o portugués. Las pantallas, los titulares y los subtítulos siguen el idioma elegido. Las imágenes se capturaron en la demo pública de Team Atlas y no se accedió a cuentas de alumnos. Se muestran clases, asistencia manual, fichas, cuotas, el portal del alumno y el cambio de sede. Los activos [se sirven desde la propia web](ASSETS.md). El cambio no necesita migraciones ni afecta a los proveedores de pagos.

## 28/12/2026 · Comprobación del área del alumno

La migración 116 está aplicada en ambos proyectos de Supabase. Se conservan las políticas por fila, los permisos de cada entorno y los recuentos previos. La versión [f434478](https://github.com/luucabg/gymindex/commit/f4344780c32805da1e0ef165ce45590c476ff54c) pasó primero en staging con 171 pruebas unitarias, 145 de base de datos, 100 controles web y el recorrido de acceso sin sesión en Chrome. Se ajusta además la presentación de las clases para conservar las palabras de estado completas en móvil. Ver [pruebas y límites](UX_UI_AUDIT.md).

## 28/12/2026 · Revisión del área del alumno

El alta desde una invitación y la conservación solicitada desde Mi progreso usan la revisión que se muestra, `2026-12-28-r2`. La migración 116 conserva las decisiones previas y admite los clientes anteriores. Repetir una invitación usada no vuelve a crear una copia eliminada. Un reintento de un permiso activo mantiene la fecha de caducidad. Las clases canceladas se ven en la lista sin sumar asistencia ni falta. Se conservan el filtro de academia y la página a través del acceso y del cambio de idioma.

Ver [recorrido de alumno](STUDENT_ACCOUNTS.md) y [verificación de interfaz](UX_UI_AUDIT.md). Los datos usados en la prueba de vinculación y cierre son ficticios. La prueba aislada no demuestra una nueva entrega de correo real ni un inicio de sesión con Supabase Auth.

## 28/12/2026 · Gestión en 34 países

La revisión de condiciones `2026-12-28-r2` separa establecimiento de la academia, sede que prepara el permiso y derechos de consumo. Se amplían el alta y los pilotos a toda la UE, México, Colombia y Argentina, además de Reino Unido, EE. UU., Brasil y Georgia. Rusia queda fuera de la oferta y se preservan las versiones aceptadas. Véanse [alcance y fuentes por país](MARKETS_2026_12_28.md). La migración 115 es compatible con los formularios anteriores. El registro de cuotas continúa en euros. El reconocimiento facial y los cobros reales a alumnos siguen bloqueados.

## 28/12/2026 · Versión publicada para la apertura

[98923ea](https://github.com/luucabg/gymindex/commit/98923eaaf8ad9f4268baaf6294b543f8814942e2) está en [gymindex.app](https://gymindex.app/es). La misma revisión de archivos pasó primero por staging. Pasaron 165 pruebas unitarias, 141 de base de datos y 42 comprobaciones HTTP por dominio. Se comprobó en Chrome la entrada al panel interactivo y que los campos de registro y acceso se habilitan. Supabase acepta registros públicos con confirmación en producción. En staging se mantienen cerrados. No se creó una cuenta de producción ni se realizaron cobros.

La apertura cubre la asistencia manual y el registro de pagos recibidos. Siguen pendientes los requisitos de reconocimiento facial, los cobros automáticos de alumnos y la revisión de tres retenciones. Los correos de Auth conservan el diseño ya publicado. Evidencia y límites en [preparación de la entrega](RELEASE_READINESS.md).

## 28/12/2026 · Preparación de la apertura de academias

La portada lleva al panel interactivo y explica el alcance de la simulación con foto. En el panel se puede pasar lista a mano, guardar fotos privadas y registrar cuotas en efectivo o por transferencia. La suscripción de la academia a gymindex es independiente. Se presentan las conexiones de cobro de alumnos solo si están configuradas para el entorno y país. Ningún cargo real ni cambio de proveedor.

La consulta agregada de producción muestra 114 migraciones, cero eventos de pago live sin completar, cero correos pendientes con más de 30 minutos fuera del dominio de pruebas y tres bloqueos de conservación que requieren revisión. No se ha eliminado ningún dato ni silenciado el aviso. El panel de operaciones orienta sobre la revisión de los avisos previos y la obligación de conservar registros.

El reconocimiento facial sigue desactivado. No hay activación global, aprobaciones de sede, cuota ni consentimientos vigentes en producción. No se ha conectado Rekognition. La página de estado respeta la selección de sede y ofrece la vía manual. Ver los requisitos en RECOGNITION_PRODUCTION_PREPARATION.md y la evidencia en RELEASE_READINESS.md.

## 28/12/2026. Publicación de la PWA y del correo de la aplicación

La versión [7be4c2b](https://github.com/luucabg/gymindex/commit/7be4c2b864894bb6e2068f85dff2849455ff7d39) está publicada en [gymindex.app](https://gymindex.app/es/install) tras comprobarla en staging. Pasaron 42 controles públicos por dominio, además de la actualización desde v1 a v2 en un navegador con la página abierta, la caída de red y la vuelta a la pantalla de acceso. La aplicación sirve las imágenes nuevas y conserva las antiguas.

La aplicación genera las invitaciones y los avisos con el nuevo diseño. **Los seis correos que envía Supabase Auth conservan la edición anterior.** El editor dejó de responder por falta de memoria durante la revisión de staging. No se guardó ni se dio por verificada la nueva edición de Auth. La activación en los dos proyectos y la entrega de prueba siguen pendientes. Véase [correo](EMAIL_OPERATIONS.md).

## 28/12/2026. Revisión de instalación y correos

Se ha reproducido y corregido la oferta de instalación de Android al consultar la guía de otro dispositivo, junto con la falta de respuesta al cancelar. El arranque del servicio se recupera tras una interrupción de red. Solo se consulta la caché pública de la versión activa. La pantalla de reintento conserva el idioma y avisa cuando vuelve la red. Gymindex sigue necesitando conexión para consultar y guardar datos.

Validación local de [PWA](PWA.md) y [correo](EMAIL_OPERATIONS.md) en la [auditoría](UX_UI_AUDIT.md). La entrega de los mensajes alojados y la aplicación en los dominios se comprueban por separado. Sin migraciones ni cambios en la contratación.

## 28/12/2026. Web, base de datos y correos publicados

Se desplegó la revisión en staging y se verificó con una academia ficticia antes de publicar en [gymindex.app](https://gymindex.app/es). Vercel sirve en producción la revisión [6838039](https://github.com/luucabg/gymindex/commit/683803923ac3d51d1b110bf7b21cf31c630db5a8). La compilación verificó configuración, 163 pruebas unitarias, 141 de base de datos, tipos y ESLint. Pasaron 28 comprobaciones públicas por dominio, incluidas las versiones legales anteriores y los recursos de correo. La página de países distingue entre información y disponibilidad. La contratación en Rusia sigue cerrada.

Ambas bases tienen las 114 versiones del repositorio. La migración preservó organizaciones, aceptaciones anteriores y permisos propios de cada instalación. Se verificaron copias del esquema afectado y las plantillas. El procedimiento y los límites constan en la [entrega](HANDOFF_LATEST.md).

La corrección de las cuotas saldadas se comprobó en staging con una sesión real de Auth y datos ficticios. El informe y el resumen coinciden en el importe cobrado. Se verificaron el CSV, la asistencia guardada, la ficha en la lista, la restricción del panel de plataforma y las vistas estrechas. Se guardaron y se volvieron a leer los seis cuerpos de correo de Auth en cada entorno. La invitación y la recuperación de staging llegaron al buzón autorizado. No se enviaron pruebas desde producción.

Se mantiene la alerta de conciliación de Sandbox documentada abajo, con los mismos 72 eventos agotados tras desplegar. La comprobación de producción dio cero eventos agotados, en proceso o pendientes y cero respuestas de esa alerta en los 30 minutos revisados. No se realizaron cargos ni se modificaron contratos. Quedan la validación del resto de perfiles y de los cuatro correos sin envío real, y el análisis del histórico de Sandbox.

## 28/12/2026. Supabase de pruebas

Se confirmó la conexión al proyecto autorizado `gymindex-staging` en Frankfurt. El servicio de autenticación responde y admite correo con confirmación. Las altas públicas están desactivadas. El acceso al panel de Supabase y la sesión de un usuario de Gymindex son independientes.

Coinciden 113 identificadores de migración con la carpeta local. La página de registro de staging aún utiliza las condiciones del 31/10/2026. La base admite esa versión y carece de los cambios del 28/12/2026. Mantener el orden de despliegue de la migración `202612280114_regional_legal_terms.sql` y los formularios indicado en la [entrega](HANDOFF_LATEST.md).

La comprobación de integridad no detectó incidencias en las relaciones revisadas de alumnos, clases, asistencia, pagos y existencias. La conciliación de pruebas requiere intervención. En seis horas, las 72 respuestas de facturación fueron HTTP 503 con `events_require_attention`. Hay 65 eventos fallidos de Square y siete de Stripe, todos de Sandbox. Cuatro contratos de Square mantienen pendiente la sincronización de la baja desde el 08/11. El [diagnóstico](HANDOFF_LATEST.md) distingue los eventos históricos de la situación de cada contrato.

Se comprobó con una cuenta ficticia de Auth el acceso a la academia, la reanudación del alta, la ficha del alumno, la asistencia, la foto privada en R2, los cobros manuales, el informe y la reserva de material. Se verificó la retirada de la foto en la aplicación y el estado de limpieza en Supabase. Se corrigió en local la posibilidad de abrir el formulario de registro con una cuota ya saldada. La versión alojada conserva el formulario anterior.

La cuenta de academia recibió 404 en el área de plataforma. Quedan la prueba positiva del perfil de operador y el contraste de permisos con instructor y alumno vinculado. El usuario de prueba se confirmó en el panel de Auth, por lo que no se comprobó la entrega de correo. Las cinco ilustraciones nuevas de correo todavía no están publicadas en staging.

## 28/12/2026. Alineación de la interfaz

Se conservan el diseño y la navegación de los paneles. Se han ajustado las cabeceras, los campos y sus acciones, los indicadores de estado y las tablas en pantallas estrechas. La demo pública permite leer alumnos y cuotas dentro del panel. Una invitación de alumno mal formada muestra el aviso traducido aunque el entorno carezca de configuración de Auth.

La [auditoría de interfaz](UX_UI_AUDIT.md) distingue las pruebas públicas de la revisión privada con datos ficticios. El despliegue sigue pendiente de verificar configuración, copia y sesiones privadas en un entorno aislado.

## 28/12/2026. Rediseño local de correos

Las invitaciones, códigos, bajas, avisos de prueba y suscripción y los seis mensajes de acceso comparten diseño. Se pueden consultar 23 ejemplos en tres idiomas con la [galería de correo](EMAIL_OPERATIONS.md). La web local sirve las seis imágenes verificadas. No se han enviado correos ni cambiado la configuración alojada. Quedan pendientes la prueba de Auth, los buzones de prueba y la validación de configuración y copia previa a publicación.

## 28/12/2026. Documentación legal internacional en local

La [revisión por mercado](LEGAL_REVIEW_2026-12-28.md) cubre España, Brasil, Georgia y Rusia. Las notas públicas se leen en la lengua de cada país. El alta de pilotos incluye Georgia. Rusia dispone de información sin oferta comercial. La creación de organizaciones y pilotos declarados en Rusia queda cerrada en la aplicación y en la migración local. El flujo de nueva suscripción comprueba el país de la organización antes de contactar con Stripe.

La versión contractual de 28/12/2026 distingue la aceptación del alumno, la cuenta profesional y la representación de la academia. Se conservan las versiones anteriores. El correo de desistimiento es una ayuda para redactar la declaración. La presentación directa con acuse, los avisos de renovación cuando procedan y las traducciones contractuales locales requieren validación antes de ampliar el mercado de consumo.

Faltan revisión jurídica por mercado, verificación de proveedores, prueba de Auth local y validación de copia y configuración antes de desplegar. No se han aplicado migraciones a servicios alojados ni se han habilitado pagos o biometría.

## 28/12/2026. Revisión funcional en local

La lista muestra el grado de la disciplina de la clase. Conserva los borradores al cambiar la visibilidad de las bajas y pide revisar o descartar las marcas ocultas antes de guardar. La lectura por lotes permite incluir alumnos de baja en una sede con 500 activos. El historial excluye sesiones futuras y conserva la sede y la búsqueda al volver.

Desde el resumen se puede abrir el informe del mes seleccionado y la pestaña de pagos recibidos. Los registros manuales usan el día de la sede. El CSV comprueba el total de pagos antes de descargarse. La importación de fichas admite líneas iniciales vacías y conserva la numeración de las filas. Los enlaces de confirmación incompletos permiten volver al acceso incluso sin Supabase configurado.

Cambios locales sobre `1fea4de`, sin migraciones ni cambios de dependencias. Quedan pendientes las pruebas con Supabase local, la comprobación de la configuración de despliegue y la copia de producción. [Verificación y límites](HANDOFF_LATEST.md).

## 09/12/2026. Presentación comercial de la portada

«Ver presentación» selecciona una pieza de 32,5 segundos en español de España, inglés internacional o portugués de Brasil. Las grabaciones muestran el registro de asistencia, los pagos y cuotas pendientes y el historial de ascensos con datos ficticios. El segmento de asistencia por foto lleva la indicación de piloto y demostración simulada.

El reproductor carga el MP4 de 1080p, el cartel y los subtítulos al abrirse. Cloudflare sirve las copias web de entre 6,9 y 7,1 MB en la versión `80e1ce76-ee55-46c9-bdd4-e154a579ba41`. La presentación anterior se conserva en sus rutas originales y en una copia comprobada. [Revisión de la interfaz](UX_UI_AUDIT.md).

## 30/11/2026. Diploma de graduación

La ficha ofrece la confirmación de la academia junto al nivel actual. Al confirmar el profesor, se puede descargar un diploma A4 del nivel, con la academia, la sede y la fecha del ascenso. El alumno vinculado encuentra la misma opción en su historial personal. Está disponible en gymindex.app. [Pruebas, versión y alcance](RELEASE_READINESS.md).

El diploma dibuja un cinturón más ancho. En BJJ, la banda de graduación muestra una raya blanca por cada grado, de derecha a izquierda. El negro lleva banda roja y los rangos coral y rojo se representan con sus propios colores.

## 29/11/2026. Último ascenso de BJJ y registro del 10.º grado

«Siguiente grado» termina en el 9.º. El 10.º se registra manualmente al dar de alta al alumno o al editar su nivel. La federación acreditadora queda en la ficha y en el historial deportivo, con los permisos existentes. Los grados registrados antes de esta entrega conservan su valor. [Pruebas y publicación](RELEASE_READINESS.md).

## 18/11/2026. Renovación de Square y aceptación en iPhone

El titular completó la primera lista tras perder la conexión, abrió staging desde el icono instalado y probó el pago, cambio de tarjeta y baja en Square Sandbox. Se corrigió la conciliación de una suscripción distinta cuya renovación de noviembre en Dublín quedó fechada un día antes en Square. Los avisos repetidos y tardíos conservaron un pago de renovación. [Evidencia y alcance](RELEASE_READINESS.md).

## 18/11/2026. Vídeo, demo por foto y alta hasta la primera clase

La portada abre el vídeo de presentación o la simulación con foto de ejemplo desde dos acciones distintas. La simulación conserva la etiqueta de piloto y usa datos ficticios. En móvil se anima la disciplina seleccionada y se descargan otras al elegirlas. La animación se detiene mientras se ve el vídeo o cuando sale de pantalla.

El alta permite abrir el panel al guardar la primera sede. El horario semanal es opcional y se puede retomar desde Clases. En una academia nueva, el Resumen da acceso directo al primer alumno, la importación y la primera clase. [Pruebas, versiones y entornos](RELEASE_READINESS.md).

## 18/11/2026. Primera lista, selección de clase y fotos pendientes

Las marcas de una lista se conservan al volver o recargar en la misma pestaña. El borrador pertenece al usuario, academia y clase. Se elimina al confirmar la asistencia, descartarlo o cerrar sesión desde la academia. Si otro entrenador ha guardado, se muestran las marcas pendientes para que el usuario las revise antes de confirmar.

En Hoy se elige la clase cuando hay varias en curso o, si no hay ninguna en curso, varias listas pendientes. El filtro de nombre solo se aplica al buscador de clases. Se conserva la sede al cambiar de pestaña o volver de una clase. La compilación usa Next.js 16.4.6. [Preparación del piloto](RELEASE_READINESS.md).

## 14/11/2026. Puntos en el contorno de la portada

El ratón desplaza un poco más los puntos cercanos. Algunos puntos del borde salen de la silueta y vuelven al apartarlo. [Verificación de la entrega](RELEASE_READINESS.md).

## 14/11/2026. Ajuste de puntos y volumen de la demo

Al pasar el ratón, los puntos más cercanos giran ligeramente alrededor del cursor y recuperan su posición al apartarlo. Los MP4 `gymindex-intro-v3` incorporan una mezcla con 12 dB menos en español, inglés y portugués. [Verificación de la entrega](RELEASE_READINESS.md).

## 14/11/2026. Portada de puntos y campaña de asistencia

La portada muestra once disciplinas en movimiento y los puntos se apartan al pasar el ratón. Los archivos de animación se sirven desde Cloudflare. Los cinco anuncios de `Gymindex - Anuncios Meta - Asistencia por foto` muestran la confirmación de la lista de ejemplo y están disponibles en español, inglés y portugués. [Diseño](PUBLIC_SITE_DESIGN.md), [verificación de interfaz](UX_UI_AUDIT.md) y [estado publicado](RELEASE_READINESS.md).

## 14/11/2026. Alojamiento de la introducción y segunda tanda de anuncios

Los tres vídeos de portada, sus pósteres y los subtítulos se sirven desde Cloudflare mediante peticiones directas tras abrir el reproductor. El código de la web usa este alojamiento y los archivos salen de la carpeta pública de Next.js. El estado de cada entorno consta en [RELEASE_READINESS](RELEASE_READINESS.md). En el Escritorio, `Gymindex - Anuncios Meta - Campana 02` contiene cinco piezas nuevas en español, inglés y portugués, con enlaces a los registros de cada idioma.

## 14/11/2026. Vídeo de introducción y anuncios

«Ver demo de asistencia» abre una introducción de 17,5 segundos en el idioma de la portada. Muestra la aplicación con una academia ficticia y distingue la simulación de asistencia por foto. Desde el diálogo se puede abrir la demo interactiva. El vídeo se solicita al abrirlo. [Diseño](PUBLIC_SITE_DESIGN.md), [pruebas de interfaz](UX_UI_AUDIT.md) y [estado publicado](RELEASE_READINESS.md).

## 14/11/2026. Portada, contacto y demostración de asistencia

Las once disciplinas se eligen al pie de la primera pantalla. La ilustración se puede pausar. El bloque de asistencia muestra la toma, el barrido y la revisión sobre la foto ficticia. «Consultar disponibilidad» muestra el correo y permite copiarlo o abrir Gmail. [Dirección de diseño](PUBLIC_SITE_DESIGN.md) y [pruebas de interfaz](UX_UI_AUDIT.md). El estado publicado se registra en [Preparación del piloto](RELEASE_READINESS.md).

## 13/11/2026. Primera pantalla completa y vista de academia

La cabecera y el inicio ocupan la primera pantalla. Las disciplinas aparecen justo después. La demo de asistencia se inicia desde la portada o desde la foto y muestra la toma, la aparición de los marcos y la revisión. El panel público reúne los apartados de gestión y una muestra del portal del alumno, con registros de ejemplo en memoria. [Dirección de diseño](PUBLIC_SITE_DESIGN.md) y [pruebas de interfaz](UX_UI_AUDIT.md).

## 13/11/2026. Portada y demostración de asistencia

Portada centrada con titular reducido e icono sin fondo que identifica la demo de reconocimiento. La prueba sin tarjeta y el precio de la primera sede se ven antes de la demo de asistencia. La demo recupera la foto de grupo ficticia y abre la revisión con un clic. El panel de Team Atlas y la lista centrada de disciplinas aparecen más abajo. Los precios describen las funciones disponibles y la demostración funciona en memoria. El piloto conserva sus requisitos de habilitación. Sin migración, nuevas dependencias ni cambios de precios. [Diseño](PUBLIC_SITE_DESIGN.md) y [pruebas de interfaz](UX_UI_AUDIT.md).

## 12/11/2026. Pausa de mensualidades publicada

El propietario y el administrador pueden pausar o reanudar una mensualidad manual desde «Cuota y acceso». La fecha se muestra antes de guardar. Se conservan las cuotas emitidas y el acceso pagado. Desde Cobros, el nombre del alumno lleva a esa sección. Se acortaron los textos repetidos de los recorridos habituales en español, inglés y portugués. [Reglas de cobro](BILLING_V3.md) y [evidencia de publicación](RELEASE_READINESS.md).

## 10/11/2026. Asistencia por foto V2 publicada

El nuevo encargo de producto prioriza asistencia, revisión de cuotas y la pantalla Hoy. La portada separa la demostración ficticia del piloto de reconocimiento. La lista manual se guarda en una operación con control de versiones. Las fotos de perfil y de clase ordinarias quedan fuera del análisis. El piloto real sigue bloqueado a la espera de revisar privacidad, captura controlada y verificación externa. La oferta pública vigente y los contratos anteriores se gestionan por separado.

El commit `3824196` está publicado en gymindex.app y staging con las migraciones 108 a 110. Se aprobaron nueve recorridos públicos en producción y se guardó una lista ficticia en WebKit a 320 px en staging. La auditoría, los criterios y los bloqueos están en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md). La versión y la evidencia alojada constan en [Preparación del piloto](RELEASE_READINESS.md).

## 09/11/2026. Portada, aviso legal y deportes

La portada prioriza prueba y demo. El acceso personal está en la navegación. El Aviso legal vigente conserva los datos identificativos aprobados del prestador y el acceso directo desde el pie. Configuración permite cambiar los deportes cuando no existen dependencias activas y conserva las clases pasadas. Consultar RELEASE_READINESS para versión, pruebas y publicación. La migración 107 es aditiva. Stripe SaaS activo, con nuevos ensayos en Sandbox de Stripe y Square. Square real y biometría siguen pendientes de la habilitación de cada sede.

Publicado y comprobado en gymindex.app y staging. En las comprobaciones de los documentos de staging solo aparecen datos ficticios. Navegación pública, inscripción local con correo, PWA y modificación de deportes en staging completadas con la cobertura registrada en RELEASE_READINESS.

## 08/11/2026. Portada orientada al primer uso

Registro gratuito visible, precio posterior sin tarjeta, demo en primer plano y acceso de alumno separado. Se corrigen Escape en WebKit y etiquetas pegadas de demo a 320 px. Precio e idiomas conservados. Metadatos de la portada habilitados solo en producción principal; las rutas privadas siguen noindex. 56 recorridos públicos y seis públicos de PWA aprobados; 142 unitarias, 134 DB, tipos, lint y build aprobados, con compilación de nuevo tras el ajuste final. Publicado y comprobado en producción y staging, con CI, puertas propias y alias del mismo commit aprobados. Estado por recorrido, evidencia y límites en RELEASE_READINESS, sección Portada, entrada y PWA pública. Sin migración ni activaciones nuevas.

Cierre: 4888e214b22276fddb83cf5451efdb2539fba4b7 publicado; catorce recorridos públicos nuevos aprobados por dominio y prueba táctil WebKit en producción. Sin envíos de formularios ni cobros. Versión, despliegues, evidencia y límites en RELEASE_READINESS.


## 08/11/2026. Mensualidad individual

Leer primero RELEASE_READINESS, sección Precio mensual individual. Implementados precio especial por contrato desde la próxima renovación, duración opcional, último mes proporcional, revisión antes de confirmar, historial y anulación. Plan general, matrícula, deuda y períodos anteriores conservados. Migraciones 105 y 106 aplicadas en staging y producción con copia previa y 24 tablas conservadas en la migración principal. Código publicado y comprobado en ambos dominios, con versión, CI y alias en RELEASE_READINESS.

142 unitarias, 134 DB, tipos, lint y build aprobados. Tres recorridos completos de interfaz con Auth aislado de staging en escritorio, WebKit y 320 px. Square Sandbox ES/IE programa el cambio, conserva la factura de 75 EUR, recupera una respuesta perdida y permite anular la acción propia; pruebas cerradas. La próxima renovación no ha transcurrido. Square real y biometría siguen cerrados. La variante de Auth local no se ejecutó por Docker; no confundir con las pruebas de Auth alojado que sí se ejecutaron.

Cierre de publicación: ceed77c61f008cf5412dd0923c1cb7291a195ebb, CI 42508389175 aprobada. Producción dpl_3yzmt3i13WP1GsGmubW4UtoQE7sE y staging dpl_CCwRvHg9vWPnC6FppVrmmePZ5euR, ambos READY, puerta propia del mismo commit aprobada y alias comprobados. Once controles HTTP y esquema 106 verificados; cinco funciones de precios/pagador coinciden entre bases. Producción sin atención operativa y sin cambios de precio pendientes de revisión. Square real y biometría siguen cerrados.

Prueba adicional en staging publicado: WebKit móvil completó desde la web el cambio de 75 a 50 EUR, consulta del pagador y anulación a 75 EUR en 21,2 segundos. Lectura independiente de Square confirma la misma suscripción, ancla original y retirada de su acción. Quinta suscripción sintética de aceptación cerrada. Dos repeticiones adicionales de la interfaz local en WebKit aprobadas. El servidor local de QA se ha detenido. La renovación futura no ha transcurrido; los límites de iPhone físico y Auth local se conservan.

## 08/11/2026. Corrección de avisos repetidos de staging

Migración 104 aplicada en ambos entornos, con copia de funciones y veintiuna tablas conservadas por comprobación transaccional. La revisión de conservación se calcula sobre todas las cuentas retenidas, de modo que cambiar de lote no anuncia una recuperación falsa. El aviso explica Conservación de datos y mantiene ese contexto al recuperarse.

Regresión con 51 academias ficticias observada roja y después aprobada. Puerta completa: 134 unitarias, 132 DB, tipos, lint y build aprobados. Aviso corregido entregado por el monitor de staging y localizado en Gmail. Las cuentas que necesitan revisión siguen retenidas por seguridad; no se han borrado ni se han silenciado las alertas. Cobros deportivos reales y biometría conservan sus controles cerrados. Código 27d28d6 publicado en ambos dominios, con CI 42495712265, puertas propias y alias comprobados. Matriz y observaciones en RELEASE_READINESS.

## 04/11/2026. Cuotas pagadas antes de incorporar una academia

Estado vigente y evidencia en el primer bloque de RELEASE_READINESS. Registro individual de período anterior junto al CSV existente. Conserva acceso sin nuevo ingreso y sitúa la cuota nueva después del período cubierto. La matrícula sigue siendo una decisión expresa. Square mensual admite guardar tarjeta con fecha futura; los caminos de cobro inmediato esperan al inicio.

Migración 103 en ambas bases, sin cambiar registros existentes de veinte tablas comprobadas. 134 unitarias y 131 DB aprobadas; tipos, lint, build y catorce recorridos locales aprobados. Square Sandbox ES/IE: PENDING sin facturas, fecha y zona correctas, cancelación del ensayo registrada. dee33f1 publicado en ambos dominios con CI 41880281607, puertas y alias verificados. Cuatro recorridos de ficha/pagador comprobados en staging publicado. No activa Square real ni biometría, no mueve cuotas actuales ni cambia Stripe SaaS.

## 01/11/2026. Optimización del consumo de Vercel

Retiradas 164 versiones antiguas mediante borrado recuperable, manteniendo las
tres últimas READY de cada proyecto y todos los alias activos. Retención de
siete días aplicada a producción y staging. Comprobación posterior: dominios
intactos y respuestas 200. Se conservan otras 21 versiones antiguas con alias.

AcademyLink evita precargas privadas automáticas y el worker público de PDF.js
se genera estático. La comparación local pasa de ocho/cuatro precargas iniciales
a cero, en escritorio/móvil. Puerta completa aprobada: 133 unitarias, 128 DB,
tipos, lint y build. PWA: 38 aprobadas y una omitida. Otros 36 recorridos privados
Chrome/WebKit a 320 px aprobados. 0765be8 publicado en ambos dominios, con CI
41327947739 y puertas propias aprobadas. Doce recorridos públicos posteriores
aprobados; PDF confirmado PRERENDER y HIT, con bytes idénticos en ambos dominios.
Mediciones, pruebas y límites en RELEASE_READINESS. No se afirma una reducción
medida en GB facturados ni capacidad concurrente. Sin migración ni activaciones.

## 01/11/2026. Vercel y apertura preparada, sin activación

Sesión CLI de Vercel caducada, renovada con la herramienta oficial sin crear
otra credencial ni cambiar permisos. Las consultas posteriores comprueban los
dos proyectos y sus alias actuales. Se añade renovación controlada al helper
operativo y se separan preparación técnica, autorización y requisitos humanos
en los informes Square y facial. Puerta aprobada con 133 unitarias, 128 DB,
tipos, lint y build. Treinta y dos recorridos Chrome/WebKit sobre servidor
compilado aprobados. 8f9c3a0 publicado en ambos dominios, CI 41321145590 y puertas
propias aprobadas. Doce recorridos públicos posteriores aprobados. El guion de
sustitución completa de documentos de staging tuvo un aviso nativo WebKit;
la navegación con enlaces reales pasa, sin declararlo una corrección del motor.
Evidencia y límites en RELEASE_READINESS.

Mislata no tiene entidad cobradora asignada ni documento facial publicado en la
consulta acotada. El propietario no dispone aún de sus datos de responsable,
dirección y correo. Se conservan pendientes, sin inventar datos ni firmas.
La configuración candidata AWS pasa la preparación técnica y la colección sigue
vacía. Credenciales de producción sin instalar, cupo sin abrir y ambos motores
de uso real cerrados. Sin migración, cobros, análisis ni cambios en Aimos.

## 01/11/2026. Simplificación de operación móvil y PWA

6a0b43d publicado en ambos dominios. CI 41285846511 y puertas propias
aprobadas: 129 unitarias, 128 DB, tipos, lint y build.
PWA: 32 casos aprobados y uno omitido por teclado táctil en escritorio. Pasada
general de 112 casos: 109 aprobados y tres fallos del arnés corregidos. Treinta
casos finales sobre compilación actual aprobados, incluidos los anteriores.
Doce comprobaciones públicas posteriores aprobadas. Versión, artefactos y
límites de comprobación en RELEASE_READINESS.

Se despeja la cabecera, se facilita el acceso a cuenta desde el menú móvil y
se concentra la foto de clase en elegir, guardar y revisar asistencia. Se
conservan las opciones anteriores y los controles de privacidad y permisos.
Los avisos llevan directamente a la foto sin repetirse dentro de Fotos. La
instalación prioriza el dispositivo utilizado y conserva el regreso a la tarea.
ES/EN/PT, dependencias y marca conservados. No hay migración ni nuevas llamadas
a proveedores. Square deportivo real y reconocimiento de producción siguen
con los límites de activación anteriores. La comprobación física en iPhone y
la validación de comprensión con entrenador siguen pendientes.

## 01/11/2026. Revisión operativa publicada

457d4c2 publicado en ambos dominios. CI 41279511458 y puertas propias aprobadas.
Doce controles públicos móviles posteriores aprobados; ejecutor facial de
producción autenticado devuelve recognition_disabled, sin procesar fotos.

Sesenta recorridos completos aprobados sobre compilación de producción local,
con Chrome y WebKit a 320 px. Incluyen alumnos, dos academias, clases, cuotas
manuales, inventario, fotos, firma remota y retirada. Puerta de 129 unitarias,
128 DB, tipos, lint y build aprobada. Sin migración nueva.

Corregido un estado Square que pedía volver a asignar una sede ya asignada
cuando los cobros estaban desactivados. Conserva el bloqueo financiero. El
arnés ahora usa el servidor compilado, una fecha real para exportar pagos y
restaura los precios simulados entre casos. Las suscripciones de prueba
externas llevan origen local, también comprobado en la factura.

Se contrastaron 72 avisos de staging con Stripe y sus operaciones exclusivas
locales. Clasificados por el mecanismo existente, conservando su auditoría,
sin cambiar cobros. La consulta posterior no muestra pendientes en ese ámbito.
26 recorridos de SaaS aprobados sobre servidor compilado, con ampliaciones en
Stripe Sandbox externo, y cuatro de configuración de cuotas con metadatos
Square simulados. Se comprueba el origen local en las suscripciones y facturas.
Square Production y biometría conservan sus controles cerrados. Publicación,
resultados finales de pagos y límites efectivos en RELEASE_READINESS.

## 01/11/2026. Preparación facial sin exigir firmas anticipadas

f069614 publicado en gymindex.app y staging.gymindex.app. CI 41272382277 y puertas propias del mismo SHA aprobadas.
Se conserva la migración 102. Doce controles públicos móviles posteriores aprobados.
El propietario confirma que los permisos individuales de Mislata se firmarán
después. Preparar documentos y recoger firmas no requiere habilitar AWS; crear
referencias o analizar fotos sí mantiene los controles de sede, permiso y cupo.
No se generan firmas ni se trasladan las del ensayo privado a otra academia.

AWS de producción preparado y autorizado solo para Mislata: usuario sin consola,
clave local ignorada, STS correcto, colección vacía y acceso a staging y otra sede
denegado. Exclusión de uso para mejora observada en Organizations. La clave no
está en Vercel. Publicación y consumo siguen separados. El auditor nuevo de solo
lectura distingue la configuración candidata de los requisitos de uso pendientes.

Ensayo privado cerrado: seis referencias eliminadas, cero vectores AWS, siete
objetos borrados y catorce claves R2 ausentes. Ocho asistencias de prueba retiradas.
Los diez justificantes mantienen huellas y fechas, con su archivo acordado.
Solo se alteró el ámbito privado de staging. Mislata conserva sus quince fichas.

Square sigue cerrado en producción. Retorno Production guardado. Las lecturas
actuales de ES/IE confirman tres pagos de ensayo anteriores y bajas sin renovación,
sin repetir cargos. El secreto Production existente ya está copiado al archivo
local ignorado autorizado, con cifrado independiente y contexto exacto. Siguen
pendientes el webhook Production, vendedor habilitado y apertura autorizada.
Esto no bloquea publicar el código preparado. Estado por recorrido y límites
en RELEASE_READINESS.md.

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

## 31/10/2026. Invitación en el alta y asistencias personales

Alta con correo opcional y botón Guardar y enviar invitación. La ficha y la
invitación se guardan en una transacción. Repetir una respuesta perdida reutiliza
el alumno y el correo preparado. El acceso personal mantiene la comprobación de
mayoría de edad y la aceptación por el destinatario con su correo verificado.

Mis asistencias consulta únicamente las fichas propias vinculadas. Incluye
academia, sede, clase, fecha local, presencia o ausencia registrada, filtro y
paginación. Desvincular retira el acceso a esas asistencias; el archivo personal
de cinturones mantiene su comportamiento independiente. Soy alumno se presenta
con un control visible y táctil en login y registro. ES/EN/PT conservados.

24 recorridos de regresión aprobados, seis repeticiones de recuperación y dos
comprobaciones finales entre academias. Puerta completa aprobada con 120 unitarias,
126 pruebas de base de datos, tipos, lint y build. Migración 101 en ambos entornos,
con diecinueve grupos comparados sin cambios. 5865ecd publicado en gymindex.app
con CI 41242721211 y puerta propia aprobadas. Doce comprobaciones públicas
ES/EN/PT en Chrome y WebKit a 320 px aprobadas. Staging publicado con su propia
puerta aprobada. Dos recorridos privados alojados, Chrome y WebKit móvil, pasan
alta con invitación, una cuenta en dos academias de responsables distintos,
asistencias, filtro y desvinculación. Las fichas y clases ficticias se retiraron,
sus áreas personales se cerraron y se vaciaron los mensajes de prueba.
La entrega del correo de esta funcionalidad se probó con transporte local;
el recorrido alojado usa invitaciones ficticias y no acredita recepción externa.
La prueba física de esta entrega en iPhone sigue pendiente. Estado en RELEASE_READINESS.

## 30/10/2026. Gestión de alumnos y contacto de sede

Implementados grados al dar de alta, borrado con nombre de confirmación, retirada
y recuperación de deportes, persona encargada opcional por sede y ordenación
desde las cabeceras de escritorio. En móvil se usa un selector. Orden y filtros
se conservan al volver de una ficha. Buscar ya no recarga el documento ni pierde
el borrador. Se han retirado párrafos repetidos y comprobado los límites de BJJ.

El borrado conserva el historial personal independiente y bloquea la pérdida de
cuotas, ventas, saldos o permisos firmados. Quitar un deporte conserva ascensos y
asistencias y no modifica su cuota. Persona encargada no otorga permisos ni
representación legal. No se han cambiado precios ni integraciones.

26 recorridos de Chrome/WebKit local y cuatro comprobaciones finales aprobados,
con datos ficticios, ES/EN/PT y vistas 320/390 px. Migración 100 aplicada en
staging: trece grupos de registros comparados sin cambios, incluidas concesiones
gratuitas. Puerta completa aprobada: 120 unitarias, 124 de base de datos, tipos,
lint y build. Migración 100 aplicada también en producción con la misma
comparación sin cambios. Runtime 12a6d15 publicado en gymindex.app y staging,
con CI 40994799377 y puertas propias del mismo commit aprobadas. Recorrido
alojado completo aprobado en Chrome y WebKit móvil con cuenta ficticia:
alta con dos grados, retirada y recuperación, ordenación, borrado y contacto.
Altas de prueba eliminadas y contacto restaurado. Login público de producción
responde 200. No se han usado cuentas de clientes ni activado pagos o biometría.
Safari/PWA físico y borrado físico R2 de una foto de esta función no se repiten
en esta entrega. Estado por entorno en RELEASE_READINESS.

## 30/10/2026. Reinicio autorizado y gratuidad permanente

Reiniciado en producción el equipo indicado por el propietario: equipo, dos sedes,
60 clases y sus archivos retirados. Comprobación posterior de 55 tablas con
organization_id sin filas del equipo y seis claves R2 ausentes. Cuenta, correo
confirmado y contraseña conservados. Las demás academias permanecen intactas.
La copia temporal de reversión se elimina tras verificar el resultado.

La gratuidad se vincula a la identidad conservada mediante una tabla privada de
concesiones del operador. Al crear su propio equipo obtiene acceso sin caducidad,
sin tarjeta ni contratación Stripe. No concede acceso a equipos ajenos ni activa
biometría o cobros deportivos. Migración 99 aplicada en ambos entornos. Versión
58eead3 publicada en gymindex.app con CI y puerta del mismo commit aprobadas.
Staging está terminando su publicación. Evidencia y límites en RELEASE_READINESS.

Puerta local completa aprobada: 120 pruebas unitarias, 119 de base de datos,
tipos, lint y compilación. Seis recorridos reales de Auth local en Chrome y
WebKit móvil, ES/EN/PT, comprueban acceso sin vencimiento y ausencia de checkout.
No se ha entrado en la cuenta del cliente ni creado un equipo en su nombre.

## 29/10/2026. Lote facial alojado aceptado por el propietario

Contraste de la confirmación del iPhone con la base: cinco coincidencias correctas,
tres desconocidos asignados, ocho presentes y una referencia ausente, sin
duplicados. Un trabajo real Rekognition en un intento y cupo agotado tras nueve
operaciones. No repetir el lote ni rellenar cupos. Evidencia en RELEASE_READINESS.
Pendientes cierre y borrado físico, configuración controlada de biometría en
producción y validación de privacidad para uso habitual. Square real cerrado;
Stripe SaaS conserva cobros y transferencias activos, con verificación actual
no expuesta por la API. Este resultado no declara el conjunto terminado.

## 29/10/2026. Lote privado preparado para comparar fotografías

Nueve firmas adultas vigentes comprobadas, incluida la renovación tras corregir
un nacimiento. Seis retratos subidos por el propietario de staging y referencias
reales preparadas en AWS Frankfurt. Segunda foto guardada en una clase aislada;
comparación y asistencias sin ejecutar. Tres personas con permiso quedan sin
referencia para probar desconocidos. Cupo de nueve operaciones y archivos hasta
el 01/11 a las 21:15, Madrid. Producción facial cerrada. Diecinueve pruebas
dirigidas aprobadas; vistas 390/320 px sin desbordamiento y salud sin incidencias.
Sin cambios de runtime, migraciones ni cobros. Detalle, límites de identificación
y siguientes pasos en RELEASE_READINESS y PILOT_IPHONE. No repetir indexaciones.

## 29/10/2026. Firma por correo sin sustituir permisos del piloto

Anexo de modalidad separado de las condiciones biométricas, con aprobación
auditada por propietario o administrador. Conserva los permisos y justificantes
anteriores; las futuras solicitudes guardan el anexo exacto en su copia. Un cambio
de condiciones principal sigue requiriendo nuevas firmas. No activa reconocimiento.
Migración 98 y pruebas de esta entrega en RELEASE_READINESS. Publicación y comprobación alojada completadas según la evidencia siguiente.

Publicado fadd978 en producción y staging con CI y puertas propias
aprobadas. Correo real de prueba y recorrido móvil con firma ficticia comprobados.
Anexo habilitado en el piloto: nueve firmas originales y texto base intactos.
Una ficha figura como menor, fuera del piloto adulto; no se han procesado fotos.
La prueba física en iPhone sigue pendiente. Evidencia, versiones y límites en
RELEASE_READINESS, sección de firma por correo del 29/10/2026.

## 29/10/2026. Firma dibujada rechazada y entrada del alumno

Corregido el rechazo de firmas válidas por su tamaño. Límite acotado y compresión
PNG sin pérdida compartidos por firma presencial y remota. Migración 97 aplicada
con copia en staging y producción; firmas anteriores, solicitudes y permisos
intactos. Interfaz: responsable editable rellenado, correo más directo, ajustes
móviles, menos instrucciones en foto y acceso Academia/Alumno en login y registro.
117 unitarias, 116 DB y puerta completa aprobadas. 29 casos de navegador distintos
aprobados y una omisión de cámara WebKit. 3c3c2d8 publicado en ambos dominios;
CI 40884249744 y puertas propias aprobadas. Firma, PDF y retirada sintéticos
verificados en staging con WebKit a 320 px; acceso Alumno público comprobado.
Detalle, versiones, evidencia y bloqueos vigentes en RELEASE_READINESS.

## 29/10/2026. Revisión facial y móvil

Corregidos en local dos defectos reproducidos: confirmación de asistencia sin
haber cargado la foto y límite de candidatos del historial sin paginación.
Vista cercana de cada cara reutilizando la misma imagen, enlace directo sin
el editor de documentos y errores de revisión con una acción clara, en ES/EN/PT.
40 casos móviles distintos, 32 PWA, una cámara sintética y dos carreras reales
de PostgreSQL aprobados. Puerta de 116 unitarias, 115 DB, tipos, lint y build
aprobada; seis recorridos repetidos con build también aprobados.

Versión c9661de publicada y comprobada en producción y staging, CI 40794987410
y las dos puertas propias aprobadas. WebKit alojado con Auth/R2 reales: imagen lisa, dos vistas de
caras sintéticas, recuperación de búsqueda y dos asistencias sin duplicados.
Archivo borrado y fixture cerrado, sin AWS. Sin migración nueva.
Doce controles públicos móviles y PWA aprobados en ambos dominios. Salud posterior
sin pendientes ni fallos. No se prueban datos reales ni una sesión privada de producción.
Estado por recorrido y fallos conservados en RELEASE_READINESS; evidencias
en .local/facial-review-20261029. No se procesan las fotos de participantes, no
se sustituyen sus firmas y no se habilitan biometría ni cuotas deportivas reales.
Square ha respondido, sin resolver el error del simulador STORE; se conserva
el bloqueo de validación externa, no se realiza su sugerencia de cargo real.

## 28/10/2026. Revisión amplia de fiabilidad

748e3e1 corrige dos defectos confirmados: una segunda petición de cambio de
tarjeta podía reutilizar una operación ya terminada; una verificación caducada
dejaba al pagador sin acceso visible a pedir otro código. Se conserva la
respuesta de éxito para reintentos de la misma operación y se exige una nueva
verificación para cambiar otra tarjeta. La baja recupera el código caducado
sin alterar deuda ni períodos pagados. Se mantiene el aislamiento de enlaces.

60 casos privados distintos aprobados con Supabase local y datos ficticios,
incluidos alumnos, historial, cinturones, importación, clases, inventario,
archivos, acceso y correo. Otros 22 casos móviles de pagador aprobados en
Chrome/WebKit, con SDK y API simulados. 116 unitarias, 115 DB, tipos, lint y
build aprobados. No equivalen a pruebas físicas de iPhone ni a pagos externos.

Migración 96 instalada en ambos entornos con copia, permisos comprobados y
15 tablas sin cambios. Versión final 1d35127 y CI 40689638213 aprobadas en
producción y staging, con doce controles públicos móviles y PWA. d33e0ad
corrige cuatro pruebas antiguas sin cambiar la aplicación.
La puerta completa se repitió después de fijar las herramientas compatibles;
ESLint 9 queda como limitación de mantenimiento en RELEASE_READINESS.
Tres repeticiones con build de producción aprobadas y cero vulnerabilidades
conocidas en `npm audit --omit=dev`.
Salud alojada: correo, cobros, archivos y reconocimiento sin avisos, pendientes
ni fallos. Detalle y límites en RELEASE_READINESS; evidencias privadas en
.local/reliability-20261028. No repetir altas financieras ni el lote facial.

## 27/10/2026. Square publicado y comprobado sin esperar a soporte

Estado vigente de este bloque: ff57543 publicado en gymindex.app y staging,
CI 40520816272 aprobada y puertas propias de ambos despliegues aprobadas.
Producción dpl_2rbxDhkhFFka6UDKDnJX5EXVNVgG; staging
dpl_97LFqnd7awzra385Y3QVcQMzxy1A. Migración 95 instalada con copia y
datos anteriores intactos. Los apartados inferiores conservan el diagnóstico.

Tres altas nuevas de Sandbox, dos en Madrid y una en Dublín, confirman una
suscripción, cuota y pago por contrato: factura PAID y pago COMPLETED de 105 EUR,
con matrícula inicial de 30 y mensualidad de 75. Las tres bajas se tramitaron
con el propietario ficticio y el ejecutor alojado: fecha Square y cobertura
27/11/2026, sin renovación y sin quitar períodos pagados. La conciliación no
depende del retorno del navegador. No se ha esperado una renovación mensual.

Doce comprobaciones públicas móviles Chrome/WebKit, ES/EN/PT, PWA, acceso
privado y origen ajeno aprobadas en ambos dominios. Respuesta alojada de
square_prepare y SDK Sandbox comprobados sin enviar tarjeta. Correo de identidad
recibido en el buzón autorizado con SPF, DKIM y DMARC correctos. La herramienta
oculta el código: la prueba alojada de sustitución de tarjeta no superó ese paso.
Se conserva su espera agotada; la recuperación de tarjeta tiene pruebas de DB y
16 casos móviles con API y SDK simulados. Safari físico sigue pendiente.

116 unitarias, 115 DB, tipos, lint y build aprobados. Tareas alojadas sin avisos
de atención; se conserva el trabajo pendiente normal de staging. El TypeError
del simulador externo STORE y la discrepancia del recurso antiguo de Madrid
siguen documentados. Las nuevas bajas coinciden, pero no modifican ese recurso
antiguo. Una respuesta de soporte es opcional; los controles de aceptación
siguen exigiendo evidencia. Cobros deportivos reales cerrados.

## 27/10/2026. Reintento al cambiar tarjeta

Las dos primeras correcciones están publicadas como dd1e90d en ambos dominios,
con CI 40515242457 y puertas propias aprobadas. Dos cuotas nuevas de Sandbox,
Madrid e Irlanda, tienen factura PAID, pago COMPLETED de 105 EUR, una sola
suscripción, cuota y pago. La variación conserva 30 EUR de matrícula inicial y
75 EUR mensuales. El rechazo de verificación en WebKit ya retira el intento
automáticamente sin guardar tarjeta, suscripción o pago.

La revisión del mismo error al cambiar tarjeta detectó que la fuente rechazada
quedaba reservada. Migración 95 permite reintentar solo tras un rechazo definitivo,
con una nueva clave de tarjeta y la misma identidad verificada. Conserva la tarjeta
anterior y los parámetros de reintentos inciertos. Aplicada en ambos proyectos,
con copias, 15 tablas intactas y permisos de función y tabla comprobados. El modo
real sigue cerrado. La respuesta de contratación también conserva el entorno
explícito que ya producía el servidor, para seleccionar el SDK correcto.

Regresión DB y de interfaz rojas y verdes. Puerta general final aprobada:
116 unitarias, 115 DB, tipos, lint y build. Dieciséis regresiones móviles
Chrome/WebKit en ES/EN/PT, con simulación de SDK y API, aprobadas. El mensaje
de rechazo conserva la tarjeta anterior e indica cómo reintentar. Código publicado
como ff57543. Prueba externa completa de cambio de tarjeta pendiente del código
de correo; entrega del mensaje acreditada, identidad no completada.

## 27/10/2026. Recuperación y rechazo de tarjeta en Square

Revisión solicitada para avanzar sin depender de soporte. Corregidos dos defectos
propios: recuperación de una suscripción original cuando el reintento recibe
INVALID_DATE y clasificación definitiva de CARD_DECLINED_VERIFICATION_REQUIRED.
Referencias exactas de persona, sede, variación y calendario; ningún cambio de
fechas, claves o condiciones. Regresiones rojas y verdes y quince pruebas
dirigidas aprobadas. API real de Sandbox: recuperación UTC/Madrid sin recursos
adicionales. El desafío cancelado no envía la solicitud financiera.

El simulador STORE sigue emitiendo su TypeError externo. No se parchea ni se
debilita la prueba estricta. Moneda e importe añadidos fueron rechazados y se
descartan. El rechazo auténtico de Cards API reveló el segundo defecto propio;
solo su fila ficticia de prueba se aplaza con copia mientras se publica el arreglo.
Verificación general aprobada: 116 unitarias, 115 DB, tipos, lint y build.
Diez regresiones móviles Chrome/WebKit con SDK y API simulados aprobadas tras
aislar las peticiones del service worker en esas dos suites. PWA real intacta.
Prueba alojada de la corrección y publicación en curso.
Detalle, fallos y alcance en SQUARE_SANDBOX_INCIDENTS y RELEASE_READINESS.

## 27/10/2026. Diagnóstico de los despliegues de Vercel

Versión 92d4e20 publicada en gymindex.app y staging.gymindex.app. CI
40438648262 y las puertas completas de ambos despliegues aprobadas. Doce
comprobaciones públicas móviles Chrome/WebKit, ES/EN/PT, PWA, redirección
privada y origen ajeno aprobadas. El webhook de Square real sigue cerrado;
salud de las cuatro tareas sin incidencias en ambos proyectos.

Ambos proyectos autorizados conservan el repositorio luucabg/gymindex y la rama
de producción main. El push de 92d4e20 produce exactamente dos despliegues de
main, sin vistas previas adicionales. No se observa un conflicto de cuentas de
GitHub en esa publicación ni se modifica la conexión compartida.

Los seis errores históricos encontrados en el proyecto de producción son vistas
previas de codex/square-v4. El último, del 24/10, detuvo verify-release por falta
de configuración autorizada para Preview. Son anteriores a 40d41c5 y 2984c75,
que limitan las publicaciones a main, incluidas ramas con barras. Los estados
CANCELED posteriores corresponden a cambios documentales omitidos de forma
intencionada por ignore-build y conservan la aplicación vigente. No se copian
secretos a Preview ni se desactivan las alertas de fallos reales.

Square: seguimiento público autorizado enviado al mismo hilo, post 4, con las
reproducciones del 27/10 y sin identificadores privados. Publicación comprobada
en navegador y mediante lectura del hilo. Ambas incidencias siguen abiertas.

## 27/10/2026. Cuota de correo y alarmas al salir de inactividad

Cuenta Resend de gymindex verificada con su acceso documentado, independiente de
Aimos: Free, 82 de 3.000 correos en el período y 0 de 100 en el día consultado.
Restaban 2.918 mensuales y 100 diarios. Producción, staging y SMTP comparten
ese contador. No se ha contratado un plan ni activado exceso de pago.

Detectadas alarmas de correo un minuto después de encolar un mensaje nuevo tras
horas sin trabajo. Migración 94 conserva los errores reales y la vigilancia
continua de cobros; exige antigüedad del trabajo para marcar un ejecutor condicional
sin latido. Regresión roja y verde y prueba con rollback en Supabase de staging
aprobadas, sin enviar mensajes. Verificación general aprobada: 113 unitarias,
115 DB, tipos, lint y build. Migración 94 aplicada en ambos proyectos, con copia
previa de la función y comprobación de permisos, configuración y horarios intactos.

Square: hilo y correo sin respuesta nueva; desafío STORE y desfase de Madrid
reproducidos de nuevo. Cuota ficticia sin usar, fecha ajustada al 27/10 sin aceptar
condiciones ni crear intentos. Nueve firmas y prueba de iPhone siguen pendientes.
Solo el equipo privado de staging amplía su acceso hasta el 03/11 a las 16:11 de
Madrid; conserva 30 días posteriores, los nueve alumnos y ninguna relación de pago.

## 25/10/2026. Square e instrucciones del iPhone

Hilo, notificaciones autenticadas y Gmail revisados, sin respuesta de Square.
Tres reproducciones STORE siguen devolviendo token y TypeError del simulador;
el criterio estricto permanece rojo. Relectura de fechas con dos versiones de
API conserva el desfase antiguo de Madrid. Sin escrituras financieras nuevas.
Una prueba SQL local de reintento tras cambio de día conserva una operación y
el contenido congelado; no verifica la aceptación externa de esa fecha.

Oferta del iPhone comprobada en Chrome/WebKit móvil: 12 EUR Sandbox, inicio
25/10, cero intentos y condiciones sin aceptar. Nueve fichas listas para firma,
sin consentimientos firmados ni referencias activas. Guía PILOT_IPHONE actualizada
con los botones y el correo del código; enlace privado fuera de Git. Sin cambios
de runtime o configuración. Detalle y límites en RELEASE_READINESS.

## 25/10/2026. Auditoría de fiabilidad y fallos reproducidos

Revisión desde 89dbe8c. Corregidos cuatro problemas confirmados:
finalización de fotos interrumpida, consulta de matrícula que rompía la ficha
cuando caducaba la prueba SaaS y fixtures privadas que admitían bases alojadas.
También corregidos los falsos avisos al caducar registros temporales de respuestas
HTTP ya confirmadas. Migraciones compatibles 92 y 93. Se conservan pagos y permisos.
La función de monitor se reinstaló con copia previa; los ciclos alojados recuperan
ambos avisos sin llamadas manuales a los ejecutores ni cambios de horario.

Las regresiones de fotos y consulta han pasado en Chrome y WebKit móvil, junto
con carreras reales de firma y retirada de consentimiento. Verificación general:
113 unitarias, 114 DB, tipos, lint y build aprobados. PWA: 21 aprobadas, teclado
virtual omitido solo en escritorio. Migraciones 92/93 aplicadas en ambos
proyectos sin cambiar datos existentes. Runtime 1924c96 publicado en ambos dominios,
con CI 40218984542 y doce comprobaciones públicas móviles aprobadas. Recuperación
de fotos, privacidad y ficha tras caducidad comprobadas con R2 real en staging;
archivos y cuenta ficticia retirados. Versión final a32eced publicada en ambos
dominios, CI 40220020840 y puertas de despliegue aprobadas. Comprobaciones públicas
móviles repetidas con la versión final.
Los dos avisos se recuperaron automáticamente y sus correos constan entregados. Matriz y límites en
RELEASE_READINESS; no se habilitan cobros deportivos reales ni biometría.

## 25/10/2026. DMARC configurado y correo comprobado

Política DMARC de observación activa en Namecheap y buzón propio de informes
con reenvío al destino del soporte. Google, Cloudflare y el servidor autoritativo
coinciden. Correo real al nuevo buzón recibido en Gmail con SPF, DKIM y DMARC
aprobados. Se conservan los registros anteriores y el soporte. No se cambia
la configuración de pagos o las listas de correo de staging.

Verificador de solo lectura con Node y tres pruebas nuevas. 112 unitarias,
111 DB, tipos, lint y compilación aprobados. La CI 40150696444 del anterior
commit documental 558e345 terminó correctamente. Publicado f480341 en
gymindex.app y staging, con CI 40153069339 y las verificaciones de ambos
despliegues aprobadas. Doce controles públicos móviles y PWA en Chrome/WebKit,
ES/EN/PT aprobados; también las rutas privadas y el rechazo de origen ajeno.
Sin migraciones ni activación de cobros deportivos reales o biometría.

La política no pide rechazar mensajes. Falta observar informes agregados reales
antes de decidir su endurecimiento. EMAIL_OPERATIONS detalla las comprobaciones
y RELEASE_READINESS conserva la matriz vigente.

Square: nuevas lecturas Sandbox conservan la discrepancia del caso Madrid;
el desafío STORE aislado sigue emitiendo su TypeError en Chrome y WebKit.
La comprobación estricta falla y se conserva. No hay nuevas peticiones de
cobro. Continúan pendientes la aclaración de Square, las firmas y el iPhone.

## 25/10/2026. Correo y OAuth después de recuperar

Continuación del ensayo alojado. Correo Auth real recibido en Gmail con marca
Gymindex, enlace al destino aislado y SPF/DKIM aprobados. Apertura, protección
frente a precarga, formulario de contraseña y rechazo del enlace usado
comprobados. La contraseña ficticia se cambió mediante la API Auth; acceso
posterior aprobado en Chrome y WebKit móviles. No se cambió una cuenta humana.

Credencial cifrada del vendedor irlandés Sandbox restaurada y renovada por el
código real en Vercel. Revisión 3 a 4; repetir no renueva otra vez. Identidad,
permisos y localización verificados con Square; la conexión del staging y su
token original siguen válidos. Retorno denegado simulado, origen, estado y
repetición comprobados en navegador. No equivale a una autorización nueva de
Square en otro dominio ni a un cobro.

Se detectó y corrigió un defecto del restaurador: los permisos predeterminados
del proyecto nuevo añadían acceso a funciones reservadas al servidor. Ahora se
retiran antes de crear los objetos y se conservan los permisos del volcado.
Regresión roja y verde, prueba transaccional en PostgreSQL alojado y reparación
del destino comprobadas. Coinciden 912 combinaciones de objeto y privilegio,
para tres roles, con el staging. La comprobación anterior de RLS no cubría este
defecto. Las bases de producción y staging no se modificaron.

Publicado aa4b23f en gymindex.app y staging, con CI 40150050921 y las puertas propias de ambos despliegues aprobadas. 109 unitarias, 111 DB, tipos, lint y compilación aprobados. Doce controles públicos móviles Chrome/WebKit en ES/EN/PT, PWA, rutas privadas y origen ajeno aprobados. Sin migración en las bases existentes ni activación de cobros deportivos reales o biometría.
App temporal retirada, token nuevo revocado de forma individual, SMTP de prueba
retirado y destino sin usuarios, academias, sesiones ni credenciales de Square.

Matriz vigente en RELEASE_READINESS. Square sigue sin respuesta en 28325.
Pendientes: firmas, iPhone físico, dos incidencias del proveedor y conciliación
antes de liberar colas de un destino recuperado real. No se activan cobros
deportivos reales ni biometría de producción.

## 25/10/2026. Recuperación alojada comprobada

Restaurado el esquema real del staging y los datos de dos academias ficticias en
un proyecto Supabase Free nuevo de una cuenta separada. Auth, contraseñas, MFA,
RLS, secuencias, claves foráneas y Vault comprobados. Un JWT todavía válido en
el origen es rechazado en el destino, con claves de firma independientes.

Aplicación aislada nueva en Vercel, misma fuente 06d826a, con colas retenidas y
sin ejecutores. Acceso, listado, ficha y archivos comprobados en Chrome y WebKit
móvil. Limpieza acotada de origen y destino; aplicación temporal retirada y
proyecto Supabase conservado vacío de usuarios y academias, con controles cerrados.
Se corrige la restauración de archivos que caducan después de crear la copia.

Publicado b52a68d en gymindex.app y staging, con CI 40144145960 y las puertas propias de ambos despliegues aprobadas. 109 pruebas unitarias, 110 de base de datos, tipos, lint y compilación aprobados. Sin migración en las bases existentes ni activación de pagos deportivos reales o biometría de producción. La app temporal de recuperación se comprobó con 06d826a; el ajuste posterior de casillas añade seis pruebas de navegador con API y SDK simulados.

Falta validar SMTP y entrega tras recuperación, conciliar proveedores antes de
reanudar trabajos y ensayar un desastre regional o volumen real. Las plantillas
quedan archivadas: Supabase Free rechaza aplicarlas con su correo predeterminado.
No se contrató un plan ni se copiaron credenciales de correo o pasarelas.
Square sigue sin responder a las dos incidencias; iPhone físico y firmas del
piloto siguen pendientes. Matriz vigente en RELEASE_READINESS.


## 24/10/2026. Copia del staging contrastada y bloqueo de recuperación alojada

Preparado y comprobado el esquema alojado con datos de dos academias ficticias
en un Supabase local nuevo: 23 tablas, Auth y MFA originales, aislamiento,
secuencias, Vault y R2. Listado, ficha y archivos comprobados en Chrome y WebKit
móvil. Origen ficticio y destino local retirados; evidencias cifradas ignoradas.
No se ha restaurado un proyecto cloud. Los dos proyectos gratuitos están
ocupados; la elección de otro recurso o una ventana sin staging está pendiente.
Detalle y límites en RELEASE_READINESS y HOSTED_RECOVERY_REHEARSAL.

Square conserva las dos incidencias. Se ha aclarado en el foro que el ensayo
antiguo de Madrid también usó el día anterior local; no prueba por sí solo la
causa. La RPC ya rechaza esa fecha antes del checkout y ahora tiene una regresión
explícita. STORE sigue devolviendo OK y un error del simulador en Chrome/WebKit.
No se han creado cargos ni activado pagos deportivos reales o biometría.
Publicado f4fd270 en gymindex.app y staging. CI 40123536918 y puertas propias del mismo checkout aprobadas: 108 unitarias, 110 DB, tipos, lint y build. Doce controles públicos móviles y PWA aprobados; dominios verificados por alias. Sin migraciones, cobros deportivos reales ni biometría de producción.

## 24/10/2026. Recuperación, avisos externos y drenaje de colas

Bloque implementado y probado, fuente a39ce3e. Publicado a39ce3e en gymindex.app y staging, con CI 40116786714 y puertas propias del mismo checkout aprobadas. Migración 91, monitor nativo activo y comprobaciones públicas móviles aprobadas en ambos dominios. Las entregas reales de avisos se han probado en staging; en producción se ha verificado configuración y ejecución del monitor, sin introducir un fallo artificial.
La matriz vigente y sus límites están en RELEASE_READINESS.

107 unitarias, 110 DB, tipos, lint y compilación aprobados. Tres recorridos
completos con Auth y MFA reales en escritorio, WebKit móvil y Android.
Recuperación en instalaciones locales nuevas con Auth real y copia cifrada de
R2; no restauración del proveedor alojado. Avisos nativos deduplicados de fallo
y recuperación entregados en Gmail, usando una señal ficticia y el servicio real.
221 archivos ficticios retirados en dos ciclos alojados; R2 devuelve 404 y
las dos cuentas de prueba han sido eliminadas. Colas SQL: 340 avisos en 22
cuentas y 160 correos en dos academias, sin llamar a pasarelas ni enviarlos.

Se conserva Stripe SaaS. Square deportivo real y biometría de producción
permanecen cerrados. Las nueve firmas, iPhone físico y dos incidencias externas
Square siguen pendientes. No se han usado fotos ni alumnos reales en este bloque.

## 24/10/2026. Avisos de despliegues de vista previa

Defecto confirmado en Vercel: cada push a codex/square-v4 generaba una vista
previa sin configuración autorizada y fallaba la comprobación facial. Los
despliegues desde main utilizan su entorno correcto. No era un fallo de la
aplicación publicada. Se restringen los despliegues Git automáticos a main
mediante git.deploymentEnabled; no se comparten secretos con vistas previas,
no se silencian alertas y no se modifica la puerta de publicación.

Publicado 2984c75 en gymindex.app y staging. CI 40095106709 y puertas propias
de ambos despliegues aprobadas: 106 unitarias, 106 DB, tipos, lint y build.
Regresión roja y verde, incluidas ramas con varios separadores. Los registros
alojados confirman un único despliegue desde main por proyecto y cero Preview
para ese commit. Los dos estados de Vercel en GitHub están aprobados.

Doce comprobaciones públicas móviles Chrome/WebKit ES/EN/PT, PWA activa,
redirección anónima y origen ajeno 403. Capturas revisadas sin desbordamiento.
No acredita iPhone físico ni sesión administrativa de producción. Evidencias
en .local/deployment-audit/final-verification.json y RELEASE_ACCEPTANCE.
Sin migración, cambios financieros ni activación de Square real o biometría
de producción. Sus validaciones pendientes se conservan.


## 24/10/2026. Preparación de Square real publicada y cerrada

Publicado f5bc3f7 en gymindex.app y staging. Cliente, OAuth, renovación,
cifrado por entorno, SDK/CSP, conciliación y auditoría de solo lectura preparados.
Square real permanece cerrado en código y política privada, sin claves reales
ni RPC de activación. Se conservan Stripe SaaS, contratos y piloto facial.

CI 40091018699 y puertas de ambos despliegues aprobadas sobre el mismo commit:
106 unitarias, 106 DB, tipos, lint y build. Quince casos locales de navegador
con SDK/API simulados. Seis accesos públicos móviles ES/EN/PT con PWA activa,
protección de rutas y origen ajeno. Cuatro comprobaciones alojadas del SDK
Sandbox real con ofertas simuladas, sin introducir tarjeta, tokenizar ni pagar.
No acredita una sesión administrativa de producción ni Safari físico.

Migración 202610240090 en ambos entornos, copia y comparación de 15 tablas previas
por base sin cambios. Auditoría Sandbox aprobada. Un evento de prueba sobre una
cuota ficticia ya cancelada concilia por el ejecutor alojado en un intento,
sin modificar su cuota, pago o devoluciones. Es reproducción sintética con
lecturas reales de Square; no acredita entrega de un webhook nuevo ni cargo real.
Producción mantiene webhook 503; staging rechaza firma ausente con 400.

Las dos incidencias externas siguen abiertas: fechas antiguas discrepantes y
tres reproducciones STORE con TypeError, prueba estricta fallida conservada.
Consulta pública autorizada [28325](https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325), sin IDs ni datos personales;
paquete completo privado pendiente de canal y respuesta de Square.
Vendedor real, OAuth/credenciales Production y ensayo bancario autorizado
siguen pendientes. Procedimiento en SQUARE_PRODUCTION_PREPARATION.md.

## 24/10/2026. Seguimiento Square: simulador y avisos de otra localización

Tres reproducciones aisladas confirman el error del desafío STORE en Square,
fuera de la aplicación y con cero peticiones de pago o suscripción. Las fechas
antiguas siguen discrepando; dos controles nuevos con localizaciones UTC/Madrid
y factura ya PAID coinciden en 24/11. No es evidencia de que el fallo original
esté arreglado. Un tercer control canceló antes de la primera factura. No se
ha contactado con soporte. Estos controles no utilizan la cuota reservada para
el iPhone.

Corregida una causa propia reproducida: los avisos de contratos externos de
otra localización del mismo vendedor no deben contaminar la cola. La identidad
del recurso y de la localización se comprueban en Square; solo una referencia
exacta a un contrato ausente permite archivarlo como externo, sin asiento.
Contratos conocidos o ambiguos requieren revisión. Las escrituras siguen
limitadas a la sede enlazada. Sin migración ni cambio de reglas financieras.

101 unitarias, 19 controles dirigidos Square/DB, tipos y lint aprobados. La
regresión falla antes del cambio y pasa después. Publicado 8a7d20d en ambos
dominios, CI 40045399303 y puertas de cada despliegue aprobadas: 101 unitarias,
104 DB, tipos, lint y build. El ejecutor alojado recuperó los ocho avisos del
lote tras reanudación auditada, sin reiniciar fallos ni crear registros
financieros. Su ciclo del 24/10 a las 01:02 UTC terminó sin error. Un intento
local de reconciliación fue bloqueado por
`square_not_configured`; el control se conserva. Los fallos y los requisitos
concretos de activación están en SQUARE_SANDBOX_INCIDENTS.md. El código real de
Square aún requiere adaptación, migración y validación; no basta configurar claves.
Stripe SaaS y cobros deportivos desactivados en producción se conservan.
Producción: seis comprobaciones públicas móviles Chrome/WebKit, PWA activa,
redirección anónima y origen ajeno 403; webhook Square 503. Staging rechaza
webhooks sin firma con 400. La consola Production ya tiene aplicación, pero
OAuth Redirect URL es None y no hay webhooks configurados. Safari físico y
los dos asuntos del proveedor siguen pendientes.

## 24/10/2026. Incidencias Square y baja con pérdida de conexión

Corregida una incoherencia reproducida en Gymindex: tras aceptar una baja, si
fallaba la recarga del estado se seguía anunciando la próxima renovación.
Ahora se retira ese anuncio y la posibilidad de enviar otro pago. Un rechazo
conserva el estado anterior. Sin cambios financieros, de permisos ni migraciones.

18 controles dirigidos Square/DB aprobados, incluida cobertura hasta el último
minuto pagado en Madrid y Dublín. Interfaz con respuestas simuladas: seis casos
Chrome escritorio/móvil y tres WebKit móvil ES/EN/PT. Tipos y lint aprobados.
El ensayo anterior a la corrección falla y se conserva. Capturas revisadas.

Square Sandbox externo: alta con SDK sin desafío, 105 EUR, factura PAID y pago
COMPLETED; otra cuota cambió tarjeta y solicitó baja desde WebKit móvil, con
misma suscripción y un solo pago. En la gestión automatizada se leyó el código
de una cola para un buzón ficticio, no de una bandeja real. Un código separado
sí llegó al Gmail autorizado. La cuota iPhone de 12 EUR sigue sin consumir,
inicio 24/10, guía enviada con tarjetas oficiales sin desafío.

Los dos problemas externos quedan diagnosticados, no corregidos por Square:
su desafío STORE llama a un elemento HTML inexistente; un control UTC/Madrid
confirma el desfase de fechas de sus eventos y baja. Gymindex conserva toda
la cobertura pagada. Informe, comandos y fuentes en SQUARE_SANDBOX_INCIDENTS.md.
No se activan pagos reales ni se cambia el piloto facial o Aimos.

Publicado `8feb1c5` en gymindex.app y staging, con las puertas de ambos despliegues
aprobadas sobre ese mismo commit. CI 40039980738: 100 unitarias y 104 DB aprobadas,
tipos, lint y compilación. WebKit móvil alojado: tres casos ES/EN/PT por dominio,
con respuestas simuladas. Producción pública: seis comprobaciones Chrome/WebKit,
PWA activa, redirección de rutas privadas y rechazo de origen ajeno. Capturas
revisadas, sin desbordamiento. No se probó una sesión administrativa en producción.
El guion inicial alojado falló por la interceptación de solicitudes con Service
Worker; se aisló solo la simulación, manteniendo las pruebas reales de PWA.
Pendientes Safari físico y aclaración del proveedor. Evidencia en
SQUARE_SANDBOX_INCIDENTS.md. Sin nueva migración ni activación de cobros deportivos.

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

## 23/10/2026. Guion físico y preparación actual de los pilotos

Square: la cuota ficticia reservada al iPhone estaba sin consumir y su inicio del
22/10 había quedado atrás. Mantenimiento exclusivo de esa fixture de staging:
se comprobó ausencia de aceptación, intentos, recibos, recursos y suscripción
externa antes de actualizar solo su inicio al 23/10. Copia anterior privada.
No se cambia el control de fecha de contratación. La API del pagador devuelve
inicio vigente, 12 EUR, Square y estado unconfirmed con pago permitido. Chromium
y WebKit alojados comprueban apertura, tres autorizaciones, URL limpia y cero
errores de página. El titular hará el pago ficticio en su teléfono.

Guía actualizada enviada al mismo destinatario autorizado; evento delivered
confirmado. Su enlace personal anterior se conserva, fuera de Git y documentación.
Lectura externa del ensayo automático: factura PAID, pago COMPLETED, una
suscripción, un período, tarjeta cambiada y baja conciliada; conserva cobertura
hasta el 22/11. No se vuelve a pagar ni se crean otros recursos Square.

Piloto facial: nueve fichas y documento versión 1 revisado conservados, cero
firmas, archivos y referencias. La sesión normal del titular abre la lista y
un lector individual que bloquea la firma antes del final. Dos ejecutores activos
con latidos recientes; sedes, cupos y colas faciales cerrados. El comprobador del
lote histórico falló porque sus recortes ya se habían retirado tras la limpieza.
Se conserva ese resultado: la ejecución anterior figura cleaned y sin errores.
La preparación siguiente valida huellas de originales y etiquetas, seis recortes
en memoria y correspondencia con las nueve fichas. Cinco coincidencias, tres
desconocidos y una ausencia son expectativas del próximo ensayo, no resultados
nuevos. Cero llamadas AWS; 35 operaciones disponibles en el límite ya autorizado.

28 pruebas dirigidas de controles de pagos, transporte simulado de Square,
permisos de firma y adaptador facial aprobadas. No equivalen al lote facial alojado
ni a Safari físico. Sin cambios de aplicación, permisos, migraciones o producción.
Pendientes: prueba del titular en iPhone y nueve firmas auténticas antes del lote.
Guion vigente en RELEASE_ACCEPTANCE; archivos y comandos en HANDOFF_LATEST.

## 23/10/2026. Panel más sencillo para recepción y entrenadores

Resumen centrado en Foto de clase, Pasar lista y Añadir alumno. Próximas clases y
primeros pasos pendientes aparecen antes de las cifras. Los avisos se resumen con
su número real y abren el detalle de cobros. Se conservan gráficos e historial.
Configuración se divide en equipo, suscripción, fotos, cuenta y exportación.
Las secciones se abren desde sus enlaces y conservan lo escrito al plegarlas.
Menú móvil explícito; cambiar de sede conserva Fotos, Reconocimiento y Ajustes.

Corregidos dos defectos reproducidos: Pasar lista abría el horario semanal y los
enlaces internos podían dejar ajustes cerrados. AcademyLink conserva la navegación
nativa por fragmentos dentro de la misma página; las otras rutas mantienen Next.
El acceso al equipo funciona también sin permiso para editar el logo.

Comprobaciones: 98 unitarias y 101 DB aprobadas; tipos, lint y build aprobados.
Navegación real con Auth y base de staging, actores ficticios, aplicación compilada
local y proveedores desactivados. Propietario, encargado e instructor, ES/EN/PT,
320 a 1280 px, Chrome y WebKit. Exportación CSV después de caducar la prueba
comprobada. Detalle y fallos de iteración en UX_UI_AUDIT.

Publicado el commit d43cc8c en gymindex.app y staging.gymindex.app. CI 39875718148
aprobada para ese mismo commit y ambos despliegues Ready. Comprobación alojada:
recorrido móvil en Chrome y WebKit de staging, sin errores de página; acceso público
en ES/EN/PT en producción con respuesta 200 y sin desbordamiento. No requiere
migración. Sin cambios de precio, condiciones, permisos o activación de proveedores.
Safari físico y comprensión por un entrenador siguen siendo validaciones humanas.
Los pendientes del piloto facial y Square de la entrega anterior se conservan.

## 22/10/2026. Prueba de Square y accesos a las firmas

Preparadas dos cuotas nuevas y ficticias de 12 EUR mensuales en el staging aislado.
Una queda reservada al iPhone del titular, todavía sin pago, factura, suscripción
Square ni comunicación de baja. Su enlace personal y las tarjetas oficiales de
Sandbox se han enviado al correo autorizado. Una segunda cuota permite verificar
el recorrido sin consumir la prueba manual. No se activan cobros reales.

Comprobado en esta sesión: SDK Sandbox y desafío 3DS, pago COMPLETED, factura
PAID, un contrato, una suscripción y un período hasta el 22/11/2026. El cambio
de tarjeta conserva exactamente la suscripción, factura y pago anteriores.
Código obtenido del mensaje realmente recibido, rechazo antes de verificar al
pagador y comunicación de baja desde la interfaz móvil comprobados. Las 98
unitarias, 101 pruebas DB, tipos, lint y compilación pasan. Pantalla inicial
comprobada en Chromium y WebKit a 390 px, sin errores de página ni desbordamiento.

Se reprodujo un defecto: la clave de conciliación horaria ya completada impedía
encolar una baja posterior de la misma hora. La migración 88 separa cada intención
de baja sin duplicar reintentos; una fecha efectiva anterior genera otro trabajo.
La regresión falla antes de la corrección y pasa después. A las 20:42 UTC el
ejecutor alojado confirmó la baja en Square sin intervención manual. Renovación
detenida, acción CANCEL al 22/11 y período pagado conservado. WebKit confirma la
pantalla final y el rechazo de un nuevo pago, sin errores ni desbordamiento.
El simulador
3DS externo emite un TypeError en su propia ruta acs/challenge aunque completa
la operación. Se conserva ese fallo y no se afirma un recorrido de tarjeta sin
errores JavaScript. No se modifica la aplicación para ocultarlo.

Las nueve fichas del piloto mantienen su documento aprobado y cero firmas.
Correo con accesos individuales entregado; primera ficha abierta en la sesión
del titular. Completar nombre y apellidos, comprobar identidad presente y recoger
las firmas auténticas con los cuatro últimos caracteres del documento, incluida
la letra. No se pide DNI completo ni se firma por nadie. Ejecutores faciales
activos, pero cero sedes, cupos, referencias y trabajos habilitados. Sin llamadas AWS.

Pendientes: Safari físico, firmas reales y posterior lote facial supervisado.
La cuota manual comienza el 22/10; si se prueba otro día hay que preparar una
fecha vigente antes del pago, conservando el control de fecha de contratación.
No borrar ahora la cuenta del titular, que contiene otros equipos. Al cerrar,
retirar solo los datos del piloto y respetar el mes de archivo del justificante.
Evidencia privada en .local/payment-staging/iphone-* y documentos del piloto.
Único cambio funcional: cola de bajas Square. Migración 88 aplicada con copia de
la función anterior y permisos; comparación transaccional de las 73 tablas de
cada base sin cambios de datos. Configuración de pagos y biometría intacta.
Publicado c6bd064 en ambos dominios, con CI 39851757559 y puertas del mismo
commit aprobadas. Alias y estado Ready contrastados en el navegador; controles
HTTP y WebKit posteriores aprobados. Detalles y limitaciones en la entrega vigente.

## 21/10/2026. Documento del piloto privado preparado para firmas

El titular ha revisado y autorizado expresamente el documento limitado al lote
privado con adultos. Guardado mediante su sesión normal de staging, versión 1,
firma presencial y archivo del justificante durante un mes tras finalizar el
permiso. El cierre de la prueba termina su finalidad. No habilita otras pruebas
ni academias, publicidad, publicación o entrenamiento de modelos. No se interpreta
la aprobación del documento como evaluación jurídica externa o firma individual.

Verificación fresca: texto guardado idéntico al autorizado, nueve fichas con
acceso a Leer documento y Descargar PDF, copia individual alojada descargada y
contrastada, PDF base de cuatro páginas revisado visualmente. En vista de 390 px,
sin desbordamiento; el lector bloquea Continuar a la firma hasta llegar al final.
Se abre el formulario sin completar ni enviar firmas. Cero permisos individuales,
objetos o referencias en el equipo privado; sedes, cupos y trabajos faciales
desactivados. Ejecutores alojados con latidos recientes. Sin nuevas llamadas AWS.

Pendiente humano: completar nombre y apellidos reales en Datos personales antes
de leer y firmar; las fichas actuales contienen nombres cortos y el nombre adulto
de la firma se toma de ellas. Comprobar identidad presencialmente y recoger las
nueve firmas auténticas, incluidas las personas previstas como desconocidas.
Después contrastar permisos y condiciones de ejecución antes del lote integrado.
Safari físico sigue pendiente. No hay cambios de código ni migraciones por esta
preparación. Archivos personales y capturas solo en .local/facial-pilot-input/documents.

## 20/10/2026. Firma por correo y revisión de identidad

Implementado el envío desde la ficha a alumno adulto o representante, lectura
del PDF exacto, firma sin cuenta y revisión posterior de identidad y representación.
La recepción del correo y la firma pendiente no conceden biometría. La academia
registra método, comprobación y fecha separados de la firma. Enlaces individuales
de siete días, cancelación, retirada, limpieza alojada e idempotencia. No se
convierten en representación legal los correos coincidentes o facilitados por menores.

Plantillas actualizadas en seis idiomas para documentos nuevos; versiones y
firmas anteriores intactas. Asignar una cara no genera una referencia automática.
Las coincidencias preguntan por la propuesta; las desconocidas mantienen asignación
manual o No registrar, sin bajar el umbral. Se exige permiso antes de analizar.

Migraciones 86 y 87 aplicadas en local, staging y producción con copia previa.
La 86 conserva las 72 tablas previas; la 87, las 73 resultantes, sin alterar datos.
La 87 corrige una retirada repetida que podía invalidar la preparación de un permiso
posterior, tanto por enlace como por el panel. Ambas regresiones fallan en 86 y
pasan tras 87. Evidencia en .local/remote-consent-release/migration* y withdrawal-before.log.

Verificación local: 98 unitarias, suite general de 98 DB y 19 pruebas de los módulos
de permisos tras la corrección final. 18 recorridos de navegador aprobados con Auth
local, Chrome y WebKit; una cámara sintética solo Chromium omitida en WebKit.
Seis comprobaciones posteriores del flujo remoto y dos hijos también aprobadas en escritorio, iPhone y Android.
Lint, tipos y compilación aprobados. Se comprueban envío, lectura, firma, revisión,
retirada, conservación de la firma al perder conexión y bloqueo de origen externo.
La revisión detectó un estilo compartido que faltaba importar y dos instrucciones
presenciales incorrectas para firma remota en el PDF; corregidos antes de publicar.

El WebKit de Windows ignora SameSite en una reproducción mínima HTTP y HTTPS.
Se mantiene la cabecera Strict y se verifica rechazo de origen en el servidor con
la credencial presente. Esto no acredita la política de cookies de Safari físico.
Detalle en REMOTE_BIOMETRIC_CONSENT.md. No se habilita reconocimiento en producción,
no se abren cupos AWS y no se firman documentos por los participantes reales.
Publicación verificada: 9cfde44c28d131a3b4a41a2e05de31c60d7673ec en gymindex.app y
staging.gymindex.app, alias correctos y ambas puertas aprobadas. CI 39499619464
del mismo commit aprobada con 98 unitarias y 100 DB, tipos, lint y compilación.
Producción se comprueba sin escribir datos: páginas ES/EN/PT, sin desbordamiento
ni errores de página, PDF anónimo rechazado y origen externo denegado.

Staging: tres recorridos completos con Auth alojado y enlaces obtenidos de los
correos realmente recibidos, en escritorio y emulación de iPhone y Android.
Lectura del PDF, firma ficticia pendiente, revisión ficticia, descarga y retirada
aprobadas; cero errores de página y ninguna referencia facial creada. Los tres
envíos tienen evento delivered y llegaron a la bandeja de entrada autorizada.
Correo móvil y páginas de los PDF revisados visualmente. No son firmas reales.

Limpieza alojada invocada contra una cuarta ficha ficticia: endpoint 200,
solicitud caducada eliminada y token del correo retirado. No acredita esperar
un nuevo ciclo automático del cron. El equipo privado conserva sus nueve fichas
y cero políticas, permisos, objetos y referencias, comprobados de nuevo.
Evidencias en .local/remote-consent-release, sin secretos en Git. Pendientes:
revisión y firmas auténticas del piloto, Safari físico y análisis integrado de
sus fotos en staging. El reconocimiento en producción permanece desactivado.

## 20/10/2026. Permiso continuado y archivo del justificante

Encargo posterior implementado: los nuevos documentos proponen autorización
hasta su retirada, mientras continúen la relación con esta sede, la finalidad
y las condiciones aceptadas. Puede retirarla el alumno o su representante legal
cuando corresponda. El archivo del justificante tiene un plazo separado después
del fin del permiso; no autoriza continuar el reconocimiento. Las fotos mantienen
su acceso máximo de 72 horas. No es un permiso para cualquier sede o finalidad.

Migración 85 aplicada en local, staging y producción con copia previa de esquema,
datos y roles. Comparación transaccional de las 72 tablas públicas: datos previos,
firmas, huellas y fechas originales intactos. Los permisos existentes conservan
su plazo finito. El nuevo modo usa valid_until para vigencia y expires_at para
borrado del justificante. Retirada, condiciones nuevas o baja del alumno terminan
la autorización continuada. Reactivar al alumno no la restaura.

Las cláusulas de vigencia y archivo se guardan dentro del texto aceptado, no se
reescriben al descargar una copia. Plantillas y PDF en seis idiomas. Edición
avanzada conserva compatibilidad con permisos de plazo fijo. Preparar, firmar o
publicar documentos no habilita análisis facial.

Verificación: 95 unitarias y 94 DB/PGlite aprobadas; tipos, lint y compilación.
15 recorridos de navegador aprobados con Auth local, Chrome y WebKit iPhone.
Una cámara sintética Chromium se omite en WebKit.

Publicación contrastada: código 931c92d y migración 85 en gymindex.app y
staging.gymindex.app. CI 39483643164 aprobada y ambas puertas del mismo commit
aprobadas. Staging real, con Auth y datos ficticios: escritorio, WebKit iPhone y
Chrome Android completan documento base, lectura, firma, PDF y retirada. La
vigencia no caduca por meses y el archivo empieza al finalizar. Texto y huella
inmutables después de retirar. Cero errores de página y sin desbordamiento.
Producción: acceso ES/EN/PT y PDF anónimo rechazado con 401 y no-store, solo lectura.
Evidencias en .local/consent-lifetime-release: deployments.json, stage-browser.json,
production-smoke.json, copias, logs y capturas. No equivale a teléfonos físicos,
validación jurídica ni análisis facial. El piloto real conserva nueve fichas,
cero políticas, permisos, fotos y referencias; no se ha firmado por esas personas.

Dos incidencias detectadas: duplicación por CRLF del formulario y etiqueta del
selector de vigencia. Corregidas sin retirar aserciones. Diagnósticos ignorados
en .local/consent-lifetime-initial-failures. La matriz vigente es RELEASE_READINESS.

## 20/10/2026. Documento base por sede

Preparación simplificada: texto base generado al abrir el formulario, país del
equipo como propuesta e idioma local independiente del idioma de la interfaz.
Se confirman responsable, dirección y correo de privacidad una vez por sede.
Proveedores y criterios técnicos vienen completados. Lectura y personalización
opcionales, sin redactar obligatoriamente ocho apartados. Alemania conserva la
autoridad local requerida; otros países sin plantilla requieren texto propio.

Se conservan textos guardados y copias firmadas. Cambiar datos identificativos,
plazo o condiciones desmarca la revisión. Propuesta de 12 meses solo para nuevos
documentos, editable y sin presentarla como plazo legal. Una región facial no
configurada aparece como pendiente; el documento no habilita el motor.

Verificado: 94 unitarias, 90 DB/PGlite, lint, tipos y build; 15 recorridos de
navegador aprobados en Chrome y WebKit iPhone con Auth local y datos ficticios.
Una cámara sintética solo Chromium se omite en WebKit. Incluye guardar sin
redactar, nueva versión personalizada, seis idiomas de PDF, firma sintética,
aislamiento, retirada, foto y conservación de asistencia. Inspección adicional
CLI a 390 px: sin desbordamiento, edición opcional cerrada y sin solapamiento
del enlace de salto. No equivale a probar un iPhone físico.

Primer intento: tres errores WebKit por precarga del documento al forzar una
navegación. Se evita esa lectura anticipada del historial firmado, se usa el
enlace real y se mantienen todas las comprobaciones de errores. Repetición
completa aprobada; no se declara corregido el motor WebKit. Evidencias en
.local/consent-default-final-browser.log, consent-default-db.log y .local/qa.
92af25f publicado en ambos dominios, puertas de compilación verificadas. Esta fase no añadió migración ni nuevos
proveedores, costes, permisos biométricos o activación de análisis.

La autorización verbal comunicada no se registra como firma. El RGPD permite
declaraciones verbales en determinados casos, pero exige acreditar el permiso
específico e informado. El piloto mantiene la firma auténtica en la app y la
revisión del borrador privado antes del siguiente lote. No hay una plantilla
que garantice legalidad universal o suprima responsabilidades.

Consulta posterior: la propuesta de vigencia continuada dio lugar al encargo
implementado en la migración 85, descrito al inicio. La propuesta inicial de
12 meses correspondía al modo finito anterior, no a una obligación del RGPD.

## 20/10/2026. Recuperación de acceso y firma presencial del piloto

Código 97f9939 publicado en gymindex.app y staging.gymindex.app. Corregida la
recuperación con enlaces predeterminados del proveedor: perdían el tipo recovery
y abrían el selector de equipos sin ofrecer cambiar la contraseña. Reproducción
roja en Auth local y regresión aprobada. Pantalla específica de recuperación en
ES/EN/PT, sin modificar el registro o los destinos de invitación.

Staging carecía de SMTP y plantillas personalizados. Configurados con el acceso
Resend existente y copia previa, sin abrir altas públicas ni cambiar permisos.
El primer envío tras aplicar todavía usó el contenido anterior; se contrastó con
la configuración visible y se repitió. Segundo correo de gymindex con logo,
asunto español y enlace directo al dominio correcto, delivered en Resend.
Enlace real abierto hasta Guardar contraseña; contraseña reservada al titular.
Producción ya tenía configuración de correo correcta y no se modificó su SMTP.

Verificado: 18 recorridos de Auth locales en escritorio y WebKit móvil; dos
recorridos de firma con identidades ficticias; 93 unitarias, tipos, lint y build.
CI 39444930992 y ambas puertas del mismo commit aprobadas, con 90 pruebas DB.
Seis comprobaciones publicadas, ambos dominios y ES/EN/PT, sin desbordamiento ni
errores de página y sin acceso anónimo al cambio de contraseña.

El titular confirma que estará presente al firmar y autoriza expresamente crear
el equipo privado aceptando sus condiciones. Equipo, sede y nueve fichas mínimas
creados por la interfaz con su sesión. Solo los nombres aportados, sin inventar
identidad, nacimiento, cinturones o firmas. Borrador privado en el formulario,
adaptado al lote y sin publicar. Propone un mes para el justificante; requiere
revisión de condiciones, garantías y ciclos de recuperación antes de guardar.
No es una política vigente ni una validación jurídica. Copia privada ignorada
en .local/facial-pilot-input/signing-preparation.json.

Siguiente paso: cerrar esa revisión, completar el nombre de cada firmante y
recoger sus firmas auténticas presenciales. No hace falta incorporar los permisos
externos si se usa esta vía interna. Después, recorrido alojado y cámara física.
Sin nuevos análisis AWS: contador 45/80, sedes y cupos cerrados, sin referencias
ni trabajos activos. No se ha activado biometría en producción.

## 20/10/2026. Contraste facial real con dos fotografías independientes

El propietario aporta dos grupos autorizados, con permisos firmados fuera de
gymindex. Prueba técnica con el adaptador 44328d4, AWS Frankfurt y R2 de staging
reales, ejecutada desde un programa local controlado. Seis referencias de la
primera foto; segunda foto con ocho caras: cinco coincidencias correctas, tres
desconocidos, cero asignaciones falsas y referencia ausente sin asignar. Umbral
99 prefijado, 21 llamadas de análisis, 1.610 ms para el segundo grupo.

Borrado externo verificado: cero vectores y siete objetos R2 ausentes. Recortes
locales derivados retirados; originales del propietario conservados. Cupos y
sedes de staging cerrados, sin trabajos ni referencias activas. No se han creado
firmas, permisos ni asistencias de personas reales dentro de la aplicación.

Pendiente: registrar los consentimientos externos por una vía revisada y ejecutar
el flujo alojado con esas personas; cámara física en iPhone. No equivale a una
validación jurídica ni a precisión general. Sin cambios de código, migraciones
o activación de producción. Evidencia privada y comandos en HANDOFF_LATEST;
FACIAL_PILOT y RELEASE_READINESS son el alcance y la preparación por recorrido.

## 20/10/2026. Continuación facial sin fotografías

El propietario confirma prueba privada de gymindex, separada de academias y sin
Felipe. Lote y cierre definidos en FACIAL_PILOT y RELEASE_ACCEPTANCE. Pendientes
las fotos independientes, permisos reales del flujo y cámara física.

Corregida recuperación de búsqueda en revisión facial. Nueve recorridos con
coincidencias sintéticas aprobados en escritorio, WebKit iPhone y Chrome Android:
duplicados, desconocido asignado o ignorado, permiso ausente, aislamiento de otra
academia, guardado offline y respuesta perdida con reintento sin duplicar.
Staging leído de nuevo: cron facial y limpieza activos, respuesta autorizada 200
idle, cero sedes habilitadas, cupos positivos, referencias activas y trabajos
faciales pendientes al cerrar. Prueba adicional alojada con dos alumnos ficticios,
imagen lisa y coincidencias fixture: búsqueda recuperada, respuesta perdida y
reintento, dos asistencias sin duplicados; cero errores de página en WebKit.
Archivo ficticio borrado y ausencia física en R2 comprobada. Sin nuevos análisis AWS.
Código 44328d4 publicado en ambos dominios. CI 39434555061 y ambas puertas con
93 unitarias, 90 DB, tipos, lint y build aprobados. Sin migraciones. Detalle en
HANDOFF y RELEASE_READINESS. Fotos y cámara física siguen pendientes.

## 20/10/2026. Diagnóstico de WebKit y consultas de recordatorios

El aviso de acceso se reproduce en WebKit 27.2 sin Gymindex, Auth ni CORS:
una petición del documento que está siendo reemplazado se rechaza antes de
llegar al servidor. El rechazo está capturado y no dispara error ni rechazo sin
gestionar en window. Playwright lo presenta como pageerror. Coincide con la
incidencia oficial 43120; no se declara corregido el motor del navegador.

PhotoReminders ahora pausa sin red o en segundo plano, cancela la petición
pendiente, consulta al recuperar conexión o visibilidad y evita solapamientos.
Conserva los avisos y agrupa cambios de clase en una sola consulta posterior.
No añade beforeunload ni modifica permisos, CORS o cachés privadas.

Local: 93 unitarias, tipos, lint y build aprobados; 32 pruebas PWA y una omitida
en escritorio, incluidos nueve casos nuevos; tres recorridos de recordatorio y
asistencia manual aprobados. Auth y PostgreSQL locales reales; tiempo, visibilidad
y respuestas pendientes controlados expresamente. Código cb09c22 publicado en
gymindex.app y staging.gymindex.app. CI 39427974216 y puertas de ambos despliegues
aprobadas, con 93 unitarias y 90 DB por puerta. PWA pública comprobada en WebKit y
Chrome móviles. Staging, con trabajador PWA real: tres cortes por navegador,
cero consultas de recordatorios sin red y una recuperación con 200 por ciclo,
sin errores de página. Sigue pendiente el iPhone físico. Guion en
RELEASE_ACCEPTANCE; evidencia y límite nativo de WebKit en HANDOFF.

## 20/10/2026. Optimización del uso móvil y PWA

Aviso sin conexión visible al desplazarse, filtros de incidencias legibles en
móvil, instalación breve en tres idiomas y menú sin invitación redundante a
instalar dentro de la PWA. Los formularios se ajustan al espacio disponible
cuando aparece el teclado. Una actualización solicitada comprueba formularios,
operaciones y fotografías pendientes antes de permitir recargar.

Verificación local: 93 unitarias, 90 de base, tipos, lint y build. PWA:
23 aprobadas y una omitida en escritorio; ocho comprobaciones adicionales
de geometría, conexión e instalación aprobadas tras el ajuste final de CSS.
Teclado y oferta de actualización controlados en pruebas, sin presentarlos
como ejecución de iOS físico. Capturas antes/después de siete pantallas y
de instalación en ES/EN/PT hasta 320 px. No se amplía la caché privada.

Sin migraciones, nuevos servicios ni activaciones de pagos o biometría.
Código 3e16d3c publicado en gymindex.app y staging.gymindex.app.
CI 39421570637 aprobada. La comprobación alojada en WebKit iPhone y Chrome
Android pasó instalación ES/EN/PT, manifiesto,
recuperación sin conexión y exclusión de páginas privadas de la caché.
Las 21 regresiones locales de navegación y operaciones también están aprobadas.
Staging pasó también acceso ficticio, aviso después del desplazamiento y menú.
Detalle de evidencias y aviso intermitente de WebKit en el recorrido sin conexión en
RELEASE_READINESS y HANDOFF.
Falta comprobar instalación, teclado y cámara en el iPhone físico del propietario.

## 20/10/2026. Preparación alojada sin fotografías de personas

Migración 84: cupo persistente por sede y fecha, cerrado por defecto. Cada llamada
de análisis, incluidos reintentos, reserva una unidad atómica. El usuario y la
aplicación no pueden aumentar el cupo. El borrado no depende de él. Colas pausadas
no gastan intentos; errores transitorios de clase permiten hasta tres intentos.
Los estados de pausa y de error indican cómo continuar con asistencia manual.

Verificación local: 93 pruebas unitarias, 90 PostgreSQL/PGlite, tipos, lint y build.
Recorrido real de Auth y paneles en Chrome escritorio, WebKit iPhone y Chrome
Android emulados con imágenes lisas y estados de error inducidos, sin llamadas
AWS. Capturas revisadas y corregido un texto genérico que confundía un fallo del
servicio con un problema de permisos del usuario.

Staging PostgreSQL: tres reservas concurrentes con una sola unidad permiten
exactamente una; fecha caducada rechazada. Migración aplicada en staging y
producción con copias de esquema, datos y roles y comparación de 72 tablas sin
alteración de datos previos. Producción sigue sin credencial AWS ni biometría.

Publicado y comprobado en ambos dominios: 6efe88466d9c12e10e766e46cf07032a2454186d.
CI 39414102335 y puertas de ambos despliegues aprobadas. Cron facial, latido,
recuperación de una tarea interrumpida y limpieza R2 comprobados en staging.
Una sola llamada AWS sobre una imagen lisa; seis archivos ficticios retirados y
cero vectores confirmados. Cupos finales a cero; ninguna sede habilitada.

Navegador alojado: subida real, imagen privada, persistencia, pérdida de conexión
y reintento aprobados en escritorio, WebKit iPhone y Chrome Android emulados.
Los primeros intentos registraron errores WebKit de precarga al interrumpir
peticiones durante navegación o cierre. Dejando terminar la red, los recorridos
normal y sin conexión pasan, sin filtrar excepciones. No demuestra ausencia de
ese comportamiento en un iPhone físico. Evidencia y límites en HANDOFF.

## 20/10/2026. Primera foto ficticia procesada con AWS real

Fotografía de seis personajes ficticios aportada por el propietario. AWS detectó
las seis caras, reconoció cinco referencias y dejó la sexta sin asignar. Revisión
en escritorio, WebKit iPhone y Chrome Android emulados, asignación manual y seis
asistencias sin duplicados, con aplicación, Auth y PostgreSQL locales y R2 real de
staging. No se habilitó procesamiento general ni producción.

Corregidos el rechazo transitorio tras crear una colección y la aceptación de un
borrado basada solo en DescribeCollection. Reintentos acotados y comprobación de
ListFaces, sin ampliar permisos. Once pruebas del adaptador; puerta completa con
91 unitarias, 89 PostgreSQL/PGlite, tipos, lint y build aprobada. Borrado externo
confirmado: cero vectores y ocho objetos R2 del lote retirados, más el objeto del
primer intento fallido. Coste de análisis estimado para 23 intentos: 0,0276 USD.

La misma imagen se usó para referencias y búsqueda. Falta medir con fotos
independientes, validar cada sede y completar cámara en teléfonos físicos y
ejecución alojada del motor. Evidencia y publicación en HANDOFF_LATEST y matriz
RELEASE_READINESS. No se presenta este resultado como precisión de un piloto real.

Corrección publicada y comprobada en ambos dominios: e278119a79ab9741aa32eedf650edfb08946eb1d.
CI 39344067198 y puertas de Vercel aprobadas para ese commit. Login accesible y
rutas de reconocimiento protegidas. Motor facial general aún desactivado.

## 20/10/2026. AWS preparado para piloto aislado

Código funcional e709ca6a81ae6d25f977d182ec6873a7bf007a88. El adaptador crea
colecciones etiquetadas y tolera la creación concurrente sin enviar imágenes a
una colección de identidad incorrecta. No requiere migración.

Verificado localmente: 87 pruebas unitarias, 89 PostgreSQL/PGlite, tipos, lint y
compilación mediante scripts/verify-release.mjs. Siete pruebas del adaptador,
con transporte AWS interceptado. No equivalen a reconocimiento real.

AWS real: usuario exclusivo de staging, sin consola, MFA del titular confirmado,
colección vacía en Frankfurt, identidad y ARN correctos, ListFaces vacío y rechazo
de DescribeCollection fuera de prefijo o región. La exigencia de etiquetas para
describir una colección inexistente falló realmente y se corrigió. Cero fotos
enviadas. Organizations y exclusión solo de Rekognition creados con autorización;
política efectiva optOut comprobada sin errores.

Credenciales solo en archivo ignorado y Vercel gymindex-staging. Procesamiento
desactivado; producción sin credencial de Rekognition. R2 de staging ya tiene
bucket privado europeo y clave exclusiva, con acceso de producción denegado.
Avisos AWS de 1 y 5 USD guardados con autorización y destinatario
verificado en la consola; no son un límite automático ni se provocó gasto para
comprobar su entrega. El propietario confirma el alcance de autorización para
R2 europeo y Rekognition Frankfurt y autoriza hasta 1 USD para el primer lote
controlado. Faltan fotos, sede o contexto privado, evidencia individual y prueba
de reconocimiento y borrado de vectores reales. No habilita producción ni una
cola abierta; el importe autorizado no configura un corte automático en AWS.

R2 externo: seis comprobaciones de acceso y diez de conservación aprobadas. Los
siete objetos de la prueba de conservación se eliminaron. SQL de esa prueba en
PGlite aislado, fechas y avisos simulados, firma caducada tras plazo real. No
equivale a comprobar el cron alojado ni a procesar caras.

Square propio: sesión comprobada, vendedor pendiente de incorporación. El titular
indica que no es autónomo ni empresa. No elegir una categoría falsa ni activar
cobros; confirmar con Square la categoría aplicable. Sandbox sigue separado.
No se ha accedido a la cuenta de Felipe ni a Aimos. Detalle en FACIAL_PILOT.md.

e709ca6 publicado en gymindex.app, con CI 39338287579 y puerta del mismo commit
aprobadas. Staging publicado con la configuración final de AWS y R2. Recorrido
de navegador con imagen lisa ficticia aprobado: subida, lectura, fecha de
caducidad, borrado y recarga. Ausencia física de ambos objetos comprobada en R2.
No acredita reconocimiento ni cámara física. Evidencias en HANDOFF_LATEST.

## 19/10/2026. Clases con varios horarios y privacidad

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
referencia program_id. Tipos, lint y compilación final aprobados. Interfaz publicada
y comprobada en ambos entornos. Los recorridos alojados finales de iPhone y
Android aprobaron; persiste una incidencia intermitente de cancelación de
precargas en WebKit de pruebas, documentada en UX_UI_AUDIT. Falta contrastarla
con Safari en un iPhone físico.
No activa pagos deportivos, biometría ni servicios nuevos. Los demás bloqueos
del piloto siguen en RELEASE_READINESS.


## 19/10/2026. Incorporación con deuda y cobertura

Publicado y comprobado: 668e33e7d43379aa460e0017fecdf54b906f6766 en gymindex.app y staging.gymindex.app. CI 39315446506 aprobada. Ambos despliegues ejecutaron la puerta de su propio commit, con 84 unitarias y 88 pruebas de base, tipos, lint y compilación.

La importación añade un modo optativo para deuda vencida en EUR, plan de origen,
fecha de corte y un período ya pagado. Revisión de totales, errores por fila,
guardado atómico e idempotencia comprobados. No crea contratos ni pagos.
La ficha mantiene acceso y deuda separados; impide solapar una nueva cuota y
permite retirar una cobertura incorrecta con motivo. Exportación incluida.

Seis pruebas dirigidas y 30 ejecuciones de navegador local aprobadas.
Migración 82 aplicada y verificada en local, staging y principal.
La matriz vigente es RELEASE_READINESS.md y detalla los límites de importación.

Siguiente trabajo: contactos y tutela reutilizables, reglas de acceso combinado,
alertas externas, medición de capacidad y restauración completa. Para migrar una
academia real falta validar el archivo de origen, el corte y el cese de sus
renovaciones. Square live y biometría no quedan autorizados por esta entrega.

## 19/10/2026. Preparación del piloto, primer bloque

La fuente única de preparación es `RELEASE_READINESS.md`. Registra por recorrido
la implementación, pruebas, entorno y bloqueos. No se declara listo el conjunto.
`RELEASE_ACCEPTANCE.md` contiene comandos reproducibles y el guion para Felipe.

Implementados comprador en reservas, justificante de tarjeta cobrada externamente,
búsqueda global paginada de academias, estado SaaS live separado de sandbox y alta
de clase en página propia. Ejemplos de incorporación ficticios. Cortesía SaaS de
72 horas elegida dentro de los dos o tres días autorizados por el propietario,
con avisos y modo consulta al vencer. No reactiva cuentas anteriormente bloqueadas.

Migraciones 77 a 79 aplicadas en local, staging y principal tras copia y comparación
de 36 tablas sin cambios en sus registros previos. Despacho de correo principal
corregido: el antiguo filtro de dos buzones impedía enviar avisos a clientes.
Staging conserva su restricción de destinatarios. No se enviaron correos nuevos
como parte de esa comprobación ni se hicieron cargos.

83 pruebas unitarias y 85 de base de datos, con 57 escenarios de navegador
aprobados entre las suites del piloto, navegación, fichas e importación y sus
reejecuciones afectadas. Tipos, lint y build aprobados. RPC alojados comprobados
con datos ficticios. Versión final ba51e39 publicada en ambos dominios. La puerta
de Vercel ejecutó las pruebas del propio checkout; CI 39285088465 aprobada.

Pendientes: importación financiera, contactos y tutela, alertas externas, medidas
de capacidad y restauración completa con Auth y archivos. Los 228 eventos de
staging se asociaron mediante Stripe y la base local a 36 suscripciones ficticias
locales canceladas. Se conservaron como eventos externos atendidos sin efectos
financieros. Migración 80 aplicada y procedencia congelada para nuevas operaciones.
Último código publicado: ba51e39. No activar Square live ni biometría por
estas mejoras. La matriz distingue límites e hipótesis.

Retorno SaaS: cinco casos adicionales aprobados con Auth local y Stripe simulado.
Un Checkout real de Sandbox, expirado sin pagar, confirmó la entrega y clasificación
automática de procedencia en staging. Son evidencias distintas y se registran
por separado en la matriz.
Migración 81 aplicada tras copia y comparación de 37 tablas: un aviso repetido
conserva su diagnóstico anterior sin ser rechazado. Regresión comprobada antes
y después. La entrega incluye 27 comprobaciones visuales de correos, sin envío
nuevo de esas plantillas.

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


## 19/10/2026. Cuenta personal de alumno implementada

Una identidad puede combinar administración y área de alumno. Cada academia
invita desde la ficha; el destinatario verifica el correo y acepta el vínculo.
Varias academias, cinturones y promociones con procedencia, exportación y permisos
privados de 30 días revocables. Los propietarios/administradores pueden confirmar
profesor y fecha de una graduación. No hay membresías administrativas automáticas.

Migración 74 aplicada en staging y principal tras copias de esquema, datos y
roles; 23 tablas anteriores idénticas dentro de cada transacción y cero vínculos
automáticos. Publicado en ambos dominios sobre 0dc29e0 y CI 39251188532
aprobada. 78 unitarias, 76 PostgreSQL y 27 escenarios locales distintos de
navegador aprobados con reejecución del caso corregido. Tres recorridos alojados:
iPhone en staging y principal, Android en principal. Entrega y límites en
HANDOFF_LATEST.md y STUDENT_ACCOUNTS.md.

La versión 74 consultaba el origen y perdía visibilidad al borrarlo o desvincularlo.
La conservación independiente se completa con la migración 75 descrita arriba.
Se mantienen la exportación y los límites: mayores de 18 años, sin compartir
pagos, identidad documental, contactos, notas, fotos o biometría. No acredita
certificación federativa; menores y tutores requieren su propio recorrido.

## 19/10/2026. Ampliación de sedes y propuesta de cuenta personal

La contratación adicional se muestra en «Sedes y personal» al agotar la capacidad.
Reutiliza el prorrateo y la suscripción de Stripe existentes. Hay resumen del pago
actual, tarifa por período, renovación conjunta y comprobación del pago pendiente.
Publicado en gymindex.app y staging.gymindex.app sobre 8e9326d, con alias
verificados. No requiere migraciones. Catorce escenarios distintos verificados
con Stripe Sandbox y datos ficticios, incluidos los reintentos tras corregir
fallos. CI 39242224357 aprobada sobre 308ab97; los ajustes posteriores de estilo
se comprobaron con compilación, tipos, lint y regresiones Chrome/WebKit.
Cuatro recorridos alojados aprobados sobre la versión final: iPhone y Android
en principal, iPhone y escritorio en staging, sin enviar pagos. Se corrigieron
la selección perdida, las columnas heredadas del presupuesto y la ocultación
del botón por la barra inferior móvil. Detalles y límites en HANDOFF_LATEST.

En esa entrega la cuenta personal estaba solo propuesta. La implementación
posterior, sus permisos y límites figuran en el apartado vigente superior.

## 19/10/2026. Revisión general, correos y aceptación contractual

Publicado en gymindex.app y staging.gymindex.app sobre b48cc9e. CI 39238599343
aprobada y tres recorridos alojados de once pantallas aprobados. Corregida también
la precarga indebida del CSV de Cobros. Cambios publicados: correos resistentes a nombres largos,
fechas y avisos de prueba corregidos; cinco documentos legales ES/EN/PT con
versiones e impresión; aceptación expresa en registro y creación de equipo.
La migración 73 ya se ha aplicado en staging y principal tras copias de esquema,
datos y roles. Veintitrés tablas idénticas dentro de la transacción, sin
aceptaciones atribuidas a usuarios anteriores. Solo los nuevos equipos inscritos
reciben 30 días tras la prueba. Los existentes mantienen sus fechas y exclusiones.

77 unitarias y 73 PostgreSQL aprobadas. Revisión de pantallas, roles, correos y
capturas en UX_UI_AUDIT.md. Detalle de pruebas, publicación y límites en la nueva
sección de HANDOFF_LATEST.md. Los seis templates de Auth de principal se han
actualizado con comparación previa y comprobación de que el resto de ajustes no
cambió. No se atribuye esa actualización a los templates de staging.

Pendientes jurídicos y operativos: revisión profesional de los documentos y de
contratos/transferencias de proveedores; recorrido automático de devolución de
archivos y conservación específica durante cambio de proveedor. El plazo de
30 días tras la prueba no sustituye por sí solo el Reglamento de Datos. Ver
LEGAL_REVIEW_2026-10-19.md. No se activan biometría ni cobros de alumnos reales.

## 19/10/2026. Categoría Negro y edición de grados publicadas

Publicado en gymindex.app y staging.gymindex.app sobre cfdf90bff129f74fe7635d25baa24cce2c7759c5. Negro agrupa los grados 0 a 10 de BJJ y BJJ Gi. Nombre y dibujo cambian a Negro / Rojo en el 7, Rojo / blanco en el 8 y Rojo en el 9/10. Historial, fechas y cómputos mantienen el nivel exacto. El gráfico reúne esas apariencias antes del límite de categorías. Otras disciplinas conservan sus reglas.

Botones de 48 px para ajustar grados, entrada numérica y teclado, límites y previsualización antes del guardado. Corregido el vaciado del selector tras guardar una edición, conservando la conducta de las altas y la recuperación ante errores. Referencias gratuitas de Arc y 21st consultadas y adaptadas bajo Impeccable, sin nuevas dependencias. Arc MCP respondió 401; se usó su catálogo y documentación públicos, sin afirmar una sesión autenticada. Detalles en UX_UI_AUDIT.md.

Migración 72 aplicada en ambos entornos con copia de esquema, datos y roles. Las 21 tablas comparadas conservaron sus valores y las funciones mantuvieron sus permisos. CI 39177871389 aprobada: 73 unitarias, 71 PostgreSQL, tipos, lint, build y exportación. Dieciséis casos locales distintos de navegador aprobados, incluidos los reintentos de los fallidos. Tres recorridos alojados aprobados: iPhone/WebKit en staging y principal, y Android/Chrome en principal. Ascensos 6 a 10, corrección, guardado y recarga, ES/EN/PT, gráfico agrupado y rayas finas de derecha a izquierda, con datos ficticios. Sin prueba física de móvil, cámara o lector de pantalla, sin cobros ni activación facial. Evidencia detallada en HANDOFF_LATEST.md.

## 19/10/2026. Auditoría, fotos y cinturones publicados

Publicado y comprobado en gymindex.app y staging.gymindex.app. Código funcional b1cc5f8d89256b97e11d709ca7488c1ed49d62c8; migración 71 aplicada con copias y comparación de 21 tablas, sin reescribir registros anteriores. Auditoría de Alumnos y componentes compartidos, fotos privadas y ascensos BJJ incluidos. Corregido también el encuadre de nuevas fotos para llenar el avatar conservando los logos.

CI 39175263909 aprobada: 72 unitarias, 71 PostgreSQL, tipos, lint, build y exportación. Veinte recorridos locales aprobados, dos de foto repetidos tras el ajuste y recorridos publicados completos en emulación iPhone/Android, con R2 real e imágenes sintéticas. Catorce grupos HTTP aprobados. Detalle, capturas, comandos y límites en HANDOFF_LATEST.md y UX_UI_AUDIT.md. No se han probado teléfonos físicos ni activado biometría o cobros. Los apartados locales siguientes describen el estado anterior a la publicación.

## 19/10/2026. Ficha de alumno y ascensos BJJ, solo local

Revisión visual adicional: rayas un 20 % más finas; negro con franja roja entre dos bandas blancas; coral con franja blanca, bordes plateados y marcas rojas; rojo con franja blanca, bordes dorados y marcas rojas. Guía oficial IBJJF descargada y dibujos de páginas 5/6 revisados. Detalle en BJJ_GRADUATION_DISPLAY.md. Cuatro recorridos de ascenso repetidos y aprobados en Chrome/WebKit tras el ajuste; los límites no se cuentan como grados.

Eliminados los enlaces de salto de ficha. La imagen abre la selección de foto con lápiz visible por hover/foco o táctil; conserva cámara, confirmación, compresión y acceso privado. Sustituido el selector habitual de graduación BJJ por Siguiente grado/cinturón con destino, fecha local editable y confirmación. Correcciones históricas siguen disponibles. Se conserva historial, idempotencia y permisos. Blanco a marrón 0/4, negro 0/6, coral 7/8 y rojo 9/10, con aviso honorífico y sin avance al 11. Migración 71 aplicada únicamente en local, sin reescribir alumnos. BJJ Gi reconocido de forma coherente por cliente y base.

Verificación de este bloque: 71 unitarias, 71 PostgreSQL, 12 recorridos de navegador distintos aprobados en Chrome y WebKit, tipos, lint y build. Incluyen selección real de archivo sintético, acceso privado, cancelación, reintento idéntico de ascenso, fecha e historial. Evidencia y fallos iniciales de preparación corregidos en UX_UI_AUDIT.md y .local/student-profile-ux. Sin push, publicación ni bases alojadas; la web pública todavía conserva la versión anterior. Se mantienen límites de dispositivos físicos y graduación infantil.

## 19/10/2026. Auditoría UX/UI local, primer bloque integrado

Encargo actual sin publicación: no se ha modificado producción ni staging, hecho push, ejecutado cargos o enviado correos a personas reales. Mapa, hallazgos, cobertura y límites en UX_UI_AUDIT.md. Se conserva el diálogo de alta existente y la ficha en página propia.

Corregidos localmente el retorno con filtros/página, la elección accidental de la primera sede/deporte, la pérdida del formulario ante fallos de red, el mensaje de nacimiento inválido, la cinta de nivel vacío, el foco de diálogos y el desbordamiento de nombres largos. El listado usa tarjetas también en tablet. Se separan matrícula y acceso y se conserva el detalle según rol. Protección de borrador reutilizada con fotos, sin guardar datos personales en el navegador. No se modifican reglas financieras, RLS, precios ni integraciones.

Verificación: 70 pruebas unitarias; 59 recorridos de navegador distintos aprobados y una cámara móvil omitida, con Chrome y WebKit emulado. Tipos, lint y build aislado aprobados. Pruebas de roles, importación, alta, clases, cobros manuales ficticios, inventario, onboarding, recuperación de contraseña con token local, plataforma con MFA y consentimiento. Capturas/mediciones ES/EN/PT y 320 a 1920 px en .local/ux-audit. No equivale a verificación física, WCAG ni a pagos externos. Pendientes precisos y comandos en el informe. Borradores limitados a la página: no se garantiza recuperación tras cerrar sesión o navegar Atrás en SPA. Sin migraciones nuevas.

## 18/10/2026. Fotos de alumnos, lector PDF y preparación facial

Implementado: foto privada de cada alumno, comprimida a WebP de 256 por 256 y hasta 64 KiB, sin metadatos, con cámara o galería, sustitución y retirada. Visible en ficha, listado y clase. Añadir alumno abre un diálogo accesible, también desde enlaces de otras pantallas; en móvil ocupa la pantalla y conserva el borrador al cerrarlo. Selector de sede más compacto. Grappling ofrece nivel propio opcional, sin imponer el catálogo BJJ. BJJ mantiene sus cinturones y reglas.

El lector abre el PDF exacto que se descarga, con texto ampliado accesible y firma después del final. Las ayudas explican que los cuatro caracteres incluyen la letra final y que el testigo es el entrenador o personal presente. El archivo aportado por el titular contiene literalmente una política antigua de prueba, no un PDF vacío. Se pide revisar los documentos antiguos sin país antes de nuevas firmas. No se alteran condiciones firmadas ni se inventan datos legales.

Preparado, no activado: adaptador AWS Rekognition, referencias vinculadas a foto, alumno, sede y consentimiento vigente; revisión de caras desconocidas, confirmación manual y deduplicación; revocación y cola persistente de borrado, con recuperación de respuestas perdidas. Producción permanece bloqueada en código. No se ha creado ninguna colección, enviado imágenes a AWS ni medido precisión. El SDK se ha probado con transporte interceptado y la revisión usa candidatos sintéticos. Requisitos de cuenta, coste autorizado, región, uso de datos, piloto y privacidad en FACIAL_PILOT.md. El titular confirma adultos autorizados, pero todavía no ha indicado una sede piloto ni aportado archivos para la prueba.

Migraciones 69 y 70 aplicadas en local, staging y principal. Copias privadas de esquema, datos y roles en .local/recognition-ready/publish. Quince tablas comparadas antes y después conservan sus valores existentes. Ninguna sede facial habilitada ni referencia externa creada. El programador facial de staging está preparado, sin instalar.

Verificación local: 69 pruebas unitarias, 71 PostgreSQL, typecheck, lint y build. Veintitrés recorridos de navegador aprobados entre Chrome y WebKit móvil, con una prueba de cámara física no ejecutada. Incluyen fotos, rechazo de acceso ajeno, formulario, progreso por deporte, PDF completo, firma, retirada y asignación sintética. Playwright CLI confirma el diálogo a 390 px, foco, cierre con Escape y ausencia de desbordamiento. Se corrigieron esperas de refresco y selectores de pruebas; no se atribuyen esos fallos a la aplicación. La revisión detectó y corrigió la caducidad infinita al firmar enlaces temporales de R2. Primera publicación d8b4577a96470fef3cf6191de02648f4de2cdd4c completada en ambos dominios; CI 39167214262 aprobada. Catorce grupos HTTP aprobados. R2 real comprobado directamente con un archivo sintético de 344 bytes: subida firmada, lectura de 256 por 256 sin metadatos, acceso privado de 60 segundos y borrado confirmado con 404. No se utilizó la interfaz publicada para esa subida. Staging tiene OBJECT_STORAGE_PROVIDER=disabled; su intento de subida detectó un control que ofrecía una función no disponible. Se ha corregido para mostrar la indisponibilidad y mantener la retirada de fotos cuando la suscripción es de solo consulta. Dos recorridos locales afectados repetidos y aprobados. Ajuste publicado y verificado con código funcional 05374c6d23d7bc9c989b9e5aaf3d3d5d7bc3674a. Principal Ready dpl_32j4KyACgcMNbXiuNYNACAjWJYmm y staging Ready dpl_8B3bqkPTAhuGXToYz2aMK7F3AAvk, con sus dominios. En staging se ha completado alta por diálogo, aviso de almacenamiento no disponible, PDF exacto de cuatro páginas, ayuda de identidad y bloqueo del proveedor facial, a 390 px y sin errores de página. El PDF descargado tiene contenido extraíble en las cuatro páginas y se ha renderizado para inspección. Catorce grupos HTTP y comparación de quince tablas de principal repetidos después de publicar, aprobados. CI final 39167701497 aprobada: 69 pruebas unitarias, 71 PostgreSQL, tipos reproducibles, typecheck, lint, build y exportación de revisión. El commit posterior de documentación no modifica el código funcional verificado.

## 18/10/2026. Portugal, Brasil y Georgia en documentos de consentimiento

Implementación y verificación local terminadas. Se añaden PT, BR y GE a los países por sede, portugués de Brasil y georgiano al lector, firma y PDF, manteniendo ES/EN/PT/DE. Portugal usa RGPD, Lei 58/2019 y CNPD. Brasil sustituye fundamento y derechos por LGPD y ANPD. Georgia usa su ley de datos, consentimiento escrito, reglas de menores y State Audit Office vigente; advierte el requisito estricto de necesidad del artículo 9. La biometría sigue desactivada. Fuentes y límites en CONSENT_JURISDICTIONS.md. No es una validación jurídica de cada academia.

Migración 68 aplicada en local, staging y principal con copias privadas de esquema, datos y roles en .local/consent-six/publish. Las trece tablas comparadas conservan todos sus valores al aplicar la migración en cada entorno. No se reescriben textos firmados, declaraciones ni hashes. Amplía valores permitidos y declaraciones de nuevas firmas, conservando los permisos y funciones anteriores.

Pruebas: 64 unitarias y 69 PostgreSQL aprobadas; diez recorridos de consentimiento en Chrome y WebKit móvil aprobados, con firma, persistencia, PDF y regresiones de idioma, retirada y nueva versión. Repetidos los dos recorridos georgianos tras corregir un fallback de nombres de país del navegador. Tipos reproducibles, typecheck, lint y build final aprobados. Tres PDF firmados sintéticos, de cuatro páginas, renderizados y revisados; comprobación de límites y extracción de caracteres aprobada. Playwright CLI a 390 px confirma selección, idioma y aviso de texto obsoleto. Detector de interfaz: sin hallazgos. No se han probado teléfonos físicos, reconocimiento real ni datos reales de alumnos.

Publicado y verificado: código funcional 64b4ab56307632c6dc4e5af7de9c12d5ac4fa124. Principal Ready dpl_7JQNaFbveTSa74X9sDE5ERVBNdab, con gymindex.app; staging Ready dpl_E7PWbFpM6BZpqxyCVH9x2nzHTda2, con staging.gymindex.app. CI 39162635426 aprobada: 64 pruebas unitarias, 69 PostgreSQL, tipos reproducibles, typecheck, lint, build y exportación de revisión. Diez grupos HTTP aprobados. Principal conserva las trece tablas comparadas también después de publicar. En staging se han completado los tres recorridos nativos PT/pt, BR/pt-BR y GE/ka a 390 px: nueva política, lectura, firma, recarga y PDF privado. Los dos documentos firmados anteriores conservan exactamente su contenido y hash. Evidencias en .local/consent-six/stage-results.json, stage-PT.pdf, stage-BR.pdf, stage-GE.pdf y sus capturas, sin secretos en Git. Los commits posteriores de documentación no cambian el código funcional verificado.

## 18/10/2026. Consentimientos por país e idioma

Publicado y verificado: país explícito por documento de sede, separado del país del equipo y del idioma. Bases para España, Irlanda y Alemania; documentos y firma en ES/EN/PT/DE. Otro país requiere texto revisado localmente. Alemania solicita autoridad competente del estado federado y explica el requisito condicionado de delegado. Cambiar contexto exige regenerar o confirmar adaptación. Detalle y fuentes oficiales en CONSENT_JURISDICTIONS.md.

Migración 67 aplicada con copia de esquema, datos y roles en staging y principal. Trece tablas conservan sus valores anteriores, excluyendo únicamente las tres columnas nuevas y vacías de políticas. Las firmas y hashes anteriores no se modifican. Código funcional f7c5fc422fec583a666419261044e454655ff7d0 publicado. Principal Ready dpl_7n2RuwnLioeQBQMAzjvhX4bRC8d1 con gymindex.app y www; staging Ready dpl_3Ptsfb8QUo5zPmfqRVfhKBUpNRXo con staging.gymindex.app. Diez grupos HTTP aprobados y trece tablas de principal conservadas también tras publicar.

Verificación: npm test, 63 aprobadas; npm run test:db, 68 aprobadas; tipos, lint y compilación aprobados. Dos recorridos nuevos de país, idioma y firma alemana en Chrome y WebKit móvil, y dos recorridos de lectura, firma, nueva versión y retirada aprobados. Además, tres recorridos de fotos/cámara sintética aprobados y una cámara móvil omitida. Un selector inicial de la prueba no coincidía con el nombre accesible; se cambió a rol combobox y se repitieron los dos recorridos afectados, sin rebajar aserciones. PDF alemán real de cuatro páginas renderizado y leído; interacción adicional con Playwright CLI a 390 px sin desbordamiento. No hay prueba en móviles físicos ni dictamen jurídico de una academia. Staging externo: nueva versión alemana, aviso de condiciones cambiadas, lectura, firma, recarga y PDF privado comprobados a 390 px. Registro sintético d5a3c6a8-7694-4b00-a18b-11c200124855; contenido y hash de la firma anterior da0587ad-5177-49a5-a7fd-1ee216498746 permanecen idénticos. Ningún dato real de alumnos utilizado. CI 39158171446 aprobada: 63 pruebas unitarias, 68 PostgreSQL, tipos reproducibles, typecheck, lint, build y exportación de revisión. Los commits posteriores de documentación no cambian el código funcional verificado.


## 18/10/2026. Catálogo y revisión del consentimiento

Código publicado: 08f6792210c95058491db4225e1b919503b7c25f. CI 39156231649 aprobada. Principal Ready dpl_AFQNR1EeRU5kbdfwdxEacGGEM6bx y staging Ready dpl_AENA6i6WYCwRraM4j9QU8U1zP73L, con los dominios correctos. Migraciones 65 y 66 aplicadas en staging y principal, después de copias de esquema, datos y roles. Trece tablas de negocio y documentos conservan los mismos registros inmediatamente después en cada entorno. Los nuevos campos de color no reescriben niveles anteriores ni evidencias firmadas.

Cinturones normalizados ES/EN/PT, opción personalizada con color, dibujo de rayas y límites BJJ comprobados en servidor. Gráficos agrupan traducciones conocidas. Valores ambiguos se conservan para que el profesor los corrija. Generador de consentimiento ampliado con datos de tratamiento exigidos, sin activar biometría ni certificar validez jurídica. Detalle en STUDENT_PROGRESS.md y CONSENT_REVIEW_2026_10_18.md.

Verificado: 62 pruebas unitarias y 67 PostgreSQL, más nueve pruebas SQL afectadas repetidas tras la compatibilidad final. Typecheck, lint y compilación local aprobados. Seis recorridos de alumnos/gráficos en Chrome y WebKit móvil aprobados; cinco de firma/fotos/cámara sintética aprobados y una cámara móvil omitida. PDF de cuatro páginas renderizado y leído, idiomas y alfabeto georgiano comprobados. Playwright CLI usado para inspección interactiva a 390 px. No se han probado dispositivos físicos. Staging externo confirma agrupación de tres traducciones, rechazo de grados inválidos y persistencia de color con un nuevo equipo ficticio. El primer intento reutilizó una identidad con un equipo anterior y contaba un cuarto alumno; se corrigió el aislamiento de la prueba, no el criterio de agrupación.

Publicación y navegación alojada comprobadas: diez grupos de comprobaciones HTTP aprobados. Firma de alumno ficticio, persistencia y PDF privado de staging comprobados también por navegador. La biometría real sigue bloqueada por sus controles técnicos y jurídicos, descritos en la revisión.

18/10/2026. Contratación SaaS publicada y habilitada en gymindex.app con Stripe real de gymindex. Primera sede: 49 EUR totales al mes o 490 EUR al año; adicional: 29/290. Sin Stripe Tax ni recargos, por decisión del titular. Siete días sin tarjeta y contratación con los días gratuitos restantes. El titular ha completado un Checkout live privado con descuento permanente del 100 %, factura pagada de cero y sin tarjeta. Ningún cargo positivo realizado.

Código funcional publicado: bba95eb8500d2aa947fac3b213a75bd9635a45c1. Principal Ready dpl_6aRim3LaaBiuHM4g7k6L6tgNfVVb, con gymindex.app y www; staging Ready dpl_qVyyTGvVeYTPKAd9qw62qVRxtU7S. CI 39152652026 aprobada: 60 pruebas unitarias, 65 PostgreSQL, tipos generados sin diferencias, typecheck, lint, build y exportación de revisión. Los commits posteriores de documentación no modifican el código funcional.

Sesenta y cuatro migraciones en principal, staging y local. La 63 añade fichas personales protegidas, varias inscripciones deportivas, progreso e historial compatible; la 64 añade agregados del resumen. Copias previas y diez tablas de negocio con idénticos registros al aplicar las migraciones en cada entorno. Principal conserva también esos registros después de la publicación. Principal tiene política SaaS live limitada a su cuenta y contratación habilitada. Cuotas de alumnos y biometría siguen desactivadas. Conservación y borrado activados por autorización expresa para equipos nuevos desde el 18/10/2026 a las 16:21:34 UTC. Las 511 cuentas anteriores quedan excluidas.

## Gráficos, fichas y permisos publicados

Resumen con seis meses de ingresos, diez movimientos de cuotas y material y cinturones por deporte. Las cifras conservan RLS y la definición económica de Informes; los profesores no reciben información financiera. Lista de alumnos con filtros y tarjetas móviles. Ficha con varios deportes, niveles y grados, clases y horas completas y desde la fecha declarada del nivel. Nacimiento e identificación opcional separados y ocultos para instructores. Conserva contratos y el importador de disciplina principal. Detalles y límites en STUDENT_PROGRESS.md.

Documento generado con los datos de la sede, proveedor y conservación declarados por la academia. Lectura, comprobación presencial, firma dibujada y PDF firmado descargable, con fecha, versión y hash. No es firma cualificada ni validación jurídica. Cambiar el nacimiento exige renovar el permiso. No se activa reconocimiento facial; las condiciones y el tratamiento requieren revisión del responsable de privacidad. Véase BIOMETRIC_CONSENT.md.

Verificación final: 60 unitarias y 65 PostgreSQL; 18 recorridos de paneles, sedes, alumnos y gráficos, y cinco de consentimiento, fotos y cámara sintética, aprobados. Una prueba de cámara se omite expresamente en WebKit móvil porque no demuestra una cámara física. Chrome y emulación de iPhone, ES/EN/PT, anchos de 320 a 1440 px, movimiento reducido y permisos comprobados. Typecheck, lint, build local y CI aprobados. Cero vulnerabilidades notificadas en dependencias de ejecución.

En staging alojado se recorrió el resumen, el filtro por deporte, la ficha, la lectura y la firma con un alumno ficticio. PDF firmado real de tres páginas, 21.843 bytes, descargado desde Vercel con HTTP 200 y no-store; revisado con Poppler. Sin errores de navegador ni desbordamiento a 390 px. Diez grupos HTTP aprobados en ambos dominios, incluidos rechazo de documentos sin sesión y procesos sin credencial. Las diez tablas de negocio de principal siguen intactas. En staging, una comprobación posterior solo encontró cambios en last_synced_at de cuatro contratos existentes; no cambiaron sus estados ni importes. La comparación inmediata de las migraciones había sido idéntica. No se restauraron ni sobrescribieron esas marcas de sincronización. Detalle en HANDOFF_LATEST.

## Resumen operativo publicado

Indicadores reales de alumnos activos, cobros netos del mes, alumnos con cuotas vencidas y asistencias de hoy. Enlaces con filtros, sede conservada y permisos de profesor. Migración 62 de lectura y filtro compatible de cuotas. 59 pruebas unitarias, 62 PostgreSQL y 14 recorridos de navegador aprobados. Comprobados enlaces, primer uso, ES/EN/PT, profesores, sede, teclado, movimiento reducido y pantallas de 320 a 1440 px. Registro de dos pagos ficticios en local comprobado hasta actualizar deuda e ingresos. Staging alojado confirma resumen, cuotas e informes con su propia cuenta ficticia; sin cargos externos. Ambas publicaciones Ready y ocho grupos de comprobaciones HTTP de acceso aprobados. Los registros de las diez tablas auditadas en principal permanecen iguales después de la publicación. Detalle en la sección más reciente de HANDOFF_LATEST.

## Conservación y borrado, evidencia anterior

Política activada en principal el 18/10/2026 a las 16:21:34 UTC, exclusivamente para nuevos equipos. Las 511 cuentas SaaS anteriores permanecen sin cambios y sin inscripción retroactiva. Un equipo ficticio creado después recibió siete días de prueba y catorce de conservación. El proceso automático encoló y envió un aviso al correo autorizado; Resend confirmó su entrega. Con fechas aceleradas solo en esa prueba, los procesos alojados eliminaron sus dos objetos R2 y sus registros operativos. Se comprobó la ausencia física de los objetos, la conservación del usuario de acceso y la ausencia de modificaciones en las cuentas anteriores. Después se retiró la identidad ficticia.

Confirmación de correo con separación, acción clara y estado de verificación. Cambios de equipo y sede con indicador visible tras cerrar el menú, nombre del destino, recuperación sin conexión y movimiento reducido. Lecturas independientes del panel en paralelo, conservando RLS y comprobación de pertenencia; no se atribuye una reducción porcentual de tiempos. 59 pruebas unitarias, 60 PostgreSQL, 14 recorridos de navegador en Chrome y WebKit móvil y diez comprobaciones externas de R2 aprobados. Se repitieron los seis registros ES/EN/PT tras ajustar la captura de pantalla. Typecheck, lint y compilación local aprobados. CI 39145580399 aprobada. Doce comprobaciones HTTP después del despliegue; confirmación publicada a 390 px con 32 px de separación y sin desbordamiento.

El reloj de la prueba, la antigüedad del aviso y la espera de archivos se aceleraron únicamente en registros ficticios. El envío, los eventos de entrega, R2 y los ejecutores de producción son reales. No se esperaron 21 días naturales ni se probaron teléfonos físicos.

## Evidencia conservada de contratación

Revisión posterior del registro público: el titular completó un alta nueva y la confirmación real del correo en gymindex.app, llegando a Tu equipo. Verificado también en Auth. Trece recorridos locales aprobados y seis registros ES/EN/PT repetidos desde la landing, en Chrome y WebKit móvil, con correo real capturado en Mailpit y confirmación en otro contexto. Se corrigió la configuración de correo local y el texto del onboarding que prometía una fecha de borrado aún no programada en principal. Dos sesiones Sandbox normales nuevas verifican 0 EUR durante la prueba y 49 EUR al terminar, sin duplicados; no se completaron en navegador por indisponibilidad del control, y se vencieron después. Los Checkouts Sandbox anteriores siguen completos y correctamente asociados. Las 59 pruebas unitarias, nueve SQL pertinentes, tipos, lint y compilación pasan. La revisión alojada no encuentra pendientes ni fallos de cobros o correo. Detalle y límites en la sección más reciente de HANDOFF_LATEST.

- Oferta privada comprobada primero con Checkout Sandbox externo: una sesión tras reintento, suscripción activa, factura pagada de cero y ausencia de cargos. Procesamiento alojado invocado manualmente, sin atribuirlo al programador automático. Los destinatarios ficticios .test no recibieron correo externo.
- Principal live: un Checkout completado, una suscripción activa y una factura de cero, sin tarjeta ni cargos. Descuento permanente del 100 % restringido al cliente del equipo Test. Cinco eventos completados sin errores, incluidos los avisos externos firmados y la recuperación del retorno. El ciclo automático de las 15:32 UTC terminó a las 15:32:06, con HTTP 200 y sin error; no se invocó manualmente para completar esta contratación. El panel cambió a Suscripción activa sin recarga manual. Portal real abierto, factura pagada y siguiente importe estimado de cero comprobados en navegador.
- Correo real de alta de la oferta: un mensaje enviado al titular por el ciclo alojado de las 15:35 UTC, HTTP 200. Resend confirmó sent y delivered mediante sus eventos firmados. No se necesitó enviar contraseñas ni invocar manualmente el correo para esta contratación.
- El encabezado muestra las siglas y el nombre del equipo a su derecha. Se conservan logos personalizados. TF y Team FM, nombres largos, enlace a configuración y ausencia de desbordamiento comprobados con Supabase Auth local y Playwright; Configurar Test observado en producción.
- Sandbox externo: Checkout sin importe inicial durante la prueba y otro Checkout con factura pagada de 49 EUR. Retorno, asociación al equipo correcto, reintentos sin duplicación y cancelación conservando el período. Portal usado en navegador; la baja de la cuota pagada se ejecutó mediante API Sandbox.
- Cuatro correos de suscripción entregados al destinatario autorizado, confirmados mediante eventos firmados de Resend. soporte@gymindex.app reenvía al buzón del titular, que confirmó la recepción. El reenvío no configura un buzón de salida para responder manualmente como soporte.
- Se corrigió account.updated de la cuenta propia de Stripe y se reprocesaron dieciséis eventos sin incidencias. Backlog de cobros de staging vacío. Se cancelaron 400 correos ficticios antiguos de principal preservando sus registros; .test ya no consume capacidad de envío externo.
- Cinco recorridos locales con Supabase Auth y navegador aprobados. Stripe está simulado en esas pruebas locales. No se confunden con los dos Checkouts externos Sandbox.
- Principal: ES/EN/PT HTTP 200; acceso privado sin sesión redirige al login y mantiene no-store. Redirección comprobada en Chrome. Procesos de correo y cobros HTTP 200, sin fallos ni pendientes; solicitudes anónimas 401. Webhook sin firma 400; evento sintético firmado de tipo ignorado 200. Esta última prueba valida configuración y firma, no acredita entrega externa live.
- Doce comprobaciones legales en cada entorno, ES/EN/PT a 390 y 1440 px, sin desbordamiento. Once scripts públicos de principal comprobados sin coincidencias con las credenciales privadas configuradas.

El panel Stripe muestra cobros y transferencias activos. La API omite requirements; el auditor lo declara no disponible y devuelve código 1 por ese control, con los otros 17 aprobados. La suscripción bonificada live no acredita un cargo bancario, 3DS ni una transferencia. Reembolsos y disputas SaaS requieren revisión operativa. Detalle y comandos en HANDOFF_LATEST.md y STRIPE_LIVE_LAUNCH.md.

## Módulos conservados y límites

| Área | Evidencia conservada | Estado publicado y pendiente |
| --- | --- | --- |
| Acceso, sedes, clases y asistencia | Auth local, navegación V5, ES/EN/PT y PWA | Publicados; teléfonos físicos y piloto supervisado pendientes |
| Incidencias | Migración 52, filtros, paginación, RLS y prueba de 45 registros | Publicadas; sin nueva condición comercial |
| Archivos y colas | Migraciones 53 y 57, diez comprobaciones R2 y dos recorridos locales. Subida y limpieza automática con archivos ficticios comprobadas en gymindex.app | Limpieza activa; sin barrido de objetos históricos sin metadatos |
| Stripe SaaS | Renovaciones Sandbox con Test Clocks y Checkout live bonificado con factura de cero | Contratación real habilitada; cobro bancario y transferencia no verificados |
| Square deportivo | SDK/3DS, tarjeta, baja, correo, renovación de credenciales, devoluciones y disputas ES/IE comprobados anteriormente en staging | Solo Sandbox; sin repetición de esos recorridos en esta entrega ni autorización live |
| Correo | Avisos con logo, deduplicación, validación del propietario y entrega firmada | Principal comercial habilitado; staging mantiene destinatarios restringidos |
| Prueba y conservación | Exportación, avisos y borrado condicionado; PostgreSQL aislado con R2 real | Activada en principal solo para nuevos equipos. Aviso, limpieza R2 y borrado automáticos comprobados con datos ficticios |
| Biometría | Consentimientos y controles de retención conservados | Desactivada; motor, revisión documental y piloto pendientes |
| Recuperación | Copias antes de migrar; restauración aislada y MFA verificados en V5 | Restauración completa de Auth, Vault, cron y almacenamiento pendiente |
| Importación | CSV con revisión, errores, idempotencia y lote de 250 fichas; escritorio y móviles emulados | Fichas publicadas; saldos, cobertura histórica y formato real anonimizado pendientes |

Los programadores de correo, cobros y archivos están alojados; no dependen del PC. Su ejecución automática fue verificada en entregas anteriores y la limpieza R2 se comprobó en principal. No se realizó un ensayo apagando el PC ni una espera natural de 21 días. Las pruebas históricas y sus límites permanecen en HANDOFF_LATEST.md, PAYMENT_STAGING.md, TRIAL_LIFECYCLE.md y R2_RETENTION.md.

## Decisiones y siguientes pasos

- El titular gestiona sus impuestos y facturas por separado. Los datos comerciales autorizados están en variables privadas; no se guardan en Git. Aimos permanece fuera de alcance.
- El titular autorizó y completó la suscripción privada de cero euros. No se exige una autocompra de 49 EUR. Cualquier futuro cargo positivo de prueba requiere autorización específica; verificar la primera operación bancaria cuando exista.
- Conservación activa solo para nuevas pruebas desde el momento registrado. Mantener excluidas las 511 cuentas anteriores y revisar las suspensiones por avisos, relaciones de pago o registros que deban conservarse.
- Square real y biometría tienen validaciones independientes. Las credenciales de staging y sus datos ficticios no habilitan ninguna de ellas en principal.
- Etapa B pendiente: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas, según STAGE_B_PLAN.md. R2 de staging, teléfonos físicos y recuperación completa conservan sus límites documentados.

Guía reproducible y recuperación: OPERATIONS_V5.md. Arranque local y evidencia detallada: HANDOFF_LATEST.md.
