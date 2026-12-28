# Cuenta de alumno

## 28/12/2026 · Invitaciones, permisos y recuperación

Las invitaciones y la opción Conservar mi historial enlazan a la versión exacta enviada al servidor. Para aceptaciones nuevas se registra la revisión vigente y el idioma. El registro inicial de cuenta se conserva. Al volver a vincular con una invitación nueva, la copia congelada toma la fecha, la revisión y el idioma de la decisión actual. La aceptación antigua por sí sola no concede un permiso nuevo.

- Reintentar una invitación ya aceptada devuelve el vínculo existente, incluso si después se eliminó la copia. Para recuperarla se usa Conservar mi historial con una decisión explícita.
- Cambiar de destinatario vuelve a pedir la confirmación. Una autorización activa mantiene su vencimiento al reintentar. Una vez retirada o caducada se puede volver a otorgar. La hora de caducidad indica UTC.
- Mis asistencias mantiene las clases canceladas como referencia sin contarlas en los totales de asistencia o ausencia. Las horas usan la zona de la sede. Las páginas que dejan de existir vuelven a la última disponible.
- El archivo JSON se solicita con la sesión verificada. Si las páginas dejan de coincidir en el total, faltan registros o se repiten identificadores, la descarga se interrumpe y pide reintentar. No es una instantánea transaccional entre páginas. Las respuestas de error no se descargan como historial.
- La navegación del área es común. Cada página comprueba al usuario antes de consultar sus datos. Los cambios personales de correo y contraseña regresan a Mi cuenta. Cerrar el área de alumno no elimina el acceso a la plataforma.

## Actualización del 31/10/2026

El alta permite indicar un correo opcional para preparar la invitación en la
misma transacción que la ficha. Reintentar reutiliza el resultado. La persona
destinataria mantiene la aceptación y el correo verificado. Para invitar se
requiere mayoría de edad informada; guardar sin invitación permanece disponible.

Mis asistencias muestra las clases registradas de las fichas vinculadas a la
cuenta actual, con filtro por academia, fecha de cada sede y paginación. Una
concesión para compartir cinturones no da acceso a las asistencias de otra
persona. Desvincular retira esta consulta; no se copia la asistencia al archivo
personal de cinturones. Estado de verificación y publicación en RELEASE_READINESS.

Encargo autorizado el 19/10/2026. Publicación inicial 0dc29e0. Conservación
independiente comprobada sobre 14bf3c3, CI 39255824773 aprobada. Publicación
final 748c99d, con corrección de singular y pruebas del caso sin academias.
Alias, páginas privadas y HTTP comprobados. Detalle en HANDOFF_LATEST.md.

## Decisiones y límites

Un solo acceso de Supabase Auth. El alumno no recibe membresía administrativa.
Una invitación personal, con correo verificado y aceptación expresa, vincula una
ficha existente. Primera versión para adultos con nacimiento informado; menores
y tutores necesitan un recorrido propio y no se enlazan por ser pagadores.

La migración 75 añade una copia personal solicitada por el alumno. La revisión
2026-10-19.2 de la invitación guarda la solicitud y la copia de forma atómica.
Las fichas vinculadas bajo la revisión anterior requieren Conservar mi historial.
No hay backfill. La cuenta personal es la propietaria de las copias; no hay FK
con borrado en cascada hacia el alumno, disciplina o equipo de origen.

Se conservan deporte, nivel, grados, fechas, academia, sede y confirmación de
profesor. No se copian nombre del alumno, DNI, nacimiento, pagos, notas, fotos ni
biometría. Mientras existe el vínculo, triggers transaccionales sincronizan
altas de nivel, correcciones y retiradas de confirmación. Cambiar los datos de
un ascenso confirmado invalida la confirmación anterior. No hay sincronización
periódica ni peticiones adicionales a servicios externos.

Desvincular o borrar el origen congela la copia y retira las concesiones de ese
vínculo. La copia sigue visible y exportable aunque no quede ninguna academia.
Se puede autorizar de nuevo a otra academia actual. Las copias desconectadas
muestran la fecha desde la que no reciben actualizaciones. No prueban que una
confirmación siga vigente después de esa fecha. Una corrección de nacimiento
que impida acreditar mayoría de edad elimina las copias de esa ficha.

Eliminar copia requiere confirmación, retira su permiso y detiene futuras copias.
La ficha operativa sigue visible mientras esté vinculada. Cerrar el área elimina
copias, enlaces y permisos mediante FK a la cuenta personal, sin borrar las
fichas operativas ni el acceso administrativo. La corrección de una copia cuyo
emisor ya no está disponible se solicita a soporte; no hay edición libre ni
certificación ficticia por el alumno.

Cada permiso conecta una ficha de origen con otra ficha del mismo alumno,
en otra academia, durante 30 días. El origen también puede ser una copia de una academia anterior. Compartir requiere una casilla explícita e
incluye futuros cambios durante ese plazo. Se puede retirar inmediatamente.
El receptor consulta solo los deportes, niveles, fechas y procedencia. No recibe
identidad documental, pagos, contactos, notas privadas, fotos o biometría.

Un nivel registrado no demuestra un ascenso certificado. El propietario o
administrador emisor puede confirmar profesor y fecha, o retirar la confirmación.
Se conserva la evidencia de retirada y el historial original. No se afirma
homologación federativa ni verificación externa de la identidad del profesor.

## Mapa y aceptación

| Pantalla | Rol | Tarea y estados |
| --- | --- | --- |
| Ficha del alumno | Gestión autorizada por sede | Invitar, pendiente, reenviar, revocar, vinculado, desvincular. Nacimiento ausente o menor bloquea el alta personal. |
| Invitación | Destinatario con correo verificado | Entrar o registrarse, leer ámbito, aceptar. Otro correo, caducidad, revocación y repetición segura. |
| Mi progreso | Alumno | Academias y niveles, historial paginado, exportación, estado sin vínculos. |
| Compartir historial | Alumno | Elegir origen y receptor entre sus fichas, confirmar 30 días, retirar permiso, caducidad. |
| Ficha de destino | Profesor autorizado por sede | Ver historial compartido con procedencia; ausencia de permiso no revela datos externos. |
| Confirmación de ascenso | Propietario o administrador emisor | Confirmar profesor con fecha existente, retirar confirmación; otros roles no pueden certificar. |
| Mi cuenta personal | Alumno | Desvincular o cerrar área sin borrar ni alterar sus roles administrativos. |

Criterios: aislamiento entre personas y sedes, invitaciones de un uso, rechazo de
sesiones no verificadas, permiso caducado/revocado efectivo, ninguna suma de
cinturones ni fusión por email, persistencia tras recarga, navegación con teclado
y móvil, ES/EN/PT, éxito solo después de confirmar la base.

## Diseño y fuentes

Impeccable en modo Operate, sobre DESIGN.md y componentes existentes. Consultas
reales: Arc `private profile timeline permissions sharing` devolvió timeline,
avatar y hover-card; documentación gratuita de timeline leída mediante MCP.
21st CLI `student profile private sharing activity timeline` devolvió Activity
Timeline y Public Stats. Se adopta orden reciente, procedencia visible y detalle
en contexto. Se descartan estadísticas públicas, desplazamiento automático y
otra biblioteca: se reutilizan Belt, ActionForm y estilos de gymindex. Sin pagos
ni recuperación de código de 21st.

Documentación oficial Supabase consultada con Context7: funciones con
search_path vacío, permisos EXECUTE explícitos y comprobaciones de propiedad
dentro de las funciones que proyectan datos entre organizaciones.

## Verificación

Pruebas locales: 78 unitarias y 76 PostgreSQL aprobadas. Doce recorridos de
cuenta personal aprobados en Chrome escritorio, WebKit iPhone 13 y Chrome Pixel 7.
Registro real de Supabase local con correo de confirmación en Mailpit, invitación,
dos academias, consulta, exportación, confirmación del profesor, permiso y
retirada, cierre de área y coexistencia con administración. El template de
invitación se entrega al proveedor local y se revisa visualmente a 390 px.
No se atribuye esa evidencia a una entrega externa en un buzón real.

Pruebas de base: destinatario incorrecto, correo no verificado, sesiones cerradas,
caducidad, cancelación, reintentos, permisos por sede, instructor sin facultad de
invitar/confirmar, datos privados excluidos, paginación, exportación propia,
retirada/caducidad del acceso y fecha de nacimiento corregida a menor.

La conservación de sede/filtros al paginar el historial compartido está
comprobada en los tres navegadores. Quince escenarios de regresión de navegación
y ficha aprobados, con reejecución del caso WebKit de repetición de POST tras
configurar el test para que el service worker no oculte la petición a Playwright.
Las doce pruebas del área personal mantienen habilitado el service worker.
Tres recorridos alojados aprobados: iPhone en principal y staging, Android en
principal. Seis comprobaciones HTTP por dominio/idioma y dos exportaciones
anónimas denegadas. Comandos definitivos en HANDOFF_LATEST.md. Solo datos ficticios.

Límites: no prueba física de teléfonos ni lector de pantalla. Sin tutores/menores,
perfiles públicos u homologación de ascensos. Las condiciones explican el alcance; no sustituyen revisión jurídica.

## Verificación de conservación independiente

- `npm run test:db`: 78 aprobadas. Se migra de 74 a 75 con un vínculo existente
  y se comprueba que no se copia sin solicitud. El borrado probado ejecuta
  `purge_closed_trials()` real en PostgreSQL/PGlite, no una respuesta simulada.
- `tests/db/student-archive.test.ts`: conservación tras purga completa,
  exportación limitada, correcciones, confirmaciones retiradas, permisos ajenos,
  caducidad, revocación, desconexión, reconexión sin duplicados, cierre y edad.
- `playwright.student.config.ts`: 18 escenarios distintos en los tres perfiles.
  El nuevo recorrido incluye aceptar conservación, desvincular, eliminar solo
  el origen ficticio, exportar, compartir, comprobar la ficha receptora y borrar
  únicamente la copia personal. La limpieza de la prueba usa mantenimiento
  local; no se amplían permisos de DELETE de la API para hacerla pasar.
- Capturas `.local/student-archive/{desktop,iphone,android}` inspeccionadas.
  Son emulaciones, no teléfonos físicos. Se mantienen ES/EN/PT y la interfaz.
- Fuente técnica consultada: PostgreSQL 17, `sql-createtrigger.html` y
  `trigger-definition.html`, sobre disparadores en eliminaciones en cascada.
  No se recupera historia al borrar: las copias ya existen por solicitud previa.
- No se ha verificado una homologación deportiva, un proceso de tutela ni una
  revisión jurídica externa de las condiciones. No se promete ninguno.

Recorridos alojados de la conservación: tres aprobados sobre 14bf3c3, iPhone en
staging y principal, Android en principal. Se eliminó únicamente la ficha ficticia
creada para cada ejecución, con comprobación de identificador, organización,
nombre sintético y ausencia de relaciones financieras. La copia permaneció,
pudo compartirse, revocarse y finalmente eliminarse desde la cuenta del alumno.
No quedan esas copias de prueba. Se mantienen las identidades y fichas sintéticas
previas para repetir las comprobaciones. No hubo cargos ni datos de alumnos reales.
