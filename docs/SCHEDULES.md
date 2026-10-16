# Horarios y avisos de clase

## Decisiones de producto

Petición confirmada del propietario: cada sede define sus clases semanales y gymindex solicita una foto por clase, normalmente diez minutos antes de terminar. Deben poder indicar que no hicieron foto o pasar lista manualmente.

- El cuarto paso del alta permite crear el horario. Cada clase se guarda al añadirla y el alta se puede terminar sin horario. Las academias existentes acceden desde Clases, Horario semanal.
- Una regla admite varios días, título, disciplina, hora local, duración y antelación. El valor inicial es diez minutos; se puede cambiar. No se permiten avisos anteriores al inicio de la clase.
- Propietarios y administradores gestionan todas sus sedes. Responsables gestionan las asignadas. Profesores consultan el horario y resuelven clases de sus sedes, pero no cambian las reglas semanales.
- Se crean sesiones distintas por fecha. Dos clases consecutivas tienen fotos, listas y avisos independientes. Las sedes conservan su zona horaria.
- Modificar o pausar una regla afecta a futuras sesiones sin actividad. Las sesiones empezadas, editadas individualmente o con asistencia o archivos se conservan. Una cancelación puntual no se reactiva al editar el horario.
- Subir una foto validada marca Foto recibida. No registra asistentes ni simula reconocimiento. No hice foto cierra solo la solicitud de imagen. Terminar lista marca la clase realizada y conserva los registros de asistencia existentes.
- Los avisos son internos con la aplicación abierta. No se envían correos, SMS ni notificaciones con el navegador cerrado. Esta decisión evita permisos y servicios adicionales. No se afirma que exista una alarma garantizada del sistema operativo.

## Persistencia y consumo

Migraciones 13 a 15, tabla class_schedules con RLS y campos de seguimiento en class_sessions. Las funciones reciben la identidad autenticada y validan permisos y vigencia del acceso. No se usa service_role para operaciones ordinarias.

Al guardar se materializan 35 días por delante. Un trabajo pg_cron privado revisa cada hora las reglas que necesitan ampliar ese horizonte, hasta 500 por ejecución. Las reglas al día no generan escrituras; no hay llamadas HTTP a Vercel. Máximo 100 reglas por sede. La clave única de regla y fecha impide duplicados por reintento. El historial de ejecuciones del programador se limpia después de siete días.

La consulta de avisos devuelve hasta 100 clases cercanas a la hora actual, dentro de los últimos siete días y el siguiente día. Esta prioridad impide que pendientes antiguos oculten la clase actual. El listado Fotos pendientes permite consultar el resto con paginación. El navegador consulta como máximo una vez por minuto mientras la pestaña es visible, al volver a ella y después de una acción relevante. La hora visible se comprueba cada quince segundos; una pestaña suspendida se actualiza al recuperarse.

Las horas semanales se convierten mediante zonas IANA. Un salto de primavera no se desplaza silenciosamente: si esa hora no existe, no se crea la sesión y se puede añadir a otra hora. En la repetición de otoño PostgreSQL selecciona la ocurrencia estándar posterior. Las sesiones con cambios individuales conservan su instante al cambiar la zona de la sede.

La expiración de una imagen no vuelve a abrir su solicitud. Las clases canceladas no aceptan nuevas fotos ni asistencia. El estado de pago del alumno no determina si puede registrarse su asistencia.

## Operación y reversión

Programadores: gymindex-class-schedules a los siete minutos de cada hora y gymindex-schedule-history-cleanup diariamente a las 03:35 UTC. Configuración comprobada en gymindex-dev. La función de generación se ejecutó directamente y también mediante pg_cron, con resultado succeeded observado en cron.job_run_details. La comprobación adelantó temporalmente el trabajo a cada minuto y restauró después su frecuencia horaria. Evidencia en .local/qa/schedule-cron.json.

Las migraciones son aditivas y mantienen compatibles las funciones anteriores. Para volver al frontend anterior se puede promover su deployment sin eliminar tablas. Si hace falta detener la generación, desactivar únicamente gymindex-class-schedules; no tocar los trabajos de correo o archivos. No borrar sesiones para deshacer un horario: pausar la regla conserva su historial.

Pruebas y evidencias de la entrega en HANDOFF_LATEST. Solo se han utilizado identidades y fotografías sintéticas. El motor facial real permanece desactivado.
