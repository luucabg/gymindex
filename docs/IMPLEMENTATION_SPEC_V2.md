# Especificación de implementación: aplicación privada e integraciones

Versión de encargo del 16 de octubre de 2026.

## 0. Alcance y procedencia

Esta especificación conserva el modelo y los controles del documento anterior
NEXT_PHASE_AUTH_PAYMENTS.md, con una ampliación de ejecución: el agente crea los
recursos dev autorizados empezando por GitHub y continúa por los hitos disponibles,
no se detiene obligatoriamente al cerrar HITO A.

El orden y las cuentas se rigen por INSTRUCCIONES_ACTUALIZADAS.md y
SERVICE_PROVISIONING_V2.md. El diseño detallado de alta se amplía en
ONBOARDING_UX_V2.md. Se conserva la landing real, idiomas ES/EN/PT y precios
existentes; comprobar la carpeta actual por si ha avanzado desde el ZIP.

No activar cobros ni biometría reales, no publicar sin autorización, no contratar
planes y no tocar Aimos. Los nombres de entidades/rutas son propuestas técnicas,
no tablas que se afirme que ya existen. No confundir pruebas locales con una
integración externa confirmada.

## 1. Modelo de producto y acceso

Una aplicación común, una base de datos por entorno y un servicio Auth común. No un proyecto Supabase, bucket o despliegue por gimnasio. Cada persona del equipo tiene su propio usuario; nunca una contraseña compartida por academia.

Entidades conceptuales, creadas por migraciones según se necesiten:

- `profiles`: datos mínimos de la identidad autenticada.
- `platform_roles`: roles administrativos de gymindex, sin escritura desde cliente.
- `organizations`: clientes/espacios independientes de gymindex.
- `organization_memberships`: usuario, organización, rol y estado de acceso.
- `locations`: sedes de una organización.
- `staff_location_scopes`: sedes concretas permitidas para roles limitados.
- `organization_invitations`: invitaciones pendientes, caducidad, rol, alcance y aceptación/revocación.
- `onboarding_progress`: pasos completados; no fuente de autoridad de permisos o pagos.
- `billing_entities`: negocios/entidades titulares de los cobros de alumnos.
- `payment_connections`: cuenta Stripe conectada, entorno y estado de habilitación por entidad.
- `saas_accounts` o equivalente: contratación de la organización con gymindex, independiente de los cobros de sus alumnos.
- `audit_events`: actor, acción, recurso y resultado, sin secretos o biometría.

Los alumnos son registros de negocio distintos de los usuarios de Auth. No obligar a todos a tener correo o login. Los pagadores también son entidades separadas: un tutor puede pagar por varios menores. El portal del alumno puede añadirse después sin cambiar esta separación.

Una persona puede tener acceso a varias organizaciones. Al iniciar sesión: ir directamente a la única organización disponible, mostrar selector si hay varias, o guiar a crear/aceptar una invitación si no hay ninguna. Guardar la última seleccionada como preferencia, nunca como autorización.

Para Mislata y Cork: permitir una organización con dos sedes y, si corresponde, entidades de cobro distintas. No asumir que compartir marca/profesor significa compartir titular fiscal o Stripe. También debe ser posible que un mismo usuario administre dos organizaciones independientes. No fusionar datos reales entre entidades sin confirmar su relación y permisos.

## 2. Tres áreas, un sistema de identidad

Usar rutas compatibles con el layout de idioma actual. Propuesta, ajustable con una decisión documentada:

- `/{locale}/login`, `/register`, `/forgot-password`, `/auth/confirm`, `/set-password`.
- `/{locale}/onboarding`: asistente inicial.
- `/{locale}/app`: selector y entrada a la aplicación.
- `/{locale}/app/o/{organizationSlug}/...`: espacio de cada academia.
- `/{locale}/platform`: panel de administración de gymindex.
- `/api/webhooks/...`: endpoints no dependientes del idioma.

No generar subdominios por academia en esta fase. Una URL con su nombre sirve como entrada identificable, no como barrera de seguridad. Conservar los enlaces de demo públicos y añadir CTA reales de entrar/registro solo cuando funcionen.

### Panel de plataforma

Crear `platform_admin` mediante un procedimiento administrativo explícito sobre el UUID de MI usuario ya verificado. No ascender al primer registrado, no usar una contraseña fija, no autorizar por un email recibido del navegador ni por `user_metadata` editable.

El procedimiento inicial debe ser un script/operación de mantenimiento, no una ruta pública de bootstrap. Comprobar entorno y UUID de la identidad elegida expresamente por el propietario; dejar auditoría y documentar cómo revocarlo. Si no ha indicado cuál será su usuario de la aplicación, entregar el comando seguro pendiente, sin inferirlo del correo de un proveedor. Proteger `/platform` y sus operaciones en servidor. MFA para usar privilegios de plataforma, con recuperación documentada.

Funciones iniciales: listar organizaciones y responsables, estado de acceso/prueba, sedes, invitaciones, estado técnico de integraciones y actividad operativa mínima. Permitir crear una organización de piloto y enviar invitación a su propietario en un entorno autorizado. El acceso de piloto será una excepción comercial explícita y auditada, no una factura ficticia como pagada.

No mostrar por defecto fotos, referencias biométricas ni fichas personales de todas las academias. No añadir un botón de suplantación de usuarios. El acceso de soporte a información de una academia requerirá un mecanismo posterior, limitado, justificado y auditable. Rol global no significa acceso indiscriminado a todo.

### Panel de academia

Roles iniciales suficientes: `owner`, `admin`, `manager`, `instructor`; añadir un rol de finanzas solo si se usa en esta entrega. Definir matriz de permisos antes de programar.

El propietario controla su organización; un encargado puede estar limitado por sede; un profesor puede ver clases y pasar lista sin administrar cobros o roles. Aplicar restricciones en consultas, mutaciones, exportaciones y archivos. No basta con ocultar menús.

Menú funcional del HITO A: resumen, alumnos, clases, asistencias, sedes/equipo y configuración. Cobros, inventario y reconocimiento se añaden como módulos reales cuando corresponda; no inventar cifras en el resumen ni presentar botones inertes como funciones completas.

## 3. Autenticación y autorización

Usar Supabase Auth con la integración SSR oficial vigente (`@supabase/ssr` y clientes separados de navegador/servidor). Verificar la identidad en servidor con métodos oficiales que validen token/usuario; no confiar exclusivamente en `getSession()` ni en una cookie sin verificar.

Usar publishable key más sesión de usuario para las operaciones ordinarias, también cuando se ejecutan desde el servidor. Reservar secret key para administración y trabajos específicos con autorización previa. La secret key puede saltarse RLS; no convertirla en el acceso universal del SaaS.

RLS por defecto denegada en tablas expuestas, grants mínimos, índices y restricciones de integridad. Las referencias entre organización, sede, alumno y sesión deben impedir combinaciones entre tenants, por ejemplo con claves compuestas. Prevenir escalada de rol, autoaceptación de invitaciones y cambios de `organization_id`.

Evitar políticas recursivas de memberships. Cualquier función `SECURITY DEFINER` debe justificar su uso, fijar `search_path`, restringir ejecución y comprobar identidad/alcance. No usar vistas que eludan RLS por accidente.

Consultar permisos vigentes cuando cambien roles o se revoque acceso. No depender de claims obsoletos para operaciones sensibles. No cachear HTML, cookies o datos privados como contenido público compartido.

Implementar login/logout, confirmación de email, recuperación, reenvío limitado, protección contra abuso y errores que no revelen si un correo existe. Aceptar direcciones válidas con `+`; no eliminar etiquetas ni puntos del correo para identificar personas.

## 4. Registro, invitaciones y alta guiada

### Recorrido recomendado (ampliado por ONBOARDING_UX_V2.md)

1. Registro de usuario y verificación del correo mediante Auth.
2. Creación autorizada de una organización nueva, asignando al solicitante como propietario SOLO de esa organización. Operación atómica/idempotente.
3. Prueba de 7 días, coherente con la landing. Propuesta de desarrollo: sin tarjeta, con fechas calculadas en servidor. Es una decisión configurable pendiente de confirmar antes de lanzar; no inventar condiciones públicas o cobro automático posterior.
4. Asistente reanudable: datos del centro, idioma/país/moneda, sedes y zonas horarias, disciplinas, equipo, primer alumno/clase. Conectar Stripe se incorpora en el hito de pagos y puede posponerse durante la prueba.
5. Contratación del SaaS en Stripe sandbox cuando se implemente. El pago de una academia a gymindex NO habilita por sí mismo sus cobros a alumnos.

El asistente no debe reiniciarse en cada login. Los usuarios existentes entran en su espacio; los nuevos continúan donde lo dejaron. No crear una organización nueva por cada login, recarga o callback.

### Invitaciones

No generar ni enviar contraseñas temporales. Enviar un enlace de activación/invitación de un solo uso, con caducidad, para que el usuario establezca su contraseña mediante Auth. Reenvío y revocación controlados. No exponer tokens en logs, analytics o documentación.

Distinguir usuario nuevo de usuario Auth existente. Para un usuario existente, aceptar la invitación de organización tras autenticarse y comprobar el correo verificado; no recrear su cuenta ni resetear su contraseña. El rol y la sede se toman de la invitación almacenada y autorizada, no de parámetros editables.

Si se implementa contratación antes de crear la cuenta, el checkout solo genera un alta pendiente: verificar el evento de pago, asociarlo a un intento interno de contratación, emitir activación y exigir prueba de control del email. Un correo introducido en Checkout no permite tomar posesión de una organización existente.

El email de bienvenida tras un pago confirmado puede enlazar directamente al panel si ya existe el usuario. Nunca incluir contraseña.

Resend será el transporte SMTP de Supabase Auth, y su API enviará correos transaccionales propios. No disparar dos emails de confirmación desde los dos sistemas. Desactivar seguimiento de enlaces/aperturas en mensajes de autenticación; probar callbacks y enlaces ante reenvíos/expiración. No redirigir a dominios arbitrarios mediante `next`/`redirectTo`.

## 5. HITO A: entrega inmediata y verificable

Implementar autenticación, aislamiento, panel de plataforma y panel de academia descritos arriba, con migraciones versionadas y persistencia real.

Crear el circuito mínimo: crear alumno → crear sesión de clase → marcar asistencia → recargar → comprobar persistencia. Asistencia única por organización, sesión y alumno. No mezclar la demo pública con los datos privados.

Preparar fixtures locales aislados: organización A con Mislata/Cork ficticias, organización B independiente, propietario de cada una, profesor limitado a una sede y administrador de plataforma. No enviar invitaciones a correos reales tomados de fixtures; usar bandeja de pruebas.

La prueba gratuita necesita límites de creación/abuso y expiración en servidor. Diseñar estados que permitan conservar datos, acceder a configuración/facturación y recuperar el acceso; no borrar alumnos automáticamente al expirar. No habilitar por ahora cobros de alumnos en una prueba cuyo final pueda dejarlos cobrando sin un operador capaz de gestionarlos.

Pruebas mínimas de salida:

- Dos identidades reales de prueba no pueden leer/modificar datos de la otra organización usando UI, API directa o IDs manipulados.
- Un profesor no puede cambiar roles, acceder a otra sede ni entrar en plataforma.
- Modificar `organization_id`, `location_id`, slug o metadatos no concede privilegios.
- Un usuario sin verificar no obtiene acceso a datos privados.
- Invitación caducada/usada/revocada rechazada; usuario existente no pierde su cuenta.
- Logout, recuperación, sesiones y revocación funcionan según el alcance probado.
- Crear alumno, clase y asistencia es persistente; doble clic no duplica.
- La landing ES/EN/PT y sus pruebas no se rompen.

Ejecutar lint, tipos, tests, pruebas RLS/integración, E2E y build disponibles. Un test marcado como omitido no es una validación. Documentar pruebas locales versus las ejecutadas contra el proyecto alojado.

## 6. HITO B: fotos privadas y correo operativo

R2 guarda bytes; PostgreSQL guarda referencias y metadatos. No guardar imágenes/base64 dentro de tablas. Supabase Free distingue cuota de base de datos y cuota de Storage; no son una misma bolsa.

Bucket privado por entorno, jurisdicción UE. Usar el endpoint S3 correcto de esa jurisdicción y credenciales limitadas al bucket. No usar bucket público, dominio `r2.dev` público o nombres de persona en claves. Propuesta de objeto: `orgs/{organization_id}/class-photos/{uuid}`.

El backend comprueba usuario, rol, organización, sede, propósito y cuota ANTES de emitir una URL firmada corta. El navegador carga directamente a R2. La firma no reemplaza la autorización y CORS no es control de acceso.

Reservar una clave aleatoria no reutilizable. Tras la carga, verificar tamaño real, formato decodificable, dimensiones y pertenencia; poner en cuarentena archivos no validados. Las URL PUT firmadas pueden reutilizarse mientras sean válidas: garantizar que el objeto procesado no pueda cambiar después de validarlo, usando finalización a clave privada distinta o mecanismo equivalente. No prometer un límite de tamaño efectivo solo con validación JavaScript.

Los GET también requieren autorización y firmas breves. No guardar URL firmadas como identificadores permanentes. Las RLS de Supabase no se aplican automáticamente a R2. Probar lectura, escritura, sustitución y borrado entre dos academias.

Separar clases de archivos: logo/imagen de producto, foto de clase y referencia de reconocimiento, con permisos y conservación diferentes. No publicar un bucket completo para poder servir un logo. Definir caducidad, limpieza de huérfanos y eliminación verificable sin borrar historial de asistencias.

Correo: configurar dominio verificado y SMTP según SERVICE_PROVISIONING_V2.md. Añadir outbox con envíos recuperables/deduplicados, límites por tenant y globales, gestión de rebotes y destinatarios de prueba permitidos. No enviar recordatorios masivos antes de revisar el límite diario. Una respuesta SMTP/API exitosa no demuestra entrega en la bandeja de entrada.

## 7. HITO C: pagos, dos negocios diferentes

### Modelo de Stripe

Crear una plataforma Connect de gymindex. Cada negocio que cobre alumnos tiene una cuenta conectada propia, vinculada a su entidad de cobro; no se recopilan API keys de los gimnasios.

Propuesta preferida: cobros directos, alta alojada por Stripe y acceso completo del negocio a Stripe Dashboard; Stripe-owned pricing cuando sea compatible con la plataforma, país y requisitos. No adoptar Custom/Express con responsabilidad de saldos para gymindex por copiar un ejemplo. Documentar responsabilidades, costes y capacidades de la configuración realmente elegida antes de live.

Verificar documentación/SDK y elegir una versión estable soportada. Las guías actuales incluyen Accounts v2 y ejemplos preview: no fijar una API preview automáticamente. Si se usa Accounts v1, utilizar su guía correspondiente y eventos/propiedades de v1. Si se usa v2, adaptar estados, eventos thin/snapshot y contexto correctamente. No mezclar ejemplos de ambas APIs como si fueran equivalentes.

Crear las cuentas de prueba de forma idempotente, con asignación inmutable a entidad/entorno. El usuario del negocio completa identificación y banco directamente en Stripe. Regresar del onboarding NO prueba que la cuenta esté habilitada; consultar capacidades y requisitos vigentes. Prever reanudar onboarding y cuenta restringida.

Una cuenta Stripe ya existente puede requerir un flujo de conexión compatible. No prometer reutilizarla mediante el simple alta de otra cuenta: reutilizar datos de negocio no equivale a compartir el mismo `acct_...`. No pedir ni migrar datos reales para probarlo.

### A. Academia paga a gymindex

Facturación de plataforma, propia de gymindex. Mantener sus clientes, suscripciones, facturas y eventos separados del dinero de alumnos. La organización es el cliente comercial, no cualquier empleado que inicie sesión.

Reutilizar precios actuales solo en sandbox: 49 EUR/mes primera sede y 29 adicionales; 490 EUR/año y 290 adicionales. Cálculo en servidor, Price IDs permitidos, moneda y periodicidad coherentes. No confiar en el importe/plan enviado por el navegador ni transformar esas cifras en oferta contractual definitiva.

La prueba y los límites/sedes activas son autorizados en servidor. No activar acceso por `success=true` ni por visitar la URL de retorno. Usar estados confirmados por Stripe y tratamiento explícito de prueba, pendiente, fallo, cancelación y recuperación.

### B. Alumno paga a su academia

Crear Customer/Checkout/Subscription/PaymentIntent en el contexto de la cuenta conectada correcta. El dinero aumenta el saldo de esa cuenta y se liquida al banco del negocio según sus condiciones; no entra en un saldo común de gymindex para repartirlo manualmente.

Una identidad `customer` o método de pago de una cuenta conectada no se reutiliza en otra porque el email coincida. Guardar las referencias junto al proveedor, cuenta, entorno, organización y entidad.

Comenzar con tarjetas en Stripe Checkout y mensualidades, además de registrar efectivo/transferencia manualmente con permiso y auditoría. No recopilar tarjeta completa/CVC en gymindex. El alumno o pagador autoriza el método y el cobro recurrente en Stripe. No es necesario un portal completo de alumno para abrir un enlace de pago seguro.

Añadir impagos, autenticación adicional, cambios de cuota, cancelación y devolución con permiso, confirmación y trazabilidad. No cambiar la tarjeta o el titular unilateralmente. Cualquier otro método diferido necesita estados y pruebas específicos antes de habilitarlo.

Sin comisión propia por transacción en esta fase: no enviar una `application_fee` positiva ni activar reglas de pricing que añadan comisión sin decisión expresa. Las comisiones de Stripe/servicios siguen existiendo y deben informarse.

### Webhooks y recuperación

Separar conceptualmente eventos propios de plataforma y eventos de cuentas conectadas. Mantener secretos por endpoint/entorno. Validar firma con raw body; verificar cuenta/contexto autenticado del evento, entorno y su correspondencia en BD, no solo metadata externa.

Identificar eventos idempotentes por proveedor/entorno/cuenta/event ID. Persistir aceptación durable antes de responder éxito. Procesar recuperablemente con reintentos y control de concurrencia. Un evento duplicado, repetido o fuera de orden no duplica cobros, asignaciones ni emails, ni retrocede estados válidos.

Consultar recursos en su cuenta correcta. `checkout.session.completed` no implica pago liquidado en todos los métodos: verificar estado aplicable. Preparar conciliación y recuperación de eventos fallidos. No resolver trabajos durables con una promesa sin esperar o `setTimeout` tras devolver la petición.

Usar Stripe CLI o medios oficiales para eventos locales; no registrar `localhost` como webhook público de producción. Probar cobro correcto, fallo, autenticación adicional, duplicado, evento ajeno, firma inválida, reembolso y dos cuentas conectadas independientes. No activar live.

## 8. HITO D: reconocimiento facial temprano, antes de inventario completo

R2 no reconoce caras. Construir un adaptador de reconocimiento y un job durable después de contar con alumnos, clases, archivos y aislamiento. No relegar su validación hasta el final del SaaS: es una función central para Felipe.

La demo actual sigue siendo una simulación, sin valor como prueba de precisión. El experimento real exige proveedor autorizado, conjunto de referencia y fotos de evaluación separadas, permisos y coste definidos. No usar fotos del repositorio de marketing para identificar personas.

Mantener reconocimiento desactivado por defecto y autorización por organización/alumno. Una colección por organización o aislamiento equivalente comprobado; no buscar en caras de todos los clientes. Revocación también afecta referencias externas y jobs pendientes. R2 privado no exime de controlar lo que se envía al proveedor.

Flujo esperado: clase → foto → job → candidatos/dudas → confirmación → asistencia única. Conservar alternativas manuales. Medir falsos positivos, no reconocidos y fallos; no interpretar un similarity score como probabilidad calibrada ni inventar un umbral infalible.

## 9. Operación, documentación y entrega

- Actualizar `.env.example` sin valores privados y documentar qué variables solo usa el servidor.
- Mantener datos dev/prod, buckets, claves, redirects y webhooks separados. Un proyecto/bucket por entorno, no por gimnasio.
- No dar acceso al panel Supabase/Cloudflare/Resend a clientes de gymindex.
- Si falta una credencial, mostrar estado no conectado y documentar el bloqueo; no éxito simulado.
- Antes de pilotos reales: copias y restauración ensayadas, recuperación, monitorización, revisión de permisos y tratamiento de datos.
- No introducir Kubernetes, microservicios, SAML, aplicación móvil nativa ni store propio de contraseñas.
- Revisar `git status/diff`; no incluir secretos, fotos reales, `.next`, `node_modules` ni capturas privadas.
- Actualizar `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md` y criterios de aceptación según el trabajo real.
- Al entregar cada hito, distinguir implementado, probado localmente, probado en proveedor y bloqueado. Nunca inventar tests o declarar listo para producción por mostrar una pantalla.


## 10. Inventario operativo mínimo, después de la prueba facial preparatoria

Implementar variantes de producto (por ejemplo kimono/color/talla), precio en
unidades monetarias enteras y moneda, existencias por sede y movimientos de stock.
Separar reserva, venta, pago, entrega y devolución; no inferir uno a partir de otro.
Prevenir doble descuento por reintentos y sobreventa por concurrencia. Usar
transacciones/restricciones y un registro de movimientos auditable, no un contador
editable sin historial. El traslado entre sedes debe conservar unidades.

Venta de material y cuota deportiva tienen conceptos distintos aunque compartan
proveedor. No mezclar fondos o stock de organizaciones. Una devolución registra
el movimiento original y sus ajustes; no borra el historial.

Pruebas mínimas: dos personas intentan comprar la última unidad; reintento de una
venta; reserva anulada; devolución parcial; traslado; acceso a otra sede/academia.
No fabricar ventas, productos o saldos reales: todos los datos de desarrollo son
sintéticos. Los informes deben reflejar datos persistentes, no cifras de muestra.
