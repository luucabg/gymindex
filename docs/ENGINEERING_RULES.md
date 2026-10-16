# Reglas de ingeniería y seguridad

Son requisitos del proyecto propuestos para reducir riesgos. No son un certificado
ni convierten por sí solos un sistema sin pruebas en un producto seguro.

## Controles desde el primer código

### Acceso y datos

Validación en servidor y consultas parametrizadas. Comprobar permisos de recurso y
acción en toda ruta, tarea, descarga y exportación. RLS por organización y alcance
de sede, con tests negativos. Revisar cachés para evitar respuestas compartidas entre
tenants. Todo endpoint protegido debe rechazar usuario ausente o permiso insuficiente.

Utilizar recuperación de contraseña y sesiones del proveedor, sin implementar
criptografía casera. Contemplar caducidad/revocación, límites ante abuso y recuperación
segura. MFA para cuentas privilegiadas antes de uso operativo cuando la solución lo
permita; documentar su recuperación. No añadir SAML, SCIM o impersonación por defecto.

Los registros financieros históricos no se borran para corregir errores. Las
correcciones dejan rastro y respetan retención. Soft delete no sustituye una política
de eliminación real para datos personales.

### Dinero e inventario

Persistir idempotencia y deduplicación, no depender de un botón deshabilitado.
Probar concurrencia, eventos repetidos y eventos fuera de orden. Firmas de webhooks
verificadas en servidor [S8]. No datos completos de tarjeta ni CVC en código, BD o logs.

Ingresos cobrados, deuda, facturas, pagos y devoluciones son conceptos diferentes.
Definir estados y transiciones válidas. Mantener movimiento de inventario, no solo saldo.

### Secretos y dependencias

Credenciales fuera del repositorio, navegador y conversaciones. Un `.env.example`
contiene nombres y valores no secretos, nunca claves reales. Si una clave se expone,
revocarla/rotarla, no limitarse a borrarla del último commit.

Dependencias necesarias, de origen comprobado, lockfile y escaneo. No ejecutar
instaladores desconocidos. Revisar documentación oficial de la versión utilizada.
No imponer actualizaciones mayores automáticas sin pruebas de compatibilidad.

### Web y archivos

Validar entradas; para HTML, usar escape/sanitización acorde al contexto, sin destruir
nombres con tildes, apóstrofos o emails válidos con '+'. CORS restringido no equivale
a autorización. Proteger CSRF cuando la autenticación usa cookies; configuración
segura de cookies, cabeceras y contenido según despliegue.

Objetos privados, acceso temporal autorizado, límites de bytes/dimensiones y limpieza.
Archivos aportados no se ejecutan. Validar decodificación y evitar bombas de recursos.
Aplicar controles adicionales de malware cuando se permitan documentos que lo requieran.
Exportar CSV con protección frente a fórmulas maliciosas y con permisos de descarga.

## Biometría: controles de activación

El usuario reporta firmas, pero no se ha visto el texto. No afirmar que una firma,
un proveedor o una región de hosting resuelve por sí solo la legalidad.

Antes de procesamiento real: identificar responsable del tratamiento y finalidad,
validar base/excepción aplicable, documentación del consentimiento cuando corresponda,
necesidad, proporcionalidad, evaluación de impacto que proceda, proveedores, regiones,
transferencias y periodos de conservación. Revisión especializada pendiente [S10].

No incluir personas no habilitadas en las imágenes a procesar. No considerar que
buscar una cara no autorizada y luego descartarla evita haberla procesado. Registrar
asistencia por otra vía sin penalización. Revalidar habilitación antes de cada job.

No fijar un plazo legal genérico de retención. Establecer política documentada para
foto original, recortes, referencias, candidatos, logs y copias. Minimizar conservación
y comprobar eliminación en proveedores y restauraciones. Nunca logs con imágenes,
plantillas faciales o URLs firmadas completas.

Producción: feature flag de servidor por organización, apagado inicial, control de
acceso, revisión humana y mecanismo para parar procesamiento y ejecutar retirada.
No permitir activación solo manipulando el frontend o una preferencia del alumno.

## Pruebas y entrega

- Unitarias para reglas de cuotas, importes, fechas, inventario e idempotencia.
- Integración para BD/RLS, relaciones, transacciones y adaptadores.
- E2E para los circuitos realmente implementados y su uso móvil.
- Mocks válidos para fallos y desarrollo, pero no evidencia de integración real.
- Fixtures sintéticos, nunca copias de datos personales de producción.
- Reportar comandos, entorno y resultado. Una prueba omitida no está superada.

En cada entrega ejecutar lint, typecheck, tests relevantes y build cuando existan.
Examinar fallos reales. No eliminar una prueba, usar `any`, desactivar RLS o capturar
un error devolviendo éxito para conseguir que CI aparezca verde.

## Antes de operar con clientes

Backups y restauración de prueba, incluyendo los objetos y configuraciones necesarios,
no solo esquema SQL. Retención y recuperación definidas. Migraciones con estrategia
realista: cambios destructivos requieren copia y procedimiento; no prometer rollback
SQL universal que recupere datos eliminados.

Logs estructurados de acciones críticas con actor, organización, recurso, operación
y resultado, evitando secretos. Alertas de errores, indisponibilidad, jobs atascados
y gasto. Distinguir alertas de gasto de límites que realmente detienen consumo.

Separar desarrollo, pruebas y producción. Revisión del cambio antes de desplegar.
Plan de reversión compatible con migraciones, procedimiento de incidencias y contacto
responsable. No inventar disponibilidad 24/7, auditorías o certificaciones.

## Coste y alcance

No crear servicios de pago, tareas automáticas costosas, cuentas, suscripciones,
reconocimiento real ni despliegues sin autorización. No acceder a aplicaciones
anteriores ni importarlas sin alcance y permiso explícitos.

No bloquear una primera demo por certificaciones empresariales innecesarias.
La calidad se demuestra con controles y resultados, no añadiendo infraestructura.
