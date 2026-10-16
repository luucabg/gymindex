# Entrega y reanudación

Actualizado: 16 de octubre de 2026.

## Horarios semanales y avisos

La nueva entrega permite configurar el horario de cada sede en el cuarto paso del alta o desde Clases, Horario semanal. Se eligen los días, la hora, la duración y el aviso, diez minutos antes del final por defecto. El horario puede completarse después sin bloquear el alta.

Una clase de kimono de 19:00 a 20:00 avisa a las 19:50. Una básica de 20:00 a 21:00 tiene su propia sesión y avisa a las 20:50. Se crean 35 días de sesiones persistentes; Supabase amplía ese horizonte con un trabajo privado por hora. Las clases aparecen por orden próximo en la agenda cuando existe horario. Todas las clases conserva acceso al historial completo.

Las acciones disponibles son tomar o subir foto, No hice foto y pasar lista manualmente. Terminar lista cierra la asistencia. Una foto validada marca Foto recibida y no vuelve a pedirse al caducar el archivo. Los avisos identifican clase, sede y hora local. No se envían avisos externos con la aplicación cerrada.

Cambiar o pausar el horario conserva las sesiones empezadas, las modificaciones individuales, las fotos y las asistencias. Cancelar una fecha no cancela toda la serie. Los permisos y el modo de consulta se comprueban en servidor. La cámara utiliza el selector del dispositivo; la captura física no se ha probado en un teléfono real.

## Verificación

| Comprobación | Resultado |
| --- | --- |
| npm test | 17 pruebas correctas. |
| npm run test:db | 14 pruebas correctas con las quince migraciones. Incluyen nuevas pruebas de repetición, excepciones, pausa, aislamiento, zonas horarias, fotos y acumulación de pendientes. |
| Integración privada local | 16 escenarios en escritorio/móvil. Catorce pasaron en la ronda completa; tras corregir el mensaje de solo consulta y una espera de persistencia en la prueba, los dos restantes pasaron en una repetición específica. |
| Horarios y fotos | Los cuatro recorridos nuevos de horario/avisos y las dos pruebas de subida privada pasaron con Supabase y almacenamiento reales. Solo datos sintéticos. |
| Inspección visual | Playwright CLI y capturas en escritorio y 390 px. Siete días visibles, sin desbordamiento global. ES/EN/PT comprobados. Detector sin hallazgos obligatorios. |
| Programación | Los dos trabajos propios figuran activos. Generación ejecutada directamente y por pg_cron con resultado succeeded. Frecuencia horaria restaurada después de verificarla. |
| Lint, tipos y compilación | PASS. Compilación de producción completada; 24 archivos JavaScript públicos sin secretos. |
| Publicación | 24cb699 publicado y READY en gymindex.app. Diez pruebas alojadas de acceso correctas. Siete de ocho pruebas privadas alojadas completadas; las seis de horarios, avisos y archivos pasan. La prueba adicional de academia en móvil alcanza el límite diario al intentar invitar al instructor, después de comprobar alta, alumnos, clases, pagos y paneles. |
| Runtime alojado | ES/EN/PT, HTTPS, www 308, noindex, cron sin autorización 401 y webhook sin firma 400. Once scripts públicos sin secretos. API de avisos sin sesión: 401 y sin caché compartida. |

Evidencias locales: .local/qa/schedule-regression-final.log, schedule-recheck.log, schedule-db-release.log, schedule-focused-db-final.log, schedule-unit.log, schedule-build.log, schedule-hosted-access.log, schedule-hosted.log y schedule-cron.json. Capturas schedule-private-desktop.png, schedule-private-mobile.png y schedule-cli-mobile.png. Los archivos de evidencia y las sesiones sintéticas permanecen ignorados por Git.

Se corrigieron durante la revisión una referencia de variable en el listado, la prioridad del mensaje al cancelar una clase con acceso de solo consulta y la selección del control Estado en una prueba nueva. La prueba antigua de asistencia ahora espera la confirmación antes de recargar; conserva la verificación de persistencia después de recargar. No se han eliminado aserciones de permisos ni rebajado seguridad.

## Operación

- Node.js 24. npm ci y npm run dev. Local: http://127.0.0.1:3000/es. Credenciales en archivos locales ignorados.
- Dominio: https://gymindex.app/es/login. Administración: /es/platform con la cuenta y MFA existentes. Código 24cb699, deployment dpl_FFKBBUoFgCWnwL7BLe1dyitbqAaW.
- GitHub privado luucabg/gymindex. Vercel CLI con .local/vercel-auth en lucabenidze10-6756; no usar la sesión global de otra cuenta.
- Quince migraciones y 38 tablas públicas con RLS en gymindex-dev. No hay nuevas dependencias, planes o proveedores.
- La generación no invoca Vercel. Los avisos consultan solo con pestaña visible, como máximo una vez por minuto y tras cambios relevantes. Límites, controles y reversión en SCHEDULES.md.
- Conservar las migraciones al revertir el frontend. Si hace falta parar la generación, desactivar únicamente gymindex-class-schedules. No borrar sesiones ni tocar los trabajos de correo y archivos.

## Límites y pendientes

No hace falta intervención del propietario para utilizar el horario, los avisos internos y la asistencia manual. El resto del producto mantiene sus límites:

1. El reconocimiento facial real sigue desactivado. Subir una foto no identifica personas ni registra su presencia automáticamente. Falta validar proveedor y controles antes de activarlo.
2. Stripe requiere su cuenta independiente y sandbox. No se ha accedido a Aimos ni activado live, cobros reales o contraseñas temporales.
3. La aplicación publicada sigue conectada a desarrollo, con noindex y destinatarios de correo limitados a los dos autorizados. Antes de un piloto real: separar producción, acordar destinatarios y activar Vercel Pro por el propietario.
4. Continúan pendientes alertas operativas, ensayo de restauración y pruebas controladas de rebotes. El correo anterior permanece operativo, con logo, ES/EN/PT, reintentos y webhook firmado. Detalle en EMAIL_OPERATIONS.md.
5. Las notificaciones con el navegador cerrado no forman parte de esta entrega. Los pendientes se recuperan al volver a la aplicación.
6. La regresión alojada alcanzó el límite global de 80 entradas de correo en 24 horas: 78 sintéticas y dos de destinatarios autorizados. No se han alterado límites, fechas o registros para eludirlo. Nuevas invitaciones y la repetición de esa parte de la prueba deben esperar a que se libere capacidad. El recorrido de instructor se había comprobado localmente en escritorio/móvil y en el escritorio alojado antes de agotar el cupo. Planificar las siguientes pruebas de correo con margen para el propietario.

Se conservan marca gymindex, idiomas, precios y siete días de prueba. No se han procesado datos o fotos de alumnos reales.
