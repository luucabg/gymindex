# Auditoría UX/UI de gymindex

## 29/12/2026 · Datos legales y cobros con Connect

Chrome mediante Playwright. Producción local con datos ficticios en español a 390 px, inglés a 1200 px y portugués a 360 px. Se han comprobado aviso, privacidad, contratación, tratamiento, cookies y condiciones de alumno, apertura con Intro, cierre con Espacio, ausencia de desbordamiento y separación de datos identificativos. Revisión visual en móvil y escritorio. Los acuerdos antiguos conservan su texto.

El componente de cobros se renderizó con contexto y cuentas sintéticas para cinco estados por idioma a 390, 1140 y 360 px. Se comprobó que la preferencia no se ofrece antes de verificar los eventos. Con el formulario React de contratación se comprobó el desglose de 60 € más 15 € de matrícula, el cambio de plan y la selección manual con teclado. Se conserva la indicación de prueba solo en Sandbox. Capturas locales de prueba excluidas de Git. No se ha simulado un usuario autenticado en una academia real ni dado por probado el alta externa.

## 28/12/2026 · Cámara supervisada

En la ficha y en la clase se presenta el grupo previsto para la captura autorizada. El supervisor puede revisar o descartar la foto. Guardar exige confirmar el encuadre y no inicia el análisis. Al ocultar la pestaña se descarta la previsualización pendiente. La carga ordinaria y la lista manual se mantienen separadas.

Prueba local del componente aislado con Playwright, datos ficticios y respuesta de guardado simulada. Chrome a 1366 px en español y 320 px en portugués con cámara sintética. Se revisaron encuadre, confirmación, descarte, error y reintento. WebKit a 390 px en inglés permitió comprobar la salida sin envío al no disponer de cámara. Capturas en `.local/production-117/camera-1366-es.png`, `camera-320-pt.png` y `camera-390-en.png`. Falta el recorrido con cámara física en iPhone, sesión real de supervisor y proveedores autorizados.

## 28/12/2026 · Búsquedas, demostración y alta

Antes de los cambios se comprobó la portada publicada en Chrome, a 1366 y 390 píxeles. Los dos archivos de descubrimiento respondían 404. La comprobación local incluye 1440, 390 y 320 píxeles, navegación por idioma, enlace desde la demo, filtro de pendientes, apertura de otra tarea, guardado de asistencia con teclado y entrada al formulario de alta sin enviarlo. La transición al registro desde las páginas nuevas carga el documento de destino para evitar metadatos duplicados que se observaron al navegar rápidamente entre idiomas.

Pasaron 56 pruebas de la web pública en Chrome de escritorio y móvil, y tres del recorrido nuevo en Chrome y WebKit. Se revisó la composición de las 21 imágenes de vista previa y la versión compacta. Capturas y registros locales en `.local/seo-qa/`. Emulación de navegador, sin cuentas de alumnos, envíos ni cargos reales. No se han medido clics ni conversiones de usuarios finales.

## 28/12/2026 · Presentación de la portada

En Chrome de escritorio y con emulación móvil se comprobó la apertura sin descargar la pieza antes del clic, los archivos ES, EN y PT, los ocho subtítulos, el idioma al reabrir, la posición de reproducción al cambiar de idioma, la preferencia de movimiento reducido, el cierre y el retorno del foco. También se provocó un fallo de descarga para comprobar el reintento y el acceso a la simulación. Se añadió una ruta GET nativa para que el botón siga funcionando aunque aún no estén disponibles los scripts de la página.

Se probaron 1440 × 960, 390 × 844, 320 × 640 y 844 × 390 con teclado y entrada táctil emulada. El vídeo se reprodujo al pasar de español a portugués, de portugués a inglés y de inglés a español. Al girar el móvil, los controles se desplazan a la derecha y el vídeo pasa de 364 a 552 píxeles de ancho en la vista horizontal probada. Capturas locales en `.local/video-qa-v5/`.

Se revisaron 16 fotogramas de cada MP4 web y se escuchó el audio completo, idéntico entre los tres idiomas. FFmpeg decodificó los tres archivos y se comprobaron los tiempos de inicio, las pistas y la duración. Las comprobaciones de WebKit en Windows utilizan su reproductor simulado. No prueban la decodificación en un iPhone físico.

## 28/12/2026 · Asistencias con la tipografía de la aplicación

Con Manrope, «Presente» y «Ausente» se partían en dos líneas en español y portugués. En móvil la fecha y el estado comparten una fila. La descripción de la clase y la academia ocupan todo el ancho en la siguiente. La vista de escritorio conserva sus tres columnas.

Prueba aislada con los componentes de la aplicación, tres academias ficticias y sesión simulada. Se compararon 320, 390, 640 y 1024 px en español, inglés y portugués. Pasan las 12 combinaciones con palabras completas, sin desplazamiento horizontal y con los títulos en su propia fila en móvil. Capturas anteriores y posteriores en `.local/learner-release-116/attendance-{old,new}-*.png`. Se añade a la suite privada una comprobación de líneas del texto de estado. Esta suite sigue pendiente de Supabase Auth local.

## 28/12/2026 · Invitación y cuatro pantallas del alumno

Chrome en escritorio y móvil. Prueba aislada con componentes de la aplicación, acciones del área y PostgreSQL integrado con identidades ficticias de tres academias. Se sustituyeron el enrutador, la sesión, la entrega de correo y el transporte de descarga. Se probó aceptar una ficha, abrir asistencias filtradas, distinguir una clase cancelada, seleccionar y cambiar la academia, volver a confirmar con teclado, retirar el permiso, desvincular, eliminar la copia y cerrar el área. Se comprobó la recuperación de descargas con respuestas 503, 401 y un JSON de prueba. Sin desbordamiento en los tamaños probados de 320, 360 y 1320 píxeles. Capturas locales de invitación, progreso, asistencias, permisos, escritorio y cierre en `.local/learner-release-116/`.

Se revisó el acceso sin sesión mediante Next.js y Playwright, por separado del recorrido privado. Se conservó la configuración de servicios. El equipo no dispone de Docker para ejecutar la suite privada con una instalación real y aislada de Supabase Auth.

## 28/12/2026 · Condiciones y privacidad por país

Chrome local, 1440 × 1000 y móvil de 320 × 844. Cuatro recorridos Playwright de `tests/e2e/legal-countries.spec.ts` aprobados. Se comprobaron los 34 valores del selector, ausencia de RU, cambios entre ES, BR, GE, AT, AR, CO y MX, enlaces de contacto y desistimiento, conservación del país al cambiar de idioma, salto con Intro al apartado de México y lectura de versiones anteriores de academia y alumno. Sin desbordamiento horizontal en las fichas probadas. Capturas `market.png` en la salida de escritorio y móvil de Playwright. Tipos comprobados con `tsc --noEmit` y ESLint aplicado al código modificado.

La academia que contrata dispone de enlaces contextualizados al acuerdo y las condiciones. Cambiar el país vuelve a solicitar la aceptación. La política de biometría distingue la sede y el idioma y pide texto propio en combinaciones sin plantilla. Verificación de la lógica con datos sintéticos, sin presentar una sesión privada real ni una firma de un alumno como evidencia de esta entrega.

## 28/12/2026 · Acciones disponibles por entorno

- Portada ES, EN y PT. El segundo enlace lleva al panel, situado antes de la simulación. La presentación conserva acceso a la interacción con foto ficticia. La simulación se identifica en sus distintas fases.
- Equipo, clases y asistencia. Invitación en el mismo correo, siguiente paso tras guardar la foto, sin sugerir editar una clase cancelada o de solo consulta. Acceso a clases junto al estado de reconocimiento y distinción entre disponibilidad por sede y autorización de una foto concreta.
- Cuotas. Sin proveedores de alumno configurados, se indica cómo cobrar manualmente. Se preservan las preferencias anteriores y la gestión separada de la suscripción. Operaciones distingue los bloqueos de conservación de los problemas del proveedor.
- Cobertura de regresión en tests/e2e/public-site.spec.ts, tests/recognition-readiness.test.ts y tests/tuition-options.test.ts. Los resultados de entorno se registran en RELEASE_READINESS.md.
- Chrome con Playwright. El primer control móvil detectó 17,44 px de exceso vertical. Se acortó la introducción y se ajustó el espacio de la animación conservando los objetivos táctiles. La portada ocupa la altura del primer visor sin desbordamiento horizontal en ES, EN y PT a 320×640, 360×740, 375×812 y 390×844. Se revisaron las capturas a 1440, 390 y 320 px y el flujo de teclado del panel.
- Los componentes de cobros, estado facial y procesos se renderizaron por separado con datos sintéticos, sin iniciar sesión ni efectuar escrituras. Revisión visual a 1300 y 390 px y recorrido con tabulador hasta 320 px en los tres idiomas. Estas comprobaciones no acreditan una operación autenticada de extremo a extremo.

## 28/12/2026. Prueba de actualización en los dominios

En staging y en producción se abrió la guía antes del despliegue. Un perfil temporal de Chrome con dimensiones de Android reconoció la aplicación sin errores de instalación. Se observó el paso de la caché v1 a la espera conjunta de v1 y v2. Tras pulsar Actualizar y aceptar el diálogo quedó únicamente v2 con dos rutas, `/offline.html` e `/icons/icon-192.png`. El otro dispositivo mostró la guía de iPhone sin botón de instalación de Android. Se interrumpió la red del navegador, se obtuvo la pantalla pública con estado 503 y se reintentó con éxito hasta `/es/login`. Sin excepciones de página. Se revisaron las capturas del aviso y del selector. No se instaló software en un teléfono físico.

## 28/12/2026. Instalación y correos transaccionales

- Se reprodujeron en el dominio anterior la oferta de Chrome Android al consultar iOS y la ausencia de respuesta al descartar el diálogo. El evento nativo se simuló en un Pixel 7 emulado. La aplicación publicada usaba la caché v1.
- 21 casos públicos locales en Chrome, Pixel 7 emulado y WebKit con perfil de iPhone 13. Se comprobó el manifiesto, los iconos y el tamaño de pantalla, el cambio de idioma a 320 px, la ruta de vuelta, el foco, el registro tras un fallo y la vista independiente. Se revisaron las capturas de la guía y del reintento. El navegador instaló el servicio y un sustituto real. Se comprobó la espera ante cambios y envíos pendientes, el diálogo de confirmación y el reintento con teclado. La instalación del sistema operativo y los estados de aceptación y cancelación se representan con eventos de prueba. No se verificó un teléfono físico.
- 23 mensajes en tres idiomas. Se probaron con Playwright en escritorio y móvil, en modo oscuro y a 320 px sin imágenes ni estilos incrustados. Se revisaron invitación, recuperación, código, justificante, aviso final y confirmación. Se mantienen los ceros iniciales, una acción enfocada por teclado cuando procede y nombres largos sin desbordamiento. Evidencias locales regenerables en `test-results/pwa-public`, `test-results/e2e` y `.local/correos`. La prueba de diseño no equivale a una entrega desde cada proveedor.

## 28/12/2026. Comprobación en staging tras publicar la web

Se abrió la misma cuota ficticia de 12,50 € antes y después de cambiar la versión. En la anterior, una cuota marcada como pagada mostraba el botón «Confirmar registro». En la nueva, el saldo es 0,00 €, se presenta «No queda saldo pendiente» y el botón desaparece. Se revisaron las capturas del panel a 1280 y 390 píxeles, sin desbordamiento horizontal. La cabecera, los filtros y la tabla se adaptan al ancho disponible. El Resumen y el informe coinciden en 12,50 €. Se comprobó el estado «Preparando CSV…» y la descarga en el navegador.

La lista de alumnos contiene la ficha de prueba y la clase de BJJ conserva la asistencia «Presente». La cuenta de academia recibe un 404 al abrir el área de plataforma. Sin sesión, la ruta de academia abre el acceso. La demo portuguesa permite activar Alunos y Quotas e pagamentos con Intro a 320 píxeles y en escritorio. Las dos tablas caben en la página.

Se comprobó la entrega en el buzón de prueba autorizado de la invitación y la recuperación de contraseña. El HTML recibido usa los recursos de staging y enlaces al dominio correcto. Se revisaron las pantallas intermedias de invitación y recuperación con parámetros ficticios y el aviso de enlace caducado al faltar el formato esperado. Se dejaron sin consumir los enlaces del destinatario.

## 28/12/2026. Cuota saldada con una cuenta de prueba

En staging y en la copia local, al abonar el último céntimo, la tabla decía «Pagado» y el enlace seleccionado conservaba un formulario activo con importe cero. Se reprodujo también tras recargar. No se confirmó ningún apunte adicional sobre un saldo cero.

La versión local solo presenta el formulario si el saldo es positivo. Con la cuota pagada muestra el alumno, el concepto y el aviso «No queda saldo pendiente» con `role="status"`. El formulario se reinicia al cambiar de cuota. Sin cambios en la contabilidad ni en los permisos.

Se verificó en el navegador la misma cuota antes y después de la corrección. Una devolución ficticia de 2,50 € volvió a habilitar el formulario. Tras anotar 1 €, el importe propuesto fue 1,50 €. Al anotar el resto, el botón desapareció sin recargar y siguió ausente tras recargar. Se revisó el aviso en capturas de 390 × 844 y 1280 × 720 y se comprobó el estado en español, inglés y portugués. La prueba privada de academia incluye ahora comprobaciones del formulario tras el pago y la devolución. Su ejecución automatizada requiere Supabase local.

## 28/12/2026. Alineación de textos, acciones y datos

Se revisaron 45 vistas y estados por idioma (ES, EN y PT) en Chrome mediante Playwright a 320, 360, 390, 540, 721, 768, 1024 y 1440 px. La comprobación de geometría midió desbordamientos, centros de controles en una misma fila y solapes. Se inspeccionaron capturas y se comprobaron también formularios, desplegables y las diez pestañas de la demo.

- En Alumnos, «Importar CSV» y «Añadir alumno» miden 170 × 48 px a 390 px de ancho. A 320 px se apilan. En escritorio, el buscador, los selectores y la acción miden 46 px y comparten la misma línea superior.
- En las vistas estrechas, las tablas de equipo, sesiones, academias y procesos muestran las etiquetas junto a los valores. Se revisaron las fechas de Informes y los filtros de Fotos y Cuotas. Las pestañas y los estados admiten varias líneas.
- Se comprobó el foco al abrir y cerrar el alta de alumno, el menú y el selector de idioma. En el área personal, los iconos se mantienen en una línea con las etiquetas largas en portugués.
- La cabecera de acceso, las invitaciones, la instalación y las páginas legales mantienen la marca y los idiomas en la misma fila. Las tablas de alumnos y pagos de la demo responden al ancho interior disponible.
- En los 23 modelos de correo por idioma a 320, 390 y 720 px se comprobaron la alineación de los datos, los botones y los códigos. No se hicieron envíos.

Evidencias locales en `.local/alineacion/`, incluidas `alumnos-final.png`, `alumnos-escritorio.png`, `alta-final.png`, `admin-final.png` y `alumno-final.png`. Las vistas privadas se montaron con componentes del proyecto y datos ficticios de solo lectura. Quedan fuera de esta comprobación las sesiones reales, la persistencia, los clientes nativos de correo y los dispositivos físicos.

## 28/12/2026. Correos de academia y acceso

El logo se acompaña de una ilustración decorativa según la tarea. Los plazos, roles, justificantes y códigos están en texto. Las acciones tienen foco de teclado y al menos 44 px de altura. En móvil, los datos pasan a una columna y el botón ocupa el ancho disponible. La reautenticación muestra solo el código y pide volver a la ventana original.

Playwright en Chrome comprobó 23 variantes en ES, EN y PT en escritorio y emulación móvil. También se probó a 320 px sin imágenes ni estilos de cabecera y con un nombre de academia de 160 caracteres. Se corrigió el recorte del selector de la galería y se revisaron las capturas a 320, 390, 570 y 1600 px. Evidencias locales en `.local/correos/` y `.local/revision-qa/correo-galeria.png`. Queda pendiente revisar clientes reales de correo y la entrega por SMTP.

## 28/12/2026. Información regional y acuerdos

Se accede a las guías desde la portada y el alta. El selector de documentación incluye Rusia como información, sin importes ni enlaces de contratación. Los enlaces de idioma conservan el país. En la consulta de versiones anteriores se indica qué texto se está leyendo y se puede regresar a la versión vigente. En desarrollo sin datos del titular se muestra un aviso de borrador.

En Chrome se revisaron las cuatro guías, el cambio de país e idioma, los enlaces entre documentos y el área personal de alumno. Se probó el archivo con teclado y la ausencia de desplazamiento lateral a 320 px. Se inspeccionaron los caracteres georgianos y cirílicos. Los textos locales requieren revisión lingüística profesional.

Se probaron los selectores de academia y piloto en una vista local aislada. En ambos cambiaron el huso horario y el enlace de información al alternar Georgia, Brasil, España e Irlanda. Rusia quedó fuera de ambos selectores. Queda pendiente el recorrido completo con cuenta autenticada y Supabase aislado.

## 28/12/2026. Asistencia, informes y acceso

Se conservan el diseño y la navegación del panel. En Chrome con datos ficticios se comprobó el historial de Judo, el grado de la disciplina, la visibilidad de las bajas y el retorno a los filtros a 1440 y 320 px. El aviso de marcas ocultas permite descartar solo esas marcas. La búsqueda por nombre mantiene el resto del borrador. Una lista sintética con 500 alumnos activos y dos de baja mantuvo las 501 presencias al ocultar la baja sin registro.

Se recorrieron «Ver informe» y «Ver pagos» en español, inglés y portugués. Se probaron un límite de filas, una respuesta HTML y un reintento con descarga de CSV mediante respuestas simuladas. El aviso de pagos recibidos se ajusta al ancho disponible a 320 px. También se verificó la ayuda de confirmación con teclado en los tres idiomas sin el servicio de acceso configurado.

Las pruebas de navegador del panel usaron componentes reales con lecturas sintéticas. La escritura y el acceso con cuentas privadas quedan pendientes del entorno local de Supabase.

## 09/12/2026. Presentación y acceso desde la portada

El botón se titula «Ver presentación» y abre el diálogo existente en el idioma seleccionado. El cartel, el vídeo y los subtítulos comparten versión. El título, la descripción accesible y la pista de portugués corresponden a la edición brasileña. Se mantienen los controles para pausar, cerrar, reintentar y continuar en la demo de asistencia.

La revisión del montaje comprobó las seis escenas de cada idioma. En la escena de foto se ajustó el encuadre del componente real para leer la indicación de simulación. El rodaje se realizó con datos ficticios en un entorno local separado. [Estado de la presentación](PROJECT_STATUS.md).

Pasaron 80 pruebas locales de la portada en Chrome de escritorio, Chrome con emulación móvil y WebKit. Chrome descodificó los tres MP4 en 1080p. En WebKit de Windows se comprobó la interfaz con una respuesta de vídeo simulada. Las pruebas verifican la carga tras pulsar el botón, la pista de cada idioma, el cierre y el reintento tras un error.

## 30/11/2026. Diploma de graduación

La ficha ofrece la confirmación y la descarga junto al cinturón actual. También se puede descargar un ascenso anterior desde el historial. El portal personal muestra la acción en su registro correspondiente. El diploma toma de la academia el nombre del profesor, el cinturón y la fecha registrados.

Las capturas de la ficha y el portal se revisaron en WebKit a 320 px. La página conservó su ancho. Chrome verificó la impresión en una página con un nombre japonés. Se revisaron muestras en español, inglés y portugués, incluido un nombre georgiano. Evidencia ficticia en `.local/diploma-20261130`. [Estado de la entrega](RELEASE_READINESS.md).

El nuevo dibujo ocupa 320 × 34 puntos. Se revisaron en una sola página A4 las muestras de cinturón blanco, azul con dos grados, negro con seis, ambos corales y rojo. La banda tiene margen al extremo y rayas finas. La vista imprimible usa el mismo dibujo. Muestras en `.local/diploma-belt-20261130`.

## 29/11/2026. Edición del cinturón rojo de BJJ

En staging se reprodujo que el 9.º ofrecía ascender al 10.º. Tras el cambio, «Siguiente grado» permite confirmar el 9.º y deja de aparecer. En el alta y la edición, el campo de federación solo aparece al elegir el 10.º. Se comprobó que el formulario lleva al campo vacío y que el texto escrito se conserva al alternar entre el 9.º y el 10.º.

Se probó con datos ficticios en Chrome a 1440 px y en WebKit con tamaño de móvil a 320 px. Se revisaron la ficha recargada, el historial y las etiquetas en español, inglés y portugués. Las capturas y registros están en `.local/bjj-tenth-20261129`. [Estado de la entrega](RELEASE_READINESS.md).

## 18/11/2026. Portada y acceso a la primera clase

La portada separa el botón principal de alta, la demo interactiva y el vídeo. Se revisaron capturas en español, inglés y portugués a 320, 390 y 1440 px. Los tres controles quedan dentro del primer pantallazo y ofrecen al menos 44 px de alto. La demo no solicita el vídeo. El reproductor usa el vídeo del idioma y devuelve el foco al cerrar. En móvil, cambiar de disciplina solicita solo su animación. Con movimiento reducido se usa el fotograma fijo al entrar.

Al guardar la primera sede, abrir el panel es la acción principal y configurar el horario semanal queda como opción. El nombre de equipo se propone para la primera sede y se puede modificar. El Resumen de una academia nueva ofrece crear o importar alumnos y crear su primera clase. Se revisaron las capturas de la decisión tras guardar la sede y del Resumen a 320 px. La comprobación móvil usó emulación. [Resultados y versiones](RELEASE_READINESS.md).

Capturas y registros en `.local/onboarding-release-20261118`.

## 18/11/2026. Primera lista en móvil

La revisión anterior reprodujo tres fallos. Al salir de la clase se perdían las marcas sin guardar. Hoy abría una clase sin que el profesor eligiera entre las que estaban en curso. Fotos pendientes podía quedar vacío por una búsqueda invisible. La lista ahora conserva el borrador al navegar o recargar. La selección muestra hora, clase y sede. El buscador muestra cómo borrar el nombre y conserva la sede al abrir una clase y volver.

En la compilación de producción local, Chrome y WebKit completaron el alta, la creación de alumno y clase, la recuperación tras un fallo de red y el guardado de una sola presencia. WebKit a 320 px comprobó además el foco al cerrar el diálogo, las clases simultáneas en dos sedes, una revisión concurrente y el borrado del borrador al salir de la cuenta. La pantalla confirma «Lista guardada» al volver a abrir el registro. Los datos eran ficticios.

Las capturas anteriores están en `.local/audit-20261118`. Las del borrador, lista confirmada, selector y fotos pendientes están en `.local/class-release-20261118/browser`. La comprobación móvil usó emulación.

## 14/11/2026. Salida de puntos por el contorno

La prueba en Chrome a 1440 px, con los mismos fotogramas, comparó reposo, centro y borde. El recorrido máximo subió de 6,2 a 6,9 px en el centro. Al apuntar al borde, algunos puntos salieron del contorno y el recorrido máximo fue de 8,5 px. Los puntos conservaron su tamaño y recuperaron su posición al salir el puntero o al cancelar el gesto. La entrada táctil dio la misma imagen que el reposo. Capturas y mediciones en `.local/hero-edge-20261114`.

## 14/11/2026. Respuesta del puntero y volumen del reproductor

La comparación en Chrome, a 1440 px y con el mismo movimiento, midió un desplazamiento máximo de unos 6 px por punto. La primera calibración daba 4 px y la versión original llegaba a 96 px. La imagen conservó el contorno, el tamaño de los puntos y la respuesta local. Se comprobó el retorno al retirar el ratón y que el gesto táctil deja la figura en su movimiento habitual. Las capturas comparadas están en `.local/intro-hover-20261114`.

Earshot midió −26,3 LUFS en los tres MP4, frente a −14,1 LUFS en los anteriores. FFmpeg comprobó que la imagen coincide y que el audio queda sincronizado.

## 14/11/2026. Ilustración de disciplinas y anuncios de asistencia

Se revisaron capturas reales antes y después en Chrome. A 1440 px la ilustración queda junto al titular. A 390 y 320 px queda debajo de las acciones. La prueba automática cubre reproducción, pausa por teclado, selección, movimiento reducido y detención fuera de la pantalla en Chrome y WebKit. Las capturas y los registros están en `.local/landing-particles-20261114`. Falta comprobar el movimiento en un iPhone físico.

La inspección local comprobó las once disciplinas y la recuperación tras interrumpir la descarga. Con movimiento reducido las ilustraciones adicionales se descargaron al elegirlas. En las capturas del puntero se vació la zona cercana al ratón y los puntos volvieron al retirarlo. En la primera pasada en desarrollo la prueba de precios superó el límite de tiempo en Chrome móvil. Pasó al repetirla y también en la compilación local y en producción.

La grabación en español, inglés y portugués pasó por la revisión de coincidencias y la confirmación de la lista de ejemplo en la demo. El navegador registró cero envíos. Los anuncios imprimen los pasos en pantalla y mantienen el aviso durante la simulación. Los fotogramas de comprobación están en `.local/gymindex-meta-photo-20261114/qa`.

## 14/11/2026. Reproductor con alojamiento externo

Playwright comprobó la reproducción y los subtítulos en Chrome, el diálogo en WebKit de Windows, la recuperación tras un fallo de red y el acceso a la demostración interactiva. En cuatro capturas de Chrome, a 1440, 390 y 320 px y en paisaje a 667 × 375 px, los controles y acciones caben en la pantalla. Se comprobó que las peticiones de vídeo, imagen y subtítulos salen al abrir el diálogo y se dirigen a Cloudflare. Capturas en `.local/gymindex-intro-cdn`. Pendiente comprobar el reproductor en un iPhone físico.

## 14/11/2026. Reproductor en la portada

Antes, «Ver demo de asistencia» bajaba a la simulación. Ahora abre un diálogo con el vídeo del idioma seleccionado. La revisión con Impeccable y Unslop comprobó los botones táctiles, el encuadre del diálogo y la opción de continuar a la demo interactiva. Playwright CLI reprodujo y adelantó el vídeo a 1440, 390 y 320 px y en paisaje a 667 × 375 px. Las cuatro capturas muestran los controles dentro de la pantalla. Abrir y cerrar restaura el foco.

Los doce casos específicos comprueban los tres idiomas, subtítulos, descarga por rangos y cierre. Chrome decodifica el vídeo en escritorio y emulación móvil y reintenta después de interrumpir la petición. WebKit de Windows prueba el diálogo y el aviso de error simulado. Queda pendiente la reproducción en un iPhone físico. Capturas y registros en `.local/gymindex-films-20261114`.

## 14/11/2026. Portada, consulta y revisión fotográfica

La portada publicada usaba una flecha para llegar a las disciplinas y el enlace de disponibilidad dependía de que hubiera un cliente de correo configurado. Las capturas antes y después permitieron corregir una fila de deportes desigual y una portada que se extendía fuera de la primera pantalla a 390 × 664 px. Impeccable y Unslop revisaron la jerarquía, los controles y la transición entre la toma y la lista. Las 18 combinaciones de ancho e idioma comprobadas van de 320 a 1440 px. En 320 × 568 px se conserva el desplazamiento vertical para mantener legibles las acciones y tocar los controles sin recortes.

Playwright comprueba la pausa, la selección y la reproducción, movimiento reducido, foco de teclado, recuperación de una imagen fallida y confirmación de la lista ficticia sin escrituras. También se comprobó el portapapeles en Chrome, la selección manual cuando se deniega el acceso y la apertura del acceso de Gmail con destinatario y asunto. Las pruebas no enviaron mensajes. Capturas y mediciones en `.local/landing-20261114`. La prueba móvil usa emulación.

## 13/11/2026. Primera pantalla completa y demostraciones

Impeccable, Unslop y la revisión de movimiento se aplicaron sobre las capturas de Playwright CLI. La cuadrícula del panel dejaba etiquetas demasiado juntas a 320 px. Se ajustaron la cuadrícula y los nombres breves, y se comprobó que cada pestaña deja el panel y el resto de la página en su sitio. La etiqueta de simulación queda visible sobre la animación.

Se inspeccionaron portada, disciplinas, resumen, inventario, portal del alumno y los tres estados de la demo fotográfica. La medición a 320, 390, 768 y 1440 px, en ES, EN y PT, comprobó que el inicio termina al pie de la primera pantalla, la fila de disciplinas empieza a continuación y la prueba sigue visible. Se observó la primera cara marcada antes que las demás. Capturas y registros en `.local/landing-20261113`.

La suite pública pasó 56 recorridos. Los 15 casos relacionados se repitieron tras añadir la espera de la imagen. Incluyen recuperación de una descarga fallida, movimiento reducido, guardado de una lista ficticia y navegación del panel en Chrome y WebKit. La emulación móvil no sustituye una prueba en dispositivo físico.

## 13/11/2026. Primera pantalla y asistencia por foto

Antes de editar, Playwright CLI capturó la portada publicada y el bloque que exigía elegir su única clase. La revisión con Impeccable y Unslop quitó ese paso, mantuvo a la vista la etiqueta de simulación y desplazó el panel de Team Atlas. Al revisar la primera composición se redujo el titular, se quitó el fondo del icono y se equilibraron las filas de disciplinas en móvil. Se inspeccionaron la portada, la foto, la revisión, Team Atlas y las disciplinas a 1440 y 390 px, además de la portada a 320 px en portugués. Capturas en `.local/landing-20261113`.

Pasaron los 56 casos de `playwright.public.config.ts` en Chrome de escritorio, Chrome con emulación móvil y WebKit. Incluyen alta y entrada en tres idiomas, etiqueta visible de simulación, funciones incluidas en el precio, lista de deportes centrada, estados con duplicado y sin presencias, foco de teclado y confirmación simulada sin peticiones de escritura. Se probó la interfaz en emulación móvil. No se han medido ventas ni conversión.

## 12/11/2026. Pausa en la ficha y textos de operación

La pausa se separó de la baja y quedó visible en «Cuota y acceso». La confirmación muestra la fecha y el efecto sobre mensualidades y acceso. El nombre del alumno en Cobros abre esa sección. La revisión con Impeccable y Unslop redujo la anchura del diálogo tras la primera captura y recortó texto duplicado en alumnos, cobros, inventario, fotos, horarios, incorporación, enlace del pagador y avisos comunes.

El recorrido `student-pause.spec.ts` usa una cuenta administradora ficticia, comprueba el cierre con Escape y la vuelta del foco, y captura la confirmación y el estado programado. La evidencia y los límites están en [Preparación del piloto](RELEASE_READINESS.md).

## 10/11/2026. Asistencia por foto V2

Se mantiene la composición y la marca de la portada. Impeccable y Unslop se aplicaron al mensaje, la prueba, la demo y el flujo privado de pasar lista. Se comprobó una demo de asistencia que mezclaba cuotas y una lista manual que guardaba cada fila. El nuevo bloque separa ambos recorridos. La lista distingue «Sin marcar» de «Ausente» y deja el guardado como acción principal. Tras revisar la primera captura se redujo la altura de las filas móviles. Los campos de entrada de 16 px en móvil evitan el zoom involuntario al editar. No se sustituyeron componentes ajenos al encargo.

La cobertura, los resultados y las capturas se detallan en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md). Pasaron nueve recorridos públicos en gymindex.app y el guardado de una lista ficticia en staging, en WebKit a 320 px. Quedan pendientes las mediciones de conversión y la prueba en un iPhone físico.

## 09/11/2026. Portada y configuración de deportes

Se reutiliza la dirección de diseño de la portada del 08/11. La introducción y la prueba sin tarjeta se acortan. El acceso de alumno permanece en el menú y el Aviso legal tiene un enlace directo en el pie. Revisión Impeccable y Unslop de las capturas. Las comprobaciones de composición y tamaño táctil pasaron en 15 combinaciones de anchura e idioma. Los 14 recorridos públicos específicos pasaron en Chrome y WebKit.

Deportes se edita en su grupo de Configuración. El formulario muestra el motivo de bloqueo y el enlace a la tarea correspondiente. Se comprobó que una clase creada desde otra sesión bloquea el guardado aun con el formulario abierto. Se reprodujo un aviso de hidratación al recargar un enlace interno y se corrigió moviendo los destinos al exterior del contenido plegado. Los dos recorridos de Deportes con Auth de staging volvieron a pasar en Chrome y WebKit con el aviso ausente. Resultados de los otros accesos y límites en RELEASE_READINESS. Sin prueba en dispositivo físico en este bloque.

Revisión publicada con 56 pruebas públicas en producción, catorce de entrada y dos de Deportes en staging. La prueba de idiomas conservó sus pasos y ahora comprueba el texto vigente de prueba sin tarjeta. La de registro pulsa la acción visible de alta y pasó en los tres idiomas en escritorio y móvil emulado con correo local. Las seis comprobaciones públicas de PWA pasaron en Chrome, Android emulado y WebKit.

## 08/11/2026. Portada y entradas

Cobertura: portada, menú, demo, precios, FAQ y entradas a registro, academia y alumno en ES/EN/PT. No se declaran revisados de nuevo todos los módulos privados. Se aplican Impeccable, referencias gratuitas Arc/21st y revisión de composición y contenido de Unslop, con comprobación de interacción Emil en el mismo agente. Investigación, elección y rechazos en PUBLIC_SITE_DESIGN; evaluaciones y dictamen acotado en qa/20261108-public-entry/review.md.

Corregidos el registro relegado a enlace secundario, navegación inicial que llevaba a una función pendiente, condiciones de prueba poco visibles y acceso personal ausente de portada. La hipótesis de mejorar conversión no se presenta como resultado medido. Regresiones observadas y corregidas: Escape tras clic sin foco en WebKit y etiquetas juntas a 320 px; pruebas fallidas conservadas en los registros locales y repetidas con éxito. Detector estático limpio; revisión visual en siete anchuras y 56 recorridos públicos aprobados. Seis públicos de PWA aprobados. Capturas antes/después en la carpeta QA. Publicado y comprobado en producción y staging, con CI, puertas propias y alias del mismo commit aprobados; cierre en RELEASE_READINESS.

Cierre: 4888e214b22276fddb83cf5451efdb2539fba4b7 publicado; catorce recorridos públicos nuevos aprobados por dominio y prueba táctil WebKit en producción. Sin envíos de formularios ni cobros. Versión, despliegues, evidencia y límites en RELEASE_READINESS.


## 08/11/2026. Cambiar solo la mensualidad de un alumno

Intervención acotada en la ficha, Cuota y acceso. El profesor ve precio general, período actual y próxima cuota confirmada; el diálogo existente contiene precio y duración y pasa a una revisión económica antes de guardar. Reutiliza TaskDialog con cierre opcional para la ficha, fechas y validación nativas, foco, espera y conservación del borrador. La anulación requiere otra confirmación y el precio del otro alumno no cambia. No se añaden cargos ni correos automáticos.

Consultas realizadas: búsqueda gratuita autenticada de 21st.dev, subscription price adjustment confirmation form, y catálogo público uiarc.dev/r/catalog.json. Se rechazaron los prompts de mejora de plan y urgencia de renovación de 21st porque no representan esta tarea. Se tomó como referencia de Arc la acción con espera y estado anunciados. No se descargó código ni se consumieron créditos. Impeccable mantiene la marca; revisión unslop y detector manual final sin hallazgos en nuevo componente/CSS. El índice de diseño anterior se señala como desactualizado, sin repararlo fuera de alcance.

Pruebas reales de interfaz: Chrome escritorio, WebKit iPhone y Chrome de 320 px, con compilación de producción, Auth/base de staging y datos ficticios. Revisar fechas/importes, cerrar y recuperar borrador, editar, desconectar/reconectar, acuerdo obligatorio, guardar, portal del pagador, otro alumno, anular y ES/EN/PT. Tres aprobados, sin desbordamiento horizontal ni errores de página en navegación habitual. Dos capturas adicionales del código publicado anterior en staging. Imágenes revisadas en docs/qa/20261108-student-price. No equivale a una prueba en un iPhone físico ni a validación con entrenadores.

Correcciones comprobadas: el nuevo formulario necesitaba la clase app-form para conservar tamaño de campos y casillas; se corrigió. Los colores y tamaños se ajustaron a las variables existentes tras el detector. La espera usa un indicador con respeto a movimiento reducido. Hipótesis de usabilidad: revisar el próximo importe junto a su fecha evita confundir un descuento futuro con devolución inmediata. No se presenta como una medición de comportamiento.

El ensayo que fuerza recargas completas en WebKit conserva el aviso nativo de recordatorios ya documentado. Se localizó al reemplazo de documentos, no al guardado. Se mantiene la evidencia fallida y se prueba aparte el recorrido normal por los enlaces de la aplicación; no se filtran errores ni se alteran políticas de red. Alcance publicado, versión y bloqueos en RELEASE_READINESS.

Regresiones adicionales de interfaz: la repetición sin salir de la ficha detectó un estado de éxito que ocultaba el formulario después de anular. Se eliminó esa condición y se reinicia la operación al recibir su resultado. El foco se mueve tras el commit de React, en vez de depender del siguiente fotograma. Prueba roja conservada y tres recorridos verdes con dos cambios consecutivos, anulación y reapertura; acuerdo desmarcado al preparar otro cambio.

Cierre de publicación: ceed77c61f008cf5412dd0923c1cb7291a195ebb, CI 42508389175 aprobada. Producción dpl_3yzmt3i13WP1GsGmubW4UtoQE7sE y staging dpl_CCwRvHg9vWPnC6FppVrmmePZ5euR, ambos READY, puerta propia del mismo commit aprobada y alias comprobados. Once controles HTTP y esquema 106 verificados; cinco funciones de precios/pagador coinciden entre bases. Producción sin atención operativa y sin cambios de precio pendientes de revisión. Square real y biometría siguen cerrados.

Prueba adicional en staging publicado: WebKit móvil completó desde la web el cambio de 75 a 50 EUR, consulta del pagador y anulación a 75 EUR en 21,2 segundos. Lectura independiente de Square confirma la misma suscripción, ancla original y retirada de su acción. Quinta suscripción sintética de aceptación cerrada. Dos repeticiones adicionales de la interfaz local en WebKit aprobadas. El servidor local de QA se ha detenido. La renovación futura no ha transcurrido; los límites de iPhone físico y Auth local se conservan.

## 04/11/2026. Alumno con días ya pagados

Cambio acotado con Impeccable y revisión unslop. En Cuota y acceso, desplegable nativo para la cobertura previa antes de contratar. Reutiliza ActionForm, fechas nativas, avisos y espera, sin otro modal. La confirmación explica que la academia debe detener el cobro automático anterior.

Cobertura: apertura, validación, día siguiente visible, guardado real, pérdida de conexión, acceso, fecha mínima, exención de matrícula, contratación y enlace anónimo. Chrome/WebKit a 320 px y ES/EN/PT. Ancho y capturas en .local/paid-period-20261104/screenshots, antes y después. Avisos de cobertura y próxima cuota unificados para evitar recuadros contiguos. Ningún retorno del navegador confirma dinero.

Errores comprobados: faltaba registro individual del período previo y su explicación al pagador; los caminos de cobro inmediato no esperaban un inicio futuro. Hipótesis de usabilidad: fechas junto al importe reducen dudas; no es una medición con profesores. Preferencia reversible: desplegable para tres campos. No se declara revisada toda la aplicación ni probado un iPhone físico. Publicación y resultados en RELEASE_READINESS.

dee33f1 publicado en ambos dominios. Sesión final local de catorce recorridos aprobada y cuatro recorridos de ficha/pagador aprobados en staging publicado. Capturas de Madrid y Dublín revisadas en WebKit a 320 px, sin desbordamiento horizontal ni botón de nueva contratación tras cancelar. Doce recorridos públicos móviles posteriores aprobados. El aviso nativo WebKit con reemplazo de documentos se conserva como limitación en RELEASE_READINESS.

## 01/11/2026. Coste de navegación privada

0765be8 publicado en ambos dominios, con CI y puertas propias aprobadas y doce
recorridos públicos posteriores. Estado y límites en RELEASE_READINESS.

Impeccable dirige una mejora acotada de rendimiento en AcademyLink. Se conserva
la composición actual; revisión visual con las capturas de escritorio y móvil
del bloque, sin nuevos solapamientos observados. Detector mecánico sin hallazgos.
La navegación pasa a solicitar cada pantalla al elegirla. La medición inicial
de Configuración cambia de ocho precargas a cero en escritorio y de cuatro a
cero en móvil. No se afirma una mejora medida de latencia.

La espera sigue visible, el contenedor permanece montado y se conservan sede,
idioma, filtros y enlaces dentro de la ficha. Los menús se comprueban por rol.
La lectura y firma siguen utilizando el PDF completo; solo su worker público
se sirve estático. Pruebas: 38 PWA aprobadas y una omisión de teclado táctil en
escritorio, más 36 recorridos Chrome/WebKit a 320 px, con Auth/base locales.
Evidencia y versión publicada en RELEASE_READINESS y en
.local/vercel-optimization-20261101. La comprobación física de iPhone conserva
su límite anterior. No se añaden componentes visuales ni se rehacen pantallas.

## 01/11/2026. Simplificación del trabajo diario y de la instalación

6a0b43d publicado en ambos dominios, con CI y puertas propias aprobadas y doce
controles públicos posteriores. Evidencias de publicación en RELEASE_READINESS.

Alcance: cabecera privada, menú móvil, aviso de fotos, selección de clase,
guardado de foto, paso a asistencia e instalación. La portada operativa ya
priorizaba las tareas diarias; se conserva. No se rehacen paneles ni se cambian
reglas financieras, permisos, contratos, precios o proveedores.

### Mapa y criterios observables

| Persona y tarea | Pantallas | Estados comprobables |
| --- | --- | --- |
| Profesor, preparar la foto | Inicio y aviso, Fotos, clase seleccionada | Pendiente, cámara o galería, permiso de cámara rechazado, imagen elegida sin guardar |
| Profesor, guardar y pasar lista | Foto seleccionada y asistencia de la clase | Sin conexión, reintento, guardado confirmado, asistencia todavía sin marcar, lista manual |
| Personal, orientarse | Cabecera, selector de sede, menú, cuenta | Sede y equipo visibles, carga, cambio de idioma con filtros, Escape, clic fuera, acceso limitado por rol |
| Propietario o recepción, operar | Alumnos, cuotas, material y configuración | Filtros y borradores, validación, creación real, consulta sin escritura, campos opcionales y confirmaciones |
| Cualquier usuario, instalar | Guía de instalación y regreso | Dispositivo detectado, elección alternativa, aplicación instalada, falta de conexión, actualización con cambios pendientes |

Aceptación: cámara visible sin desplazarse a 320 px, botones táctiles de al
menos 44 px, cambio de idioma sin perder sede ni filtros, una sola foto tras
reintentar, ninguna asistencia creada al guardar una foto, cuenta accesible
desde el menú y regreso de instalación a la misma tarea. No se considera un
éxito de usabilidad humana la mera superación de estas comprobaciones.

### Hallazgos y correcciones

Defectos observados en navegador: el nombre del equipo quedaba reducido a unos
pocos caracteres a 320 px; en la clase seleccionada la cámara quedaba después
de títulos, avisos y acciones repetidos, fuera de la primera ventana. Evidencia
anterior en .local/usability-20261101/before-home.png y before-photo-320.png.

Se muestra un único selector de idioma en la cabecera, con los nombres completos
al abrirlo. Conserva los enlaces y filtros, cierra fuera, al salir de la ventana
o con Escape y mantiene
foco visible. La pantalla de foto utiliza el nombre de la clase, cámara y galería
como entrada, Guardar foto como confirmación y Revisar asistencia como siguiente
paso después de la confirmación del servidor. Mantiene Pasar lista sin foto.
Los detalles de privacidad y las otras opciones no interrumpen esa tarea.

El aviso de foto conduce a esa misma clase en Fotos. No se repite ni consulta
periódicamente mientras el usuario está en ese módulo. Fuera de Fotos conserva
sus controles de conexión, visibilidad, reintento y alcance. El menú móvil añade
Mi cuenta y Cerrar sesión; los controles de administración conservan sus roles.

Hipótesis de usabilidad: mostrar primero las instrucciones del dispositivo usado
evita una decisión innecesaria. Se mantiene Otro dispositivo, el foco al elegir
y un regreso seguro a la tarea anterior. También se conserva la entrada de
alumno al instalar desde el acceso y la sede al instalar desde Configuración.
La hipótesis necesita observación con
entrenadores; las pruebas de navegador verifican el comportamiento técnico.

### Criterio y referencias

La separación entre elegir, guardar y pasar lista permite reconocer el siguiente
paso sin recordar la estructura del sistema. La información secundaria se abre
a petición. Criterio apoyado en [reconocimiento y recuerdo de NN/g](https://www.nngroup.com/articles/recognition-and-recall/),
[divulgación progresiva de NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
y [patrones cognitivos de W3C](https://www.w3.org/TR/coga-usable/), consultados en
esta revisión. No se usan supuestos universales sobre número de clics o memoria.

Impeccable y Unslop aplicados a la jerarquía, texto, foco, contraste y adaptación.
Arc: búsqueda autenticada real mobile task navigation dashboard quick actions y
documentación libre de swipe-actions consultadas. Se rechazan gestos ocultos y
dependencias nuevas para esta tarea; se conservan enlaces y detalles nativos.
21st.dev: búsqueda gratuita mobile bottom navigation task actions devuelve 401;
el inicio oficial de sesión agota la espera sin autorización. No se obtuvo una
referencia válida ni se consumió recuperación de código. No se presenta como
consulta autenticada completada.

El detector final encuentra cero hallazgos en las líneas modificadas y ninguno
no orientativo. Conserva 130 avisos orientativos de CSS anterior fuera de esta
pasada. La escala documenta tamaños de etiqueta ya usados y el verde de éxito;
no se sustituye el diseño existente para silenciar avisos.

### Verificación y límites de esta pasada

Se conservan los primeros fallos del arnés en los registros locales: un clic de
prueba caía bajo el selector abierto; dos comprobaciones aún dependían de la
estructura y nombre de proyecto anteriores; la prueba de teclado no esperaba
que Configuración dejase de estar inerte durante la carga; la simulación de una
respuesta perdida podía no llegar a page.route con un service worker. Se ajustan
los selectores sin forzar clics ni ampliar esperas, se comprueba el foco y se
exige que la inyección de error ocurra. Esta última prueba bloquea el service
worker según la documentación oficial de Playwright; su funcionamiento real
se conserva en la suite PWA. Tres reintentos aislados WebKit aprobados.

La segunda pasada reprodujo un selector de idioma que seguía abierto tras un
evento de salida de ventana. Se añade el mismo cierre que ya tenía el selector
de sede y su comprobación. Se adapta además el acceso a idiomas en las pruebas
de gestión de alumnos y horario, conservando sus validaciones de datos.
La prueba de espera del selector instala el bloqueo de red antes de cualquier
precarga y desactiva su worker; la navegación en caché podía terminar antes de
leer la animación. La primera compilación de ese ajuste detectó una variable
fuera de su ámbito en el arnés; se corrige antes de compilar y repetirlo.

Resultado local final: 129 unitarias y 128 DB aprobadas; tipos, lint y build
aprobados tras la corrección del arnés. La selección general termina con 109
aprobados y tres fallos de selectores o sincronización. Repetición complementaria
de doce aprobada y treinta casos finales aprobados sobre la compilación actual,
incluidos los tres anteriores y los regresos de instalación. PWA: 32 aprobados
y una omisión de teclado táctil en escritorio. Versión y publicación en
RELEASE_READINESS. Evidencia en .local/usability-20261101. No se han usado
alumnos reales, procesado biometría ni realizado cobros. La instalación física
en iPhone y la facilidad de uso con un entrenador siguen siendo validaciones
humanas independientes.

## 01/11/2026. Disponibilidad de cobros y verificación de publicación

457d4c2 publicado en ambos dominios, con CI y puertas propias aprobadas.
Sesenta recorridos compilados y doce controles públicos posteriores aprobados.

Defecto comprobado: una conexión Square con sede ya asignada mostraba Falta
asignar sede cuando el proveedor estaba desactivado en ese entorno. Ahora muestra
Cobros no habilitados. Se conservan asignación, permisos y bloqueo de acciones
financieras; efectivo y transferencia siguen disponibles. ES/EN/PT comprobados
con datos ficticios, Chrome y WebKit a 320 px. Capturas reales revisadas en
.local/release-test-results/tuition-availability. Se conserva la prueba roja
previa y una regresión que verifica que no aparece el botón para activar cuotas.

Impeccable y Unslop aplicados al estado modificado, sin rediseñar la pantalla ni
añadir componentes. El detector mecánico no registra hallazgos en el archivo.
La captura completa móvil incluye la barra fija en su posición de ventana;
no demuestra por sí sola cómo se descubre cada acción al desplazar la pantalla.

La revisión amplia conserva todos los fallos del arnés: rango de informe anclado
a octubre, configuración de pasarelas desactivada, precios simulados que
contaminaban otra prueba y un bloqueo de estabilidad al volver a iniciar sesión
en WebKit. El último caso pasó tres veces aislado, sin forzar clics ni ampliar
tiempos. Durante la repetición de pagos se observaron recargas continuas del
servidor de desarrollo y se interrumpió ese intento. La nueva configuración
release compila y usa el servidor de producción local para la aceptación.
Resultados finales, publicación y límites en RELEASE_READINESS.

## 01/11/2026. Preparar y firmar con el motor desactivado

Alcance limitado a los recorridos existentes de documento, firma, recuperación
de red, consulta y retirada. Impeccable en modo Operate y revisión Unslop acotada.
Sin rediseño, componentes nuevos ni cambios en los textos aceptados.

Se comprueba que una academia puede guardar el texto base con sus datos mientras
aparece Procesamiento facial desactivado. La firma multitrazo se guarda a 320 px,
se conserva al perder conexión y puede retirarse. Firmar no crea referencias
faciales. Son personas y documentos ficticios, sin análisis externo.

La revisión detecta un aviso reproducible: la copia web declaraba una altura fija
de 180 px para firmas PNG de otras dimensiones. Se usan las dimensiones del PNG
validado para conservar su proporción y reservar el espacio correcto, sin cambiar
sus píxeles ni el justificante. Se añade regresión de dimensiones y avisos del
navegador. Seis verificaciones finales PT/BR/GE aprobadas en Chrome/WebKit. Runtime f069614
publicado en ambos dominios con CI y puertas propias aprobadas. Doce controles
públicos móviles posteriores aprobados. Evidencia en RELEASE_READINESS.

Capturas antes y después en .local/consent-six y
.local/consent-usability-20261029. No se presenta esta emulación WebKit como una
prueba física de iPhone ni se declara revisada toda la aplicación en este bloque.

## 01/11/2026. País y contratación internacional

Impeccable aplicado a formularios y documentos existentes. Se conserva la marca.
El país propone una hora local editable y el error de red mantiene la selección.
La página jurídica ofrece un selector nativo, conserva el país al cambiar el
idioma y marca las notas con lang para lectores de pantalla. Se informa de EUR
antes de Stripe. La versión legal anterior permanece accesible.

Se corrigieron dos incoherencias confirmadas. El aviso de conservación mostraba
14 días para una fecha de 30 y el titular US aparecía como ES. La interfaz usa
las fechas guardadas y el mismo catálogo de países. Ajustes espera la hidratación
antes de aceptar interacción. El recorrido alojado final registra cero avisos
de hidratación en Chrome y WebKit.

26 recorridos reproducibles y cuatro regresiones ampliadas aprobados. Capturas
locales y publicadas en .local/international-20261031. 104 comprobaciones públicas
y dos altas alojadas FR/GE sobre fbb329e, sin errores de página ni desbordamiento
horizontal, incluido WebKit a 320 px. Se revisaron capturas antes y después.
La suite conserva las aserciones de errores. Los avisos de precargas canceladas
en la primera navegación forzada se conservan y el guion final espera cada carga.

El alcance de esta revisión es el recorrido internacional, la coherencia del
plazo y el país del titular. Revisión jurídica profesional, traducción integral
y Safari en iPhone físico quedan pendientes. Fuentes en INTERNATIONAL_REVIEW.md.

## 31/10/2026. Invitar al crear y consultar asistencias propias

Cobertura acotada al alta con correo opcional, entrada de alumno y nueva consulta
de asistencias. Impeccable en modo Operate, reutilizando los formularios, diálogo,
navegación personal y colores existentes. No se cambia la dirección visual.

El botón distingue Guardar y abrir ficha de Guardar y enviar invitación. La fecha
de nacimiento pasa a ser obligatoria al introducir correo. La validación conserva
el borrador y permite guardar sin invitación. Una respuesta perdida no duplica
la ficha ni el correo. La confirmación distingue envío aceptado y pendiente.

Mis asistencias usa una lista adaptable con fecha local, clase, academia y estado
en texto. Solo cuenta registros existentes. Filtro por academia y paginación
probados con una cuenta en dos academias; retirar un vínculo retira esa consulta.
Soy alumno tiene una etiqueta explícita y un objetivo táctil de al menos 44 px.
Capturas reales de Chrome y WebKit, ES/EN/PT, en .local/student-portal-20261031.
Inspeccionadas entrada a 320 px y asistencias de escritorio, 390 y 320 px.
En la revisión a 320 px se corrigió una palabra partida en la pestaña de
asistencias, asignándole espacio suficiente sin recortar la etiqueta.

Regresión de 24 recorridos aprobada, seguida de dos comprobaciones finales entre
academias. La recuperación del correo tras un error de edad detectó un defecto
real de estado en WebKit: el control recuperaba el valor anterior al vaciarlo.
Se usa el mismo campo sin controlar su valor, con lectura de input para la
etiqueta y el requisito de nacimiento. Seis repeticiones de recuperación pasan
en Chrome y WebKit. También se añadió una vuelta explícita a todas las
asistencias para un filtro cuya academia acaba de desvincularse.
Dos fallos iniciales fueron del guion de prueba y quedaron corregidos sin
reducir sus comprobaciones. Puerta completa aprobada con 120 unitarias, 126 DB,
tipos, lint y build. Publicado 5865ecd en ambos dominios, CI y puertas propias
aprobadas. Doce controles públicos móviles de acceso y registro ES/EN/PT en
producción y dos recorridos privados Chrome/WebKit en staging aprobados.
Capturas published y hosted-attendance revisadas, incluida la vista de 320 px.
El recorrido alojado verifica alta, dos academias, filtro y desvinculación;
sus fichas y clases ficticias se retiraron después de comprobar el resultado.
No se ha observado un iPhone físico.
El contexto de Impeccable informa de un sidecar de diseño anterior a DESIGN.md;
se sigue el diseño vigente y no se regenera ese auxiliar fuera de este encargo.

Documentación oficial consultada con Context7 para las funciones restringidas y
el restablecimiento de formularios tras acciones de React. Las comprobaciones
de propiedad se mantienen dentro de la función y se restringe EXECUTE por rol.
El campo de correo usa el mismo restablecimiento nativo que el resto del alta.
[Supabase](https://supabase.com/docs/guides/database/functions),
[React](https://react.dev/reference/react-dom/components/form).

## 30/10/2026. Alta, retirada, ordenación y contacto de sede

Cobertura: alta con cinturón y grados, ficha, retirada y recuperación de un
deporte, borrado confirmado, vuelta con filtros y página, ordenación por cabecera
en escritorio y selector en móvil, edición de la persona encargada de una sede.
Se mantienen marca y controles existentes. Impeccable guía la claridad y la
reducción de texto; se reutilizan BeltFields, ActionForm y TaskDialog. No hay
rediseño, librería nueva ni cambios de precios, contratos o permisos.

Grados visibles al elegir nivel. Un alta con grados iniciales genera un solo
registro de partida. Límites existentes conservados, incluido negro hasta diez;
al escribir un cinturón conocido en Personalizado se ajusta el mínimo permitido.
El borrado exige abrir el diálogo y escribir el nombre actual; cancelar descarta
esa confirmación. No se permiten borrados que pierdan cuotas, ventas, saldos o
permisos firmados. Se explica la alternativa de desactivar la matrícula.

Quitar un deporte lo mueve a Deportes anteriores, mantiene ascensos y asistencias
y permite recuperarlo. No cancela su cuota. Ordenar opera antes de paginar, con
indicador de dirección, aria-sort y conservación del contexto. Pulsar Nombre de
nuevo invierte el orden. El selector solo aparece en móvil. Buscar usa Next Form
y conserva el documento y el borrador. Una página vacía tras un borrado permite
volver a la primera sin quitar filtros. Persona encargada es un dato informativo,
no una asignación de permisos o representación legal.

Retirados párrafos repetidos de las fotos, el alta y la sede. Se mantienen
etiquetas, validación, protección de datos y consecuencias de acciones sensibles.
El detector mecánico dio avisos orientativos de colores, radios y tipografía de
la hoja existente, sin reglas bloqueantes. Los controles nuevos reutilizan el
color de error existente y el radio documentado. No se amplía la paleta.

Verificación local: 26 recorridos aprobados en Chrome y WebKit móvil, más cuatro
casos dirigidos tras revisar los límites iniciales y la pulsación repetida de cabecera.
Tres repeticiones aisladas de búsqueda, borrador y cancelación de recordatorios
también aprobadas. ES/EN/PT, anchos 320/390 px y escritorio. Capturas reales en
.local/student-management-20261030, revisadas en escritorio y móvil. Son datos
ficticios y emulación de WebKit, no observación de un iPhone físico.

Fallos encontrados en las comprobaciones: dos selectores y un interceptor de una
prueba antigua apuntaban al flujo anterior de clases. Se adaptaron al recorrido
actual, manteniendo las comprobaciones de fallo, recuperación y guardado único.
La prueba de búsqueda actuaba antes de terminar una recarga nativa; se sustituyó
esa recarga por navegación cliente y se comprueba que performance.timeOrigin no
cambia. El caso aislado de cancelación de recordatorios no produjo errores.
La prueba de grados superiores reprodujo un valor cero fuera del mínimo antes
de corregirlo. Evidencias de fallos y resultados conservadas en el directorio.
Puerta completa aprobada: 120 unitarias, 124 de base de datos, tipos, lint y build.
Runtime 12a6d15 publicado en ambos dominios y recorrido alojado completo aprobado
en Chrome y WebKit móvil. Capturas hosted-delete-desktop.png y
hosted-delete-webkit-mobile.png revisadas, con controles contenidos a 320 px.
Se mantienen las aserciones de cero errores. El guion usa el menú de la interfaz;
una recarga completa impuesta por el guion anterior cancelaba las precargas y
WebKit emitía avisos, conservados como evidencia de ese escenario. No se ha
suprimido ningún error en la aplicación. No se ha observado un iPhone físico.

## 30/10/2026. Presentación del acceso gratuito concedido

Cambio acotado en Configuración: una cuenta gratuita sin caducidad muestra su
estado en español, inglés y portugués y no ofrece contratar una suscripción.
Se conserva la presentación existente y se evita mostrar una fecha no válida
para el valor infinito de PostgreSQL. El control de escritura usa el mismo dato.

Seis recorridos con cuentas ficticias y Supabase Auth local, Chrome escritorio
y WebKit móvil, comprueban el estado, ausencia del botón de pago, navegación a
Alumnos, controles utilizables y cero desbordamientos o errores de página.
Capturas complimentary-*.png en .local/account-reset-20261030. Revisada visualmente
la captura móvil española. No se ha observado Safari físico ni iniciado sesión
en la cuenta real del cliente. Sin rediseño, animaciones ni dependencias nuevas.

## 29/10/2026. Preparación del piloto facial alojado

Recorrido observado con sesión propietaria: nueve firmas vigentes, seis subidas
de retratos, referencias individuales con confirmación real del proveedor, alta
de sesión puntual y subida de otra foto de grupo. Comparación sin enviar.
Vistas 390/320 px: foto cargada, controles contenidos, confirmación que habilita
Reconocer y revisar y cero errores de consola. Comprobación de ventana, no Safari
ni cámara físicos. Capturas en .local/facial-preparation-20261029. Sin cambios de
interfaz ni de los permisos de los usuarios.

## 29/10/2026. Firma por correo sin repetir permisos

Cobertura: propietario configura anexo, destinatario lee y firma sin cuenta,
responsable comprueba, destinatario descarga y retira. Se conserva la marca y
se reutilizan ActionForm, lector PDF y firma. Impeccable aplicado a claridad,
separación de acciones y móvil; no hay rediseño ni dependencia nueva.
Añadir modalidad de correo tiene una acción propia que explica la conservación
de permisos; editar las condiciones advierte de nuevas firmas. Confirmar el anexo
actualiza también el editor para que no vuelva a deshabilitarlo por estado antiguo.
Capturas Chrome, WebKit y Android y PDF en .local/qa/remote-* y
.local/remote-pilot-20261029. Sin desbordamiento de página en pruebas a 320 px.
Prueba física en iPhone y evidencia alojada final se distinguen en RELEASE_READINESS.

Publicado fadd978 en producción y staging con CI y puertas propias
aprobadas. Correo real de prueba y recorrido móvil con firma ficticia comprobados.
Anexo habilitado en el piloto: nueve firmas originales y texto base intactos.
Una ficha figura como menor, fuera del piloto adulto; no se han procesado fotos.
La prueba física en iPhone sigue pendiente. Evidencia, versiones y límites en
RELEASE_READINESS, sección de firma por correo del 29/10/2026.

## 29/10/2026. Firma y área personal

Cobertura real: consentimiento presencial, remoto de tutor, retirada, foto en
ficha y entrada al área personal. Móvil 320 px, escritorio, Chrome y WebKit.
Error funcional reproducido: firmas normales rechazadas por el tamaño del PNG.
Hipótesis de usabilidad atendidas: acceso del alumno poco visible y demasiadas
instrucciones en la foto. Se conserva marca, lectura del PDF y revisión de tutor.
No se consideran verificadas otras pantallas por este bloque.

Se reutilizan ActionForm, ConsentFlow, SignaturePad y las rutas training. Sin
dependencias ni referencias nuevas para estos ajustes. Impeccable conserva
la dirección visual; revisión renderizada con Playwright CLI. Firmar, correo y
retirada tienen controles contenidos a 320 px, con foco y etiquetas. El nombre
del responsable es editable; rellenarlo no marca la comprobación de identidad.
La entrada Alumno conserva el destino en registro y recuperación y no concede
acceso administrativo. No se ha probado un iPhone físico en esta entrega.
Publicado 3c3c2d8. Firma, PDF y retirada comprobados en staging a 320 px con
WebKit; entrada Alumno en ambos dominios con Chrome y WebKit. Capturas
hosted-signature-webkit, hosted-withdraw-webkit y published-*-login en
.local/consent-usability-20261029. Alcance y límites en RELEASE_READINESS.

## 29/10/2026. Foto, revisión de caras y recuperación móvil

Defectos reproducidos: el botón de confirmar seguía disponible sin foto cargada;
el listado consultaba hasta treinta trabajos cuyos candidatos podían superar
el máximo de 1.000 filas de la API, sin acceso a revisiones anteriores.
Corregidos con bloqueo explícito durante carga o error, reintento que conserva
asignaciones y páginas de cinco trabajos con orden estable.

Mejora de usabilidad: cada propuesta muestra su cara cerca del selector y el
enlace directo abre la tarea sin obligar a atravesar el editor del documento.
Es una decisión de interfaz, no una mejora medida de precisión. No crea ni
guarda referencias faciales. Se usa la imagen ya descargada, sin peticiones
adicionales por cara. Mensajes de rechazo breves y específicos en ES/EN/PT.

Comprobados 40 casos móviles distintos de fotos, firma, PDF, tutela, aislamiento,
reintento y retirada. A 320 px: campos de al menos 16 px, controles de 44 px,
sin desbordamiento horizontal; captura revisada con botón fuera de la barra
inferior. Seis repeticiones con build aprobadas. CLI en escritorio y móvil:
selección, confirmación y estado Guardado, sin errores o avisos de consola.
32 casos PWA y cámara sintética aprobados. No equivale a uso en un iPhone físico.

Impeccable conserva la dirección de marca; no es un rediseño que requiera nuevos
componentes de catálogo. Detector ejecutado una vez: 42 avisos informativos del
CSS anterior y uno por el texto a 14 px. Se mantiene para facilitar la lectura,
con el tamaño ya usado en notas del documento y firma. Sin avisos en los
componentes. Se conservan las pruebas fallidas y sus correcciones en
RELEASE_READINESS. Evidencias en .local/facial-review-20261029.

c9661de publicado en ambos dominios. Captura de staging WebKit a 320 px inspeccionada:
las vistas cercanas cargan desde R2, texto y controles legibles, botón accesible,
sin desbordamiento. Fallos inducidos de búsqueda y respuesta perdida recuperados
con dos asistencias ficticias persistentes, cero errores de página. La imagen
lisa fue eliminada de R2 y el caso quedó cerrado. Doce controles públicos móviles
y PWA aprobados tras publicar. No se ha usado una sesión privada de producción.

## 28/10/2026. Recuperación del pagador y comprobación transversal

Defectos comprobados: la interfaz conservaba el estado verificado tras caducar
el permiso y ocultaba el botón para enviar otro código. Una operación de tarjeta
ya completada podía volver a abrirse sin producir una sustitución nueva. Se
restablece la verificación visible y se diferencia un nuevo cambio de un reintento.
Textos breves en ES, EN y PT; sin cambios de marca, precios o reglas financieras.

22 casos móviles Chrome/WebKit con respuestas simuladas aprobados, incluidos
caducidad, nuevo código, segunda tarjeta, rechazo y pérdida de conexión. Capturas
ES a 320 px revisadas: alerta legible, botón disponible, sin desbordamiento y
sin conservar un éxito anterior al empezar otra operación. Detector Impeccable
del componente modificado sin hallazgos. No acredita el formulario externo real.

60 casos privados distintos con Supabase Auth y datos ficticios aprobados.
Cobertura: navegación y roles, registro y recuperación, historial personal,
ficha, cinturones y ascensos, importación, horario, inventario, fotos, deuda y
baja, documentos, firma, permisos, configuración de cobro y exportaciones.
Inspeccionadas capturas de cinturones, horario, resumen y correo largo.
La baja usa correo local y conserva la cobertura tras renovar la verificación.
La prueba antigua de incidencias ahora sigue «Revisar avisos» desde Resumen.
Tres repeticiones con build de producción, navegación Chrome/WebKit y
cinturones, aprobadas sin reproducir los avisos de streams de desarrollo.
No se declara revisada cada pantalla o combinación de estados. Safari físico
y entrega de correo externo no se repiten en este bloque.

Evidencias: `.local/reliability-20261028`, `.local/student-profile-ux`,
`.local/timetable/screenshots` y `.local/overview`. 748e3e1 comprobado en producción
con seis controles públicos móviles y PWA. d33e0ad actualiza pruebas antiguas;
su publicación final sigue en curso. La cámara física queda fuera de esta batería.

Versión 1d35127 publicada en ambos dominios. Doce controles públicos móviles
Chrome/WebKit aprobados y capturas del acceso en ambos entornos revisadas, sin
desbordamientos observados. La emulación no sustituye la prueba física.

## 27/10/2026. Publicación de la recuperación del pagador

ff57543 publicado en ambos dominios y migración 95 instalada. CI y puertas
de la misma versión aprobadas. Doce controles públicos móviles Chrome/WebKit,
ES/EN/PT y PWA aprobados. Captura del acceso de producción a 390 px revisada,
sin solapamientos ni desbordamiento. Revisadas también capturas del rechazo
y recuperación simulados a 320 px, con mensaje y botón de reintento legibles.

La respuesta alojada selecciona el SDK Sandbox correspondiente, sin enviar
datos de tarjeta. El correo de identidad llegó al buzón autorizado con SPF,
DKIM y DMARC correctos. El conector oculta el código de un solo uso y el ensayo
alojado de cambio de tarjeta agotó la espera antes de verificar identidad.
Se conserva como recorrido incompleto; los 16 casos anteriores simulan API y SDK.
No se equipara WebKit emulado a un iPhone físico, que sigue pendiente.

## 27/10/2026. Recuperación de tarjeta rechazada

Cobertura acotada a la página del pagador. El cambio de tarjeta rechazado
mostraba instrucciones de la primera contratación y conservaba el formulario
fallido. Ahora conserva la tarjeta anterior, cierra ese formulario y señala
Actualizar tarjeta para reintentar con un consentimiento nuevo. No exige otro
correo dentro de la sesión de identidad vigente. Los errores inciertos mantienen
su tratamiento y no se anuncian como rechazo seguro.

Impeccable aplicado sobre la marca existente; sin rediseño, CSS o animación nueva.
Dieciséis pruebas móviles Chrome/WebKit simuladas aprobadas, seis del nuevo
recorrido a 320 px y ES/EN/PT: rechazo, formulario retirado, consentimiento sin
marcar en el reintento, fuente distinta, un único correo y éxito. Sin desbordamiento.
Capturas en .local/square-independent-20261027/browser-results; detector mecánico
sin hallazgos en payer-page.tsx. El primer guion apuntaba a una compilación anterior;
se corrigió el servidor de pruebas y se conservaron esos fallos. Falta comprobar
el mismo cambio con Square Sandbox en el entorno publicado y un iPhone físico.

## 25/10/2026. Recuperación de fotos y consulta tras caducidad

Defectos funcionales reproducidos: foto bloqueada tras interrumpir el guardado
y ficha del alumno que falla al terminar la prueba. Se conservan selección y
reintento de la misma foto; espera, contenido inválido y fallo temporal tienen
respuestas distintas. La ficha vuelve a permitir consultar y retirar la foto
sin habilitar escrituras de cuotas. Textos en ES/EN/PT, sin rediseño.

Recorridos Chrome y WebKit móvil con datos ficticios, capturas de foto recuperada
y horario semanal revisadas. Probadas también sustitución de foto, límite de
64 KB, metadatos eliminados, aislamiento entre academias y retirada tras caducidad.
El control de cámara usa una cámara ficticia Chromium. iPhone físico pendiente.
Evidencias privadas en `.local/reliability-20261025` y matriz en RELEASE_READINESS.
También comprobados con WebKit móvil en staging: subida desde galería, dos fotos
privadas cargadas, recuperación sin duplicar y ficha tras caducidad. Captura de
390 por 844 revisada, sin desbordamiento horizontal. Archivos y cuenta sintética
retirados. Doce controles públicos móviles ES/EN/PT y PWA entre ambos dominios.

## 25/10/2026. Casillas de autorización del pagador

Defecto comprobado al abrir la cuota ficticia del iPhone en staging: la clase
compartida checkbox-label no tenía estilo y heredaba la columna del formulario.
Chrome centraba la casilla sobre su texto; WebKit también separaba las líneas.
Se corrige la clase compartida, con casilla de 20 px, etiqueta táctil de al menos
44 px y texto al lado, con separación de 12 px. Se conservan etiquetas nativas,
foco, condiciones, importes y marcado manual. Sin JavaScript ni dependencias nuevas.

Usos localizados en código: oferta del pagador, tarjeta Square, matrícula y
acciones de cuota del alumno. Se conservan los estilos específicos de matrícula;
no se ha probado ese formulario privado en navegador en este bloque.
Prueba roja: dos casos móviles fallan con casillas de 13 px antes del cambio.
Prueba verde: seis recorridos STORE y CHARGE en escritorio, Chrome móvil y
WebKit. Se comprueban tamaño, proximidad al texto, toque de la etiqueta, ausencia
de selección inicial y el flujo existente de importe y petición única.
Pasarela y API simuladas en estas seis pruebas, sin tokenización externa ni cargos.

Impeccable aplicado como mantenimiento acotado. El detector señala el tamaño
14 px ya usado en la aplicación como aviso de escala tipográfica; se conserva
la tipografía de los formularios. Sin nuevo diseño, por lo que no se consultan
Arc ni 21st para esta corrección. Evidencias privadas en .local/cloud-recovery,
checkbox-red-20261025.log, checkbox-green-20261025.log y capturas de la cuota.
Publicado b52a68d en gymindex.app y staging, con CI 40144145960 y las puertas propias de ambos despliegues aprobadas. 109 pruebas unitarias, 110 de base de datos, tipos, lint y compilación aprobados. Sin migración en las bases existentes ni activación de pagos deportivos reales o biometría de producción. La app temporal de recuperación se comprobó con 06d826a; el ajuste posterior de casillas añade seis pruebas de navegador con API y SDK simulados.
Oferta Sandbox real comprobada en Chrome y WebKit sin enviar contratación:
tres casillas sin marcar, tamaño y posición verificados y capturas revisadas.
La comprobación no tokeniza tarjetas ni resuelve las incidencias del simulador.

## 24/10/2026. Estado de operación y entrega de avisos

Mejora acotada, sin rediseño. operations-status.tsx usa las mismas causas que
el monitor y distingue sin configurar, configurado, revisión atrasada y entrega
confirmada. Muestra todas las causas relevantes para evitar que un atraso
oculte un fallo HTTP. Separa trabajos retenidos de los pendientes accionables.

Tres pruebas completas con Auth/MFA reales y pagos desactivados: escritorio,
WebKit iPhone y Android. Configuración, fallo HTTP ficticio, latido viejo,
entrega pendiente y confirmada verificados. Capturas en .local/v5/screenshots,
operations-alerts-*.png, revisadas. Sin solapes ni desbordamiento de página;
la tabla operativa ancha conserva su desplazamiento horizontal en móvil.
Los pesos tipográficos de WebKit Windows requieren contraste en Safari físico.
Impeccable detect --json del componente devuelve []. No se consultan Arc/21st
ni se introducen dependencias para este mantenimiento de un componente existente.
Las simulaciones de UI no sustituyen los dos correos reales recibidos en Gmail.
Publicado a39ce3e en gymindex.app y staging, con CI 40116786714 y puertas propias del mismo checkout aprobadas. Migración 91, monitor nativo activo y comprobaciones públicas móviles aprobadas en ambos dominios. Las entregas reales de avisos se han probado en staging; en producción se ha verificado configuración y ejecución del monitor, sin introducir un fallo artificial.

## 24/10/2026. Tarjeta y entorno Square

Sin rediseño. Fuente f5bc3f7 publicada en ambos dominios. Quince recorridos
locales Chrome, móvil y WebKit: STORE/CHARGE, autorizaciones, petición única,
comprobación de estado y baja con red perdida. SDK y API simulados, sin cargo.
Capturas revisadas, sin solapes ni desbordamiento. Cuatro cargas alojadas del SDK
Sandbox real con ofertas simuladas en Chrome/WebKit, sin tarjeta ni tokenización.
Seis comprobaciones públicas móviles con PWA y protección de acceso aprobadas.
No acredita interfaz Production habilitada, sesión administrativa principal o
Safari físico. Fallos iniciales por consultar casillas antes de cargar se
conservan; se corrige la espera sin cambiar validación. Evidencia browser-fixed.log,
production-smoke.json, sdk-main/stage.json y capturas en .local/square-live-prep.

## 24/10/2026. Confirmación de baja y pérdida de conexión

Defecto comprobado: una baja aceptada dejaba visible la siguiente renovación
si la recarga del estado fallaba. Captura real de staging mostró la transición;
el ensayo con red interrumpida la reprodujo de forma persistente. Corregida la
condición compartida del estado de baja, sin rediseño ni cambio de permisos.
Un rechazo conserva el estado anterior y permite reintentar. Después de una
aceptación se ocultan renovación y oferta de pago, aunque falle la recarga.

Seis casos Chrome escritorio/móvil y tres WebKit ES/EN/PT aprobados con API
simulada. Capturas reales de tarjeta y baja de staging a 390 px revisadas, sin
desbordamiento; API externa confirma cambio sin pago adicional. Impeccable
conserva la marca; detector mecánico sin hallazgos. No se consultaron nuevos
componentes Arc/21st: es una corrección de estado, no un rediseño.

Publicado `8feb1c5` en staging y producción. Tres casos WebKit alojados por dominio,
con respuestas simuladas; capturas revisadas. El primer intento alojado no
interceptaba las solicitudes tras activarse el Service Worker: tres fallos
conservados. Guion aislado según Playwright, sin modificar la PWA. Seis accesos
públicos móviles en producción con controlador PWA activo, sin errores de página
ni desbordamiento. No acredita Safari físico ni arregla el desafío de Square.
Informe externo separado en SQUARE_SANDBOX_INCIDENTS.md.

## 24/10/2026. Mensualidad y matrícula: cobertura verificada

Se conserva el diálogo de tarifa y el formulario de asignación. Matrícula opcional
con precio visible, selección obligatoria de nueva alta o exención y resumen de
primer pago, mensualidad posterior y renovación. El pagador recibe el mismo desglose.
La excepción se explica sin alterar deudas anteriores. No se requiere crear dos
tarifas para diferenciar a los alumnos antiguos.

Impeccable: revisión dirigida, sin rediseño ni nueva dependencia. Detector sin
hallazgos en tres componentes. Se mantuvo DESIGN.md frente al sidecar previo
inconsistente. La revisión de captura detectó el checkbox separado de su texto;
se corrigió solo esa etiqueta con alineación, área táctil y adaptación a pantalla.

Comprobaciones: tests/integration/initial-enrolment.spec.ts, 2/2 en aplicación local
y 2/2 en staging alojado, Chrome y WebKit móvil. Elección obligatoria, guardado,
exención, fin de mes, datos anteriores, ES/EN/PT y ausencia de desbordamiento.
Pagador contratado en Chrome/WebKit a 320 y 390 px, sin errores de página.
Capturas revisadas: price-iphone-webkit-hosted.png,
contract-charge-iphone-webkit-hosted.png y payer-after-new-webkit-320.png, en
.local/enrolment. Publicado b5bce56; login principal ES/EN/PT comprobado en ambos
motores. No se abrió una sesión administrativa en producción.

Límite: el SDK de tarjeta completa el pago Sandbox, pero el simulador externo de
3DS emite TypeError en setAttribute. Ambos guiones conservan ese fallo; no se
presentan como libres de errores. Square y el ejecutor alojado verifican el pago.
Safari físico, incluida su tipografía, sigue pendiente. La fecha de baja externa de Square
23/11 no coincide con el fin pagado 24/11; la interfaz conserva este último.
La discrepancia de proveedor queda abierta en RELEASE_READINESS.

## 23/10/2026. Uso cotidiano del entrenador

Refinamiento del panel existente, sin rediseño general. Impeccable en modo Operate.
Revisión y ejecución por un único agente según la instrucción del titular.

| Pantalla | Rol y tarea | Estados comprobados | Cobertura |
| --- | --- | --- | --- |
| Resumen | Propietario e instructor: foto, lista, alumno, aviso | Academia vacía, con clase, con incidencias y solo consulta | Navegador, enlaces y datos reales del fixture |
| Configuración | Propietario: equipo, cuenta, plan y exportación | Plegado, abierto, borrador, enlaces directos, retorno, caducidad | Chrome y WebKit; CSV descargado y leído |
| Menú y selector | Propietario, encargado e instructor | Foco, Escape, toque exterior, módulos prohibidos, varias sedes | ES/EN/PT y anchos 320, 390, 720 y 1280 |
| Fotos y clases | Entrar desde tarea y cambiar de sede | Lista de clases, sin foto, horario y navegación de detalle | Navegador, sin subir fotos ni activar reconocimiento |
| Alta de equipo | Propietario | Dos sedes, reanudación, cambio de nombre y retorno al panel | Suite onboarding, Chrome y WebKit |
| Alumnos, cuotas, material e informes | Entrar y regresar | Ruta, título, selección y desbordamiento | Navegación; no repetir aquí todos sus procesos comerciales |

Hallazgos confirmados y correcciones:

- Pasar lista abría Horario semanal. Ahora abre la vista de sesiones.
- Cambiar de sede en Fotos regresaba al resumen. Se conserva el módulo, también
  en Reconocimiento y Configuración; se descartan detalles de otra sede.
- Los enlaces a ajustes cerrados no abrían el contenido. Se abre el grupo y se
  conserva la navegación nativa por anclas en AcademyLink. Funciona al repetir
  el mismo enlace y al entrar desde otra pantalla. El equipo tiene destino propio
  aunque el rol no pueda editar su logo.
- Se mantiene el aviso compacto con el total real. El detalle y sus acciones
  siguen en Cuotas y cobros; los enlaces antiguos de incidencias aún funcionan.

Hipótesis de usabilidad, todavía sin ensayo con entrenador: priorizar foto y lista,
mostrar únicamente los primeros pasos incompletos, separar ajustes por tema y
llamar Menú al menú móvil reducirá búsquedas y lectura. La posición anterior de
las gráficas y la longitud de Ajustes se comprobaron visualmente. No se atribuye
una mejora porcentual ni una medida de velocidad no realizada.

Referencias consultadas:

- Arc: búsqueda autenticada dashboard/sidebar/actions y bloque command-palette.
  Se descarta instalarlo por añadir una búsqueda oculta para tareas que necesitan
  botones visibles. Referencia: https://uiarc.dev/components/blocks/command-palette.
- 21st CLI: dos búsquedas gratuitas, admin dashboard quick actions mobile navigation
  y dashboard sidebar. Ambas fallan con catalog search failed y UV_HANDLE_CLOSING.
  Catálogo público consultado en https://21st.dev/community/components; no se
  afirma consulta autenticada correcta ni adopción de código. Sin compras.
- https://www.nngroup.com/articles/progressive-disclosure/ como referencia de
  agrupación progresiva, sin convertir una recomendación en prueba con usuarios.
- Next Link onNavigate y useLinkStatus contrastados mediante Context7. Se conservan
  precarga y espera existentes; navegación nativa solo para anclas de la página.

Pruebas y límites:

98 unitarias y 101 DB aprobadas; tipos, lint de fuentes y compilación aprobados.
Lint inicial incluyó por error el directorio generado .next-admin-ux; se repitió
excluyendo exclusivamente ese artefacto local. Después se archivó el directorio
generado y npm run lint completo pasó sin exclusiones. No se desactivaron reglas
de código.
El detector Impeccable se ejecutó una vez y devolvió 216 avisos orientativos de
escalas literales en los CSS existentes, sin hallazgos bloqueantes. Se conserva
la escala visual del panel y no se cambian archivos ajenos por estos avisos.

Primera regresión: anclas de Ajustes fallaron en Chrome y WebKit. Corregidas y
repetidas. El primer fixture asumía una incidencia, pero el alta ya generaba otra;
la aserción ahora contrasta el total con la RPC. El fixture caducado no podía
escribir saas_accounts mediante service_role; usa el mantenimiento de pruebas
con proyecto explícito, sin conceder permisos nuevos. Descarga CSV aprobada.

WebKit emitió un error de acceso al endpoint de desarrollo y otro durante una
navegación completa del guion que interrumpía solicitudes RSC. Se conservan los
registros. El recorrido diario se verifica sobre la compilación, pulsando los
accesos reales de la aplicación, y mantiene la aserción de cero errores de página.
No se ha filtrado ni silenciado ningún error en el producto o en la aserción.

Ejecución en .local/admin-ux: journeys-built.log, verified-journeys.log,
export-check.log, roles.log, final-journeys.log, unit-final.log, db.log,
lint-final.log, lint-clean.log, types-final.log y build-final.log. Los registros de las primeras
iteraciones contienen fallos; consultar el resultado posterior del caso corregido.
Chrome y WebKit utilizan Auth y base de staging con identidades nuevas ficticias.
Docker no responde; no se afirma Supabase local. Para repetir en el entorno local
completo: npm run test:private -- tests/integration/admin-clarity.spec.ts
 tests/integration/navigation.spec.ts tests/integration/onboarding.spec.ts.
El ejecutor alojado de pruebas necesita SUPABASE_TEST_WORKDIR y project-ref
coincidentes; sus secretos nunca entran en Git.

Capturas antes/después inspeccionadas en .local/admin-ux: before-desktop,
before-mobile, settings-before-mobile, overview-final-desktop,
overview-final-mobile, settings-final-mobile y account-final-mobile. Sin
solapamientos observados en esas pantallas. Menú y controles táctiles conservan
su espacio; no se alteran precios, condiciones ni proveedores.
Publicación comprobada: d43cc8c en gymindex.app y staging.gymindex.app, CI
39875718148 aprobada y despliegues Ready. 16 escenarios distintos aprobados en
las suites dirigidas de interfaz. published-smoke.mjs comprobó después el recorrido
alojado de staging en Chrome y WebKit a 390 px, sin errores de página, más el acceso
público de producción en ES/EN/PT. Capturas staging-chrome-overview,
staging-chrome-settings, staging-webkit-overview y staging-webkit-settings revisadas.
Safari físico y comprensión real del entrenador pendientes. No se atribuye esta
verificación privada de staging a una sesión autenticada de producción.

Limitación visual observada al revisar las capturas alojadas: WebKit en Windows
muestra Manrope variable con pesos más finos que Chrome, incluso en títulos. Es
compatible con la incidencia abierta del motor de pruebas, no demuestra un fallo
en Safari de iPhone. Fuente: https://github.com/microsoft/playwright/issues/43004.
No se cambia la fuente de marca para compensar el simulador; contrastar pesos y
legibilidad en el teléfono físico. No se atribuye igualdad visual entre motores.

## 20/10/2026. Firma a distancia y caras pendientes

Se mantiene la ficha y el lector existentes. Nueva alternativa Enviar documento
por correo para quien no está presente; no abre otra cuenta ni el panel. Los
estados Solicitud activa, Firma recibida pendiente de comprobar y Firmado describen
operaciones distintas. La academia registra cómo comprobó identidad y tutela;
la fecha de firma no se sustituye por la comprobación. Los errores conservan datos.
La solicitud muestra su caducidad y los documentos antiguos no se reescriben.

Misma validación de píxeles en firma presencial y remota. Se reutilizan lector,
canvas y correo de marca. La revisión visual detectó la importación ausente de
consent.css y una jerarquía tipográfica incorrecta. Corregidos; botones táctiles,
lector, espacios y margen para el aviso de conexión conservan el sistema visual.
No es un rediseño ni requiere nuevas referencias o bibliotecas.

Dieciocho recorridos locales aprobados, incluido el flujo remoto completo en
Chrome, WebKit iPhone y Android emulados. Una cámara sintética omitida en WebKit.
Sin desbordamiento en las comprobaciones nuevas. Detector Impeccable sin hallazgos
mecánicos. La limitación SameSite de WebKit Windows está documentada, con controles
de origen probados. No equivale a validar Safari físico o una firma jurídicamente.

Verificación publicada de 9cfde44: tres recorridos completos alojados en staging
con correos recibidos y firmas ficticias, en escritorio y emulación móvil. Cero
errores de página y desbordamientos. Revisadas capturas de lectura, firma y éxito,
correo real a 390 px y páginas de los PDF pendiente y aceptado. Conservan márgenes
y controles táctiles, sin solapamientos observados. No se retoca el diseño sin
un defecto concreto. ES/EN/PT públicos comprobados también en producción.
Evidencias ignoradas: .local/remote-consent-release/stage-*.png, hosted-*.png,
delivered-mail-mobile.png, stage-browser.json y production-smoke.json.

## 20/10/2026. Vigencia del permiso separada de su archivo

Corrección funcional, sin rediseño: el formulario nuevo explica la autorización
hasta retirada y deja el archivo del justificante en personalización opcional.
El documento completo y el PDF contienen las mismas cláusulas guardadas. Las
versiones previas mantienen su contenido y plazo. La ficha diferencia permiso
firmado, condiciones actualizadas, permiso finalizado y retirada.

Cobertura de DB: separación de fechas, idempotencia, baja y reactivación,
retirada en modo consulta, exportación, permisos, copia inmutable y limpieza.
95 unitarias y 94 pruebas DB aprobadas. Navegador final: 15 aprobadas y una cámara
sintética omitida, en Chrome y WebKit iPhone. Comprobados alta, lectura, firma,
descarga, baja, reactivación sin restaurar permiso y retirada. PDF español
renderizado con Poppler; páginas de vigencia y firma revisadas sin solapamientos.
Detectados y
corregidos CRLF que duplicaba texto y etiqueta accesible del selector. Evidencias
en .local/consent-lifetime-initial-failures; no se debilitan comprobaciones.

Código 931c92d publicado en ambos dominios, migración 85. Recorrido alojado de
staging aprobado en Chrome escritorio, WebKit iPhone y Chrome Android con datos
ficticios, sin errores de página ni desbordamiento. Creación, lectura, firma,
descarga y retirada; copia y huella conservadas. Capturas reales en
.local/consent-lifetime-release/stage-*.png. No acredita un teléfono físico.
El primer intento del control público coincidía con el campo de recuperación;
se acota la prueba al formulario de acceso. Repetición ES/EN/PT aprobada.


## 20/10/2026. Documento base sin redacción obligatoria

Fricción comprobada: ocho apartados técnicos vacíos impedían generar el texto.
Se completan con condiciones de la plataforma, se propone país e idioma y se
separan lectura y personalización. Los datos reales del responsable siguen
siendo necesarios. No se introduce una garantía jurídica ni una renuncia general
de responsabilidad. Aplicación de Impeccable como aclaración del recorrido,
conservando marca y componentes; sin rediseño ni dependencias.

Verificación funcional: 15 recorridos aprobados y una cámara Chromium omitida en
WebKit. Guardado base sin tocar textos técnicos, validación, persistencia,
personalización de versión 2, cambio de país sin perder texto, firma, copia,
retirada y aislamiento. La revisión se desmarca al cambiar identidad o plazo.
Etiquetas explícitas para los textos precompletados.

Capturas reales de Chrome y WebKit móvil en .local/qa/consent-default-*.png.
La captura completa de WebKit muestra el artefacto conocido del enlace fijo de
salto. Inspección adicional del viewport mediante CLI: 390 x 664, sin
desbordamiento y con skipOverContent false. La captura del viewport fue revisada.
No acredita teclado virtual, lector de pantalla o Safari de un teléfono físico.

Tres errores iniciales de precarga cancelada conservados. Los documentos firmados
se cargan al abrirlos; se mantiene la comprobación sin filtros de pageerror y el
pase final completo pasa. No se declara resuelto un fallo del motor de WebKit.
Fase 92af25f publicada y contrastada en ambos dominios.

## 20/10/2026. Recuperación de acceso real

Defecto confirmado y reproducido: el retorno PKCE del correo predeterminado
abría los equipos y omitía la elección de contraseña. Se conserva explícitamente
el tipo recovery. La pantalla diferencia recuperar acceso de confirmar un alta;
marca, estructura, permisos y destinos existentes conservados. Impeccable aplicado
como aclaración del recorrido, sin rediseño ni componentes nuevos.

Configuración de staging contrastada con el correo efectivamente entregado:
SMTP y seis plantillas personalizados; primer envío aún anterior, segundo con
marca, logo, idioma y enlace propios, delivered y abierto hasta set-password.
No usar únicamente un diff de configuración como evidencia de entrega.

18 casos locales de Auth en escritorio y WebKit móvil, dos flujos de firma
ficticia y seis comprobaciones públicas de recuperación ES/EN/PT en ambos
dominios. Capturas inspeccionadas, sin desbordamiento ni solapamiento. Cero
pageerror en las comprobaciones alojadas. Código 97f9939 publicado con puertas
del mismo commit. No se ha verificado la firma real de participantes ni iOS físico.

## 20/10/2026. Revisión facial con problemas de red

Fallo reproducido: sin recuperación directa tras fallar la búsqueda de alumno;
el botón de reintento no existía. Añadido con foco de vuelta al campo, estado de
carga inicial y descarte de respuestas canceladas. El texto ya distingue la foto
subida de la asistencia pendiente de confirmar. Sin cambio de permisos ni diseño.

Nueve recorridos aprobados con Auth y PostgreSQL locales, coincidencias sintéticas
y errores de red inducidos. Escritorio, WebKit iPhone y Chrome Android; duplicado
bloqueado, asignación e ignorar, permiso ausente, aislamiento, corte de red y
respuesta perdida. Capturas en .local/recognition-ready revisadas sin solapamientos
ni desbordamiento horizontal. Detector Impeccable sin hallazgos. Pendiente cámara
física y medición con fotografías independientes; no se presenta precisión real.
Código 44328d4 comprobado en staging con WebKit: foto privada cargada, búsqueda
recuperada y foco conservado, respuesta perdida seguida de confirmación repetida,
dos asistencias persistidas una sola vez. Sin desbordamiento ni errores de página.
Capturas hosted-review-error-iphone.png y hosted-review-saved-iphone.png revisadas.
Coincidencias sintéticas explícitas; archivo retirado físicamente de R2 al cerrar.

## 20/10/2026. Pérdida de conexión y recordatorios

Defectos comprobados en PhotoReminders: peticiones sin conexión, solapamientos y
consulta pendiente sin cancelar al perder red. Corregidos sin cambiar interfaz,
texto, marca o permisos. Se conserva el aviso de trabajo pendiente y se consulta
al volver a la página o recuperar conexión. Cambios recibidos durante una consulta
se agrupan para no perder una actualización ni lanzar peticiones simultáneas.

32 PWA aprobadas y una omitida, tres flujos de clase reales locales aprobados.
El test del aviso verifica ahora desplazamiento efectivo superior a 200 px,
sin depender de que haya terminado el desplazamiento suave. Capturas del aviso
y evidencia en .local/pwa-network y .local/pwa-polish.

El aviso nativo se reproduce fuera de la aplicación en el WebKit instalado:
documento en reemplazo, petición rechazada antes de salir y rechazo capturado.
Coincide con [la incidencia de WebKit registrada en Playwright](https://github.com/microsoft/playwright/issues/43120).
No se presenta una repetición aprobada como corrección del motor. No se añaden
listeners de beforeunload a las consultas de fondo ni filtros de errores.
Guion físico y resultados de publicación en RELEASE_ACCEPTANCE y HANDOFF.
Código cb09c22 publicado y comprobado en ambos dominios. Staging: seis ciclos
alojados de pérdida de conexión y recuperación, trabajador PWA activo, cero
consultas de recordatorios sin red, una respuesta 200 al recuperar cada ciclo,
sin errores de página. Capturas hosted-offline-iphone.png y
hosted-offline-android.png revisadas. Producción: instalación ES/EN/PT, caché y
pantalla sin conexión comprobadas. No se declara ejecutada la prueba física.

## 20/10/2026. Uso cotidiano en PWA

Alcance: acceso, instalación, navegación de propietario, resumen, alumnos, clases,
fotos, cuotas, material y configuración. Capturas antes/después en escritorio,
WebKit con perfil iPhone y Chrome con perfil Android. Solo datos ficticios.
No se han auditado de nuevo reglas de cobro, consentimiento ni precisión facial.

Defectos reproducidos: aviso sin conexión fuera de pantalla al desplazarse
(top -88 px en WebKit y -1254 px en Android); filtros de incidencias a 13 px en
móvil. Corregidos con aviso persistente y campos a 16 px. Las siete pantallas
inspeccionadas no presentaron desbordamiento horizontal antes ni después.

Mejoras de prevención: actualizar queda bloqueado ante un formulario editado,
una operación pendiente o una foto seleccionada. Se conserva la confirmación
de recarga. Se espacian las consultas de actualización al volver a la ventana
(como máximo una por minuto). El menú no ofrece instalar dentro de la PWA.
Texto de instalación más breve en ES/EN/PT, sin pedir otra cuenta.

Adaptación de teclado: el formulario modal usa la altura visual disponible y
oculta la navegación inferior mientras se escribe con teclado en pantalla.
No se aplica al zoom ni al teclado físico. La prueba controla las métricas de
VisualViewport: Windows WebKit informa cero puntos táctiles, por lo que se
introduce explícitamente ese dato en la simulación. No es evidencia de un iPhone
físico. Primer intento: 19 pruebas aprobadas, una omitida y ese caso fallido.

Evidencias en .local/pwa-polish: before-*, after-*, offline-*, keyboard-*,
pwa-tests.log, keyboard-debug.log y visual-after.log. Las capturas de teclado
muestran el área útil simulada; no una captura del teclado de iOS.
La revisión visual mantiene la marca y los componentes actuales. No procede
recuperar componentes de Arc o 21st para estas correcciones compartidas.
Impeccable señala colores y medidas heredados como avisos de documentación;
no se ha introducido una nueva paleta ni una dependencia.

Referencias técnicas consultadas mediante Context7:
[VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport),
[caché PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching)
y [estado de conexión](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine).
La detección de conexión no acredita que un servidor esté disponible; se
conservan los errores reales y la protección de datos de los formularios.

Producción: código 3e16d3c comprobado en WebKit iPhone y Chrome Android emulados.
Instalación en ES/EN/PT sin desbordamiento, manifiesto, pantalla sin conexión y
retorno al acceso aprobados, sin errores de página. Caché limitada a offline.html
y el icono público de 192 px. Capturas hosted-install-gymindex.app-* revisadas y
reporte hosted-gymindex.app.json. No se han escrito datos privados en producción.
Staging: misma versión, acceso ficticio, aviso persistente con desplazamiento
efectivo mayor de 200 px y menú móvil comprobados en ambos motores. Capturas
hosted-private-offline-* revisadas. La última ejecución pasó sin errores de
página ni filtros de excepciones; un intento previo registró un aviso de red
intermitente de WebKit en el recorrido con desconexión forzada. No se declara corregido y queda
incluido en la comprobación pendiente de Safari físico. Resultados completos
y ajustes del guion en RELEASE_READINESS.md y HANDOFF_LATEST.md.

## 20/10/2026. Contraste alojado en staging

Código 6efe884: mismo recorrido en escritorio, WebKit iPhone y Chrome Android
emulados. Subida real a R2 con imágenes lisas; lectura, pausa y persistencia
comprobadas. Corte deliberado de red conserva la selección; reintento guarda.
Capturas hosted-iphone-class.png y hosted-android-paused.png revisadas, sin
desbordamiento horizontal ni solapamiento del contenido inspeccionado.

Primeras ejecuciones fallan por mensajes WebKit de precarga cancelada durante
navegación/cierre, incluso sin corte deliberado. Se conserva el fallo en
hosted-ui-normal-report.json. Comparación esperando finalización de las
peticiones: recorridos normal y sin conexión pasan sin filtrar excepciones.
No se declara corregido un fallo de Safari ni verificado un teléfono físico.
Evidencias en .local/aws-pilot/hosted. No se amplía la cobertura a otros módulos.

## 20/10/2026. Reconocimiento pausado y recuperación

Alcance: ficha del alumno, fotos de clase y resultado de reconocimiento.
Nuevo aviso sin animación de proceso cuando el cupo está agotado o caducado;
se mantiene navegación y asistencia manual. Las fotos y resultados previos
siguen accesibles. Error de servicio separado de imagen sin caras.

Comprobado contra compilación de producción local con Auth/PostgreSQL reales,
imágenes lisas y fallos de tarea inducidos. Chrome escritorio, WebKit iPhone 13
y Chrome Pixel 7 emulados, sin errores JS ni desbordamiento horizontal.
Capturas .local/aws-pilot/hosted/*-paused.png e iphone-service-error.png.
La revisión visual detectó el texto genérico de guardado y permisos en el
estado fallido; sustituido por Análisis no completado y prueba repetida.
Detector Impeccable sin hallazgos. No rediseño, componentes nuevos, Arc o 21st
necesarios para esta corrección de estados. No se acredita cámara física.

## 19/10/2026. Horario semanal, fotos y privacidad

Comprobación final del 20/10/2026. Publicado y comprobado:
297457ba20e9d35689f2a7dc7dd4b2ededbc9417 en gymindex.app y
staging.gymindex.app. CI 39330998475 aprobada. Cada despliegue superó
85 pruebas unitarias, 89 de base, tipos, lint y compilación. Migración 83 aplicada
con copia y comparación de las 71 tablas previas.

Cobertura: incorporación del equipo y horarios, consulta semanal, alta y edición
de una clase con varias franjas, duplicados, clases simultáneas, sesión puntual,
asistencia manual, búsqueda de fotos y páginas legales. No se declara auditado
el resto de la aplicación en esta entrega.

Defectos confirmados: el guardado anterior admitía dos reglas iguales. Edición
de horas serializadas con segundos rechazaba el nuevo formulario; corregido.
Hipótesis de usabilidad: dar prioridad al horario y agrupar horas bajo una clase
reduce repeticiones. Falta validarlo con un entrenador, no se presenta como un
estudio de usabilidad.

Se mantiene una página para la edición extensa. Formulario bajo demanda,
borrador conservado tras error, aviso de salida, resultado guardado y conflicto
sin sobrescribir cambios de otro editor. Controles de día y color de 44 px,
foco visible, etiquetas y movimiento reducido. El color es complementario al
nombre. Fechas y zona horaria conservadas.

Referencias consultadas con autenticación comprobada: Arc, búsqueda
"weekly class schedule calendar event cards tabs", y documentación de Tabs.
21st, búsqueda "weekly schedule calendar events". Se inspeccionó la imagen real
de Calendar With Event List, id 25353 de shadcnspace; se adoptan agrupación,
color suave y horas legibles. Meeting Booking Calendar, id 38035, descartado por
su flujo de reservas. Sin instalar componentes ni añadir dependencias.
Impeccable mantiene marca, espaciado y jerarquía existentes.

Antes: captura de escritorio y duplicado reproducido con datos ficticios.
La captura móvil inicial no es evidencia válida porque aún estaba cargando.
Después: capturas de los tres navegadores, comprobación interactiva adicional
con Playwright CLI, foco y botones de día, y dos pruebas finales dirigidas.
La primera revisión visual detectó columnas estrechas y opciones de color en
seis filas. Se corrigieron anchos por concurrencia y selector de color en dos
filas. Capturas en .local/timetable/screenshots. En capturas completas WebKit
Windows muestra la barra fija dentro de la página; las de área visible se
revisan por separado. Pendiente Safari y cámara en dispositivo físico.

Privacidad: se retira el rótulo de versión anterior. NIF y dirección se limitan
al aviso legal. Archivo histórico conservado por trazabilidad de aceptaciones.
Fuente oficial: https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758#a10.
No se afirma que eliminar datos obligatorios pueda garantizar el cumplimiento.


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

## 19/10/2026. Importación con situación económica

Se conserva la página de importación y se añade una opción explícita para deuda
y cobertura. Plantilla ES/EN/PT, fecha de corte, totales, errores por fila,
confirmación del cese anterior y resultado persistente. Sin rediseño ni dependencias.

Tres recorridos nuevos y 27 regresiones aprobados en Chrome escritorio, WebKit
iPhone y Chrome Android. Elegir otro archivo conserva sede, origen, modo y fecha.
Una pérdida de conexión permite reintentar. La ficha distingue acceso y deuda.

Captura previa alojada de staging y capturas locales de revisión y ficha en
.local/pilot-import. La captura de página completa de WebKit muestra un artefacto
del enlace de salto. Las capturas de área visible, con fuentes cargadas, no lo
reproducen. Se revisaron Android y WebKit iPhone en producción y WebKit iPhone
en staging. Sin desbordamiento horizontal ni errores JavaScript. La tipografía
se ve más fina en WebKit Windows pese al mismo peso CSS y fuentes cargadas.
Queda contrastar legibilidad en Safari de un iPhone físico. No acredita una
auditoría completa de accesibilidad.

## 19/10/2026. Operación del piloto y cortesía SaaS

Cobertura: reserva con alumno o venta sin ficha, búsqueda del comprador, errores
y borrador de reserva; referencia de tarjeta externa; alta de clase, error de
horario y retorno con filtros; plataforma con MFA y búsqueda fuera de la primera
muestra; aviso SaaS durante cortesía, modo consulta y recuperación. ES/EN/PT,
Chrome escritorio, WebKit iPhone y Chrome Android con datos ficticios.

Corregidos: comprador omitido, confusión entre tarjeta registrada y cargo integrado,
clase creada al final del listado y menú móvil que podía cerrarse tras un toque
temprano durante la inicialización. La página de clase conserva el contexto;
la reserva sigue siendo una tarea breve en diálogo. Se reutilizan los controles.

24 ejecuciones de piloto, nueve de navegación y 24 de fichas e importación
aprobadas, contando las reejecuciones de escenarios afectados. Se actualizó el
selector duplicado de Crear clase y se añadió el producto previo necesario para
probar su ajuste. La revisión visual detectó un pendiente engañoso tras devolver
material: ahora se distingue cobrado neto y unidades devueltas en ventas entregadas,
manteniendo separados dinero y existencias. Sus tres recorridos se repitieron.
Revisión de capturas
previas y finales en `.local/pilot`; captura del área visible y geometría DOM
descartaron un artefacto de página completa de WebKit. No acredita dispositivos
físicos ni una prueba con entrenadores. iPhone en staging y Android en principal
comprobaron el bloque publicado ba51e39. Correos de cortesía: nueve variantes
ES/EN/PT y tres anchos, 27 comprobaciones y capturas sin enviar mensajes.
Guion humano en `RELEASE_ACCEPTANCE.md`.
Repetición alojada en iPhone staging sobre ba51e39: comprador, referencia externa,
estado de pago, alta de clase y retorno con filtros aprobados, sin errores de
JavaScript ni desbordamiento horizontal. Capturas de comprador y justificante
inspeccionadas. Cinco casos adicionales de retorno SaaS local aprobados; se acotó
el selector de la prueba al aviso de contratación, separado del estado del menú.
No se rediseñó la marca ni se incorporaron bibliotecas visuales.

## 19/10/2026. Cobros, material y fotos de clase

Cobertura real: propietario, instructor y navegación de responsable; vistas
de una y varias sedes; ES/EN/PT; alta, error, espera, éxito y retorno. No se
realizó una auditoría completa de módulos ajenos al encargo.

Hallazgos comprobados y correcciones:
- P1. El alta de producto estaba oculta en un desplegable y el vacío pedía
  añadir sin acción visible. Botón Añadir producto y diálogo breve con foco.
- P1. SKU obligatorio sin necesidad operativa. Campo opcional, con UUID como
  identidad interna y conservación de los códigos existentes.
- P1. Cobros mezclaba tareas y configuración. Vistas separadas y creación de
  cuota contextual. Se conserva el aviso de que registrar no realiza cargos.
- P1. La selección de varias sedes necesitaba un paso explícito antes de cargar
  alumnos. Consulta válida sin sede, sin elegir silenciosamente la primera.
- P2. La foto exigía buscar la clase dentro de otra sección. Acceso Fotos bajo
  Clases y acceso móvil permanente, con listas y carga real reutilizada.
- P2. Ayudas dentro de etiquetas alteraban el nombre accesible. Ayudas SKU y
  ajuste de unidades separadas y enlazadas con aria-describedby.

Decisiones de diseño: Impeccable, modo operativo, conserva marca y controles.
Consulta real a Arc: dashboard empty state primary action product inventory,
seguida de empty-state. Consulta gratuita a 21st.dev: dashboard inventory empty
state action, tres resultados. Se inspeccionó Activity Empty State. Adoptada
la orientación a la siguiente acción; rechazadas animaciones decorativas,
instalaciones y tarjetas técnicas de actividad. No se añadieron dependencias.
La revisión visual previa al detector consta en assessment-a.txt. Detector
de cuatro componentes sin hallazgos. Revisión realizada por un único agente,
sin evaluación independiente ni estudio con usuarios.

Capturas: before-inventory, before-payments, product-form, products, received,
prices, photos-list, photo-saved y dialog-validation bajo .local/operations-ux.
Revisadas vistas de escritorio y móvil; sin desbordamiento observado. Menús,
Escape, foco, borrador, validación, controles por rol y movimiento reducido
probados. La captura de página completa muestra la barra fija a la altura del
viewport; no significa que el contenido quede permanentemente inaccesible.

Pruebas locales: alta sin SKU, stock inicial, reintento, aislamiento, reserva,
cobro registrado, entrega, devolución, traslado y concurrencia; cuota, pago,
tarifa e incidencias; foto sintética persistida y acceso a lista. Los primeros
fallos de automatización fueron selectores exactos que incluían ayuda/opciones
y el rechazo automático del aviso de borrador. Se ajustaron pruebas y etiquetas,
sin eliminar comprobaciones ni debilitar permisos. Producción se registra en
la entrega vigente después de verificar el despliegue.


### Cierre publicado de este bloque

Versión funcional 28b3969 en ambos dominios, con CI 39270221323 aprobada.
Migración 76 con copia previa y 34 tablas existentes conservadas. Capturas
alojadas en .local/operations-ux/hosted-main y hosted-stage, revisadas para
pagos y fotos en móvil. El encabezado de fotos compartía un nombre de clase
con la demo pública y quedaba estrecho en iPhone; se aisló su estilo y se añadió
una comprobación de ancho y de imagen realmente cargada.

La revisión estática Impeccable no encontró patrones en los cuatro componentes.
La ejecución en una página local también señaló ayudas existentes de 10 px,
longitud de línea, sombra y padding. Son avisos de criterio visual; no se presentan
como una certificación de accesibilidad ni se cambió la marca para silenciarlos.

Quince ejecuciones operativas y nueve de navegación aprobadas en local. En
producción, Android completó el recorrido de alta, cobros, foto R2, asistencia
e idiomas. WebKit completó staging y los pasos funcionales principales de
producción. Las primeras pruebas alojadas con navegaciones forzadas informaron
cancelaciones y errores de acceso en precargas. Se conservaron esos fallos;
no se cambiaron CSP, permisos ni precarga para ocultarlos. La repetición por
enlaces normales en WebKit, con espera de carga, terminó con cero errores y
cero peticiones fallidas. Registro: hosted-main/webkit-network.json.
No se ha verificado hardware físico ni explicado definitivamente el diagnóstico
de las precargas canceladas en aquellas navegaciones automatizadas.

Las pruebas alojadas contienen registros de pago ficticios en una organización
ficticia y no llaman a proveedores de cobro. Staging no tiene R2 configurado;
la carga alojada se verificó en el proyecto principal solo con imágenes sintéticas.
La identificación biométrica automática continúa desactivada.

## 19/10/2026. Copia personal del historial

Cobertura: invitación con conservación, activación para vinculaciones anteriores,
estado guardado, academias anteriores, exportación sin vínculo de origen,
permisos de consulta y eliminación de copia. Se conserva la navegación actual.
La ficha administrativa explica que desconectar no elimina una copia ya guardada.

Corrección comprobada: el historial anterior desaparecía al borrar el origen.
La migración 75 lo conserva sin dar acceso al equipo ni copiar datos operativos.
Cada registro desconectado informa desde cuándo no recibe actualizaciones.
Hipótesis de usabilidad: separar Mis academias y Academias anteriores ayuda a
entender la situación sin mezclar matrícula actual con trayectoria. No se ha
realizado un estudio con usuarios.

Capturas reales locales antes y después de conservar y borrar el origen:
`.local/student-archive/{desktop,iphone,android}`. Seis recorridos nuevos completos
aprobados, además de los doce anteriores. Incluye no tener ninguna academia
vinculada y conservar el acceso, los registros y la exportación. Sin desbordamiento horizontal ni
solapamientos observados. Una primera prueba de limpieza falló por permisos y
referencias de incidencias; se corrigió el mantenimiento de datos ficticios, sin
rebajar la seguridad de la aplicación. Publicado sobre 14bf3c3 y comprobado en
staging/iPhone y principal/iPhone/Android, con ES/EN/PT. Capturas en
`.local/student-archive/hosted-main` y `hosted-stage`, sin solapamientos observados.
La revisión de capturas detectó el plural «1 registros»; corregido y comprobado
en los tres perfiles. Publicación final 748c99d verificada en ambos dominios,
con relectura de las tres páginas privadas en iPhone y controles HTTP. No
comprobado en dispositivos físicos ni lector de pantalla.


## 19/10/2026. Cuenta personal de alumno

Mapa de pantallas, tareas, roles y estados en STUDENT_ACCOUNTS.md. Alcance:
invitación en ficha, alta y confirmación, Mi progreso, Compartir, Mi cuenta,
selección entre gestión y alumno y consulta autorizada en la ficha receptora.
No se ha auditado una red social ni un portal de pagos del alumno en este bloque.

Decisiones de diseño: tres destinos móviles, sin menú administrativo duplicado;
tarjetas separadas por academia; cinturones existentes; cronología con fecha y
procedencia; confirmación de profesor diferenciada de una simple anotación.
Compartir exige elegir receptor y confirmar datos y plazo de 30 días. Retirar
permiso queda accesible junto a cada concesión. Se reutilizan ActionForm, Belt,
idiomas y estados de carga. Referencias reales Arc/21st en DESIGN.md.

Fallos comprobados y corregidos:
- La precarga de enlaces desde Auth podía quedar abortada en WebKit al cambiar
  de sesión. Desactivada para esas rutas y la navegación personal; no se ocultan
  errores de JavaScript en las pruebas.
- El foco de programa de WebKit hacía visible el salto al contenido en capturas
  tras una acción. Se conserva con :focus-visible para navegación por teclado.
- La paginación del historial compartido perdía sede y filtro de retorno.
  SportsHistory recibe ahora la dirección de ficha que conserva ese contexto.
- Dos expectativas antiguas de navegación no incluían el grupo Personal ni el
  parámetro list ya existente. Se actualizaron, manteniendo las comprobaciones
  de permisos y visibilidad real de cada módulo.

Capturas reales de escritorio, iPhone WebKit y Pixel Chrome en
.local/student-accounts. Revisadas progreso con dos academias, historial,
permisos, cuenta ES/EN/PT y correo de invitación a 390 px. Sin solapamiento ni
desbordamiento horizontal en las comprobaciones. Playwright CLI se utilizó
además para abrir el portal, cambiar a Mi cuenta e inspeccionar la vista móvil.
Doce escenarios nuevos y quince de regresión aprobados con reejecución del caso
corregido. Publicación 0dc29e0, CI 39251188532 aprobada. Tres recorridos
alojados con capturas revisadas, iPhone principal/staging y Android principal.
Evidencias y fallos del script alojado corregidos en HANDOFF_LATEST.

Límites: emulación, sin teléfono físico ni lector de pantalla; email nuevo con
proveedor local y confirmación Auth en Mailpit, sin atribuir entrega externa.
Sin datos reales de alumnos. Menores, tutores y conservación histórica separada
no están implementados.

## 19/10/2026. Recorrido de sedes adicionales

Publicado sobre 8e9326d en ambos dominios. Catorce escenarios locales distintos
cubiertos con Stripe externo Sandbox, con reejecución de los fallidos después
de corregirlos. Cuatro recorridos alojados de la versión final aprobados, sin
confirmar pagos: iPhone/Android en principal e iPhone/escritorio en staging.
Presupuesto, foco, punto de pulsación, retorno y capturas finales revisados.
Comandos, historial de fallos y límites en HANDOFF_LATEST.md.

Hallazgo comprobado: al agotar las sedes, la pantalla remitía a Configuración,
con un enlace genérico y sin mostrar el precio. El cálculo prorrateado ya existía.
El presupuesto aún contenía «Impuestos aparte», incompatible con el precio total
establecido. Al pasar a la confirmación, el foco saltaba fuera del formulario.

Corregido en los componentes existentes: ampliación junto a las sedes, selección
de nuevas sedes con total resultante, importe exacto de hoy, tarifa antes de
descuentos, fecha de renovación conjunta, confirmación que nombra el importe,
estado de verificación y alta posterior. Foco en el encabezado del presupuesto,
selección conservada al volver, carga visible y movimiento reducido. Estados
ES/EN/PT, capacidad máxima, administrador sin facultad de contratar, prueba
sin tarjeta y contratación que todavía conserva días gratuitos diferenciados.

La primera pasada de ocho recorridos Chrome/WebKit pasó. La segunda detectó un
error de fixture en el caso parcial: una suscripción sin factura inicial se
clasifica correctamente como pendiente. El fixture se corrige para que Stripe
emita y pague la factura inicial ficticia. Después se reprodujo la pérdida de
selección al volver del presupuesto en Chrome y WebKit. La selección pasa a
formar parte del estado devuelto por la acción, que restaura el valor inicial
del formulario. Resultados finales en HANDOFF_LATEST.
La captura alojada de Configuración reveló que el dl heredaba dos columnas
del contenedor settings-list. Una regresión nueva reprodujo la misma fila en
WebKit. La regla se restringe dentro del componente para conservar una columna
en ambos contenedores. No se modifica el resto de listas de datos.
Una comprobación posterior del punto de pulsación reprodujo otro defecto:
la navegación inferior tapaba el botón después de un desplazamiento automático.
La prueba falla antes del cambio. Se reserva el área inferior también con
scroll-padding-bottom en el documento privado móvil, reutilizando el margen
existente de 96 px y safe-area. Afecta al desplazamiento de todos los formularios,
sin añadir espacios visuales ni modificar la web pública. Referencia:
[MDN, scroll-padding-bottom](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-padding-bottom).
Capturas previas: .local/location-expansion/before-desktop.png y before-mobile.png.
Capturas posteriores: .local/location-expansion/results. Detector Impeccable:
avisos orientativos de escala frente a DESIGN.md, sin justificación para rehacer
los tamaños existentes. Esta entrega no rediseña el panel ni añade bibliotecas.

## 19/10/2026. Revisión general y documentos contractuales

Publicación verificada sobre b48cc9e, CI 39238599343 aprobada. Tres recorridos
alojados de once pantallas, descarga bajo petición, 32 grupos públicos legales y
12 de HTTP/redirección/API. Datos ficticios y capturas revisadas. Detalle de
versiones, comandos, fallos previos y límites en HANDOFF_LATEST.md.

Mapa previo de pantallas, roles, tareas y estados en `.local/release-audit/plan.md`.
Cobertura ejecutada: web pública ES/EN/PT, acceso, registro, confirmación,
recuperación por correo, onboarding y horarios; resumen y cambios de sede/equipo;
alumnos, filtros, importación, alta, validación, ficha, fotos, varios deportes,
ascenso BJJ e historial; clases, registro manual, cuotas, enlaces individuales,
inventario, informes, exportaciones, equipo, invitaciones, configuración,
plataforma con MFA y consentimiento PDF. Solo datos sintéticos.

Hallazgos corregidos:

- En producción se reprodujo una descarga anticipada al abrir Cobros: el enlace
  de CSV usaba navegación de Next.js y precargaba `/api/reports` sin pulsarlo.
  Se usa ahora un enlace nativo, como el resto de descargas. La regresión falla
  antes del cambio; se comprueban cero peticiones anticipadas y una descarga
  correcta al pulsar. No se alteran datos ni reglas de cobro.

- Los avisos enviados después del fin de prueba usaban tiempo futuro. Distinguen
  ahora la prueba próxima a terminar del período de conservación y toman el número
  de días de las fechas almacenadas, sin convertir cuentas antiguas a 30 días.
- Un nombre de academia de 160 caracteres llevaba el correo hasta 3122 px a un
  ancho de 320. Tabla fija y ajuste de palabras mantienen el ancho disponible.
- Los saltos de línea de texto se convierten en HTML después de escapar el
  contenido. La baja muestra una fecha localizada legible y conserva el mensaje
  de períodos pagados. La reautenticación describe un código, no un enlace.
- Registro y creación del equipo solo enlazaban condiciones. Ahora requieren
  aceptación expresa y guardan evidencia privada e inmutable, sin atribuirla a
  usuarios anteriores. La casilla tiene un área de etiqueta de al menos 44 px y
  se corrigió su disposición vertical heredada en móvil.
- Cinco documentos ES/EN/PT con índice, enlaces entre versiones y salida de
  impresión. Se mantiene la versión publicada anterior. Límites jurídicos y
  operativos en LEGAL_REVIEW_2026-10-19.md.

Evidencia visual local: 71 estados antes, 142 capturas; 92 estados después,
184 capturas principales y seis capturas adicionales de correos a 320 px.
Incluyen 54 variantes de correo de aplicación y Auth. Medición a 320, 390, 768 y
1366 px, sin desbordamiento global en la pasada final. No se certifica ausencia
de todo posible defecto ni cumplimiento WCAG. La barra fija dentro de algunas
capturas completas es un artefacto de composición al desplazarse; se contrastó
con geometría y capturas de viewport. La captura llamada email-long-before fue
sobrescrita y no se presenta como evidencia anterior; el ancho original quedó
registrado en la ejecución.

Documentos y registro adicionales: 54 capturas y comprobaciones a 320, 390 y
1366 px en Chrome y WebKit; impresión de condiciones de cuatro páginas revisada
con Poppler. Los datos del prestador en esas capturas son ficticios. Las hojas de
contacto se corrigen para respetar la densidad de píxeles de iPhone; prevalecen las
capturas originales. Índice navegable en `.local/release-audit/index.html`.

Pruebas: 77 unitarias y 73 PostgreSQL aprobadas; tipos, lint y compilación
aprobados. Antes del apagado, 70 de 74 casos privados pasaron: dos procesos se
interrumpieron y dos casos no llegaron a ejecutarse. Se repitió el bloque afectado.
La pasada compilada posterior tuvo 19 aprobados y nueve fallos: seis selectores
de prueba ambiguos con el anunciador de rutas y tres fallos de red no inyectados
por interferencia de Service Worker en WebKit. Corregidos los selectores dentro
del formulario; seis registros reales locales ES/EN/PT pasaron. La inyección se
aisló del Service Worker y los tres recorridos pasaron, manteniendo las mismas
aserciones de error, borrador y ausencia de duplicados. PWA se prueba por separado
con su worker real. No se ocultaron errores ni se modificó el comportamiento de
la aplicación para hacer pasar esas pruebas.

Otras verificaciones ejecutadas en esta revisión: 34 casos públicos; 17 de
consentimiento/fotos aprobados y una cámara física omitida; nueve de PWA en
Chrome, Pixel 7 y iPhone 13 emulados; cuatro de cuotas manuales y dos de informes
y exportación, incluidos error de red y recuperación. Ninguna de estas pruebas
equivale a pagos externos ni a reconocimiento biométrico real.

Limitaciones: teléfonos físicos, cámaras físicas, lector de pantalla y clientes
de correo nativos. Las capturas HTML de correo no demuestran su representación
exacta en Outlook o Gmail. Se observó distinto grosor tipográfico entre
WebKit Windows y Chrome; la emulación no demuestra el resultado de Safari en un
iPhone físico. Las capturas de diálogo se repitieron al terminar la transición,
para no confundir su opacidad durante la animación con un solapamiento estable. Pagos externos conservan su evidencia anterior; no se
han repetido cargos. La biometría sigue desactivada. La auditoría no certifica
cumplimiento jurídico. Estado de publicación definitivo en HANDOFF_LATEST.md.

## 19/10/2026. Categoría Negro y consulta de referencias

Negro reúne los grados 0 a 10 en BJJ y BJJ Gi. El nombre y el dibujo muestran
el nivel exacto, sin opciones adicionales de coral o rojo. Se conserva el
historial y la progresión confirmada por el profesor. La agrupación del gráfico
se hace en servidor antes del límite de categorías. Otras disciplinas conservan
su catálogo. Migración 72 aplicada en staging y principal con copias de esquema,
datos y roles; 21 tablas idénticas inmediatamente antes y después, y permisos
de las dos funciones conservados.

La corrección incorpora botones de 48 px para quitar y añadir un grado, límites
nativos, edición numérica directa y teclado. El guardado automático de React
vaciaba el selector visible pese a persistir el nivel: ActionForm permite ahora
conservar valores tras guardar una edición. Los formularios de alta mantienen
el vaciado habitual tras éxito y las entradas tras error. La incorporación de
otro deporte reinicia el control cuando cambia el catálogo disponible.

Consultas reales mediante las skills Arc, 21st-cli-use e Impeccable:

- Arc MCP: petición initialize a https://uiarc.dev/api/mcp, respuesta 401. No se
  declara autenticado. Catálogo público https://uiarc.dev/r/catalog.json y
  documentación de Number field, Select y Confirm morph obtenidos con HTTP 200.
  Búsqueda acotada de number, stepper, select y confirm entre elementos gratuitos.
- [Arc Number field](https://uiarc.dev/components/number-field/markdown): se
  adapta el patrón de controles explícitos, límites y nombres accesibles. No se
  incorpora su código, repetición al mantener pulsado, arrastre ni dígitos móviles,
  innecesarios para registrar un grado deliberadamente.
- [Arc Select](https://uiarc.dev/components/select/markdown): se conserva el select
  nativo del proyecto para la lista cerrada y su experiencia en iOS, sin instalar
  Radix ni modificar la arquitectura.
- [Arc Confirm morph](https://uiarc.dev/components/confirm-morph/markdown): se
  descarta su patrón destructivo para graduaciones. La confirmación existente
  muestra destino y fecha y espera la persistencia real.
- 21st: búsqueda gratuita autenticada `number stepper input form confirmation
  accessible mobile`, cinco resultados. Vista previa de
  [Number Field de coss.com](https://21st.dev/@coss.com/components/number-field)
  descargada e inspeccionada. Se adapta su agrupación de menos, valor y más al
  azul, tipografía y bordes de gymindex. Registration Stepper y Quantity Stepper
  descartados por pasos y movimiento sin valor para esta tarea. Sin recuperar
  código de pago, instalar componentes ni consumir acciones de generación.
- Impeccable: contexto cargado una vez, criterio Operate y revisión conjunta
  de capturas a 1366 y 390 px, con comprobación adicional a 320 y movimiento
  reducido. Detector manual: 56 avisos consultivos de tokens, sin hallazgos no
  consultivos. Los valores nuevos de borde, radio y tamaño reutilizan los
  controles existentes; 16 px evita ampliar el campo al enfocarlo en iPhone.

Verificación local: 73 unitarias y 71 PostgreSQL aprobadas; tipos, lint y build
aprobados. Diez casos distintos de ficha, graduación, gráficos, datos privados e
idiomas comprobados en Chrome y WebKit. El primer pase del nuevo control detectó
dos expectativas con mayúsculas incorrectas y un aviso nativo de WebKit al
reemplazar documentos con solicitudes pendientes. Corregido el texto esperado y
esperado el fin de red, sin retirar la aserción de cero errores. Cuatro casos
repetidos y aprobados. Otros seis casos de ActionForm comprueban filtros,
borrador, validación, desconexión, guardado incierto, reintentos y alta única.
El diagnóstico nativo confirmó que reset es cancelable y se cancela para la
edición. Capturas y resultados en .local/black-category, sin secretos versionados.

Publicado y comprobado en ambos dominios sobre cfdf90bff129f74fe7635d25baa24cce2c7759c5. CI 39177871389 aprobada. Tres recorridos alojados de editor, ascenso, recarga, idiomas y gráfico aprobados en iPhone/WebKit y Android/Chrome, con capturas reales revisadas y datos ficticios. Detalle en HANDOFF_LATEST.md.
No se han hecho cargos, usado alumnos reales ni activado reconocimiento.

## 19/10/2026. Auditoría, fotos y cinturones publicados

El permiso de publicación posterior sustituye la restricción local original. Bloque publicado en ambos dominios y migración 71 aplicada con copia. CI 39175263909 aprobada. Producción comprobada con recorridos completos de iPhone/WebKit y Android/Chrome: alta, errores, borrador, filtros, sedes, fotos en R2, idiomas y ascensos, con capturas revisadas. La inspección detectó márgenes en los retratos; se corrigió cliente/servidor, se añadió una regresión y se repitieron las pruebas. Evidencia, revisiones y límites exactos en HANDOFF_LATEST.md. Los resultados locales e hipótesis del informe se conservan debajo; esta publicación no convierte los recorridos parciales en revisados ni sustituye la prueba física.

## Ampliación del 19/10/2026: ficha, foto y ascensos BJJ

Implementada y comprobada solo en local, conservando el bloque anterior. Se
eliminan los enlaces de salto Progreso/Cuota/Permiso facial/Datos personales.
La foto es un botón con nombre accesible: abre el selector de archivo al pulsar,
muestra el lápiz al pasar el ratón o recibir foco, y lo mantiene visible en táctil.
Se conserva cámara, revisión previa, compresión, subida privada, sustitución y
retirada. El desplegable Cambiar o quitar foto desaparece.

BJJ muestra Siguiente grado o Siguiente cinturón según el nivel. Antes de guardar,
presenta el destino y pide confirmar una fecha, por defecto el día local de la
sede. Se reutiliza save_student_discipline, su revisión y su historial: no se
duplica un ascenso al repetir exactamente la misma petición. Una corrección o
incorporación histórica queda en Corregir/Asignar nivel actual. No se decide la
aptitud por horas de asistencia ni se certifica una graduación federativa.
Niños y niveles personalizados mantienen su editor; no se les impone la secuencia
adulta. La opción BJJ Gi comparte validación con BJJ, sin convertir Grappling.

Blanco, azul, morado y marrón conservan 0 a 4 grados. Negro mantiene 0 a 6 sobre
franja roja; grados 7 y 8 usan rojo/negro y rojo/blanco, y 9/10 rojo entero. El 10
lleva aviso de carácter honorífico reservado a los pioneros y no existe avance
al 11. Rayas afinadas un 20 % con posiciones y márgenes conservados. Negro con
franja roja y dos bandas blancas que no cuentan como grados. Coral con franja
blanca, bordes plateados y marcas rojas; rojo, franja blanca con bordes dorados
y marcas rojas. Fuente y dibujos en BJJ_GRADUATION_DISPLAY.md.
La migración 71 amplía rojo a 10 y reconoce BJJ Gi;
solo aplicada a PostgreSQL local, sin reescribir filas anteriores ni cambiar RLS.

Pruebas ejecutadas de esta ampliación:

- npm test: 71 aprobadas, incluido orden de ascenso, alias y casos sin avance.
- npm run test:db: 71 aprobadas; límites de grados, aislamiento e historial.
- npm run typecheck y npm run lint: aprobados.
- node scripts/local-v3.mjs build --payments-disabled: aprobado.
- Ejecutor local con playwright.ux.config.ts y student-profile-ux.spec.ts,
  student-progress.spec.ts y student-photos.spec.ts: inicialmente 8 aprobadas y
  4 fallidas por una revisión inicial equivocada en la nueva preparación. Corregida
  de 0 a 1, con la aserción de revisión final correspondiente. Repetidos los dos
  archivos de foto y ascenso, 6 aprobadas. Total 12 casos distintos aprobados,
  sin retirar aserciones ni cambiar la protección contra conflictos. Tras añadir
  las franjas según la guía oficial, student-profile-ux.spec.ts se repite en ambos
  navegadores, cuatro casos aprobados. fringes-browser.log y nuevas capturas
  documentan fondos, bordes y número de marcas, sin contar las bandas límite.

Se abrieron selectores de archivo reales en navegador, con imágenes sintéticas.
Comprobados cambio y retirada, restricción por suscripción y acceso ajeno.
Ascensos blanco 3/4/azul, cancelación, fecha editable, reenvío idéntico sin otro
ascenso, historial único, ES/EN/PT y recorrido 6/7/8/9/10. Capturas Chrome y WebKit
en .local/student-profile-ux; script de Playwright CLI confirmation.js ejecuta
alta, corrección y apertura de confirmación. Inspección a 390/768/1366 y confirmación
a 390/1366 sin desbordamiento global. Detector en los tres componentes de foto,
ascenso y cinturón: sin hallazgos. No equivale a prueba física ni a WCAG.

Límites: sin publicación, base alojada, pagos ni fotos reales. No se ha cambiado
la política de graduación infantil o de otras disciplinas. Fuente de referencia:
[sistema de graduación IBJJF](https://ibjjf.com/graduation-system); las opciones
registran decisiones del profesor y no verifican edades, permanencias ni certificados.

## 1. Entorno y alcance

18 y 19/10/2026. Base 84d46c4, rama codex/square-v4. Se conservan los documentos aportados sin versionar.
Node 24.19.0, npm y lockfile existentes. Supabase aislado en Docker, API en
127.0.0.1:54321 y aplicación en 127.0.0.1:3001 mediante
`node scripts/local-v3.mjs dev --payments-disabled`.
No se autoriza publicación ni acceso de prueba a producción en este encargo.

## 2. Mapa previo a la implementación

Inventario contrastado con rutas, AppShell y permisos existentes. Esta tabla
inicial distingue el inventario de las comprobaciones posteriores. Recepción
corresponde al rol manager limitado a sedes; no existe un rol llamado recepción.
No existe un panel autenticado general del alumno: el pagador accede por enlace.

| Ruta o módulo | Rol | Tarea | Estados que comprobar | Cobertura inicial |
| --- | --- | --- | --- | --- |
| /register, /auth/verify, /login, /forgot-password, /set-password | Anónimo, usuario | Alta, confirmación, acceso, recuperación | Validación, correo pendiente, sesión caducada | Pendiente |
| /onboarding, /app | Propietario | Crear equipo y sedes, reanudar | Vacío, parcial, guardado | Pendiente |
| /app/o/[slug], navegación compartida | Owner, admin, manager, instructor | Resumen, cambiar equipo/sede/idioma | General, sede, espera, cierre, historial | Pendiente |
| /students, /students/[id] | Owner, admin, manager; instructor consulta | Buscar, filtrar, alta, ficha, editar, volver | Vacío, 300 registros, error, espera, borrador, persistencia | Primer bloque |
| /students/import | Owner, admin, manager | Importar CSV | Archivo inválido, vista previa, resultado | Pendiente |
| /classes, /classes/[id] | Roles de academia según permisos | Programar, pasar lista | Sin alumnos, guardar, duplicado, sin cobertura | Pendiente |
| /payments, ficha de alumno | Owner, admin, manager | Revisar cuotas, incidencias y bajas | Pendiente, impago, proveedor desactivado | Pendiente |
| /pay | Pagador con enlace | Identificar contrato, tarjeta y pago | Enlace inválido, dos hijos, proveedor pendiente | Pendiente; pagos externos fuera de esta ejecución |
| /inventory | Owner, admin, manager | Existencias, registrar venta | Vacío, validación, stock insuficiente | Pendiente |
| /reports | Owner, admin, manager | Consultar y exportar | Filtro, sin datos, descarga | Pendiente |
| /team | Owner, admin | Sedes y personal | Alta, invitación, permisos | Pendiente |
| /settings, /install | Roles según sección | Datos, suscripción, exportación, cuenta, PWA | Sin permisos, guardado, integración desactivada | Pendiente |
| /recognition, /consents/[id] | Roles según sección | Revisar habilitación, documento y firma | Proveedor desactivado, documento pendiente | Pendiente; sin biometría real |
| /platform | Administrador de plataforma con MFA | Supervisión y operación | Sin permiso, MFA, incidencias | Pendiente |

### Cobertura final

Chrome de escritorio y WebKit con emulación iPhone 13. Playwright CLI para
exploración y capturas; Playwright Test para regresiones. Anchos CSS 360, 390,
768, 1366 y 1920, más reflujo a 320. No equivale a dispositivos físicos.
Datos: equipos vacíos, 55 alumnos en pruebas de paginación y 305 fichas para
inspección; nombres largos/parecidos, dos sedes y BJJ/Judo/Grappling. Cuatro roles
de academia, administrador de plataforma con MFA local y dos alumnos con un pagador.
Revisado significa que se ejecutaron las tareas indicadas, no todas las combinaciones.

| Módulo | Tareas y estados ejecutados | Evidencia | Resultado de cobertura |
| --- | --- | --- | --- |
| Registro, correo y acceso | ES/EN/PT, confirmación en otro navegador, correo local y prueba sin tarjeta | registration.spec.ts | Revisado localmente |
| Recuperar/restablecer contraseña | Confirmación, cambio, revocación de sesiones y rechazo de reutilización; token sintético de Auth local | recovery.spec.ts | Parcial: petición/envío desde Olvidé mi contraseña no repetidos |
| Onboarding | Dos sedes, guardar/salir/reanudar, idioma, horarios, edición y progreso antiguo | onboarding.spec.ts | Revisado |
| Navegación | Sede/equipo, cierre, historial, idioma, espera, offline, marca y acceso limitado | academy-view.spec.ts | Revisado |
| Alumnos | Lista, vacío, filtros, páginas, alta, error, doble envío, respuesta perdida, ficha, edición, vuelta, recarga y sesión caducada | ux-audit.spec.ts, student-progress.spec.ts | Revisado; límites de borrador abajo |
| Importación | Plantilla, revisión, errores parciales, offline, corrección y deduplicación concurrente | student-import.spec.ts | Revisado |
| Clases | Crear con sede explícita, error/reintento, asistencia y progreso por deporte | ux-audit.spec.ts, student-progress.spec.ts, billing-v3.spec.ts | Parcial: no todo el programador horario |
| Cuotas/cobros | Registro manual ficticio, deuda por período, cobertura, incidencia y baja | billing-v3.spec.ts | Revisado localmente; proveedores desactivados |
| Pagador | Enlace/QR, enlace inválido, cuota, baja con correo local y dos ofertas separadas | billing-v3.spec.ts, ux-audit.spec.ts | Revisado localmente; tarjeta externa fuera del encargo |
| Panel general autenticado del alumno | No existe; no confundir con enlace de pagador | Rutas | No existente |
| Inventario | Registro de pago, entrega, devolución, traslado, reservas concurrentes y sede explícita | inventory.spec.ts, ux-audit.spec.ts | Revisado con movimientos ficticios locales |
| Informes | Apertura y adaptación a cinco anchos | surfaces.js | Parcial; exportaciones no repetidas |
| Equipo | Editar sedes, piloto invitado y aceptación, restricciones de personal | onboarding.spec.ts, platform.spec.ts, academy-view.spec.ts | Parcial; no todas las invitaciones de personal |
| Ajustes | Renombrar, marca de equipo/sede, navegación y disponibilidad | onboarding.spec.ts, academy-view.spec.ts, surfaces.js | Parcial; suscripción/exportación no repetidas |
| Instalación PWA | Ruta y enlace inventariados | Navegación | Pendiente en dispositivo |
| Consentimiento | Política, PDF, lectura, firma sintética, nueva versión, copia anterior y retirada | biometric-consent.spec.ts | Revisado localmente; reconocimiento externo bloqueado |
| Fotos y cámara | Subida sintética, retirada, aislamiento y cámara Chrome con fuente ficticia | student-photos.spec.ts, biometric-consent.spec.ts | Parcial; cámara móvil física omitida |
| Plataforma | MFA, cuatro procesos, invitación, aceptación, primera sede y navegación | platform.spec.ts | Revisado localmente; no acredita jobs externos |

## 3. Hallazgos priorizados

| ID | Ruta, rol y tarea | Pasos y comportamiento observado | Impacto/prioridad | Clasificación | Solución y estado |
| --- | --- | --- | --- | --- | --- |
| UX01 | Alta de alumno, administración | Interrumpir POST tras rellenar. La excepción desmontaba el formulario | Pérdida de trabajo y resultado desconocido, P1 | Error reproducido | ActionForm conserva entradas y devuelve estado recuperable. Corregido y probado también en Clases |
| UX02 | Alumnos, consulta | Buscar, filtrar, ir a página 2, abrir ficha y volver: se perdía el contexto | Repetición de tarea frecuente, P2 | Error reproducido | Contexto limitado a filtros de lista, conservado por ficha, alta e importación |
| UX03 | Alta y formularios con sede, administración | Vista general de dos sedes elige la primera; filtro Judo abría alta con BJJ | Registro en contexto no elegido, P2 | Predeterminados comprobados; riesgo humano, no incidente financiero observado | Elección explícita salvo contexto inequívoco; LocationField compartido |
| UX04 | Alta, administración | Fecha de nacimiento de 2099 da mensaje genérico de datos/permisos | No explica la corrección, P2 | Error reproducido | Mensaje específico, fecha opcional y entradas conservadas |
| UX05 | Lista/ficha, consulta | Nivel vacío dibuja cinta gris junto a Sin nivel asignado | Posible confusión con graduación, P2 | Cinta comprobada; confusión es hipótesis | No dibujar cinturón sin nivel; datos intactos |
| UX06 | Diálogos | Shift+Tab inicial salía a controles de Chrome; WebKit no siempre devolvía foco al botón de alta | Secuencia de teclado interrumpida, P2 | Reproducido | Extremos de foco compartidos y foco explícito al abrir alta |
| UX07 | Listado, consulta | Nombre largo a 768/1366 y encabezado oculto extendían el ancho del documento | Desplazamiento global y columnas comprimidas, P2 | Medido y reproducido | Tabla contenida, texto que envuelve y tarjetas hasta 1100 px |
| UX08 | Listado, administración/profesor | Activo y Revisar en recepción bajo Estado, sin explicación | Ambigüedad potencial, P2 | Etiquetas comprobadas; dificultad humana no medida | Matrícula y acceso, explicación y enlace autorizado a cobros; reglas intactas |
| UX09 | Alta, administración | Cerrar conserva borrador, pero salir por un enlace no avisaba | Descarte involuntario, P2 | Reproducible | Reutilizar protección de fotos para avisar al salir; cancelar conserva entradas |
| UX10 | Listado, consulta | Sin acción específica de limpiar filtros; paginación Volver/Continuar | Más pasos y etiquetas ambiguas, P3 | Propuesta de usabilidad | Limpiar búsqueda/filtros y Página anterior/siguiente; conserva sede |

La captura antigua ya no corresponde a la base actual: el alta ya tenía diálogo.
Se conserva por ser breve y reutilizar el formulario; la ficha extensa sigue en
página propia. Un panel lateral sería una preferencia, no una corrección demostrada.
Clases y existencias conservan sus editores en contexto. No se convierten todos
los formularios en modales.

Grappling ya ofrecía nivel propio sin catálogo BJJ. Se conserva y se comprueba
que pasar de BJJ azul a Grappling limpia la elección anterior. BJJ mantiene sus
grados, colores y traducciones. No se convierten datos históricos.

## 4. Evidencia de las correcciones

### UX01, UX04 y UX09: errores y borradores

Causa: ActionForm dejaba escapar excepciones de transporte. Ahora conserva valores
y explica que el resultado no está confirmado. unstable_rethrow mantiene los
controles y redirecciones de Next, según documentación oficial consultada mediante
Context7. No se declara éxito ante un resultado desconocido.

Archivos: action-form.tsx, student-create.tsx, use-unsaved-changes.ts,
file-upload.tsx y modules/core/actions.ts. Se reutiliza la protección existente
de fotos, sin persistir datos personales en localStorage.

Antes: before-validation-mobile.png y before-network-mobile.png. Después:
after-network-ux-desktop.png y after-network-ux-mobile.png. Regresiones:
fecha inválida, offline, POST abortado, espera, Escape mientras guarda,
doble envío y respuesta perdida después de guardar en servidor. En este último
caso queda exactamente un alumno tras reintentar. La misma familia se comprueba
creando una clase. La persistencia se verifica en Supabase local, no solo en un aviso.
El borrador es temporal, con límites en la sección 7.

### UX02, UX03 y UX10: contexto explícito

Causas: retorno fijo a /students y primera opción HTML como valor implícito.
Archivos: academy-view.ts, students-page.tsx, fields.tsx, belt-fields.tsx y
core/actions.ts. Solo se transportan q/location/discipline/status/page, nunca
una URL de redirección enviada por el cliente. No modifica permisos de servidor.

Aceptación: vuelta y recarga conservan filtros/página; vista general requiere
sede; sede filtrada y deporte explícito se conservan; guardar abre la ficha real
aunque el alumno no cumpla la búsqueda; volver no borra filtros silenciosamente.
Se comprueban también clase, existencias, onboarding y cobros manuales.
Crear una ficha no asigna cuota ni cobra.

### UX05 y UX08: significado de estados

Archivos: belt.tsx y students-page.tsx. Antes: before-list.png. Después:
final-students-390.png y final-students-768.png. Activo con incidencia sigue activo;
instructor no recibe DNI, nacimiento, importes ni acciones administrativas;
manager solo consulta su sede. No se dibuja cinturón vacío y los niveles persisten
al recargar. No se cambian reglas de deuda/acceso para mejorar el aspecto.

### UX06: teclado compartido

Archivos: dialog-focus.ts, student-create.tsx, app-navigation.tsx,
camera-capture.tsx y consent-flow.tsx. Dialog nativos, sin dependencias nuevas.
Tab/Shift+Tab recorren controles visibles y habilitados. Escape funciona fuera
del guardado pendiente; el documento conserva su lectura previa.

Comprobados apertura, foco, extremos, cierre y retorno del alta; menú móvil;
lectura/firma/retirada y cámara sintética con liberación de pistas. Capturas
after-create-ux-desktop.png y after-create-ux-mobile.png. Se detienen animaciones
solo al capturar para evitar imágenes a mitad de transición, no en el producto.
No se ha probado un lector de pantalla humano.

### UX07: ancho y lectura

Archivos: private.css y students.css. app-table-wrap contiene el encabezado
accesible situado fuera de pantalla. La tabla de alumnos deja de crecer por un
nombre largo. A 768 px se aprovechan las tarjetas existentes por el espacio
disponible tras la navegación lateral. Sin reducir fuentes para encajar.

surfaces.log, a11y-final.log y final-visual.log registran mediciones. Las capturas
final-students-390/768/1366.png muestran nombres largos sin desplazamiento global.
También se comprobaron ES/EN/PT a 360/1920 y reflujo a 320.

## 5. Aceptación, accesibilidad y coherencia

Alta completa aprobada: abrir, seleccionar, validar, conservar entradas,
confirmar un único registro, abrir ficha, recargar y volver. También editar,
añadir deporte, graduar y comprobar horas. Importación mantiene revisión y
deduplicación. Dos alumnos con un pagador reciben ofertas distintas, sin acceso
administrativo. La baja manual conserva períodos cubiertos. Son verificaciones
locales, no una nueva prueba externa de Stripe o Square.

Se midieron seis estilos de texto en fondos efectivos de Alumnos: mínimo 5,42:1.
No cubre todos los componentes ni estados de la app. Botones frecuentes de alta,
cierre, filtros y retorno tienen áreas de unos 44 px o más. Los textos secundarios
de 10/12 px no implican automáticamente incumplimiento; pendiente lectura en móvil físico.

Reduced motion desactiva la animación del diálogo. Simulación CSS de texto al
200 % a 768 px: listado sin desbordamiento global, pero la marca lateral invade
espacio de cabecera al ampliar exclusivamente sus letras. Evidencia:
final-text200-768.png. No se equipara al zoom nativo ni se declara superado todo
el criterio de ampliación. No se certifica WCAG.

Impeccable produjo 51 avisos de tokens: 10 colores, 31 tamaños y 10 radios,
principalmente estilos existentes/cinturones fuera de la pequeña tabla DESIGN.md.
Son recomendaciones de consistencia, no 51 defectos demostrados. No se rehízo
el diseño para silenciarlos.

## 6. Comandos y resultados

Evidencia en `.local/ux-audit/`, ignorada. Credenciales/sesiones sintéticas fuera
de Git. Sin servicios externos de cobro ni emails a personas reales.

| Comando ejecutado | Resultado | Evidencia |
| --- | --- | --- |
| npm test | 70 aprobadas | unit.log |
| npm run typecheck | Aprobado | types-final.log |
| npm run lint | Aprobado | lint-final.log |
| node scripts/local-v3.mjs build --payments-disabled | Aprobado | build-final.log |
| node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.ux.config.ts ux-audit.spec.ts --payments-disabled | Primeros 10 casos aprobados | browser-final.log |
| Mismo ejecutor, ux-audit.spec.ts --grep 'one payer\|closing keeps' | 4 aprobadas | additional.log; total 14 casos nuevos |
| Mismo ejecutor, ux-audit.spec.ts --grep 'discipline defaults' | 2 repetidas y aprobadas | visual-recheck.log y capturas estables |
| Mismo ejecutor y configuración UX, registration.spec.ts onboarding.spec.ts academy-view.spec.ts student-import.spec.ts inventory.spec.ts student-photos.spec.ts student-progress.spec.ts billing-v3.spec.ts platform.spec.ts | 33 aprobadas, 5 fallidas inicialmente | regression.log; repetición abajo |
| Mismo ejecutor, onboarding.spec.ts platform.spec.ts | 6 aprobadas | regression-recheck.log; las 38 distintas quedan aprobadas |
| Mismo ejecutor, recovery.spec.ts | 4 aprobadas | recovery.log; token real local generado para la prueba, sin envío SMTP |
| node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts biometric-consent.spec.ts --grep 'policy, witnessed\|camera captures' --payments-disabled | 3 aprobadas, 1 omitida | consent-regression.log; cámara móvil omitida |
| Playwright CLI: before.js, errors-before.js, surfaces.js, a11y.js, final-visual.js | Interacción, mediciones y capturas revisadas | Scripts/artefactos locales |
| git diff --check y revisión de cambios | Sin errores de espacios | Sin esquema/dependencias nuevas |

Total de navegador sin contar repeticiones: 59 aprobadas y una omitida.
Los cinco fallos iniciales eran dos selectores de status ambiguos, dos expectativas
antiguas de tres procesos cuando hay cuatro y una carrera del test al navegar
antes de acabar el acceso. Se acotó el status al formulario, se comprobaron los
nombres de los cuatro procesos y se esperó la pantalla. No se retiraron aserciones
válidas ni se atribuyeron estos errores al producto.

Para repetir todo el bloque UX con Docker y servidor local activos:
`node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.ux.config.ts --payments-disabled`.
No se ejecutó esa invocación conjunta: los resultados proceden de los bloques
anteriores. Las pruebas crean sus propias fichas locales. Las 305 fichas adicionales
solo se usaron para inspección. No se repitió test:db al no cambiar esquema/RLS;
las pruebas funcionales sí escribieron y leyeron Supabase local real.

## 7. Pendientes y límites ordenados

1. Borradores: se conservan al cerrar/reabrir y hay aviso en enlaces y descarga de
   página. Atrás del navegador en SPA, cierre de sesión y sesión caducada no tienen
   restauración duradera. No se afirma cobertura de esos casos. Definir retención
   antes de almacenar datos personales fuera del formulario.
2. iPhone/Android físicos, teclado virtual, zoom nativo y VoiceOver/equivalente.
   Revisar marca con ampliación exclusiva de texto y lectura de tamaños secundarios.
3. Petición de correo de recuperación, exportaciones y todos los estados del
   programador horario: cobertura parcial o pendiente en esta auditoría.
4. Pagos externos, biometría y publicación excluidos. Las pruebas anteriores de
   otros entornos no cuentan como verificación de esta entrega.
5. Un timeout PostgreSQL 57014 durante preparación masiva no se reprodujo en las
   consultas autenticadas y navegaciones posteriores. No se ha demostrado una
   regresión estable ni aplicado una optimización especulativa.

## 8. Validación con usuarios

Pendiente. No se realizó un estudio con Felipe ni recepción. Tareas propuestas:
buscar un alumno desde móvil, dar de alta en la sede correcta, corregir una fecha,
volver a la búsqueda y explicar Activo frente a un aviso de acceso. Para un
pagador, identificar a cuál de sus dos hijos corresponde el enlace. Registrar
detenciones, ayudas y errores sin guiar ni inventar métricas.
