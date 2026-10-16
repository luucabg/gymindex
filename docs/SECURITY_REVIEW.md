# Revisión de seguridad de desarrollo

Fecha: 16 de octubre de 2026. Revisión del código, pruebas locales y pruebas contra Supabase dev. No es una certificación ni una auditoría de producción.

## Comprobación contra Supabase dev

- Identidad CLI, referencia y esquema vacío comprobados antes de las once migraciones. RLS activado en las 35 tablas públicas.
- Sesiones y JWT reales: aislamiento entre dos academias, escritura cruzada denegada, DML directo denegado, profesor revocado sin acceso y token de sesión cerrada sin filas visibles.
- Correo sin confirmar rechazado por Supabase Auth. Contraseña mínima de diez caracteres, confirmación obligatoria y callbacks locales configurados.
- Bootstrap humano por UUID autorizado expresamente. Los administradores sintéticos de las pruebas reciben y pierden su rol mediante mantenimiento acotado; no se concede INSERT sobre platform_roles a service_role.
- Alta TOTP probada en escritorio y móvil. Se corrigió el SVG del QR y se comprobó el reinicio después de recargar. Solo se eliminan factores propios, sin verificar y con el nombre gymindex. La verificación del segundo factor humano sigue pendiente.
- Las rutas de confirmación e invitación no se registran en el log de peticiones de desarrollo. No se capturan QR, contraseñas ni sesiones en la evidencia visual; las claves y artefactos locales permanecen fuera de Git.

## Controles comprobados

- Operaciones ordinarias con sesión y RLS, incluidas acciones de servidor. El cliente privilegiado se limita a finalización de archivos y trabajos de proveedor.
- Identidad verificada y sesión vigente consultadas en SQL. Los permisos se consultan en cada operación; revocar la membresía deniega acceso aunque el token siga existiendo.
- Claves compuestas impiden mezclar organización, sede, alumno y clase. Funciones con `SECURITY DEFINER`, `search_path` explícito y grants restringidos. DML directo de usuarios denegado.
- Plataforma por UUID explícito y AAL2, con vista administrativa limitada. No obtiene acceso global a fotos o alumnos.
- Invitación de un uso, correo del destinatario verificado, caducidad, límites de envío, revocación y comprobación del rol de quien invita. Token no visible a clientes; outbox privado.
- Reservas de archivos, límite de bytes y píxeles, decodificación y nueva copia inmutable. No se sirve el objeto de staging. Acceso privado y caducidad independientes del historial de asistencia.
- Firmas Stripe, rechazo de live y cuenta desconocida, persistencia antes de responder, concesiones de ejecución con intento y recuperación, operaciones idempotentes y revisión de precios en servidor.
- Pagos manuales y devoluciones transaccionales. Stock físico y reservado separados, sin existencias negativas; comprobaciones de idempotencia y traslado conservando unidades.
- Redirecciones de Auth limitadas a rutas locales conocidas. Origen exigido en APIs de escritura. Cabeceras contra incrustación y detección de tipo; sin referrer. Rutas privadas dinámicas y sin caché compartida.
- CSV protege contra fórmulas y no trunca registros en silencio. No se incluyen credenciales ni archivos locales en Git.

## Hallazgos corregidos durante la implementación

1. Calcular un saldo con una lista paginada podía ocultar pagos anteriores. Se trasladó la agregación completa a PostgreSQL y se paginó después.
2. El selector de organizaciones de un administrador de plataforma podía incluir academias sin membresía operativa. Ahora usa exclusivamente las membresías activas del usuario.
3. El historial del alumno mostraba la fecha de modificación de asistencia. Ahora muestra la fecha real de la clase.
4. Se restringieron grants privilegiados de pagos y se añadió comprobación de concesión vigente dentro de las transacciones de conciliación, para rechazar trabajadores caducados.
5. Los reintentos de checkout reutilizan la sesión existente. Las operaciones inciertas que exceden la ventana conservadora exigen conciliación, sin crear cargos por un retorno de URL.
6. Se corrigieron el guardado al salir del onboarding, el destino de invitación al cambiar idioma y un desbordamiento móvil de la cabecera.
7. Los fallos técnicos de registro, recuperación o reenvío ya no muestran la confirmación genérica de correo. Se oculta la existencia de la cuenta y se distinguen los fallos del proveedor mediante sus códigos.
8. Los primeros pasos y estados vacíos dejan de ofrecer acciones de alumno o sede a roles sin ese permiso. La autorización permanece en SQL y servidor.

## Riesgos y validaciones pendientes

No se han ejecutado ataques o cargas contra proveedores. Faltan Supabase Auth real, RLS con JWT reales, dos cuentas Connect en sandbox, prueba R2 de URL firmada y sustitución del staging, entrega y rebotes de correo, concurrencia con conexiones PostgreSQL separadas y revisión visual de paneles autenticados.

La CSP de esta fase restringe marcos, objetos y base URI. Todavía no implanta una política estricta de scripts con nonce. No hay control distribuido de abuso delante de las APIs ni monitorización desplegada. Los límites de Auth y SMTP alojados deben configurarse y comprobarse antes de abrir el registro.

PGlite prueba las políticas con identidades y sesiones sintéticas. No demuestra la validez criptográfica de un JWT de Supabase, el comportamiento de su servidor Auth ni carreras entre conexiones distintas. Los bloqueos de fila están implementados, pero requieren ese ensayo de concurrencia.

La regresión ejecutada incluye dos cuentas Stripe sintéticas en SQL con el mismo identificador externo de factura y pago: sus saldos quedan separados. También se prueban duplicados, un reembolso en una sola academia, un intento caducado y su recuperación. Esto no equivale a probar dos cuentas con el proveedor.

Auditoría npm final: cero avisos en dependencias de ejecución y cinco altos en la cadena de desarrollo de eslint-config-next. La auditoría ofrece retroceder a 14.2.35, incompatible con conservar la versión actual de Next.js; no se aplicó esa modificación automática. Revisar la corrección de braces antes de introducir entradas no fiables en las herramientas de desarrollo.

El procesamiento facial, el alta de referencias y el borrado de colecciones de un proveedor están pendientes. No habilitar biometría real por modificar únicamente una bandera. La preparación local no valida precisión ni licitud.

Los trabajos actuales se ejecutan manualmente y con límites por invocación. Debe configurarse una ejecución autorizada, supervisión, conservación y recuperación antes de un piloto. No publicar el registro ni abrir pagos hasta superar esas comprobaciones.
