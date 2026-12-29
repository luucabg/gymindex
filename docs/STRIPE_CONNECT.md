# Cobros de academias con Stripe Connect

## Estado del 29/12/2026

El propietario ha pedido preparar Connect para cobrar cuotas de alumnos y probarlo en Sandbox. La publicación del código no activa ese servicio en real. Se mantienen los contratos de suscripción SaaS, Square y los pagos manuales. No se convierte ningún contrato existente.

Cada titular conecta su propia cuenta Stripe con Dashboard completo y alta alojada. En la cuenta del titular se crean cliente, Checkout, pago o suscripción, devolución y acceso al portal de tarjeta. Gymindex no cobra una comisión adicional en este flujo. Se conservan las tarifas y las condiciones que correspondan a Stripe. La versión actual admite tarjeta y euros. No se ha certificado la disponibilidad para todos los países.

La migración 118 vincula modo, organización, titular y cuenta. Solo el servicio prepara y concilia los cobros tras comprobar los permisos y la aceptación del pagador. Ni la redirección del navegador ni una suscripción a gymindex son prueba de una cuota pagada. Cada notificación se verifica por su firma y cuenta. El proceso de conciliación consulta los objetos de Stripe e identifica cada pago, devolución y disputa. La matrícula incluida en una mensualidad se computa una sola vez. Una matrícula independiente no concede acceso a clases.

## Qué se comprobó en Sandbox el 29/12/2026

El Sandbox `gymindex-dev` usa el modelo de plataforma con cobro directo. El destino `gymindex-connect-staging` recibe eventos completos de cuentas conectadas en `https://staging.gymindex.app/api/stripe/connect/webhook`, con la versión `2026-09-30.endive`. Su firma se guardó como secreto `STRIPE_CONNECT_WEBHOOK_SECRET` solo en el proyecto Vercel `gymindex-staging`. El destino de la suscripción SaaS sigue en `/api/stripe/webhook`.

| Recorrido | Evidencia y límites |
| --- | --- |
| Alta desde Gymindex | El panel creó y vinculó una cuenta española de prueba con Dashboard completo. La segunda visita al alta reutilizó la misma cuenta. Al abandonarla se mostró «Completar alta en Stripe» y quedó bloqueada la selección de Stripe para nuevas cuotas. |
| Pagos directos en Stripe | Se cobró y devolvió el total de 12,50 € simulados. Una tarjeta fue rechazada y otra exigió 3D Secure. Ese intento se canceló sin cargo antes de resolver el desafío. Una disputa simulada distinta pasó de abierta a ganada. |
| Renovación en Stripe | Con el reloj de pruebas se cobraron 17,50 € al inicio, incluidos 5 € de matrícula, y 12,50 € al renovar. Ambas facturas registraron un pago. La baja al final del segundo periodo evitó un tercer recibo. |
| Checkout alojado | La cuenta sin alta no tenía nombre comercial. Con otra cuenta ficticia sin vincular y con nombre informado al crearla se pagaron por Checkout la primera mensualidad con matrícula y una matrícula independiente de 5 €. Esta última recibió una devolución parcial de 2 €. Se canceló la suscripción de prueba. Se hizo caducar una sesión de mes suelto sin pagar. |
| Entregas a staging | Antes de activar la firma, el destino respondía 503. Con la firma ya desplegada respondió 400 a una petición sin firmar y 200 a eventos auténticos. Reenviar el mismo aviso de la cuenta vinculada dejó un solo registro. La cuenta ajena se ignoró y los pagos fuera de contrato no se atribuyeron a alumnos. |
| Conciliación automática | La tarea de staging terminó los seis eventos distintos de la cuenta vinculada en un intento cada uno. Se procesaron una actualización de cuenta, dos avisos de devolución y tres de disputa. No se marcó como pagada ninguna cuota por estas operaciones ajenas a contratos. |

Las operaciones de la tabla anterior se iniciaron en Stripe sin un contrato de alumno. El Sandbox puede procesar pagos antes de que estén activas todas las capacidades. [Pruebas de Connect](https://docs.stripe.com/connect/testing?accounts-namespace=v1) y [alta de cuentas Standard](https://docs.stripe.com/connect/standard-accounts).

## Abono a la academia y conciliación aislada del 29/12/2026

Se contrastaron dos cargos distintos en `gymindex-dev` con los movimientos de saldo de sus respectivas academias. En cada uno, Stripe descontó 0,44 € de los 12,50 € simulados. El saldo de la plataforma permaneció en 2,60 € y Gymindex recibió 0 €. La comisión corresponde a estas simulaciones. No se movió dinero real ni se comprobó el ingreso en un banco.

| Prueba | Movimiento de la academia | Referencia en Stripe Sandbox |
| --- | --- | --- |
| Cobro directo por API en «Academia ficticia Connect ES», vinculada a staging, sin contrato de alumno | El saldo disponible pasó de 0 € a 12,06 € con el [medio de prueba de disponibilidad inmediata](https://docs.stripe.com/testing#available-balance). Repetir la solicitud con la misma clave devolvió el mismo pago. | 12:53 UTC · `txn_3UrztpLGbzhZKYj70XwDfdYd` |
| Mensualidad de un alumno ficticio en Checkout con tarjeta española de prueba, en otra academia del Sandbox con nombre comercial y sin vínculo en staging | La factura se pagó una sola vez. El saldo pendiente pasó de 19,29 € a 31,35 € (+12,06 €), con disponibilidad prevista el 05/01/2027. Se desactivó la renovación al final del periodo. | 13:00 UTC · `in_1Us00aQ8hDQ2sip1kwFUlVtQ` · `txn_3Us00aQ8hDQ2sip12IkvoPZR` |

Para la mensualidad se usó un contrato en PGlite con las migraciones hasta la 118. El ensayo comprobó los bloqueos por alta incompleta y por falta de consentimiento de renovación. Se simuló la habilitación del titular solo en la base desechable y se registró la aceptación del pagador ficticio. El código de Gymindex generó la sesión y se pagó en la página alojada de Stripe.

Se reprodujeron localmente los datos de Stripe para `invoice.paid`, `customer.subscription.created`, `checkout.session.completed` y `customer.subscription.updated` mediante el conciliador y las funciones SQL de Gymindex. Se probaron ambos órdenes en copias independientes y se repitió cada aviso antes y después de procesarlo. Cada ejecución dejó cuatro eventos completados, una sola cuota pagada por 12,50 €, deuda cero y acceso del 29/12/2026 al 28/01/2027 incluido. La renovación quedó desactivada.

Las dos cuentas vinculadas a staging seguían sin alta y con cero contratos. La conciliación local utilizó los datos recuperados de la API. Sigue pendiente ver la cuota y el acceso actualizados por los avisos firmados en el mismo entorno alojado.

## Prueba pendiente de principio a fin

El 29/12 se reanudó el alta alojada de la academia ficticia. El formulario del titular rechazó el teléfono de diez ceros y, al usar un número reservado para ficción, el código de simulación. [Stripe distingue las pruebas de teléfono y SMS del salto de formulario en OAuth](https://docs.stripe.com/connect/testing?accounts-namespace=v1). Esta aplicación genera un Account Link. Ninguna de las tres cuentas con Dashboard completo del Sandbox estaba habilitada. La vinculada seguía con `details_submitted=false`, `charges_enabled=false`, `payouts_enabled=false` y `card_payments=inactive`. No se creó ningún contrato de alumno con esa cuenta.

1. En «Sede de prueba Connect ES», abrir Cuotas y cobros, Opciones de cobro y seleccionar «Academia ficticia Connect ES». Pulsar «Completar alta en Stripe». El titular debe autenticarse en Stripe. Mantener el aviso de cuenta de prueba, usar solo datos ficticios para la academia y no aceptar condiciones en nombre de otra persona ni forzar la habilitación en base de datos.
2. Cuando Stripe confirme el alta, los cobros, las transferencias y la capacidad de tarjeta, seleccionar Stripe para las nuevas cuotas. Usar pagadores con dominio `example.test` y medios de prueba. Comprobar la aceptación del pagador y que el primer pago, la renovación y la baja se reflejan en el contrato correcto.
3. Contrastar los registros de ambas partes en mes suelto, matrícula, reintento, 3D Secure completado, portal de tarjeta, caducidad, devolución, disputa y desconexión. Comprobar permisos, reenvíos, orden invertido y recuperación periódica antes de aprobar la apertura.

El destino escucha `account.updated`, `account.application.deauthorized`, `checkout.session.completed`, `checkout.session.expired`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`, `invoice.payment_action_required`, `invoice.finalized`, `refund.created`, `refund.updated`, `charge.dispute.created`, `charge.dispute.updated` y `charge.dispute.closed`.

## Antes de ofrecerlo en real

El titular debe confirmar con Stripe su elegibilidad, actividad, datos fiscales y condiciones de Connect. Cada academia debe completar sus obligaciones como vendedora y la identificación exigida. Revisar la información contractual y de protección de datos de cada mercado, incluidos proveedores, recibos, renovaciones, devoluciones y cancelación. No usar la vía de pruebas para datos reales.

La apertura requiere pruebas externas documentadas, autorización expresa adicional, revisión del interruptor `connectRelease.enabled` y del control de publicación, `TUITION_PAYMENTS_PROVIDER=stripe_connect_live`, identidad de producción, un destino propio de producción en `https://gymindex.app/api/stripe/connect/webhook` con su secreto y autorización por titular en `private.stripe_connect_authorizations`. Esa tabla se crea vacía y sin permisos de escritura para la aplicación. Un cambio de variables por sí solo no abre los cobros. No añadir autorizaciones como parte de una migración.

Para detener nuevas altas de un titular retirar su autorización de forma controlada. Mantener el destino y la conciliación de operaciones previas y tramitar las bajas de suscripciones con Stripe. Revocar una autorización no cancela las suscripciones ya creadas. En caso de fallo de la web anterior a la apertura, restaurar la versión anterior de Vercel sin eliminar tablas ni historial de pagos.

## Referencias

[Plataformas SaaS con Accounts v1](https://docs.stripe.com/connect/end-to-end-saas-platform), [cargos directos](https://docs.stripe.com/connect/direct-charges), [eventos de Connect](https://docs.stripe.com/connect/webhooks) y [pruebas de verificación](https://docs.stripe.com/connect/testing-verification?accounts-namespace=v1).
