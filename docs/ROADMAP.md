# Roadmap vigente

## 29/12/2026 · Cobros directos de la academia

En [Square Sandbox](PAYMENT_STAGING.md) se verificaron de nuevo el cobro mensual, el mes suelto, 3D Secure, la conciliación y el acceso de dos alumnos ficticios.

Connect convive con Square y los registros manuales. Se ha configurado la plataforma de pruebas con un destino independiente y se han probado el alta parcial, las entregas y el cobro directo en Stripe Sandbox. Queda completar el alta de la academia ficticia y seguir una cuota desde su contrato hasta el pago y su conciliación en Gymindex. Los cobros reales requieren autorización independiente. No se han migrado contratos entre proveedores. [Detalle de Connect](STRIPE_CONNECT.md).

## V5 · 28/12/2026 · Asistencia por foto

Se ha implementado la captura supervisada de referencia y de grupo con un permiso por toma y revisión humana. La lista manual sigue disponible. El siguiente hito es un ensayo autorizado de la nueva cámara en una sede, con el responsable identificado, revisión profesional, participantes adultos verificados, tope de gasto y vencimiento. Comprobar el ejecutor, las correcciones, la retirada y el borrado físico en iPhone y proveedores antes de ampliar el acceso. Medir el tiempo total frente a la lista manual, contando preparación y correcciones.

## V5 · 28/12/2026 · Descubrimiento del producto

Las 21 entradas comerciales salen de un inventario común. La siguiente revisión debe contrastar en Search Console las consultas y los clics por página e idioma. Evaluar las pruebas iniciadas por academia solo con atribución disponible y autorizada. Mantener el panel y los ejemplos sincronizados cuando cambien los datos de demostración.

## V5 · 28/12/2026 · Demostración en vídeo

La presentación 16:9 permite pasar de una versión a otra durante la reproducción y abrir la demo interactiva desde el diálogo. Si cambian las pantallas, la duración de la prueba gratuita o los textos comerciales, revisar juntos el montaje, las portadas y los ocho subtítulos de cada idioma. Los [controles de reproducción](UX_UI_AUDIT.md) forman parte de la comprobación de la portada.

## V5 · 28/12/2026 · Lectura de las asistencias en móvil

Se añade una comprobación para evitar que los estados se dividan a mitad de palabra al cambiar de idioma. La verificación aislada cubre cuatro anchuras y tres idiomas. Sigue pendiente la ejecución de la suite privada completa con Auth local.

## V5 · 28/12/2026 · Acceso personal, historial y permisos

Se incorporan el control de versión al vincular y conservar, la revocación sin restauración por reintento y el retorno a la pantalla de alumno. Los casos de regresión incluyen cambio de destinatario, vencimiento de 30 días, asistencias canceladas, exportación incompleta y reapertura de una copia con aceptación nueva. Próxima comprobación privada en un entorno con Auth de desarrollo aislado y buzón de pruebas. No habilitar para menores por este cambio.

## V5 · 28/12/2026 · Jurisdicciones de academia y sede

Se probaron en local las 34 altas y las políticas de sede, la conservación de evidencias y la lectura del anexo regional en móvil y escritorio. Ver [revisión 2](MARKETS_2026_12_28.md). Antes de ampliar las funciones comerciales o de reconocimiento, validar cada caso local, las condiciones de contratación, avisos de renovación, fiscalidad, idioma, proveedores, menores y retirada. No se ha habilitado otra moneda ni un nuevo medio de cobro.

## 28/12/2026 · V5, salida a producción

- Portada, panel, clases y cuotas alineados con lo que puede usar una academia nueva. Conservados los mensajes de prueba en entornos de prueba y la distinción entre simulación y asistencia real.
- Pendiente de operación la revisión individual de tres bloqueos de conservación. No automatizar el desbloqueo.
- La primera sede biométrica requiere identificar la academia y el responsable, revisar finalidad y documentación, validar permisos y capturas, aprobar un límite temporal y económico e instalar y validar el servicio y el borrado. Seguir ofreciendo asistencia manual.

## 28/12/2026. V5. Resultado de publicación

La actualización móvil y la nueva presentación de correos de la aplicación están en los dos dominios. Quedan la activación de los seis cuerpos externos de Supabase Auth tras una entrega comprobada en staging y una prueba de instalación en dispositivos físicos. El historial de entregas de la edición anterior no certifica el diseño nuevo.

## 28/12/2026. V5. Instalación, actualización y comunicación

Se añade una suite pública de producción local independiente de Supabase para instalación, pérdida de conexión y sustitución del servicio. Se conserva la suite privada aislada para el flujo de alumnos y fotos. Los avisos y los correos de acceso comparten identidad y admiten lectores sin imágenes. Continúa pendiente una pasada en dispositivos físicos con instalación desde el navegador, teclado y cámara.

## 28/12/2026. V5. Publicación de la revisión

La [entrega](HANDOFF_LATEST.md) incluye la migración 114, los formularios y documentos regionales, los cambios de asistencia, informes y cuotas, la alineación móvil y los correos de aplicación y de acceso. Se comprobó primero staging y después producción. Las imágenes de correo están disponibles en ambos dominios. La invitación y la recuperación se recibieron en el buzón de prueba.

Quedan por verificar los perfiles de operador, instructor y alumno vinculado, la entrega de las cuatro modalidades restantes de correo de Auth y la restauración de una copia completa en el entorno previsto. Investigar por separado las cuatro bajas pendientes de Square y el resto de eventos históricos de Sandbox. Consultar el [estado vigente](PROJECT_STATUS.md) antes de intervenir.

## 28/12/2026. V5. Comprobación del entorno de pruebas

Comprobados el acceso de academia, el alta reanudable, la asistencia, el recorrido de foto de perfil, los apuntes manuales, los informes y la reserva y liberación de material con Supabase de pruebas. Se probó la corrección del formulario de cuota saldada con una devolución y dos pagos parciales ficticios. Quedan los recorridos con permisos diferenciados y la verificación de la copia y configuración antes de desplegar la migración 114 y sus formularios. Las pruebas privadas completas siguen reservadas a Supabase local.

Priorizar el contraste de las cuatro bajas pendientes con las facturas y el historial de Square Sandbox. Revisar por separado los eventos con sincronización posterior y las operaciones sin asociar de Stripe Sandbox. Comprobar la respuesta de facturación tras resolver cada causa. Verificar los recursos de correo publicados antes de activar las nuevas plantillas y probar la entrega a un destinatario autorizado.

## 28/12/2026. V5. Alineación en móvil y escritorio

Se han revisado la web, la demo y los paneles con contenido en ES, EN y PT. Se han añadido pruebas de regresión de cabeceras y tablas de la demo. Antes de publicar queda repetir los recorridos privados con Auth en el entorno aislado y comprobar la configuración y la copia de recuperación.

## 28/12/2026. V5. Correos de academia y acceso

Diseño común, ilustraciones y galería local para 23 casos en tres idiomas. Tras verificar la configuración y las copias, queda validar la entrega y los recorridos con Supabase en un entorno aislado antes de publicar. Véase [Correo de gymindex](EMAIL_OPERATIONS.md).

## 28/12/2026. V5. Privacidad y contratación internacional

Revisados el acceso por país, el alcance de las aceptaciones y el historial de los documentos. Próximas comprobaciones por mercado y responsable en la [revisión operativa](LEGAL_REVIEW_2026-12-28.md). Mantener separadas la apertura comercial, la facturación de software, las cuotas deportivas y la decisión sobre biometría de cada sede.

## 28/12/2026. V5. Operación diaria de la academia

Revisados en local los borradores y el historial de asistencia, los grados por disciplina, el periodo de los informes, las fechas de cobro por sede, los CSV y la vuelta al acceso. Antes de publicar quedan la prueba con cuentas sintéticas en Supabase aislado y la comprobación de la configuración y la copia de producción. [Estado de la revisión](PROJECT_STATUS.md).

## 09/12/2026. Presentación comercial localizada

La portada ofrece grabaciones del producto con tres ediciones. El vídeo sigue la lista de asistencia, la revisión de cuotas y el progreso del alumno. La prueba gratis enlaza con el registro existente. Las piezas y el proyecto de producción se conservan por separado. [Estado y alcance](PROJECT_STATUS.md).

## 30/11/2026. Diplomas y copias cifradas

La ficha y el historial personal permiten descargar el diploma de un ascenso confirmado. El guion de copia cifrada tiene un ensayo de restauración aislado. Para las copias diarias quedan pendientes el destino privado y el ejecutor alojado. [Pruebas y alcance](RELEASE_READINESS.md).

La ilustración del diploma permite distinguir el tipo de cinturón y los grados de BJJ tanto en el PDF como en la vista imprimible.

## 29/11/2026. Graduación avanzada de BJJ

El 9.º es el último ascenso ofrecido en la ficha. Para registrar el 10.º se pide la federación que lo acredita. [Versión y comprobaciones](RELEASE_READINESS.md).

## 18/11/2026. Cierre de la comprobación móvil y la renovación de Dublín

El titular confirmó la apertura desde el icono instalado. En Sandbox se comprobó la renovación de Dublín con un desfase de fecha, la conservación del acceso al repetir avisos y el rechazo de una tarjeta durante el alta. Para el piloto de cobros reales queda verificar el vendedor, la sede y el primer abono autorizado. [Evidencia y pendientes](RELEASE_READINESS.md).

## 18/11/2026. Del registro a la primera clase

Abrir el panel tras guardar una sede, mantener disponible el horario semanal y mostrar las tareas iniciales desde el Resumen. En portada, separar vídeo y simulación por foto y limitar las descargas de la animación táctil a las disciplinas que se ven. [Verificación y publicación](RELEASE_READINESS.md).

## 18/11/2026. Primera clase desde el móvil

Recuperar las marcas de la lista tras cambiar de pantalla o recargar, elegir entre clases simultáneas y mantener las fotos pendientes libres del filtro por nombre. La prueba recorre el alta de la academia, el primer alumno, la primera clase y la confirmación tras recuperar la conexión. [Verificación y publicación](RELEASE_READINESS.md).

## 14/11/2026. Respuesta del contorno al ratón

Dispersión localizada y retorno suave de los puntos junto al cursor. [Pruebas y publicación](RELEASE_READINESS.md).

## 14/11/2026. Interacción y sonido de portada

Movimiento localizado alrededor del cursor y volumen reducido en el vídeo público. [Pruebas y publicación](RELEASE_READINESS.md).

## 14/11/2026. Movimiento deportivo y anuncios de asistencia

Portada con una ilustración por disciplina y entrega externa de cinco anuncios centrados en la asistencia por foto. El estado de las comprobaciones está en [RELEASE_READINESS](RELEASE_READINESS.md). Los pasos del piloto se conservan en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md).

## 14/11/2026. Alojamiento de los vídeos y segunda tanda de anuncios

Entrega del vídeo de portada desde Cloudflare y de cinco anuncios que presentan la academia completa. La validación pendiente del reproductor en un iPhone físico se registra en [RELEASE_READINESS](RELEASE_READINESS.md). El piloto continúa según [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md).

## 14/11/2026. Introducción en vídeo

La portada ofrece un vídeo en español, inglés y portugués junto con la demostración interactiva. Cinco anuncios verticales muestran el horario, la lista de clase, el registro de pagos recibidos, los ascensos y el portal del alumno. Los anuncios se entregan aparte para su uso en Meta. El siguiente hito del piloto se recoge en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md).

## 14/11/2026. Portada y consulta de disponibilidad

Animación de disciplinas, consulta de disponibilidad desde la web y secuencia de captura y revisión en la demo. El próximo hito del piloto se recoge en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md).

## 13/11/2026. Demostración ampliada

La portada abre con una pantalla completa seguida de las disciplinas. La demo fotográfica recupera la toma animada y el panel público muestra los recorridos de una academia y del portal del alumno. El siguiente hito del piloto sigue descrito en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md).

## 13/11/2026. Portada y asistencia por foto

La portada muestra primero la gestión de clases y cuotas y el acceso personal del alumno. La prueba sin tarjeta y la demostración tienen acciones separadas. La foto de grupo vuelve a la demo y el visitante puede practicar la revisión con datos ficticios. El siguiente hito del piloto conserva los requisitos técnicos y de privacidad descritos en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md).

## 12/11/2026. Pausas de mensualidades

El propietario y el administrador pueden programar, anular y reanudar una mensualidad manual desde la ficha. El enlace del pagador muestra la pausa y su fecha. Reglas y pruebas en [Cobros V3](BILLING_V3.md). La operación automática con tarjeta depende de la pasarela y requiere verificación propia si se integra en la ficha.

## 10/11/2026. Asistencia y revisión de cuotas

La V2 publicada prioriza la primera lista, el alta por CSV, el resumen Hoy y la demo de asistencia por foto. Continúa con el ensayo de captura y retirada en un entorno autorizado, la revisión de privacidad y la medición comparativa con la lista manual. Los precios nuevos requieren una decisión comercial propia. Estado, evidencia y límites en [Asistencia por foto V2](ATTENDANCE_PHOTO_V2.md).

## 09/11/2026. Incorporación y preparación de sede

Portada simplificada, datos del prestador centralizados en el Aviso legal y catálogo editable de deportes. Los cambios de catálogo protegen horarios, alumnos, cuotas y clases previas. Resultados y publicación en RELEASE_READINESS. Square real queda pendiente de validar el webhook y conectar un vendedor autorizado. Para el primer uso facial, el responsable de la sede debe completar su revisión y permisos. Falta autorizar el cupo inicial.

## 08/11/2026. Claridad de contratación y acceso

Implementados portada con prueba sin tarjeta, registro prioritario, acceso personal, precio e inclusiones legibles y metadatos públicos acotados. Navegador, PWA pública y controles de código aprobados. Publicado y comprobado en producción y staging, con CI, puertas propias y alias del mismo commit aprobados; estado efectivo en RELEASE_READINESS. La activación de Square y biometría conserva sus requisitos previos.

Cierre: 4888e214b22276fddb83cf5451efdb2539fba4b7 publicado; catorce recorridos públicos nuevos aprobados por dominio y prueba táctil WebKit en producción. Sin envíos de formularios ni cobros. Versión, despliegues, evidencia y límites en RELEASE_READINESS.


## 08/11/2026. Precio individual de una mensualidad

Implementado cambio desde próxima renovación, temporal o indefinido, con vista previa, acuerdo, recuperación y anulación. Migraciones 105/106 en ambos entornos. Planes y cuotas existentes conservados. Pruebas de DB, móvil y Square Sandbox ES/IE en RELEASE_READINESS; el cobro de la renovación futura todavía no ha transcurrido. Código publicado y verificado en ambos dominios, con CI y puertas propias del mismo commit aprobadas; cierre exacto en RELEASE_READINESS. No habilita cobros deportivos reales.

Cierre de publicación: ceed77c61f008cf5412dd0923c1cb7291a195ebb, CI 42508389175 aprobada. Producción dpl_3yzmt3i13WP1GsGmubW4UtoQE7sE y staging dpl_CCwRvHg9vWPnC6FppVrmmePZ5euR, ambos READY, puerta propia del mismo commit aprobada y alias comprobados. Once controles HTTP y esquema 106 verificados; cinco funciones de precios/pagador coinciden entre bases. Producción sin atención operativa y sin cambios de precio pendientes de revisión. Square real y biometría siguen cerrados.

Prueba adicional en staging publicado: WebKit móvil completó desde la web el cambio de 75 a 50 EUR, consulta del pagador y anulación a 75 EUR en 21,2 segundos. Lectura independiente de Square confirma la misma suscripción, ancla original y retirada de su acción. Quinta suscripción sintética de aceptación cerrada. Dos repeticiones adicionales de la interfaz local en WebKit aprobadas. El servidor local de QA se ha detenido. La renovación futura no ha transcurrido; los límites de iPhone físico y Auth local se conservan.

## 08/11/2026. Estabilidad de alertas operativas

Migración 104 aplicada en ambas bases. La revisión de conservación permanece abierta al cambiar de lote y el correo describe su causa. Regresión con 51 academias ficticias y puerta completa aprobadas. El monitor de staging y la recepción en Gmail acreditan el aviso corregido. La cuenta protegida conserva su revisión pendiente; publicación y observaciones sucesivas en RELEASE_READINESS.

## 04/11/2026. Incorporación sin repetir el período pagado

Registro individual de cobertura previa junto al CSV existente. Base, Auth, móvil y Square Sandbox ES/IE comprobados. dee33f1 y migración 103 publicados en ambos dominios, con CI y puertas propias aprobadas, sin reescribir registros actuales. Cuatro recorridos de ficha/pagador comprobados en staging publicado. Estado exacto en RELEASE_READINESS. El traslado real requiere comprobar fechas y detener renovaciones anteriores. No activa Square deportivo real.

## 01/11/2026. Reducir almacenamiento de versiones y precargas

Limpieza recuperable de 164 versiones y retención de siete días aplicadas y
comprobadas en los dos proyectos. Alias y últimas versiones preservados.
Navegación privada bajo demanda y worker PDF estático verificados: puerta
completa, 38 casos PWA aprobados con una omisión y 36 recorridos privados.
0765be8 publicado en ambos dominios, con CI y puertas propias aprobadas.
Doce recorridos públicos posteriores aprobados, PDF PRERENDER y HIT con bytes
idénticos. Versión y resultados alojados en RELEASE_READINESS. El consumo
histórico en GB y la concurrencia con usuarios
requieren observación posterior. Se conservan los controles de activación.

## 01/11/2026. Preparación de apertura y acceso operativo

Renovación de la sesión existente de Vercel y comprobación de ambos proyectos.
Herramientas separan preparación técnica de autorización y datos de la academia.
Puerta completa y 32 recorridos Chrome/WebKit aprobados. 8f9c3a0 publicado en
ambos dominios, CI y puertas propias aprobadas. Doce recorridos públicos
posteriores aprobados. El aviso de WebKit al sustituir documentos con precargas
interrumpidas se conserva como límite, según RELEASE_READINESS.
Los datos del responsable y entidad cobradora de Mislata siguen pendientes.
No se abre Square Production ni el reconocimiento de personas reales.

## 01/11/2026. Simplificación de móvil

6a0b43d publicado en ambos dominios, con CI y puertas propias aprobadas.
Doce comprobaciones públicas posteriores aprobadas. Cabecera compacta, cuenta accesible, foto de clase
centrada en su tarea e instalación con regreso. Se mantienen los paneles y
funciones actuales. La aceptación reproducible amplía la cobertura de menús,
roles, recuperación de fotos y borradores; no cambia dinero ni permisos.

La versión y resultados finales se registran en RELEASE_READINESS. Después de
la publicación queda la validación con un entrenador y Safari/PWA en dispositivo
físico. No se interpreta esta mejora de interfaz como autorización para abrir
Square deportivo ni procesamiento biométrico de producción.

## 01/11/2026. Regresión operativa y preparación Square

457d4c2 publicado en ambos dominios. CI 41279511458, puertas propias y doce
controles públicos posteriores aprobados. Square real y biometría conservan
sus bloqueos de activación.

La aceptación privada compila y utiliza el servidor de producción local, con
Auth aislado y pasarelas desactivadas. Stripe Sandbox y configuración de cuotas
se prueban por separado. Se corrigen el estado de sede Square asignada, la fecha
fija del informe y la contaminación de precios entre pruebas. No cambian reglas
financieras, permisos ni migraciones. Se conserva la compilación anterior como
referencia de reversión. Resultado y versión publicados en RELEASE_READINESS.

El candidato OAuth de Square Production ya está guardado fuera de Git, sin
despliegue de claves ni cobros reales. Siguen separados el webhook y vendedor
Production y la apertura supervisada de biometría de Mislata tras sus permisos.

## 01/11/2026. Separar preparación y uso facial

Preparación de Mislata, acceso AWS limitado y cierre físico del ensayo privado
comprobados. Firmas posteriores compatibles con el motor apagado. Runtime f069614
publicado en ambos dominios, CI y puertas propias aprobadas, con auditor de solo
lectura y puerta de apertura separada. No ampliar el piloto ni abrir cobros deportivos reales. El siguiente
uso de biometría requiere documento local revisado, permisos, cupo finito y
autorización de activación. Estado y evidencia en RELEASE_READINESS.

## 01/11/2026. Ampliación internacional

fbb329e publicado y verificado en ambos dominios, con migración 102. Países,
horarios, documentos y avisos coherentes con la política guardada. La contratación
conserva EUR. Fiscalidad, revisión jurídica, traducciones completas y funciones
reguladas por país requieren el cierre descrito en RELEASE_READINESS.md.

## 31/10/2026. Entrada y consulta personal del alumno

Correo opcional para invitar al guardar el alta, Mis asistencias con consulta
privada entre academias vinculadas y acceso Soy alumno visible en móvil.
24 recorridos de regresión, seis repeticiones de recuperación y dos casos finales
aprobados. Migración 101 aplicada en ambos entornos sin alterar sus registros.
Puerta completa aprobada con 120 unitarias y 126 DB. 5865ecd publicado en
producción con CI y puerta propia aprobadas; doce controles públicos móviles
ES/EN/PT aprobados. La misma versión está publicada y comprobada en staging,
con dos recorridos privados Chrome/WebKit de una cuenta en dos academias,
filtro y desvinculación. Limpieza ficticia comprobada. Queda Safari físico de
esta entrega. Estado por entorno y restricciones en RELEASE_READINESS.

## 30/10/2026. Mantenimiento de Alumnos y sedes

Grados iniciales, retirada reversible de deportes, borrado confirmado de fichas,
cabeceras ordenables, selector móvil y persona encargada implementados y probados
con datos ficticios. Puerta completa aprobada. Migración 100 aplicada en ambos
entornos sin modificar sus registros. 12a6d15 publicado en ambos dominios, CI y
puertas propias aprobadas. Ensayo alojado completo con cuenta ficticia en Chrome
y WebKit móvil aprobado, con retirada de sus altas y restauración del contacto.
Pendiente Safari/PWA físico de esta entrega. Detalles y restricciones del borrado
en RELEASE_READINESS.
No cambia la preparación de pagos deportivos o reconocimiento facial reales.

## 30/10/2026. Reinicio y acceso gratuito autorizado

Reinicio individual ejecutado en producción y concesión permanente vinculada a
la identidad conservada. La creación posterior de su equipo no necesita tarjeta.
Migración 99, controles de aislamiento y seis recorridos locales ES/EN/PT en
escritorio y móvil aprobados. 58eead3 publicado en gymindex.app, CI y puerta
propia aprobadas. Staging terminando su publicación. Evidencia en RELEASE_READINESS.
El siguiente paso de esa cuenta corresponde al titular: crear equipo y sedes al
entrar con su acceso habitual. No modifica los pendientes del piloto facial,
los cobros deportivos reales ni el trabajo de otras academias.

## 29/10/2026. Preparación del lote facial privado

Nueve firmas adultas revisadas técnicamente, seis referencias alojadas en AWS y
foto de contraste preparada en staging. Comparación y validación física en
iPhone pendientes. Cupo temporal, sin habilitación en producción. Evidencia,
límites de identificación y cierre en RELEASE_READINESS; guion en PILOT_IPHONE.

## Entrega del 29/10/2026: modalidad de firma remota

Anexo de firma por correo implementado, probado y publicado. Migración compatible
aplicada con conservación de originales y comprobación alojada completada. No activar
biometría ni cobros. Estado por entorno y bloqueos en RELEASE_READINESS.

Publicado fadd978 en producción y staging con CI y puertas propias
aprobadas. Correo real de prueba y recorrido móvil con firma ficticia comprobados.
Anexo habilitado en el piloto: nueve firmas originales y texto base intactos.
Una ficha figura como menor, fuera del piloto adulto; no se han procesado fotos.
La prueba física en iPhone sigue pendiente. Evidencia, versiones y límites en
RELEASE_READINESS, sección de firma por correo del 29/10/2026.

## 29/10/2026. Bloque de firma y acceso personal

Corrección local verificada y migración 97 aplicada en ambos proyectos. Guardado
de firma larga, lectura, retirada, correo de tutor y acceso de alumno comprobados
con datos ficticios. 3c3c2d8 publicado y comprobado en ambos dominios; alcance en
RELEASE_READINESS. El siguiente control humano es firmar en iPhone en el equipo
privado, antes del lote facial. Se mantienen cerrados los cobros deportivos reales.

## 29/10/2026. Revisión facial antes del piloto

Implementada y verificada en local la recuperación de fotos, revisión por cara
y paginación. 40 casos móviles distintos, 32 PWA, cámara sintética, concurrencia
y puerta completa aprobados. c9661de en ambos dominios con CI y puertas propias aprobadas;
recorrido WebKit con R2 real e imagen lisa, recuperación y borrado aprobados.
Doce controles públicos móviles y PWA aprobados tras publicar;
RELEASE_READINESS mantiene el estado único por recorrido. Sin migración nueva.
Siguen pendientes las firmas auténticas, iPhone físico y lote limitado en staging;
no se habilitan biometría de producción ni cuotas deportivas reales.

## 28/10/2026. Fiabilidad del pagador y regresión funcional

748e3e1 publicado y comprobado en producción; migración 96 verificada en ambos
entornos. Dos bloqueos corregidos: operación de tarjeta ya completada y
verificación caducada sin vía visible de recuperación. 60 casos privados y
22 casos móviles simulados aprobados; puerta local de 116 unitarias y 115 DB
con tipos, lint y build aprobada. d33e0ad actualiza cuatro pruebas antiguas.
1d35127, con las herramientas compatibles, está en producción y staging, con
CI 40689638213, ambas puertas y doce controles públicos aprobados. Continúan
pendientes el iPhone físico, el cambio de tarjeta externo,
las firmas y el piloto facial y la autorización del alcance de cobros reales.
No ampliar funcionalidades para sustituir estas validaciones.

## 27/10/2026. Bloque Square publicado

ff57543 publicado y comprobado en ambos dominios, CI 40520816272 y puertas
propias aprobadas. Migración 95 aplicada. Tres altas ficticias y bajas conciliadas
en Sandbox, Madrid/Dublín, sin duplicados ni pérdida del período pagado. Doce
controles públicos móviles y PWA aprobados; SDK alojado confirma Sandbox.
Correo de identidad recibido con SPF/DKIM/DMARC correctos. El conector oculta
el código y el cambio de tarjeta alojado queda pendiente de completarlo.
Sus regresiones DB y 16 casos móviles simulados están aprobados, junto con
116 unitarias, 115 DB, tipos, lint y build. Safari físico, firmas y validación
del alcance real pendientes. Se conserva el fallo estricto del simulador externo
y el caso antiguo de fecha discrepante. No se activa ningún cobro deportivo real.
Esta sección actualiza los pendientes de publicación históricos inferiores.

## 27/10/2026. Cambio de tarjeta y cierre del bloque Square

dd1e90d publicado en ambos dominios con CI y puertas propias aprobadas. Dos
contrataciones de Sandbox confirmadas y conciliadas, con matrícula y sin
duplicados; rechazo de autenticación retirado correctamente. Migración 95
instalada con copias y sin cambiar datos actuales. Recuperación del mismo
rechazo al actualizar tarjeta probada en DB y en 16 casos móviles simulados.
116 unitarias, 115 DB, tipos, lint y build aprobados. Terminar publicación del
segundo bloque y comprobar cambio de tarjeta, cancelación y cobertura en staging.
Error del simulador visible, firmas y Safari físico pendientes. Sin cobros reales.

## 27/10/2026. Correcciones de Square basadas en reproducciones

Recuperación exacta ante INVALID_DATE y retirada del intento tras rechazo de
verificación bancaria. Pruebas dirigidas y recuperación con la API de Sandbox
aprobadas, sin nuevas suscripciones o cambios de fechas. El error del simulador
continúa visible y su prueba estricta conserva el fallo. Puerta general aprobada:
116 unitarias, 115 DB, tipos, lint y build. Publicar el arreglo y comprobar en staging las altas, el rechazo y las
bajas con conciliación real de Sandbox. Soporte se mantiene como vía adicional,
sin convertir su respuesta en requisito independiente de las evidencias.
Cobros deportivos reales cerrados; siguen firmas y Safari físico.

## 27/10/2026. Publicación verificada y diagnóstico de Vercel

92d4e20 publicado en ambos dominios, CI 40438648262 y puertas propias aprobadas.
Doce controles públicos móviles, PWA y permisos de entrada aprobados; tareas
alojadas saludables. La conexión GitHub actual funciona. Los errores localizados
eran vistas previas antiguas anteriores a la restricción de main. Cancelaciones
documentales previstas conservan la aplicación comprobada, sin cambios de
cuentas, secretos o avisos de fallos reales. Seguimiento de Square publicado en
el hilo autorizado con las reproducciones recientes; siguen sus dos incidencias,
las firmas y las pruebas en iPhone. No se activa ningún cobro deportivo real.

## 27/10/2026. Capacidad de correo y continuidad de pruebas

Resend Free tiene margen al consultar: 2.918 correos del período y 100 del día;
cuota compartida por las instalaciones de gymindex. No se amplía el plan.
Corregido el falso latido de correo al salir de inactividad. Migración 94 aplicada
en ambos proyectos, con pruebas dirigidas, 113 unitarias, 115 DB, tipos, lint y
build aprobados. Permisos y horarios intactos; avisos de fallos reales conservados.
Solo el laboratorio privado amplía su acceso siete días para recoger firmas;
cuota Square sin usar ajustada al 27/10. Siguen firmas, iPhone, lote facial y
las dos incidencias externas de Square. No se abren cobros deportivos reales.

## 25/10/2026. Próxima validación del piloto

Square continúa pendiente de respuesta: desafío STORE y límite de fechas
reproducidos de nuevo, sin nuevas escrituras financieras. Prueba exploratoria
de reintento de otro día aprobada solo en SQL. Guía del iPhone y enlace privado
comprobados con la oferta existente sin consumirla. Siguientes pasos: prueba
física de pago ficticio, correo, tarjeta y baja; firmas presenciales; después
lote facial de staging. No se habilitan cobros reales ni biometría en producción.

## 25/10/2026. Fiabilidad antes del piloto

Corregidas la recuperación de fotos interrumpidas, la consulta de matrícula en
modo de solo lectura y el aislamiento obligatorio de las fixtures locales.
También corregida la pérdida de confirmación del monitor al caducar registros
temporales. Prueba roja y verde, y recuperación automática alojada comprobadas.
Regresiones y recorridos Chrome/WebKit comprobados; 113 unitarias, 114 DB,
tipos, lint, build y 21 PWA aprobados. Migraciones 92/93 aplicadas en ambos
proyectos sin alterar datos existentes. Runtime 1924c96 publicado y verificado
en ambos dominios; recuperación y borrado R2 comprobados en staging. Versión
final a32eced publicada en ambos dominios, CI 40220020840 y puertas aprobadas;
función alojada aplicada y verificada. Controles públicos móviles repetidos.
RELEASE_READINESS registra el alcance.
Persisten firmas, iPhone físico y las dos incidencias externas de Square.

## 25/10/2026. Autenticación del dominio de correo

DMARC activo en observación, buzón de informes operativo y mensaje real con
SPF/DKIM/DMARC aprobados. Verificador Node sin credenciales y tres pruebas nuevas;
112 unitarias y 111 DB, tipos, lint y build aprobados. CI anterior 40150696444
aprobada. Publicado f480341 en gymindex.app y staging, con CI 40153069339 y las
verificaciones de ambos despliegues aprobadas. Doce controles públicos móviles
y PWA en Chrome/WebKit, ES/EN/PT aprobados; también las rutas privadas y el
rechazo de origen ajeno. Sin migraciones ni activación de cobros deportivos
reales o biometría.

Siguiente comprobación de correo: revisar informes reales representativos
antes de endurecer la política. No hay un cambio automático programado.
Persisten las dos incidencias externas de Square, reproducidas de nuevo sin
crear pagos, y las validaciones de firmas e iPhone. Matriz en RELEASE_READINESS.

## 25/10/2026. Continuidad del correo y de Square

SMTP real, recuperación del acceso ficticio y renovación OAuth del vendedor
irlandés Sandbox comprobados tras recuperar el proyecto. Regresión del
restaurador corregida: se eliminan los permisos predeterminados del destino
antes de crear objetos. Puerta local aprobada, con 109 unitarias y 111 DB.
Publicado aa4b23f en gymindex.app y staging, con CI 40150050921 y las puertas propias de ambos despliegues aprobadas. 109 unitarias, 111 DB, tipos, lint y compilación aprobados. Doce controles públicos móviles Chrome/WebKit en ES/EN/PT, PWA, rutas privadas y origen ajeno aprobados. Sin migración en las bases existentes ni activación de cobros deportivos reales o biometría.

App y credenciales temporales retiradas; conexión original de Square intacta.
No liberar colas restauradas antes de conciliar efectos externos. Autorización
nueva en otro dominio y desastre regional no ensayados. Continúan pendientes
las firmas, el iPhone físico y las dos incidencias de Square sin respuesta.
Detalle y evidencias en RELEASE_READINESS y HOSTED_RECOVERY_REHEARSAL.

## 25/10/2026. Recuperación alojada comprobada

Publicado b52a68d en gymindex.app y staging, con CI 40144145960 y las puertas propias de ambos despliegues aprobadas. 109 pruebas unitarias, 110 de base de datos, tipos, lint y compilación aprobados. Sin migración en las bases existentes ni activación de pagos deportivos reales o biometría de producción. La app temporal de recuperación se comprobó con 06d826a; el ajuste posterior de casillas añade seis pruebas de navegador con API y SDK simulados.

Ensayo alojado con datos ficticios cerrado: Supabase nuevo, Auth/MFA, RLS, Vault,
R2 y aplicación Vercel comprobados, con colas retenidas y limpieza posterior.
No equivale a un desastre regional ni restablece automáticamente proveedores.
SMTP, OAuth y conciliación deben verificarse antes de reactivar un destino real.
Firmas del piloto, Safari físico y dos incidencias externas Square siguen pendientes.
No activar pagos deportivos ni biometría real por haber completado este ensayo.


## 24/10/2026. Recuperación desde copia alojada y bloqueos externos

Publicado f4fd270 en gymindex.app y staging. CI 40123536918 y puertas propias del mismo checkout aprobadas: 108 unitarias, 110 DB, tipos, lint y build. Doce controles públicos móviles y PWA aprobados; dominios verificados por alias. Sin migraciones, cobros deportivos reales ni biometría de producción.

Copia real y acotada del staging recuperada en Supabase local nuevo: Auth, MFA,
Vault, R2, RLS, secuencias y aplicación móvil comprobados. No es recuperación
cloud. Origen ficticio y destino retirados. Siguiente paso: recurso aislado
autorizado, disponible fuera del cupo gratuito actual, y repetición alojada con
Auth, configuración y servidor nuevos. No pausar staging mientras se prueba.

Square: seguimiento público ampliado con el cruce de fecha local del caso
antiguo. Falta aclaración o corrección de Square; STORE mantiene su error externo.
Sin ajustes inventados de fechas ni activación real. Firmas e iPhone físico del
propietario siguen pendientes. Matriz vigente en RELEASE_READINESS.

## 24/10/2026. Recuperación, avisos externos y drenaje de colas

Fuente a39ce3e. Publicado a39ce3e en gymindex.app y staging, con CI 40116786714 y puertas propias del mismo checkout aprobadas. Migración 91, monitor nativo activo y comprobaciones públicas móviles aprobadas en ambos dominios. Las entregas reales de avisos se han probado en staging; en producción se ha verificado configuración y ejecución del monitor, sin introducir un fallo artificial.
La recuperación local con Auth real/R2, el aviso externo y el drenaje alojado
de archivos ya tienen evidencia reproducible. No equivalen a recuperación
regional, carga ilimitada o pagos reales. Próximo paso humano: firmas y
recorrido de iPhone según PILOT_IPHONE; después lote facial acotado en staging.
Square real continúa cerrado y conserva los bloqueos externos de su matriz.

## 24/10/2026. Corrección de despliegues automáticos

Publicado 2984c75 en ambos dominios. Solo main genera despliegues automáticos;
regresión con ramas anidadas, CI 40095106709 y puertas propias aprobadas,
106 unitarias y 106 DB. Doce controles públicos móviles, PWA y protecciones.
Registros alojados confirman cero vistas previas de ese commit. No cambia
el alcance pendiente del piloto ni activa pagos o biometría. Estado y límites
en RELEASE_READINESS.


## 24/10/2026. Preparación de Square real publicada y cerrada

Fuente f5bc3f7 en ambos dominios, migración 90 con copias y 15 tablas previas
intactas por entorno. 106 unitarias, 106 DB, quince casos simulados de navegador,
cuatro cargas SDK y repetición alojada de conciliación sin duplicados.
Activación real cerrada. Se conservan Stripe SaaS, cuota del iPhone y piloto facial.
Restan respuesta y canal privado de Square a la consulta 28325, iPhone, vendedor
elegible, configuración Production y ensayo real acotado autorizado.
Alcance y evidencia en RELEASE_READINESS y SQUARE_PRODUCTION_PREPARATION.

## 24/10/2026. Segunda localización y transición pendiente a Square real

Corrección de clasificación de avisos externos de otra localización del mismo
vendedor, con pruebas de aislamiento y escrituras por sede. Publicado 8a7d20d
en ambos dominios, CI y puertas aprobadas. Ocho avisos ficticios recuperados
por el ejecutor alojado tras reanudación auditada, sin reiniciar contadores ni
crear asientos. Ciclo 24/10 01:02 UTC sano. Error externo 3DS reproducido sin Gymindex.
Nuevos controles de fechas no reproducen el desfase antiguo; no se declara
resuelto. Square real continúa cerrado: requiere código y migración, configuración
Production, vendedor habilitado y prueba positiva autorizada. Estado único en
RELEASE_READINESS; evidencias y requisitos en SQUARE_SANDBOX_INCIDENTS.

## 24/10/2026. Incidencias Square acotadas

Corregida renovación contradictoria tras aceptar baja y fallar la recarga.
Prueba de cobertura completa incorporada; revisión externa separa error del
simulador 3DS y discrepancia horaria del proveedor. No se activan pagos reales.
Publicado `8feb1c5` en ambos dominios, CI y puertas propias aprobadas. WebKit
alojado con respuestas simuladas, acceso público móvil y PWA real comprobados.
Pendientes iPhone físico y aclaración de Square. Estado en RELEASE_READINESS
y SQUARE_SANDBOX_INCIDENTS.

## 24/10/2026. Mensualidad y matrícula publicada

b5bce56 y migración 89 publicados en gymindex.app y staging. Tarifa mensual desde
el alta con matrícula opcional única, exención expresa y desglose para profesor
y pagador. Cuotas actuales preservadas. CI completa y controles de cada despliegue
aprobados. Cuatro pagos ficticios Square y sus bajas conciliados automáticamente;
la cuota manual incluyó la matrícula. La fecha de baja externa difiere un día
del fin pagado, con cobertura íntegra conservada. Es pendiente de contraste del
proveedor antes de habilitar cobros deportivos reales. UI móvil comprobada en Chrome y WebKit.

Pendientes: Safari físico, aceptación del entrenador y observación de renovación
futura, cuya configuración y cálculo sí están probados. Error del simulador
3DS de Square documentado; no se activa cobro deportivo real ni cambia el piloto
facial. RELEASE_READINESS conserva la matriz de alcance y límites.

## 23/10/2026. Validación física de los pilotos

Preparación de Square actualizada al 23/10 y comprobada sin consumir la cuota del
titular. Guía entregada y ensayo anterior contrastado en la API Sandbox. Preparación
facial verificada sin análisis: originales intactos, seis recortes en memoria y
plan mapeado a nueve participantes. 28 controles dirigidos aprobados.
Pendientes: firma presencial, iPhone físico y lote facial alojado supervisado.
No hay cambios de aplicación ni autorización para abrir producción facial o Square real.

## 23/10/2026. Simplificar el uso diario

Implementada la jerarquía de tareas en Resumen, avisos compactos, ajustes por tema,
enlaces directos fiables y cambio de sede que conserva el módulo. Sin nuevas
funciones comerciales. Pruebas de interfaz y permisos ejecutadas con datos ficticios,
además de 98 unitarias y 101 DB. Publicado d43cc8c en producción y staging con CI
aprobada. Recorrido móvil alojado en Chrome y WebKit comprobado; accesos públicos
ES/EN/PT de producción correctos. Sin migraciones.
Siguiente comprobación humana: localizar foto, lista, alumno y cuenta desde Safari.
No sustituye las firmas pendientes ni autoriza activar reconocimiento o Square real.

## 22/10/2026. Prueba manual de Square y firmas accesibles

Nueva cuota ficticia reservada al iPhone y guía privada entregada. Otra cuota
verifica pago, cambio de tarjeta y baja en Square Sandbox, sin duplicados;
justificante entregado y conciliación automática comprobada. Se corrigió la
colisión de la baja con una revisión horaria completada mediante migración 88.
Regresión nueva, 98 unitarias y 101 DB, tipos, lint y build aprobados; apertura
y resultado móvil Chromium/WebKit revisados. Guía de
los nueve permisos entregada, sin firmas ni análisis nuevos. Pendientes Safari
físico, firmas auténticas y lote facial supervisado. Migración compatible en
ambas bases, sin habilitación de cobros reales. Evidencia en RELEASE_READINESS.

Publicado c6bd064 en gymindex.app y staging.gymindex.app con CI y puertas de la
misma versión aprobadas; alias y controles posteriores contrastados. Siguiente
paso humano: cuota de prueba en iPhone y nueve firmas presenciales. El análisis
facial continúa cerrado hasta revisar los permisos y preparar el lote supervisado.

## 21/10/2026. Documentos listos para recoger firmas del lote

Versión 1 del documento privado guardada tras revisión y aprobación del titular.
Nueve fichas y acceso individual comprobados; PDF y lector móvil revisados.
Pendientes nombres completos, comprobación presencial y firmas auténticas,
Safari físico y condiciones aplicables antes del análisis. Después se ensaya
el lote alojado en staging con límites cerrados hasta su inicio. No se añade
código, migra base ni habilita producción facial en esta preparación.

## 20/10/2026. Recoger permiso a distancia

Implementado envío, lectura, firma sin cuenta y comprobación de identidad y tutor
antes del permiso. Se conservan firmas anteriores y la separación de foto, referencia
y asistencia. Migraciones 86 y 87 compatibles, sin activar el motor facial. Pruebas
locales aprobadas; 9cfde44 publicado y verificado en ambos dominios, CI y puertas
aprobadas. Tres recorridos alojados con firmas ficticias, enlaces recibidos en
correo real y evento delivered aprobados; limpieza alojada de caducidad comprobada.
Siguiente paso del piloto: documentos y firmas auténticas, análisis integrado de
las fotos autorizadas y verificación en iPhone físico. No solicitar nada a Felipe.

## 20/10/2026. Autorización continuada

Implementado el permiso hasta retirada con archivo independiente, conservación
de permisos existentes y migración 85 comprobada en ambos entornos. 95 unitarias,
94 DB y compilación aprobadas. 15 recorridos locales de navegador aprobados,
una cámara sintética omitida. Código 931c92d publicado en ambos dominios y tres
recorridos alojados aprobados en escritorio, iPhone y Android emulados. CI y
puertas del mismo commit aprobadas. El siguiente lote facial sigue necesitando revisión de su finalidad,
firmas auténticas y comprobación física en iPhone; no se abren cupos AWS.

## 20/10/2026. Documento base de consentimiento

Implementado y probado el documento inicial por sede, con edición opcional y
revisión explícita. Conserva países y seis idiomas de documentos, historial,
firmas y bloqueos de reconocimiento. 94 unitarias, 90 DB y 15 recorridos locales
aprobados; una cámara sintética omitida en WebKit. 92af25f publicado y contrastado en ambos dominios. Siguiente paso del piloto: revisión del borrador
privado y firmas auténticas presenciales. Una autorización oral comunicada al
administrador no crea evidencia firmada ni abre análisis.

## 20/10/2026. Preparación presencial y recuperación

97f9939 publicado y verificado en ambos dominios. Recuperación corregida y correo
de staging con marca contrastado en entrega real. Equipo privado, sede y nueve
fichas preparados con la sesión del titular. Siguiente bloque: cerrar la revisión
del borrador privado y recoger firmas auténticas presenciales antes del lote
alojado y de la comprobación física en iPhone. No hace falta importar permisos
externos para esta vía. Sin abrir cupos ni activar producción facial.

## 20/10/2026. Contraste independiente real

Dos grupos autorizados comprobados con AWS/R2 de staging desde programa local:
cinco coincidencias correctas, tres desconocidos, cero falsas y referencia ausente
sin asignar. Veintiuna llamadas, borrado de vectores y siete archivos verificado.
Código de producto sin cambios. Después: incorporación revisada de permisos
externos y recorrido alojado con cámara física; sin activar producción facial.

## 20/10/2026. Lote facial privado

Recuperación de búsqueda y confirmación revisadas con nueve pruebas de navegador
y 19 dirigidas de adaptador y base. Ejecutores alojados comprobados, sin abrir
cupos ni procesar caras nuevas. Próximo paso: lote privado de cinco retratos y
dos grupos, permisos reales y prueba de cámara en iPhone. Guion en FACIAL_PILOT y
RELEASE_ACCEPTANCE. La precisión entre fotografías sigue sin medirse.
Código 44328d4 publicado en ambos dominios, CI y puertas aprobadas. Recorrido
alojado con coincidencias sintéticas, reintento y borrado físico de R2 aprobado.

## 20/10/2026. Recuperación de conexión de la PWA

Recordatorios pausados sin conexión o visibilidad, cancelación y petición única
con recuperación comprobadas. Nueve casos nuevos de navegador; 32 PWA aprobadas,
una omitida y tres recorridos de clase aprobados. Aviso nativo de WebKit aislado
en reproductor sin aplicación, conservado como límite del motor. Código cb09c22
publicado en ambos dominios. Seis ciclos alojados con API y PWA reales aprobados,
sin consultas offline y con recuperación 200 única. Detalle en RELEASE_READINESS.
Después, ejecutar el guion físico de RELEASE_ACCEPTANCE.

## 20/10/2026. PWA y uso móvil

Corregidos aviso de conexión fuera de vista y tamaño de campos de incidencias.
Instalación más breve, actualización protegida y formulario adaptado al teclado.
Verificación automatizada y visual local registrada en UX_UI_AUDIT. Sin nuevas
funciones comerciales. Falta validación de teclado, cámara e instalación real
en el iPhone. Código 3e16d3c publicado y comprobado en ambos dominios; estado
de cada recorrido y límites en RELEASE_READINESS.

## 20/10/2026. Ejecución alojada del piloto

Cupo atómico con caducidad, pausas explicadas, reintentos acotados y limpieza
independiente implementados. Puerta local con 93 unitarias y 90 pruebas de base
aprobada. Tres navegadores verificados con archivos sin caras. Migración 84
aplicada con copias y conservación de los datos. Código 6efe884 publicado y
comprobado en ambos dominios. Staging ejecuta cron, recuperación, latidos y borrado
real en R2 sin trabajador local. Cupos finales a cero. Después: fotos
independientes, identidad de la sede o prueba privada, permisos y cámara en iPhone
físico. No se ha habilitado biometría de producción.

## 20/10/2026. Prueba externa con personajes ficticios

AWS Frankfurt y R2 de staging probados con seis caras ficticias. Cinco referencias,
una desconocida, revisión desde navegador móvil, seis asistencias sin duplicados,
retirada de permiso y borrado físico externo verificados. Aplicación, Auth y base
locales; no equivale a ejecución alojada ni a precisión con personas reales.

El adaptador incorpora reintentos acotados tras crear una colección y confirmación
adicional de ausencia antes de cerrar su borrado. Puerta completa aprobada, con
91 unitarias y 89 PostgreSQL/PGlite; publicación registrada en HANDOFF_LATEST.
Producción y procesamiento general siguen desactivados. Siguiente paso: fotos
independientes y validación de la sede, ejecución alojada y teléfonos físicos.

## 20/10/2026. Preparación de AWS para reconocimiento

Credencial exclusiva de staging, colección vacía y exclusión de uso de Rekognition
comprobadas contra AWS. Código e709ca6 probado y publicado en producción, sin
migración. Procesamiento desactivado y cero fotos enviadas.

Avisos de gasto creados y destinatario verificado. R2 privado de staging preparado
y probado con bytes sintéticos y recorrido de navegador publicado, sin acceso a
producción. Subida, lectura y borrado físico comprobados. Siguiente paso: lote de fotos y sede con
alcance de permiso confirmado, autorización de consumo, reconocimiento y borrado
reales. Square propio requiere resolver la incorporación del vendedor; Sandbox
permanece disponible. Evidencia vigente en RELEASE_READINESS y FACIAL_PILOT.

## 19/10/2026. Horario semanal integrado

Comprobación final del 20/10/2026. Publicado y comprobado:
297457ba20e9d35689f2a7dc7dd4b2ededbc9417 en gymindex.app y
staging.gymindex.app. CI 39330998475 aprobada. Cada despliegue superó
85 pruebas unitarias, 89 de base, tipos, lint y compilación. Migración 83 aplicada
con copia y comparación de las 71 tablas previas.

Implementado y comprobado localmente: clase con varios horarios, colores,
concurrencia, conservación de sesiones y fotografías. Búsqueda de fotos
cronológica. Migración 83. Publicación comprobada en ambos dominios.
Pendiente humano: recorrer alta, dos horarios y clase simultánea en un teléfono
real. Continúan los bloqueos de integración real y operación del piloto en la
matriz RELEASE_READINESS; esta mejora no los declara resueltos.


## 19/10/2026. Segundo bloque del piloto

Publicado y comprobado: 668e33e7d43379aa460e0017fecdf54b906f6766 en gymindex.app y staging.gymindex.app. CI 39315446506 aprobada. Ambos despliegues ejecutaron la puerta de su propio commit, con 84 unitarias y 88 pruebas de base, tipos, lint y compilación.

Situación inicial de alumnos implementada y probada localmente: procedencia,
deuda vencida, plan anterior informativo, fecha de corte, cobertura y reintentos.
Migración 82. Publicación y límites en RELEASE_READINESS y HANDOFF_LATEST.

Siguiente bloque independiente: contactos y tutela, combinaciones de acceso,
alertas externas y recuperación completa. Para el piloto real se conserva la
validación del vendedor, del fichero de origen y del cese de renovaciones previas.

## 19/10/2026. Cierre por bloques del piloto

La preparación vigente se mantiene en `RELEASE_READINESS.md`, con aceptación en
`RELEASE_ACCEPTANCE.md`. Primer bloque implementado: conexiones de operación,
reservas con comprador, recibos externos, cortesía SaaS de tres días y puerta de
publicación del mismo commit. Migraciones 77 a 81 aplicadas con copia y verificación.
Pruebas locales y RPC alojadas aprobadas; ba51e39 publicado en ambos dominios,
con CI 39285088465 aprobada. Incluye procedencia Sandbox, reintentos con diagnóstico
conservado y corrección de la presentación de devoluciones.

Siguiente trabajo independiente: situación económica de incorporación, contactos,
validación de accesos, colas y alertas, restauración completa. Los 228 eventos de
Stripe Sandbox se asociaron a pruebas locales canceladas y se conservaron con
disposición explícita, sin efectos financieros. No implica autorización
para cobrar alumnos reales, migrar contratos reales ni activar biometría.

## 19/10/2026. Operación diaria simplificada

Implementados recorridos por tarea para cobros y material, SKU opcional y alta
atómica de existencias. Acceso Fotos de clase añadido a escritorio y móvil.
Migración 76 aplicada y verificada sin modificar registros previos. Pruebas
funcionales con datos ficticios y revisión visual completadas. Publicado sobre
28b3969, con CI 39270221323 aprobada y verificación alojada en ambos dominios.
Ver HANDOFF_LATEST para pruebas y límites de integración.
El reconocimiento facial real continúa pendiente de configuración y validación
del proveedor. No se habilita por mejorar su acceso en la interfaz.


## 19/10/2026. Conservación personal solicitada

Implementada la copia independiente de cinturones y ascensos. Migración 75 en
ambos entornos, sin copiar datos de alumnos automáticamente. Conserva procedencia,
aceptación, confirmación de profesor y estado desconectado. Compartir, revocar,
exportar y eliminar siguen bajo control del alumno. Pruebas locales y API de
staging aprobadas. Publicado y verificado sobre 14bf3c3, con CI aprobada y tres
recorridos alojados. Publicación final 748c99d, con el ajuste de singular y el
caso sin academias vinculadas comprobados. Menores, perfiles públicos y homologación
federativa siguen fuera del alcance.


## 19/10/2026. Área personal aprobada e implementada

Implementada la primera fase privada para adultos: identidad única, múltiples
academias, graduaciones con procedencia y profesor confirmado por el emisor,
consulta temporal revocable, exportación y coexistencia con gestión. Reutiliza
Supabase Auth y el historial de cada academia. Migración 74 y pruebas propias.
Publicado en ambos dominios sobre 0dc29e0, con CI aprobada y tres recorridos
alojados verificados. Evidencias y límites en HANDOFF_LATEST.

Quedan fuera de esta fase tutores/menores, perfiles públicos, mensajería,
validación federativa. La conservación independiente del origen se ha completado
en la revisión posterior descrita arriba. No cambia los plazos de las academias.

## 19/10/2026. Sedes adicionales y trayectoria del alumno

Implementado el acceso directo a la ampliación desde Sedes y personal, con
presupuesto de Stripe, confirmación y alta posterior de la sede. Publicado en
ambos dominios sobre 8e9326d, comprobado en cuatro recorridos alojados. Pruebas
externas Sandbox, regresiones y límites registrados en HANDOFF_LATEST. La
contratación que aún conserva días gratuitos mantiene el límite existente de
ampliar después del primer cobro confirmado.

Próxima decisión de producto: cuenta personal privada con varias academias e
historial deportivo compartido por autorización. Alcance, identidad, procedencia
de ascensos, menores y conservación en STUDENT_ACCOUNT_PROPOSAL.md. Sin cambios
al aislamiento actual ni red social pública implementada.

## 19/10/2026. Revisión general y contratación

Publicación b48cc9e comprobada en ambos dominios, CI 39238599343 aprobada.
Verificados correos, recorridos de alumnos y documentos ES/EN/PT. Migración 73
aplicada en staging y principal sin cambiar datos anteriores. Aceptación expresa
y conservación de 30 días solo para nuevos equipos. Publicación final registrada
en HANDOFF_LATEST. Siguiente trabajo: recuperación de archivos y conservación
individual durante cambio de proveedor, revisión jurídica y de acuerdos de
proveedores, validación con teléfonos físicos y lectores de pantalla. No habilitar
biometría ni cobros de alumnos como efecto de esta entrega.

## 19/10/2026. Categoría Negro y grados

Publicado y comprobado en ambos dominios sobre cfdf90bff129f74fe7635d25baa24cce2c7759c5, migración 72 compatible con copias. Selector Negro 0/10, nombre y dibujo según grado, gráfico agrupado y editor táctil con persistencia coherente. Referencias Arc/21st documentadas bajo Impeccable. CI 39177871389 aprobada; 16 casos locales distintos y tres recorridos alojados en iPhone/Android emulados. Pendientes: teléfonos físicos, cámara, lector de pantalla y validación con entrenadores. Se conservan las restricciones de biometría y cobros.

## 19/10/2026. Auditoría, fotos y cinturones publicados

Entrega publicada en ambos dominios, con migración 71 y copias verificadas. Código funcional b1cc5f8d89256b97e11d709ca7488c1ed49d62c8. Auditoría de Alumnos, fotos privadas y ascensos comprobados en móvil emulado sobre producción; encuadre de retratos corregido tras revisar capturas. CI 39175263909 aprobada. Pendientes de esta entrega: teléfonos/cámara físicos, lector de pantalla y validación con entrenadores. Se conservan los límites de biometría y pagos. Los apartados siguientes registran la evolución previa; resultados completos en HANDOFF_LATEST.md.

19/10/2026. Ficha simplificada y ascenso BJJ por grado/cinturón implementados y verificados localmente. Foto editable sobre imagen, confirmación y fecha del ascenso, representación de rayas/corales y rojo hasta 10 honorífico. Migración 71 solo local. Sin publicación ni cambios alojados. Cobertura y evidencia en UX_UI_AUDIT y HANDOFF_LATEST; no implica graduación automática, cambios de reglas infantiles ni certificación federativa.

## Auditoría UX/UI local, 19/10/2026

Primer bloque implementado y probado: recorrido completo de Alumnos, contexto de búsqueda, valores explícitos, recuperación de fallos, foco y adaptación a tablet/móvil; causas compartidas corregidas en formularios, fotos y diálogos. Cobertura y evidencias en UX_UI_AUDIT.md. Se conserva el diseño y el modelo de negocio. No publicado por la restricción expresa de este encargo. Pendientes: validación física y con usuarios, restauración duradera de borradores y recorridos marcados parciales. No confundir las verificaciones locales de este bloque con el funcionamiento publicado descrito debajo.

18/10/2026. Fotos privadas de alumnos, alta en diálogo y lector del PDF exacto implementados y comprobados localmente. Migraciones 69 y 70 compatibles aplicadas con copia en ambos entornos. El reconocimiento real queda preparado para piloto aislado; AWS, medición de precisión y borrado externo siguen sin comprobar. No activar producción ni procesar fotos reales antes de completar FACIAL_PILOT.md. Publicado y verificado en ambos dominios. PDF alojado, control de indisponibilidad y R2 directo aprobados; la subida por interfaz alojada no se probó porque staging no tiene almacén. CI final 39167701497 aprobada. Detalle y evidencias en HANDOFF_LATEST.

18/10/2026. Documentos ampliados a Portugal, Brasil y Georgia, con pt-BR y ka, revisión de leyes locales y migración 68 compatible. Verificación local y copias de ambos entornos completas. Publicado y verificado en ambos dominios. Tres recorridos de lectura, firma y PDF nativos completados en staging, con evidencias anteriores conservadas. CI aprobada, registrada en HANDOFF_LATEST. La revisión jurídica y lingüística de cada sede y la validación del motor facial siguen pendientes.

## Consentimiento por jurisdicción

Implementados país explícito por sede e idioma independiente, base común RGPD y referencias ES/IE/DE, alemán para documento, firma y PDF, revisión de cambios de contexto y opción de texto local para otros países. Verificaciones locales y migración 67 completadas. Publicado y comprobado en gymindex.app y staging.gymindex.app, con nueva firma alemana y copia anterior preservada en staging. No equivale a aprobación jurídica ni habilita biometría. Consultar CONSENT_JURISDICTIONS.md.

## Catálogo de niveles y consentimiento revisado

Implementados y comprobados el catálogo BJJ traducido, cinturones personalizados con color, rayas visibles, validación en base y gráficos sin duplicados por idioma. Revisión documentada de consentimiento y refuerzo de nuevas evidencias, sin reescribir las antiguas. Migraciones 65 y 66 aplicadas con copia; código publicado y comprobado en gymindex.app y staging. No se activa reconocimiento facial: la revisión concreta por sede y el proveedor real siguen pendientes. Consultar PROJECT_STATUS y CONSENT_REVIEW_2026_10_18.md.


El estado comprobado por entorno está exclusivamente en PROJECT_STATUS.md. El historial resumido está en STATUS_HISTORY.md.

## Contratación SaaS real

Contratación SaaS real publicada y habilitada, con aislamiento de cuenta y entorno, precios totales y soporte confirmado. Checkout bonificado al 100 % completado por el titular en producción, sin tarjeta ni cargo, además de los recorridos externos Sandbox. No acredita un cobro bancario ni una transferencia; no se exige una autocompra de 49 EUR. Square y cuotas de alumnos siguen en Sandbox. Evidencia exacta en PROJECT_STATUS.

Registro público real confirmado por el titular y por Auth. Regresión reproducible de alta, correo, otro navegador, equipo, sede y siete días sin tarjeta en ES/EN/PT. Se verifican importes normales en la API Sandbox y la asociación de pagos anteriores; la nueva repetición visual de Checkout quedó limitada por el acceso al navegador. El primer cargo bancario conserva su verificación independiente.

## Prueba sin tarjeta y conservación

Implementados siete días de prueba, exportación de alumnos y registros, catorce días de conservación para nuevas altas y avisos con controles previos al borrado. Checkout respeta el fin original, incluso con menos de 48 horas pendientes. Verificación local aprobada, Stripe Sandbox con primera renovación mensual/anual y correo entregado. Código publicado en ambos entornos; detalle exacto en PROJECT_STATUS. La política de eliminación de principal está activada desde el 18/10/2026 a las 16:21:34 UTC solo para nuevos equipos; las 511 cuentas anteriores están excluidas. Aviso entregado y borrado automático de registros y objetos R2 comprobados con una nueva cuenta ficticia y fechas aceleradas. No se aplican eliminaciones retroactivas. Véase TRIAL_LIFECYCLE.md. La conservación y eliminación en R2 ya tienen diez comprobaciones externas y verificación del proceso automático en gymindex.app con archivos ficticios. La migración 57 corrige interrupciones y subidas tardías; detalle en R2_RETENTION.md.

## Resumen operativo de academias

Publicado el resumen económico y operativo: indicadores reales, enlaces a listas filtradas, acceso directo a pasar lista, agenda por sede y primer uso. Migración 62 compatible, con copias y registros de negocio conservados. 59 pruebas unitarias, 62 PostgreSQL y 14 recorridos de navegador aprobados, más comprobación externa con datos ficticios en staging. Verificación exacta en PROJECT_STATUS y HANDOFF_LATEST.

## Fichas por deporte y permisos

Publicados y comprobados con datos ficticios: varias inscripciones deportivas por ficha de sede, niveles y grados independientes, horas registradas completas y desde la fecha de graduación, lista adaptada a móvil y datos personales con acceso limitado. Documento de consentimiento generado y PDF firmado descargable, sin activar el reconocimiento facial. El resumen añade seis meses de ingresos, movimientos y distribución de niveles. Evidencia por entorno en PROJECT_STATUS y HANDOFF_LATEST. Las ampliaciones pendientes de importación y persona entre sedes se conservan en STAGE_B_PLAN.

## Etapa A V5, operación y control

Implementados: bandeja completa, actualización por cambios, limpieza con continuidad y reintentos, métricas protegidas, aviso SaaS, validación previa de staging, exportación controlada, CI y ensayo aislado de recuperación. Publicado db7b5fe con 53 migraciones y verificaciones de navegador aprobadas. Los criterios A07 y A13 conservan límites explícitos: pagos externos comprobados en Sandbox y restauración completa de servicios externos pendiente. La contratación SaaS real tiene la evidencia separada descrita arriba.

## Etapa B, primera entrega publicada

Importación CSV de fichas publicada en 25a3578, con revisión, errores y repetición segura. Estado de pruebas y publicación en PROJECT_STATUS. Próxima ampliación: saldos y cobertura con procedencia. Contactos/tutores y recepción requieren conservar el aislamiento y revisar el modelo por sede/disciplina; no se mezclan con esta entrega.

## Hitos comerciales separados

Stripe SaaS live implementado y publicado. El titular completó la cuenta y autorizó credenciales, datos comerciales y la contratación privada de cero euros. Sin Stripe Tax; obligaciones y facturas gestionadas por el titular. Conservar la comprobación operativa de la primera operación bancaria cuando exista, sin exigir un cargo de prueba al titular. Mantener Square y Stripe deportivo desactivados en principal. Procedimiento en STRIPE_LIVE_LAUNCH.md.

Staging de pagos accesible con DNS normal. Stripe mensual/anual y Square España e Irlanda comprobados, con webhooks y conciliación automática. Incidencias de pruebas antiguas resueltas con auditoría. Cuota pagada, código entregado, cambio de tarjeta y baja sin perder cobertura verificados en un recorrido alojado; una suscripción y un pago. También comprobados el retorno automático normal de Stripe, la renovación de las dos conexiones, devoluciones parcial y total y disputas abiertas, aceptadas como pérdida y ganadas. El resultado favorable recupera cobertura y cierra el aviso. La espera de confirmación Stripe se ajustó al ciclo alojado y tiene regresión local. Estado y comandos en PAYMENT_STAGING.md. Principal y staging tienen 60 migraciones. Para cuotas deportivas reales faltan autorización, vendedores correctos y prueba de compra acordada. Mantener la separación entre suscripción gymindex y cuotas deportivas.

Biometría: proveedor real, revisión de políticas y documentos y piloto supervisado. La firma de consentimiento no activa por sí sola el motor. Conservar alternativa manual y retirada.
