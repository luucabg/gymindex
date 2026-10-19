# Preparación del piloto de gymindex

Fuente única de preparación vigente. PROJECT_STATUS y HANDOFF conservan la
cronología; una entrada histórica no acredita la versión actual.

Base inspeccionada: 88fa333, árbol limpio al iniciar el 19/10/2026. La revisión
externa sobre f754023 precede a las mejoras de cobros, material y fotos.
Versión publicada al iniciar: 28b3969 en principal y staging, según entrega
anterior. La verificación de esta entrega se registra por bloque más abajo.

## Matriz

| Recorrido y alcance | Implementación | Prueba local | Sandbox externo | Publicado | Validación humana | Bloqueo y evidencia |
| --- | --- | --- | --- | --- | --- | --- |
| Registro, correo, prueba y suscripción SaaS | Existente, Stripe separado de cobros deportivos | Evidencia histórica; pendiente repetición de aceptación | Historial en HANDOFF | Stripe live, contratación a 0 € documentada; no acredita cargo bancario | Validar contratación y soporte | No se autorizan cargos positivos de prueba en esta entrega |
| Plataforma, búsqueda y estado de servicios | RPC paginado sobre todas las academias; separa Stripe SaaS live, configuración y contratación habilitada | 225 academias sintéticas, búsqueda literal, paginación, MFA y aislamiento aprobados; navegador ES/EN/PT | No es una prueba de cobro | Publicación de migración 77 pendiente al redactar | Administrador con MFA | tests/db/pilot-operation-links.test.ts y platform.spec.ts |
| Alumnos, filtros, ficha e historial personal | Existentes | Evidencia histórica; no reevaluada aún | No corresponde a CRUD | Publicado previamente | Recepción y alumno | No confundir varias inscripciones deportivas con acceso contratado |
| Importación de fichas y situación inicial | Fichas con procedencia e idempotencia; saldos y cobertura pendientes | Suite student-import existente | No se crean cargos | Solo fichas | Confirmar corte y cese del sistema anterior | STAGE_B_PLAN, import-actions y migración 54; no hay importación financiera comprobada |
| Contactos, pagadores y tutores | Contratos individuales y acceso de pagador existentes; modelo de contactos por contrastar | payer-access existente | Padre con dos contratos consta en SQUARE_V4_STATUS | No habilita cobros deportivos reales | Confirmar autoridad del tutor por alumno | Correo coincidente nunca acredita tutela |
| Clase puntual, horario y asistencia | Página propia de alta, disciplina explícita, conservación de filtros; horario existente | Guardado persistente, error de cambio de hora y retorno aprobados en los tres navegadores | No corresponde | Publicación pendiente | Profesor en móvil físico | academy-pages.tsx, core/actions.ts, pilot-readiness.spec.ts |
| Fotos de clase | Cámara/galería, R2 privado, permisos y limpieza existentes | Evidencia anterior con imágenes sintéticas | Sin reconocimiento externo | Carga y lectura verificadas en entrega anterior | Cámara en iPhone/Android físico | Biometría desactivada; AWS y validación correspondiente pendientes |
| Cuotas, impagos, bajas y cobertura | V3/V4 existentes; revisar matriz de combinaciones | Suites existentes, no ejecutadas en esta entrega aún | Evidencia histórica ES/IE | Proveedor deportivo live bloqueado | Reglas de pausa, matrícula y cambios de plan no se inventan | Comprobar casos y límites antes de ampliar el piloto |
| Comprador, reserva y venta de material | Alumno de sede o venta sin ficha explícitos; tarjeta externa con referencia y movimientos trazables; entrega y devolución existentes | Comprador persistente, permisos, reintento, parcial, entrega, devolución y última unidad concurrente aprobados | No se llamó a una pasarela; registrar una tarjeta externa no la cobra | Migraciones 77 y 78 pendientes de publicar | Recepción valida venta, justificante, entrega y devolución | inventory.spec.ts, pilot-readiness.spec.ts, inventory-receipts.test.ts. Venta sin ficha no crea un contacto nominal. El listado reciente mantiene su límite de 200 |
| Impago de gymindex y recuperación | Cortesía de 72 horas por episodio nuevo; aviso inicial, últimas 24 horas y vencimiento; panel y servidor coherentes | PostgreSQL, plantillas ES/EN/PT y Auth local aprobados; cuenta anterior sin reactivación | Esta política nueva aún no se ha provocado mediante un impago externo | Migración 79 pendiente de publicar | Validar comprensión del aviso | SAAS_DELINQUENCY.md. No cambia deuda deportiva ni programa borrado |
| Square deportivo | Sandbox existente, controles de identidad y eventos | Suites existentes | Ver SQUARE_V4_STATUS por escenario | Solo staging sandbox | Vendedor real, sede y autorización específica | No activar live ni retirar guardas para aparentar compatibilidad |
| Ejecutores, alertas, atrasos y recuperación | Cron y latidos existentes; filtro antiguo del correo de producción corregido | Prueba SQL del despacho aprobada con transporte simulado | Staging tiene 228 eventos Stripe Sandbox fallidos sin asociación; siguen visibles, no se descartan | Cron principal activo, conciliación reciente sin fallos ni cola; correo excluye direcciones .test | Contacto y validación de alertas externas | Medición de carga, alertas externas y resolución de eventos sin asociación pendientes |
| Restauración completa | Ensayo PostgreSQL parcial existente | Auth era esquema ficticio, archivos por separado | No corresponde | No restaurar producción | Validar procedimiento de recuperación | scripts/restore-rehearsal.mjs no demuestra restauración completa |
| Publicación del mismo commit probado | Vercel ejecuta verify-release sobre su propio checkout antes de compilar; CI también en push a main | Fallo real de tipos y fallo por artefactos generados detuvieron la compilación. Causas corregidas. Unit, DB, tipos, lint y build posteriores aprobados | No corresponde | Puerta pendiente de su primera ejecución alojada | Ninguna para controles gratuitos dentro de permisos | scripts/verify-release.mjs, verify.yml y vercel.json. Las pruebas de navegador y proveedores siguen siendo una comprobación separada, no parte del bloqueo automático |

## Clasificación de hallazgos

Defectos confirmados: falta de comprador en reserva; plataforma usa detector de
Stripe sandbox; filtro de academias aplicado después del límite de 200; alta de
clase permanente bajo el listado; ejemplos de incorporación usan nombres del
cliente piloto. No están ausentes Añadir producto, SKU opcional ni Fotos de clase.

Hipótesis de usabilidad: una página de alta puntual reduce la confusión entre
agenda y edición. Se validará por recorrido, preservación de filtros y móvil;
no se presenta como resultado de un estudio con entrenadores.

Decisiones de negocio abiertas: reglas comerciales de pausas, cambios de plan,
matrículas y accesos combinados. Conservar los controles actuales mientras se
documentan; no aplicar nuevas condiciones a contratos existentes.

## Bloques y evidencia de esta entrega

Bloque 2 implementado, con las ampliaciones directamente relacionadas de
justificantes externos de material, cortesía SaaS y control de publicación.
Migraciones 77, 78 y 79 aplicadas en Supabase local. Publicación alojada pendiente
de terminar los controles descritos en la entrega vigente.

Pruebas de esta versión: 81 unitarias y 84 PostgreSQL aprobadas. Tipos, lint y
compilación aprobados. Suite de navegador con Supabase Auth local y pasarelas
desactivadas: comprador, alta de clase, inventario, incorporación, MFA y cortesía
SaaS, incluyendo escritorio, WebKit iPhone y Chrome Android. Los resultados
definitivos de la repetición de academia completa se registran en HANDOFF.

La repetición final aprobó 24 ejecuciones de piloto y nueve de navegación.
Se corrigió además un cierre prematuro del menú móvil durante la inicialización.
Las migraciones 77 a 79 se aplicaron a staging y producción tras copia de esquema,
datos y roles, con comparación transaccional de 36 tablas sin modificar sus
registros anteriores. Las pruebas RPC alojadas verificaron comprador, referencia,
reintento idempotente y rechazo de plataforma sin MFA, con datos ficticios.

La inspección alojada encontró que `dispatch_due_mail` de producción todavía
limitaba el despacho a dos buzones de prueba, aunque el servidor ya admitía los
correos de clientes. `scripts/provision-production-mail.sql` corrige ese filtro
con comprobación de la instalación live de gymindex, reutiliza Vault y conserva
la exclusión de direcciones .test. Aplicado y verificado: cron activo y ninguna
petición HTTP en vacío. Staging conserva su lista de destinatarios autorizados.
Su prueba PostgreSQL usa sustitutos de pg_net y cron; no acredita un correo nuevo
entregado. Los 137 correos pendientes de producción y 14 de staging observados
eran íntegramente destinatarios sintéticos excluidos del envío externo.

Los 228 eventos fallidos de staging son Stripe Sandbox, `unmapped_operation`,
con cinco intentos. La falta de asociación está comprobada; su procedencia aún
requiere conciliación de metadatos con las instalaciones de pruebas. No se
marcaron completados ni se borraron. Producción no tenía eventos pendientes.

Fallos observados y corregidos: exportación del justificante buscaba una función
en el esquema incorrecto; varias pruebas conservaban selectores de formularios
antiguos y recargaban antes de completar la navegación; el paso inválido de
incorporación debía reanudar el estado guardado. La comprobación de tipos detectó
una variable eliminada de una prueba. Lint detectó un directorio temporal de
tipos generado para un ensayo; se archivó fuera de las fuentes. Ninguna prueba
se desactivó para ocultar estos fallos.

Capturas sintéticas iniciales y finales en `.local/pilot`. Las de página completa
en WebKit mostraron un artefacto de posición en el diálogo. Se contrastó con una
captura del área visible, geometría DOM y estado modal: enlace de salto fuera de
pantalla, botón de cierre visible y diálogo en la capa modal. No se retocó CSS
para ocultar un artefacto de captura. Emulación no equivale a dispositivo físico.

La restauración completa, la importación financiera, los contactos reutilizables,
las alertas externas y la medición de capacidad siguen pendientes. No se acreditan
por estas correcciones ni por las pruebas históricas. La operación deportiva real
requiere además conexión del vendedor autorizado de la sede y validación humana.

## Criterio para autorizar el piloto

Solo los recorridos con evidencia vigente, entorno identificado y límites
aceptados pueden formar parte del piloto. No se declara preparado el conjunto.
Guion de validación y comprobaciones reproducibles: RELEASE_ACCEPTANCE.md.
