# Fichas y progreso por deporte

18/10/2026. Ampliación solicitada para que una ficha de la misma sede admita BJJ, judo y otros deportes con niveles independientes. No se fusionan personas ni se comparte acceso entre sedes o por correo del pagador.

## Datos y compatibilidad

La migración 63 conserva students, sus identificadores y sus relaciones con cuotas, contratos, consentimientos, archivos y asistencia. Añade student_disciplines con una inscripción por alumno y deporte, y student_grade_history con cambios de cinturón, grados y fecha declarada. La disciplina principal antigua se conserva como puente para el importador CSV y los consumidores existentes. Los cambios antiguos también actualizan ese nivel, sin inventar una fecha de graduación ni conservar grados incompatibles con el nuevo cinturón.

La creación del modelo copia exclusivamente los niveles que ya existían. Una fecha desconocida permanece vacía. El historial distingue la fecha declarada del nivel y la fecha del registro en el sistema. Las actualizaciones comprueban una revisión para rechazar ediciones concurrentes obsoletas; repetir los mismos valores no duplica el cambio.

student_profiles contiene nacimiento e identificación opcional. Tiene RLS de gestión de alumnos y queda fuera del acceso de instructor, de las listas y de los gráficos. No se incorpora una copia del documento de identidad ni validación oficial del DNI. La identificación completa opcional de matrícula es independiente de los últimos cuatro caracteres comprobados al firmar un permiso.

## Progreso

Se cuentan presencias confirmadas en clases de ese deporte, de la misma sede y alumno, anteriores o iguales al momento actual. Se excluyen ausencias, clases canceladas y clases futuras. Las horas son la suma de duration_minutes; no son un cronometraje de permanencia individual ni una estimación de su experiencia anterior.

El total comprende todo el historial registrado. Para el nivel actual se utiliza grade_since, en el día local de la sede. Si falta, se pide la fecha y no se muestra un cero que aparentaría un progreso conocido. Un cambio de grado o raya puede fijar una nueva fecha. No se imponen umbrales de ascenso, equivalencias entre cinturones, requisitos de federación ni graduaciones automáticas.

Una inscripción adicional puede dejar de practicarse conservando el historial. La principal se conserva activa como puente compatible. El alumno puede darse de baja de la sede sin borrar sus registros ni condonar su deuda. La asistencia mantiene su lista por sede, incluida la posibilidad existente de registrar a un alumno de esa sede en otra clase. Para ver el progreso de ese deporte, debe añadirse a su ficha.

## Interfaz y operación

Lista con búsqueda por nombre, sede, deporte, activos e inactivos. Filtro de deporte aplicado en la consulta antes de paginar. Una tabla en escritorio se presenta como tarjetas en móvil, con el mismo contenido y enlaces con nombre. No se añaden acciones destructivas, mensajes a terceros ni iconos sin explicación.

El alta abre la ficha guardada. Progreso, cuota, permiso facial y datos personales tienen accesos directos. Los deportes se muestran en tarjetas independientes. Datos personales y firmas solo se editan con los permisos y la vigencia de suscripción existentes.

Las tres tablas nuevas están en la exportación completa del propietario, conservando su límite y paginación. Sus claves con borrado en cascada permiten que la eliminación autorizada de una academia alcance también los nuevos datos. No se alteran los bloqueos existentes para contratos, pagos o consentimientos que requieren revisión.

Pendiente de otras entregas: persona compartida entre sedes, contactos/tutores reutilizables, importación de saldos o de varias inscripciones desde CSV y objetivos de graduación definidos por la academia. La importación actual sigue creando la disciplina principal.

## Catálogo de cinturones y rayas

Migración 65. Las nuevas selecciones utilizan valores estables, con nombre ES/EN/PT. El gráfico agrupa variantes conocidas como Blanco, branco y White sin reescribir la ficha anterior. Mayúsculas y acentos se normalizan. Los errores desconocidos, por ejemplo balnco, se conservan como personalizados hasta que el profesor elija el cinturón correcto; no se adivinan graduaciones.

BJJ incluye blanco, azul, morado, marrón, negro, doce opciones infantiles y los superiores rojo/negro, rojo/blanco y rojo. Blanco a marrón admiten 0 a 4 grados, negro 0 a 6, y los superiores corresponden respectivamente a 7, 8 y 9. En infantiles se admite hasta 11 marcas para registrar el sistema mensual; el reglamento también contempla alternativas trimestrales y cuatrimestrales. La academia decide su sistema y cuándo graduar. La representación muestra el número de marcas registrado, sin declarar que reproduzca el código de colores de todos los sistemas infantiles.

Fuente directa: [Sistema general de graduación de la IBJJF](https://ibjjf.com/graduation-system), PDF servido como 20260611_IBJJF_Graduacao_EN.pdf y portada versión 3.1, 2025. Consultado el 18/10/2026. No se aplican reglas de elegibilidad por edad o antigüedad ni ascensos automáticos.

La opción Personalizado conserva nombre y color hexadecimal. El color queda en ficha, historial y exportación. Escribir en Personalizado un nombre reconocido no evita los límites de grados. La base valida igual que el formulario, incluidos reintentos y llamadas directas. Judo y otras disciplinas conservan su flexibilidad anterior y no heredan los límites BJJ. Las correcciones de color quedan registradas sin inventar un cambio de fecha de graduación.

Los dibujos de cinturones usan CSS y texto accesible, sin imágenes descargables ni dependencias nuevas. La lista móvil presenta tarjetas y los formularios usan controles nativos. Persistencia, variantes ES/EN/PT y ausencia de desbordamiento se verifican con alumnos ficticios.
