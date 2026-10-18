# V4: cobros Square de academias sobre la base V3

## 1. Decisión y alcance

Propuesta para esta entrega: Square para cobrar a alumnos del piloto de Felipe;
Stripe para la suscripción de las academias al SaaS. Son dos circuitos financieros
independientes. La preferencia por Square queda condicionada a que el recorrido
necesario funcione con su cuenta, país y modalidad; las tarifas del chat no son
condiciones contractuales verificadas de Felipe.

No rehacer alumnos, clases, cobertura, deuda, QR, bajas, correo, stock ni navegación.
Ampliar lo que existe. No eliminar el código Stripe de cobros deportivos: conservar
compatibilidad de lo ya implementado, sin desarrollar todas las pasarelas a la vez.
No montar una nueva cola, microservicio o aplicación únicamente para este cambio.

La entrega termina en sandbox, no en producción. No constituye autorización para
conectar una cuenta real de Felipe, importar alumnos, reemplazar sus suscripciones,
aceptar condiciones de pago, activar cargos, cambiar el banco o tocar Aimos.

## 2. Orden de ejecución

### Hito 0. Estado seguro y exportación

Inspeccionar código y rama actuales, identificar cambios posteriores a la revisión
y preservar el trabajo existente. Anotar el punto de partida. No aplicar parches
ciegos basados en una copia anterior.

Añadir un comando de exportación de revisión que empaquete solo código, pruebas,
migraciones, documentación seleccionada, lockfile y recursos públicos necesarios.
Usar una lista de inclusión, no confiar únicamente en `.gitignore`. Excluir `.git`,
`.env*` salvo plantillas comprobadas, `.local*`, `.next*`, node_modules, sesiones,
logs privados, archivos SQL de respaldo y QR/enlaces de capacidad. Inspeccionar
el contenido final; no escribir valores sensibles en los informes del escaneo.

Preparar inventario de credenciales potencialmente compartidas y procedimiento
de rotación. No usar las del ZIP, ni revocarlas o sustituirlas sin autorización.
No borrar evidencias o entornos locales para ocultar el problema.

### Hito 1. Prueba de viabilidad técnica con Square Sandbox

Antes de extender todo el modelo, demostrar un recorrido pequeño contra Square:
vendedor de prueba → plan/variación → contratación de un alumno ficticio →
primer pago → identificación inequívoca del contrato en GymIndex.

Requisitos externos: cuenta de desarrollador autorizada por Luca, aplicación
propia GymIndex y vendedores Sandbox separados para ES e IE con moneda EUR.
Comprobar identidad, entorno y recursos antes de configurar. Si no existe acceso,
preparar el código local y la lista mínima de pasos humanos; no utilizar una
cuenta ajena ni afirmar que la API ha sido probada.

La documentación distingue `subscription_plan` de `subscription_plan_variation`.
Confirmar los campos y las fechas reales en la API vigente. El precio, la sede y
el período deben salir del servidor. No atribuir al nombre del plan capacidad
para decidir si existe renovación. Usar datos ficticios y tarjetas de prueba. [S1, S2]

Empezar por Checkout alojado si satisface las condiciones. Su flujo puede crear o
localizar clientes por teléfono y crear una suscripción nueva. Hay que demostrar
la cadena entre operación GymIndex, payment link, pedido, cliente, suscripción,
factura y pago, incluyendo padre que paga dos hijos con el mismo contacto. No
emparejar por correo, teléfono, nombre, importe o “la última suscripción”. [S1]

Comprobar reutilización del enlace, doble pestaña, abandono, respuesta perdida y
baja mientras el checkout sigue abierto. No asumir que el enlace externo es de
un solo uso porque el enlace local lo sea. Revocar un enlace tampoco equivale
por sí solo a cancelar una suscripción existente. [S5]

Si el checkout alojado no permite asegurar una asociación e idempotencia correctas,
documentar la limitación demostrada y probar el Web Payments SDK con tokenización
y creación de la suscripción desde el servidor. No construir campos que envíen PAN
ni CVC a GymIndex. No prometer el modelo hasta superar este punto crítico.

No programar meses de integración alrededor de respuestas mock que la API real
podría rechazar. Si el problema bloquea seguridad o una necesidad esencial,
explicarlo antes de una sustitución de proveedor o ampliación importante.

### Hito 2. Conexión y persistencia multiacademia

Completar OAuth con comienzo/callback, state impredecible de corta vida y un solo
uso, vinculado a la sesión, organización y operación. Canje únicamente en servidor.
Solicitar permisos mínimos, verificar scopes y titular conectado, permitir cancelar
el alta sin dejar una conexión falsa. Proteger callback y redirecciones.

Cifrar tokens de acceso y renovación con una clave de servidor separada de la base;
no usar RLS como sustituto del cifrado. No enviarlos al cliente, guardarlos en logs
o exponerlos por los endpoints habituales de Supabase. Implementar renovación
anticipada, bloqueo ante renovaciones concurrentes, errores y desconexión. Square
recomienda renovar cada siete días o menos; los fallos no pueden ser silenciosos. [S3]

Relacionar organización → entidad cobradora → conexión Square → sede/localización.
No asumir que Mislata y Cork comparten entidad, banco, cuenta o impuestos. Las
pruebas deben incluir entidades distintas y dos sedes del mismo negocio. Impedir
que un permiso de un gimnasio vincule o cobre para otro cambiando IDs.

Revisar el modelo actual antes de añadir tablas. Usar migraciones nuevas, FKs,
úniques y RLS acordes al modelo real. Conservar historiales. Separar identificadores
Square de Stripe; una etiqueta `provider='square'` no hace portables las RPC actuales.
Deduplicar por proveedor, entorno, cuenta y objeto externo, no por identificador
externo sin contexto. No cobrar dinero de alumnos en la cuenta de GymIndex.

No utilizar un `PAYMENTS_PROVIDER` global para que habilitar Square desactive
Stripe del SaaS. Separar selección por circuito de negocio de las guardas sandbox/live.
Adaptar checkout, cliente, permisos de redirección y runtime sin quitar bloqueos.
No poner `APP_ENV=development` en el despliegue público como atajo. Mantener pagos
alojados desactivados hasta una habilitación de staging expresamente autorizada.

### Hito 3. Recorrido completo del pagador

Reutilizar los enlaces/QR de V3 y distinguir alumno, pagador y cuenta del portal.
El acceso a pagar no exige registrarse en el panel administrativo. Mostrar quién
cobra, importe, concepto, comienzo de servicio, primer cobro, renovación siguiente
y condiciones. Aceptación inequívoca de recurrencia y registro de versión.

Añadir tres modalidades claramente diferenciadas:
- Mensualidad con renovación: la API del proveedor gestiona los ciclos.
- Mes suelto: un cobro, sin suscripción accidental.
- Matrícula: un cobro que no concede por sí solo un período de clases.

Implementar primero la mensualidad; después completar las otras dos en sandbox.
Si una combinación, fecha o prorrateo no está soportada, no mostrar una promesa
ni improvisar un cargo. Conservar el registro manual donde ya funciona y marcar
la limitación concreta. No cambiar los precios públicos de GymIndex.

Pago confirmado por servidor y proveedor, nunca por la URL de retorno. Mantener
estados pendiente, fallido, requiere actuación y confirmado, sin duplicar pagos
por webhook + consulta. Actualizar cuota, períodos, deuda y cobertura a partir
de la contabilidad existente, no mediante un booleano aislado en el alumno.

Cambio de tarjeta con verificación del pagador y componente del proveedor: cambiar
el método no crea otra suscripción ni marca deuda como pagada. Reutilizar el flujo
de baja, conservar justificante y fecha efectiva, notificar a Felipe y detener la
renovación cuando corresponda. Conservar las deudas anteriores y servicio cubierto.
No bloquear indefinidamente una baja a la espera del administrador.

La idempotencia debe existir antes de crear recursos externos y sobrevivir a
reinicios. Si Square acepta un cobro y se pierde la respuesta, conciliar la operación
original. No generar una segunda operación a ciegas ni reintentar cargos sin límite.

### Hito 4. Eventos, conciliación y avisos

Añadir recepción Square con firma del cuerpo original y URL de notificación
configurada, no inferida de cabeceras no fiables. Validar esquema, entorno y
vendedor. Persistir un evento mínimo antes de responder, procesarlo después.
No reconocer como recibido un evento si no se ha podido persistir. [S4]

Extender el trabajador y las RPC existentes con despacho por proveedor. Aislar
errores, turnos y presupuestos por cuenta/proveedor para evitar que una conexión
Square revocada bloquee Stripe del SaaS, o al revés. Mantener límites de lote,
backoff, timeout, reanudación y bloqueo contra trabajadores caducados.

Suscribirse a los eventos pertinentes de suscripción, facturas, pagos, devoluciones,
disputas y autorización, según documentación oficial. Recuperar también cambios
externos. Los eventos pueden llegar duplicados o desordenados y los reintentos de
Square no son indefinidos: mantener conciliación periódica y alertas de salud. [S4]

No recorrer todas las facturas del vendedor para cada alumno en cada ciclo.
Usar identificadores de suscripción/factura y paginación con checkpoints; medir
llamadas por operación y por lote. Evitar verificar dos veces vendedor/localización
por cada recurso dentro del mismo trabajo si ya existe contexto validado.

Una suscripción Square ACTIVE puede seguir acumulando facturas sin pagar. Importar
cada período y mantener los atrasos aunque se pague la última factura. Factura,
pago, suscripción, liquidación al banco y cobertura son estados distintos. [S6]

Reutilizar bandeja de incidencias y avisos de clase. Una desconexión del proveedor
es “estado sin verificar”, no una deuda inventada ni un borrado del último pago.
Asistencia real independiente de cobertura. El instructor ve una advertencia
operativa sin importes; quien tiene permisos financieros ve detalle y resolución.

Reutilizar Resend para los mensajes de GymIndex y coordinar los avisos automáticos
del proveedor para no duplicarlos. Mantener límites, deduplicación, idioma y
allowlist de staging. Separar prueba de plantilla/cola de prueba de entrega a un
buzón permitido. El dashboard Sandbox de Square tiene limitaciones de correo y
gestión visual: no declarar una prueba imposible como aprobada ni cambiar a live. [S2]

### Hito 5. UX y entrega verificable

No rehacer diseño. En Configuración, conexión Square con estado, cuenta y sede
comprensibles, requisitos pendientes y desconexión segura. En alumno, acciones
claras para QR, enlace, recuperación de pago y baja. No exponer formularios de
identificadores del proveedor al profesor. Reutilizar componentes ES/EN/PT,
mobile, foco, teclado, mensajes de error y movimiento reducido.

La captura actual puede mostrar deuda antigua y acceso actual autorizado: conservar
esa separación. Aclarar la incidencia al responsable sin convertirla automáticamente
en expulsión ni liquidar deuda por permitir una clase. Las decisiones de acceso
requieren una política explícita, con excepciones auditadas.

## 3. Matriz mínima de aceptación

| Caso | Resultado exigido |
| --- | --- |
| Sandbox ES e IE | Cada operación corresponde al vendedor/localización correctos y EUR. |
| OAuth state inválido, repetido o de otra sesión | No se vincula la cuenta ni se conceden permisos. |
| Dos academias distintas | Ningún cruce de tokens, contratos, cobros, alumnos ni incidencias. |
| Renovación/revocación de token | Renovación segura; desconexión visible, sin cargos nuevos ni duplicación al reconectar. |
| Pago mensual de 75 EUR y 120 EUR | Se comprueba en API del sandbox; cuota y cobertura correctas en GymIndex. |
| Dos hijos, mismo pagador/contacto/precio | Pago y suscripción vinculados a su contrato, no al último alumno. |
| QR repetido, doble clic y dos pestañas | No hay otra suscripción/cargo involuntario; operación persistente. |
| Respuesta perdida tras creación externa | Reanudación de la misma operación; no se cobra a ciegas otra vez. |
| Fallo, pendiente o actuación requerida | No se inventa pago; aviso visible y recuperación funcional. |
| Mes suelto y matrícula | Sin renovación por accidente; matrícula no habilita clases. |
| Cambio de tarjeta | Mismo contrato/suscripción y deuda conservada. |
| Cancelación desde GymIndex | Justificante, fecha efectiva, propagación y cobertura conservada. |
| Cancelación externa | Se detecta por evento o conciliación y se avisa al responsable. |
| Cancelación con checkout abierto | No se reactiva por evento tardío ni se crea otro cargo al refrescar. |
| Duplicados/desorden/firma incorrecta | Los dos primeros no duplican ni deshacen estados; el tercero se rechaza. |
| Caída temporal del worker/proveedor | Reanudación y estado desactualizado visible, sin pérdida de tareas. |
| Cola mixta Square/Stripe | Un proveedor desconectado no bloquea operaciones del otro. |
| Cuatro meses impagados, ocho alumnos a 120 EUR | 3840 EUR sintéticos detectables; pagar el mes actual conserva atrasos. |
| Asistencia sin cobertura | Presencia persistente e incidencia; instructor sin detalle financiero. |
| Devolución parcial/disputa | El neto y deuda se ajustan sin superar el importe original. |
| Correo bloqueado o fallido | Se ve pendiente/fallido, nunca entregado por estar en cola. |
| Límites e interrupción a mitad del lote | Continuación sin saltarse contratos ni provocar escaneo ilimitado. |
| Migraciones sobre versión anterior | Historial, claves y RLS preservados; sin reset destructivo. |
| Exportación del proyecto | ZIP limpio, sin secretos, sesiones, volcados ni artefactos privados. |

Ejecutar las herramientas del proyecto con Node 24 y lockfile: lint, tipos,
unitarias, DB, regresión V3 y navegador. Añadir suite Square Sandbox separada y
con opt-in. Si una prueba depende de una capacidad no disponible en sandbox,
identificarla y documentar su futura verificación; no falsificar eventos bancarios.
Las simulaciones controladas son útiles, pero deben figurar como simulaciones.

## 4. Criterio para cerrar

No basta con “Square conectado” o un QR que abre una web. Debe existir evidencia
API de quién cobró, por qué contrato, qué período, cuánto y cómo se reflejó en
GymIndex, con prueba de impago y cancelación. Las pruebas simuladas no reemplazan
la evidencia Sandbox, y Sandbox no demuestra liquidación bancaria en producción.

Entregar resumen vigente, recursos de prueba creados sin secretos, comandos,
resultados y pendientes humanos. No multiplicar archivos de instrucciones
contradictorios: actualizar la referencia de AGENTS.md y marcar V3 como antecedente
sin borrar su historia. Añadir a HANDOFF_LATEST primero el estado realmente actual.

Después de V4: validar con Felipe tres tareas de extremo a extremo y planificar
producción, restauración, capacidad de correo y migración sin doble cobro. El
reconocimiento facial real continúa como trabajo separado pendiente; no se
considera terminado porque existan subida de fotos y asistencia manual.

## 5. Referencias externas oficiales consultadas

No son descripciones del ZIP. Confirmar cambios de API antes de implementar.

[S1] Square, Subscription Plan Checkout:
https://developer.squareup.com/docs/checkout-api/subscription-plan-checkout

[S2] Square, Sandbox overview y Sandbox Payments:
https://developer.squareup.com/docs/devtools/sandbox/overview
https://developer.squareup.com/docs/devtools/sandbox/payments

[S3] Square, OAuth Best Practices:
https://developer.squareup.com/docs/oauth-api/best-practices

[S4] Square, Webhooks overview:
https://developer.squareup.com/docs/webhooks/overview

[S5] Square, Manage Checkout y Create Payment Link:
https://developer.squareup.com/docs/checkout-api/manage-checkout
https://developer.squareup.com/reference/square/checkout-api/create-payment-link

[S6] Square, Subscription Billing and Invoices:
https://developer.squareup.com/docs/subscriptions-api/subscription-billing
