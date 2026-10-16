# Decisiones de la aplicación privada

Fecha: 16 de octubre de 2026. Estas decisiones describen código de desarrollo; no certifican un despliegue ni una integración externa.

## Acceso y persistencia

Revisión de recorridos del 16 de octubre de 2026:

- Aceptar una invitación abre directamente la academia aceptada. Una configuración propia sin terminar se conserva y se puede reanudar desde el selector; no bloquea el trabajo en otra academia.
- Cambiar de cuenta desde una invitación conserva su destino después de cerrar sesión. El destino pasa por la misma validación de rutas locales que el acceso normal.
- Una academia sin sedes muestra el siguiente paso antes de ofrecer operaciones que las necesitan. Las cuotas requieren un alumno y un titular de cobros; la interfaz explica cómo añadirlos y SQL sigue validándolo.
- La plataforma ofrece navegación de regreso, idiomas, salida y búsqueda sobre las 200 academias más recientes. Al alcanzar ese límite se indica en pantalla. La búsqueda no cambia las autorizaciones ni permite suplantar a propietarios.
- Las pruebas privadas crean solo identidades sintéticas. La recuperación usa un token real de Supabase generado sin enviar correo. La verificación TOTP usa un factor propio del fixture, sin modificar JWT ni omitir MFA. El rol temporal de plataforma se retira al finalizar, incluso si la prueba falla.
- En móvil, el menú desplaza únicamente su contenido horizontal para mostrar la sección activa. No cambia el desplazamiento de la página ni el foco. Los campos usan 16 px para evitar el zoom automático de iOS.
- La comprobación de rutas denegadas verifica la pantalla de acceso no disponible y la ausencia de datos o controles restringidos. Next.js puede conservar HTTP 200 si ya empezó a enviar la respuesta antes de ejecutar `notFound`; las políticas y las APIs siguen denegando los datos.
- Las capturas de pruebas conservan el cursor original. Ocultarlo mediante estilos antes de completar la hidratación provocaba un aviso de React causado por Playwright. Se mantiene la comprobación de errores de ejecución y consola, sin silenciar los avisos de la aplicación.

Se conserva Next.js y se utiliza Supabase Auth con su integración SSR. Cada operación normal usa la sesión y la clave publicable, también en acciones de servidor. RLS y funciones transaccionales comprueban la identidad verificada, la sesión vigente, la organización, el rol y la sede. El administrador de plataforma requiere un UUID asignado por mantenimiento y MFA; no se infiere del correo del proveedor.

La prueba empieza al crear la organización y dura siete días, sin tarjeta. Una identidad no puede crear pruebas ilimitadas. Al vencer, la organización conserva lectura y pierde escrituras operativas. El piloto administrativo dura 30 días y no genera pagos. Se limita el desarrollo a diez sedes y 500 alumnos activos por sede. Una suscripción confirmada autoriza las sedes de su contratación; ampliar esa contratación queda pendiente de recorrido específico.

La creación de organización, las invitaciones y la asistencia son idempotentes. Las invitaciones se vinculan al correo verificado, al rol y a las sedes, caducan y pueden revocarse. El token se almacena como hash; el texto necesario para enviar el enlace queda temporalmente en el outbox, accesible solo al trabajo autorizado.

## Archivos y reconocimiento

Los archivos se reservan con la sesión del usuario. El servidor valida los bytes, decodifica la imagen, limita tamaño y píxeles, elimina metadatos y guarda una nueva copia WebP en una clave inmutable. La copia validada nunca comparte la clave firmada para subida. El acceso se vuelve a autorizar al leer. R2 usa endpoint europeo y firma corta; su funcionamiento contra Cloudflare no está probado.

El adaptador local guarda fuera de `public/`; no sirve como sustitución automática cuando falla R2. Conservación inicial de desarrollo: siete días para fotos de clase y 180 días para otras imágenes. `files:cleanup` elimina objetos caducados sin borrar la asistencia. Esta política es reversible y no sustituye una política de conservación aprobada para datos reales.

El reconocimiento real permanece desactivado. La migración prepara permisos, cola con intentos y caducidad de ejecución, candidatos y confirmación humana. Las pruebas inyectan coincidencias sintéticas directamente en el entorno aislado. No calculan similitud ni procesan personas; no validan precisión, sesgo, coste, rendimiento ni proveedor. Revocar un permiso cancela trabajos pendientes de esa sede y elimina sus candidatos. El alta y borrado de referencias externas deberán implementarse junto al motor elegido y sus controles.

## Cobros y Stripe

Se elige Accounts v1 para esta primera integración de sandbox, con la API estable fijada por Stripe SDK 23.0.0, `2026-09-30.endive`. La especificación V2 permite esta decisión. Se utilizan exclusivamente propiedades, eventos y rutas de v1; no se mezclan eventos thin de Accounts v2.

La configuración prevista usa cobros directos, Dashboard completo, comisiones a cargo de la cuenta y gestión de requisitos y saldos negativos por Stripe mediante las propiedades `controller`. Debe validarse en el sandbox independiente de gymindex y revisarse por país antes de cualquier uso real. No se ha creado una plataforma Connect ni se han confirmado estas capacidades con Stripe.

La suscripción a gymindex usa clientes y precios de la plataforma. Las cuotas de alumnos usan clientes, suscripciones y reembolsos en la cuenta conectada de la entidad que cobra. No se cobra comisión de aplicación. Los precios SaaS permitidos son 49 y 29 EUR al mes, 490 y 290 EUR al año, comprobados de nuevo en servidor. El cliente nunca decide el importe autorizado.

El sandbox requiere clave `sk_test`, entorno de desarrollo y coincidencia del ID de cuenta configurado. Un retorno del checkout no concede acceso. El webhook valida la firma, rechaza live y cuentas desconocidas y persiste un evento mínimo antes de confirmar recepción. El proceso manual recupera el estado actual de Stripe, comprueba precios y asignación y aplica cambios con una concesión de ejecución vigente. El evento y los movimientos de dinero tienen claves únicas. No se registra el payload completo ni un secreto.

Una operación incierta de más de 23 horas exige conciliación antes de repetirse, para no confiar indefinidamente en la ventana de idempotencia del proveedor. El portal permite facturas, medio de pago y cancelación al terminar el periodo. Todavía no se ha probado el checkout, un pago, una cancelación, un reembolso ni un webhook contra Stripe.

Los pagos manuales son registros de efectivo o transferencia ya recibidos. No ejecutan movimientos bancarios. Los saldos se agregan en PostgreSQL antes de paginar; las devoluciones conservan el original y no pueden excederlo. La cuota deportiva y la venta de material tienen registros separados.

## Inventario e informes

Una reserva contiene una variante y una cantidad. Esto cubre la venta de material inicial sin añadir un carrito. Reserva, pago, entrega, devolución de material y reembolso son acciones independientes. Los cambios de existencias bloquean la fila correspondiente; los traslados bloquean ambas sedes en un orden estable. No se permite vender más de lo disponible ni devolver más de lo entregado.

Las reservas se cancelan explícitamente. El campo de vencimiento queda preparado; todavía no hay una tarea de liberación automática. Los movimientos conservan actor y motivo. El informe usa datos persistentes y un periodo de hasta 366 días en la zona horaria de la organización. El CSV neutraliza fórmulas y rechaza exportaciones de más de 1.000 pagos, sin truncarlas silenciosamente.

## Pruebas y límites

PGlite ejecuta PostgreSQL real y las migraciones, pero el esquema Auth del harness contiene identidades sintéticas. Estas pruebas comprueban SQL, RLS, transacciones y restricciones; no demuestran Supabase Auth integrado ni concurrencia entre varias conexiones. Se prepara una suite Playwright separada para el entorno Supabase seleccionado. No se activa ni se cuenta como superada si faltan sus credenciales.

La aplicación privada mantiene la dirección visual pública, los idiomas ES/EN/PT, navegación adaptable, formularios con estados y movimiento reducido. La inspección de acceso, registro y paneles con sesiones sintéticas reales está ejecutada en escritorio y móvil.

## Revisión de formularios, historial y filtros

Los formularios compartidos impiden el reinicio nativo cuando la acción devuelve un error de validación. Así se conservan texto y selecciones para corregirlos, manteniendo el reinicio después de guardar. No se guarda contenido del formulario en almacenamiento del navegador.

Dar de baja a un alumno no cambia sus asistencias anteriores. La lista de clase incluye los alumnos activos y los que ya tienen un registro en esa clase; los inactivos se muestran como consulta, de acuerdo con la restricción existente de PostgreSQL. Reactivar al alumno permite corregir la asistencia sin debilitar permisos.

Las listas de alumnos y clases usan 25 filas y un segundo criterio de orden por identificador para resolver empates. Los filtros repetidos toman el primer valor, igual que la API de exportación. Los informes validan el calendario completo antes de consultar PostgreSQL, con el mismo control en pantalla y CSV.
