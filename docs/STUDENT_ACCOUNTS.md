# Cuenta de alumno

Encargo autorizado el 19/10/2026. Implementada y publicada en ambos dominios sobre 0dc29e0. CI 39251188532 aprobada.

## Decisiones y límites

Un solo acceso de Supabase Auth. El alumno no recibe membresía administrativa.
Una invitación personal, con correo verificado y aceptación expresa, vincula una
ficha existente. Primera versión para adultos con nacimiento informado; menores
y tutores necesitan un recorrido propio y no se enlazan por ser pagadores.

La consulta utiliza los registros de origen. No crea una segunda base histórica
ni cambia la conservación del equipo. El alumno puede exportar su historial.
Desvincular una ficha o borrar la academia deja de mostrar esos registros.
Cerrar el área de alumno elimina vínculos y permisos, conserva el acceso de
gestión que ya tuviera y no elimina las fichas operativas de las academias.

Cada permiso conecta una ficha de origen con otra ficha del mismo alumno,
en otra academia, durante 30 días. Compartir requiere una casilla explícita e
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
perfiles públicos, conservación independiente del origen o homologación de
ascensos. Las condiciones explican el alcance; no sustituyen revisión jurídica.
