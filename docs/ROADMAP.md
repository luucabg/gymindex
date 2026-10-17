# Roadmap vigente V2, cobros V3 y Square V4

## Publicación del retorno de pago e imagen de marca

Publicado 786ccb2 en gymindex.app el 17 de octubre de 2026, Vercel READY. Icono guardado y comprobado en gymindex y gymindex-dev. Validaciones de código y comprobaciones del dominio aprobadas. Se mantiene pendiente el hito comercial siguiente: la publicación no activa Stripe live ni instala claves de Sandbox en Vercel.

## Stripe independiente comprobado en Sandbox

Cuenta gymindex y Sandbox gymindex-dev verificados. Precios, portal, Checkout mensual/anual, ampliación, SCA, reintentos, factura anulada, renovación impagada y recuperada y baja comprobados con Stripe Sandbox real, usuarios sintéticos y Supabase local. Retorno de pago corregido y verificado. Ver HANDOFF_LATEST para separar pruebas de navegador, API, reloj de Stripe y dobles locales.

Siguiente hito comercial: titular completa verificación de actividad y banco de gymindex. Después, autorización específica live, implementación y revisión de configuración comercial separada, productos/precios live, impuestos y datos de factura, webhook HTTPS persistente y compra autorizada. No basta sustituir una clave: los controles actuales bloquean live. No se necesita otro paso humano para seguir probando el Sandbox local. Aimos permanece fuera de alcance.


## Contratación y acceso, 17 de octubre de 2026

Implementados y verificados localmente los seis puntos de la revisión, con registro previo al pago como decisión de producto. Checkout persistente, ampliación de la suscripción existente, prioridad de correo, cambio de email y botones de alta. 34 unitarias, 46 pruebas de base y recorridos de interfaz aprobados; ver HANDOFF_LATEST para distinguir proveedor simulado, Auth real y pruebas omitidas. Publicado c454a64 en gymindex.app, Vercel READY. Migraciones 46 a 51 alojadas tras copia y comparación de trece tablas.

El hito de Checkout y ampliación con Stripe Sandbox, autenticación de tarjeta y factura anulada ya está comprobado en la entrega posterior de este documento. Se mantienen pendientes la activación comercial, el motor facial y los teléfonos físicos.

## Prioridades de la revisión general, 17 de octubre de 2026

Revisión completada, correcciones e integración comercial pendientes. Mantener los precios y la prueba actuales hasta una decisión expresa.

- Cerrar y conciliar el checkout anterior antes de reemplazarlo; cubrir abandono, cambio de intervalo y reintento a las 23 horas y media. Reproducción local confirmada, sin cobros externos.
- Completar ampliación/reducción de sedes con actualización de la suscripción, importe confirmado y permisos consistentes. La ampliación actual se bloquea al alcanzar las sedes contratadas.
- Implementar pago SaaS y activación por enlace, reutilización de cuentas existentes y cambio seguro del correo de acceso. Mantener independientes facturación y titularidad.
- Revisar presupuesto/prioridad de correo y mensajes de espera: los códigos urgentes comparten el límite global de 80 intentos diarios con resúmenes.
- Conectar los botones de precios y cierre con el alta; ajustar la promesa pública a la disponibilidad real del reconocimiento.
- Actualizar y aislar las pruebas completas sin rebajar requisitos. Resultado nuevo: 32 unitarias y 43 de base aprobadas; navegador 50 aprobadas, 11 fallidas y una omitida. Lint, tipos y compilación correctos. Causas, comandos y límites en HANDOFF_LATEST.

## Fotos y consentimiento, 17 de octubre de 2026

Implementado y verificado: captura web con confirmación, fotos nuevas de 72 horas, eliminación anticipada, política por sede, firma presencial, copia inmutable, renovación, retirada y caducidad. Migración 45 aplicada con copia previa; datos anteriores conservados. Publicado `0f67724` en gymindex.app, Vercel Ready, cron horario activo y entrega HTTP de limpieza comprobada. Dos recorridos adicionales sobre el dominio real aprobados con datos sintéticos, Auth y R2.

Siguiente hito: revisión de condiciones concretas por el responsable, evaluación del tratamiento, proveedor autorizado, referencias faciales y su borrado, procesamiento y piloto. El consentimiento registrado no sustituye esos controles ni habilita automáticamente la función. Pendientes cámara y PDF en teléfonos físicos.

## Preparación facial, 17 de octubre de 2026

Publicado `b3cb3e5` en gymindex.app. Vercel Ready y dominio comprobado tras la compilación alojada.

Migración 44 aplicada en local y en la base alojada con copia previa. Corregida la validación de fotos, configuración, acceso, clases y plazos durante la cola y la revisión. Reintentos agotados terminan como fallidos. Retirada y confirmación concurrentes verificadas en PostgreSQL local; las asistencias ya confirmadas se conservan. Pasan 32 unitarias, 36 PostgreSQL/PGlite, una prueba concurrente con Auth local, lint, tipos y compilación.

El motor continúa pendiente y desactivado. Siguiente hito: cuenta AWS dedicada o contexto autorizado, región y presupuesto acordados, revisión de la documentación con Felipe, alta y borrado de referencias, procesamiento por rostro y piloto supervisado. La firma comunicada por el propietario no sustituye la revisión del documento. Square de Mislata espera a un usuario autorizado para conectar su vendedor; el propietario no dispone de acceso.

## Publicación del 17 de octubre de 2026

Completada en gymindex.app con `793297d`, Vercel Ready y migraciones 1 a 43. Logos, selector, navegación y configuración por titular publicados. Ocho recorridos sobre el dominio real aprobados con datos sintéticos, Auth y R2; 32 unitarias y 33 PostgreSQL aprobadas. La actualización conserva registros financieros y asistencias existentes. La autorización permanente del propietario sustituye los bloqueos históricos de publicación indicados debajo.

Pendiente: teléfonos físicos, validación de cobros fuera del Sandbox local, Stripe Connect probado con vendedores Sandbox, países/monedas adicionales y ensayo de restauración completa. No se activan cobros reales, se amplía la lista de correo ni se cambian costes. Las filas siguientes conservan el historial previo al despliegue.

## Logos y navegación por sede, 17 de octubre de 2026

| Entrega | Estado comprobado | Pendiente |
| --- | --- | --- |
| Identidad del equipo y sedes | Logo de equipo independiente, alternativas por defecto y fotos de sede en el selector. Archivos privados optimizados; permisos y reemplazo verificados. | El propietario puede elegir su imagen desde Configuración cuando se publique. |
| Vista general y sede seleccionada | Selección persistente en URL, datos filtrados antes de paginar, cierres del selector y menú móvil comprobados. | Validación en teléfonos físicos. |
| Navegación | Estructura persistente, contexto por petición, carga parcial e indicación de espera. Chrome y WebKit móvil pasan. | No hay medición comparativa de latencia de producción. |
| Verificación y publicación | 32 unitarias, 32 PostgreSQL, 18 recorridos de paneles y cuatro regresiones de cobros aprobados. Migraciones 42 y 43 solo locales. | Autorización específica para aplicar la cadena de migraciones pendiente y desplegar. |

## Elección del proveedor de cuotas, 17 de octubre de 2026

| Entrega | Estado comprobado | Pendiente |
| --- | --- | --- |
| Configuración por titular y sedes | Vista independiente, estados y preferencia persistente para nuevas cuotas. Migración 41 solo local. | Aceptación con Felipe y dispositivo físico. |
| Formularios y permisos | Métodos filtrados por conexión/plan, sin sustitución silenciosa ni migración de contratos. 31 unitarias, 30 PostgreSQL y cuatro recorridos Chrome/WebKit aprobados; lint, tipos y build correctos. | Conexión Stripe Sandbox real y recorrido bancario antes de ofrecer Stripe a los alumnos. |
| Disponibilidad y publicación | Square ES/IE Sandbox y EUR conservados. Stripe SaaS separado. Sin push, despliegue ni base alojada modificada. | Países y monedas adicionales requieren validar proveedor e integración. Publicación solo con autorización específica. |

## Square V4, 17 de octubre de 2026

| Entrega | Estado comprobado | Pendiente |
| --- | --- | --- |
| V4.0: aislamiento y exportación | Rama local, secretos excluidos, exportador por inclusión y plan de revisión de credenciales. | El propietario decide cualquier rotación. |
| V4.1: cobro Sandbox | Mensualidad, mes suelto y matrícula ES/IE comprobados con API; SDK y 3DS reales en Chrome móvil emulado. | Dispositivos físicos y prueba con Felipe. |
| V4.2: conexión | OAuth ES/IE, tokens cifrados, renovación real y permisos de sede. Revocación y concurrencia cubiertas localmente. | Revocación del proveedor y reconexión tras ella, con autorización concreta. |
| V4.3: pagador | Operación persistente, separación entre hijos y pestañas, cambio de tarjeta, rechazo y baja. | Entrega externa de códigos y justificantes; dos regresiones V3 bloqueadas por cuota de correo. |
| V4.4: conciliación | Webhook real firmado, períodos, deuda, devolución, disputas, bajas y turnos entre proveedores. | Ensayo sostenido con alto volumen y desconexiones de red. |
| V4.5: publicación | No autorizada ni realizada. Base alojada y gymindex.app conservados. | Autorización específica, entorno separado, copia y restauración ensayada, revisión de costes y configuración alojada. |

La matriz distingue API real, pruebas PostgreSQL, transporte sintético y correo en [SQUARE_V4_STATUS.md](SQUARE_V4_STATUS.md). Las tablas anteriores se conservan como historia de V2/V3.

V3 y separación de portada publicados en gymindex.app por autorización expresa. Migraciones 18 a 26 aplicadas y programador alojado comprobado. La publicación conserva los controles de staging, el correo restringido y los cobros con tarjeta desactivados. Evidencias y pendientes en HANDOFF_LATEST.md.

## Cobros V3, 16 de octubre de 2026

| Entrega | Estado | Pendiente |
| --- | --- | --- |
| R1 a R4: períodos, bajas, incidencias y clases | Publicados y probados en PostgreSQL y Supabase Auth, también sobre gymindex.app. Se conserva asistencia real, deuda previa y cobertura pagada. | Prueba de uso con Felipe y condiciones de cada academia. |
| R5: pagador individual | QR, enlace, verificación y baja persistente comprobados en el dominio. Código y justificante inspeccionados en cola sintética. Checkout y portal Stripe preparados; Square desconectado. | Entrega externa de nuevos correos, cuentas sandbox, pago alojado y cancelación externa. Completar OAuth Square tras validar el proveedor. |
| R6: proceso periódico | Programador alojado cada cinco minutos con HTTP 200 automático y salud persistente. Recuperación del proveedor ensayada con respuestas sintéticas. | Alertas operativas, pruebas reales de proveedor y carga sostenida. |
| Publicación V3 | Autorizada y realizada, con copia previa y migraciones 18 a 26. Se conserva la configuración de staging y los proveedores de tarjeta desactivados. | Separación de la base de producción, restauración ensayada y activación humana de Vercel Pro antes de uso comercial. |

Evidencias y reproducción en [HANDOFF_LATEST.md](HANDOFF_LATEST.md) y [BILLING_V3.md](BILLING_V3.md). Las entregas anteriores se conservan a continuación.

Entrega del 16 de octubre: fotos de perfil por sede y actualización de la portada y demo, publicadas en gymindex.app desde b987c77. Implementadas y comprobadas sustitución, retirada, aislamiento entre sedes, compresión y almacenamiento R2 real con datos sintéticos. Migración 17 aplicada a gymindex-dev. Sobre el dominio han pasado 34 pruebas públicas y seis de fotos de perfil, también en WebKit; pendiente dispositivo físico. La demo comparte navegación con el panel y muestra funciones existentes. No amplía cobros V3 ni activa biometría. Resultados completos en HANDOFF_LATEST.md.

Actualizado: 16 de octubre de 2026. Esta tabla sustituye el alcance anterior limitado a la landing. El desglose inicial se conserva debajo como referencia; sus fases no se consideran completadas por tener pantallas o pruebas aisladas.

| Hito | Estado comprobado | Salida pendiente |
| --- | --- | --- |
| 0. GitHub | Repositorio privado creado, identidad verificada y aplicación subida a main en 93d3a21. Exclusiones y diff revisados. | Sin bloqueo en este paso. Evidencias en HANDOFF. |
| A. Acceso y academia | Alta de tres pasos con equipo, sedes numeradas y horarios; nombres corregibles, reanudación y logos con destino privado. Migración 16 aplicada. Publicado d6238ae; ocho recorridos alojados aprobados en escritorio y móvil. Supabase conectado y migrado. Registro humano y MFA confirmados. Recorridos completos de academia comprobados también en gymindex.app, móvil y escritorio. SMTP propio y correo de recuperación entregado. | Correos ES/EN/PT y logo aplicados. Ensayo real de rebotes y piloto acordado pendientes. |
| Navegación por módulos | Publicada en 8cd5625, con Academia, Gestión y Equipo y permisos por rol. Nueve pruebas aprobadas sobre la compilación local y nueve sobre gymindex.app en Chrome, móvil emulado y WebKit. | Comprobación física en móvil y uso con el profesor. |
| Acceso desde la web pública | Publicado en 8cd5625. Botón de inicio de sesión visible en escritorio y móvil, con ES/EN/PT. Las 32 pruebas públicas y de acceso están aprobadas también en gymindex.app. | Prueba del nuevo acceso con el profesor. |
| B. Archivos y correo | R2 privado europeo conectado y probado por interfaz alojada. Firmas con tamaño, WebP, aislamiento y limpieza diaria protegida. Resend verificado y SMTP de Supabase operativo. | Invitaciones, reenvíos, webhook y programador operativos y comprobados. Pendientes alertas, avisos de pagos y reconciliación de objetos huérfanos. |
| C. Cobros | Cuota, pago manual, devolución parcial y exportación CSV comprobados mediante la interfaz y Supabase. Código de Stripe sandbox, Connect, checkout, portal y eventos. | Cuenta independiente, claves y dos academias conectadas de prueba. Sin operaciones Stripe ejecutadas. |
| D. Reconocimiento | Cola, permisos, revisión y asistencia probados con coincidencias sintéticas. | Motor real, referencias, consentimiento y evaluación técnica. Desactivado. |
| Inventario e informes | Reserva, pago, entrega, retorno, reembolso, cancelación y traslado comprobados por interfaz y Supabase. Solicitudes concurrentes de última unidad y reembolso acotadas. CSV respeta la sede asignada. Informes y exportación rechazan fechas imposibles y usan el periodo local de la organización. | Caducidad automática de reservas y carga sostenida. |
| Vercel | Publicación autorizada. Proyecto dedicado desde GitHub, gymindex.app con HTTPS, www 308, Frankfurt, CDN pública y sesiones privadas sin caché compartida. | El propietario activará Pro antes de uso comercial. Separar producción del proyecto dev y configurar alertas de consumo. |
| PWA y móvil | Web en ordenador y PWA para iPhone/Android. Manifiestos ES/EN/PT, iconos, guía, navegación táctil y cámara/galería privadas. Publicado 38dbfe4. Nueve pruebas locales y nueve alojadas con Chrome, Android emulado y WebKit, incluida persistencia y recuperación de errores. | Instalación física, teclado y cámara en iPhone/Android pendientes. Sin programas de escritorio, extensiones, tiendas, caché privada ni avisos externos. Evidencias en HANDOFF_LATEST. |
| Revisión final | Revisión histórica: 10 pruebas DB, 20 públicas y 22 privadas. Hosting y R2 comprobados. Correo: lint, tipos, build, 17 unitarias, 12 DB y recorridos reales de invitación/recuperación; entrega SMTP/API y programador comprobados. | Proveedores restantes, carga sostenida y restauración de copias. |

La revisión de experiencia añade acceso más claro, recuperación de enlaces, estados localizados y retirada de avisos internos. Se han ejecutado 26 recorridos privados locales con Supabase real y 14 alojados, además de 24 pruebas de web pública/acceso en cada destino. El ajuste final b26d6c0 está publicado y comprobado con diez pruebas de acceso y seis de alta invitada/recuperación alojadas. Evidencias en HANDOFF_LATEST. Los controles de staging se conservan.

El horario semanal está integrado en el alta y en Clases por sede, con sesiones persistentes, avisos internos y resolución por foto o lista manual. Las migraciones 13 a 15 añaden generación automática y protección de cambios individuales. Detalle en SCHEDULES.md.

En el hito A se ha comprobado también un alta individual autorizada sin correo: entrada real, comienzo del onboarding y acceso al cambio de contraseña. Se conserva la confirmación del registro público y no se conceden permisos de plataforma. El propietario debe completar la academia y elegir una contraseña privada. Evidencia en HANDOFF_LATEST y en el registro local excluido de Git.

No se marcan A, B, C o D como terminados. Los bloqueos, pasos concretos y resultados están en `HANDOFF_LATEST.md` y `PROJECT_STATUS.md`.

El alta del autenticador ya fija el emisor `gymindex`. La corrección conserva los factores existentes y evita que las nuevas entradas usen la dirección de desarrollo como nombre.

## Desglose inicial conservado

# Plan de desarrollo

La planificación inicial priorizaba la página pública. Su estado histórico se conserva aquí; la tabla V2 anterior describe el alcance y avance actuales.

## Entrega previa: página pública

- [x] Página pública ES/EN/PT con diseño y animaciones, inspirada en las referencias aportadas.
- [x] Explorar referencias públicas de 21st.dev sin operaciones de pago.
- [x] Demos sintéticas, explicación por disciplinas y calculadora de precios. La propuesta comercial pendiente se documenta internamente.
- [x] Navegación móvil, teclado, movimiento reducido y comprobación de contraste.
- [x] Ejecutar lint, tipos, pruebas de cálculo y recorridos, build e inspección con Playwright.
- [x] Documentar diseño, activos, resultados y limitaciones.
- [x] Aplicar la revisión del propietario: asistencia facial destacada, grados, cuotas y renovaciones, más disciplinas, un solo panel estable y animaciones de titular y precios.
- [x] Incorporar fotografía aportada, animación de captura y escaneo, cuotas de ejemplo y ahorro anual destacado; retirar el control del titular.
- [x] Recortar texto redundante, anunciar 7 días gratis, ajustar titular y velocidad de precios, traducir a portugués y corregir el salto al cambiar idioma. Marca en minúsculas.
- [x] El propietario amplía el alcance a la aplicación privada mediante los documentos V2.

## Fase 0 · base del proyecto y demo local

Objetivo: arrancar una aplicación navegable que represente este producto, conservando
la documentación y sin activar servicios reales.

- [x] Inspeccionar carpeta, herramientas, versiones y permisos disponibles.
- [x] Elegir versiones estables compatibles y anotarlas con lockfile.
- [x] Crear Next.js/TypeScript; package name `gymindex-app`.
- [x] No borrar documentos ni renombrar la carpeta del usuario. Si el generador
      necesita un directorio vacío, usar uno temporal y trasladar solo lo necesario.
- [ ] Separar componentes, módulos, datos de demo y adaptadores.
- [ ] Crear shell, selector de sede, resumen, alumnos y clases con datos sintéticos.
- [ ] Datos DEMO de Barão Mislata/Cork y otra organización independiente ficticia.
- [x] Preparar estructura de traducciones es-ES/en y revisar móvil.
- [ ] Diseñar esquema inicial: organización, sede, acceso de personal, alumno,
      disciplina, sesión y asistencia. Crear primeras migraciones/RLS.
- [ ] Ejecutar migraciones localmente si hay entorno; si no, indicar no verificadas.
- [x] Preparar y ejecutar lint, typecheck, tests básicos y build según entorno.
- [x] Documentar arranque, resultados, bloqueos y siguiente paso.

Salida: demo local identificada y base técnica verificable, no autenticación ni
cobros reales fingidos. No afirmar aislamiento real de BD solo por filtrar fixtures.
Si faltan requisitos del entorno, marcar fase parcialmente completada.

## Fase 1 · usuarios, organizaciones y persistencia

- [ ] Supabase local o proyecto de desarrollo autorizado, migraciones y semillas.
- [ ] Login, logout, recuperación y autorización mínima real.
- [ ] CRUD de alumnos, sedes y disciplinas, clases/sesiones y asistencia manual.
- [ ] Tests RLS y servidor con dos organizaciones y roles de distinta sede.
- [ ] Validar persistencia tras recargar, paginación y restricciones de integridad.

Salida: circuito real crear alumno → clase → asistencia, sin fugas entre organizaciones.

## Fase 2 · prueba facial temprana

Empezar cuando exista el mínimo de alumno/sesión/organización; no esperar a terminar
facturación e inventario para descubrir que las fotografías no sirven.

- [ ] Diseñar interfaz de proveedor y un mock explícito para desarrollo.
- [ ] Flujo foto → job → candidatos → revisión → asistencia sin duplicados.
- [ ] Preparar experimento reproducible con etiquetas de referencia, sin fotos reales
      en repositorio. Separar imágenes de alta de las usadas para evaluar.
- [ ] Verificar límites de la API y formato de fotos, costes y métricas que se medirán.
- [ ] Solo con autorización de tratamiento y servicio: ejecutar prueba real.
- [ ] Documentar falsos positivos, desconocidos, fallos, latencia y coste observado.
- [ ] Decidir con el propietario calidad aceptable y condiciones de uso.

Salida: evidencia real si el experimento ha sido autorizado. Sin ella, módulo y
plan de prueba preparados, pero viabilidad operativa no validada. El resto del
producto puede continuar sin activar la biometría.

## Fase 3 · cuotas y cobros

- [ ] Planes simples, contrataciones, obligaciones, pagos y asignaciones.
- [ ] Efectivo/transferencia auditados.
- [ ] Stripe test, checkout, firma de webhooks, deduplicación y conciliación.
- [ ] Pagos fallidos, parciales y devoluciones, con pruebas.
- [ ] Confirmar titularidad Mislata/Cork y modelo de cuentas antes de modo real.
- [ ] Separar facturación del gimnasio y suscripción del SaaS.

Salida: circuito financiero probado con dinero simulado. No activación comercial automática.

## Fase 4 · material, ventas e informes

- [ ] Productos, tallas/variantes, stock por sede y movimientos.
- [ ] Ventas, reservas/entregas, pagos y devoluciones coherentes.
- [ ] Tests de concurrencia y traslados sin pérdida de unidades.
- [ ] Dashboard calculado, filtros y exportación CSV segura.

Salida: inventario e importes conciliables con operaciones registradas.

## Fase 5 · piloto operativo controlado

- [ ] Revisar aplicaciones anteriores y exportaciones con permisos, sin cambios reales.
- [ ] Ensayar importación con validación de conteos, saldos y duplicados.
- [ ] Definir hosting permitido, presupuesto, regiones, proveedores y secretos.
- [ ] Revisar contratos, tratamiento de datos, roles y requisitos fiscales aplicables.
- [ ] Restaurar una copia en entorno aislado y comprobar datos/objetos.
- [ ] Ejecutar pruebas críticas, revisión de seguridad, accesibilidad y carga razonable.
- [ ] Activar alertas y documentar incidencias, responsable y reversión.
- [ ] Con autorización, activar cobros reales por entidad y alcance acordado.
- [ ] Activar biometría solo donde sus condiciones y prueba sean satisfactorias.

Salida: piloto acordado con Felipe. No sustituir el sistema anterior sin conciliación
y plan de regreso. No declarar «listo para producción» por completar solo la interfaz.

## Fase 6 · segundo cliente y comercialización

Validar configuración sin cambiar código específico de cada academia. Añadir alta
segura de organizaciones, facturación del SaaS y operaciones de soporte mínimas.
QR, portal del alumno y funciones comerciales se priorizarán con uso real.
No prometer miles de clientes o SLA sin medir recursos y operaciones.
