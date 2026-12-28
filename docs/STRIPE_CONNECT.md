# Cobros de academias con Stripe Connect

## Estado del 29/12/2026

El propietario ha pedido preparar Connect para cobrar cuotas de alumnos y probarlo en Sandbox. La publicación del código no activa ese servicio en real. Se mantienen los contratos de suscripción SaaS, Square y los pagos manuales. No se convierte ningún contrato existente.

Cada titular conecta su propia cuenta Stripe con Dashboard completo y alta alojada. En la cuenta del titular se crean cliente, Checkout, pago o suscripción, devolución y acceso al portal de tarjeta. Gymindex no cobra una comisión adicional en este flujo. Se conservan las tarifas y las condiciones que correspondan a Stripe. La versión actual admite tarjeta y euros. No se ha certificado la disponibilidad para todos los países.

La migración 118 vincula modo, organización, titular y cuenta. Solo el servicio prepara y concilia los cobros tras comprobar los permisos y la aceptación del pagador. Ni la redirección del navegador ni una suscripción a gymindex son prueba de una cuota pagada. Cada notificación se verifica por su firma y cuenta. El proceso de conciliación consulta los objetos de Stripe e identifica cada pago, devolución y disputa. La matrícula incluida en una mensualidad se computa una sola vez. Una matrícula independiente no concede acceso a clases.

## Prueba pendiente en el Sandbox aislado

La consulta a Stripe identificó la plataforma de pruebas de gymindex. La API rechazó la creación de la cuenta de prueba por faltar la configuración de Connect. No había destino de eventos de Connect ni cuenta española apta. Las comprobaciones con datos sintéticos y firmas de prueba cubren la lógica de la aplicación. La prueba externa queda pendiente.

1. En [Stripe Dashboard](https://dashboard.stripe.com/) abrir el Sandbox de gymindex y configurar Connect para una plataforma SaaS. El comercio cobra directamente, gestiona su propia cuenta y tarifas y usa el Dashboard completo. Si las condiciones o responsabilidades que ofrece Stripe son otras, detenerse y revisarlas con el titular. No aceptar acuerdos por una academia.
2. En Workbench configurar la entrega de eventos **de cuentas conectadas** a `https://staging.gymindex.app/api/stripe/connect/webhook`. Usar eventos completos compatibles con la versión del SDK fijada en el proyecto. El destino SaaS existente sigue en `/api/stripe/webhook`. No compartir secretos ni sustituir la clave SaaS.
3. Guardar la clave de firma de ese destino en `STRIPE_CONNECT_WEBHOOK_SECRET` solo en el proyecto de pruebas y volver a desplegar. No guardar secretos en Git ni en el chat. La aplicación comprueba el identificador de instalación antes de poder abrir Checkout. La misma instalación admite Square Sandbox sin cambiar la preferencia del titular.
4. En una academia ficticia abrir Cuotas y cobros, configurar Stripe y completar el alta de prueba. Verificar los estados de pagos, transferencias y tarjeta activa. Seleccionar Stripe para las nuevas cuotas. Usar pagadores ficticios con dominio `example.test` y medios de pago de prueba.
5. Contrastar el registro en la cuenta conectada con el de la academia tras una mensualidad con matrícula y su siguiente factura, un mes suelto y una matrícula independiente. Verificar también rechazo, autenticación adicional, abandono, caducidad, reintento, cancelación, cambio de tarjeta, devolución, disputa y desconexión. Comprobar reenvíos, avisos fuera de orden, recuperación por la tarea periódica y separación de una segunda academia. Registrar resultados antes de aprobar la apertura.

El destino escucha `account.updated`, `account.application.deauthorized`, `checkout.session.completed`, `checkout.session.expired`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`, `invoice.payment_action_required`, `invoice.finalized`, `refund.created`, `refund.updated`, `charge.dispute.created`, `charge.dispute.updated` y `charge.dispute.closed`.

## Antes de ofrecerlo en real

El titular debe confirmar con Stripe su elegibilidad, actividad, datos fiscales y condiciones de Connect. Cada academia debe completar sus obligaciones como vendedora y la identificación exigida. Revisar la información contractual y de protección de datos de cada mercado, incluidos proveedores, recibos, renovaciones, devoluciones y cancelación. No usar la vía de pruebas para datos reales.

La apertura requiere pruebas externas documentadas, autorización expresa adicional, revisión del interruptor `connectRelease.enabled` y del control de publicación, `TUITION_PAYMENTS_PROVIDER=stripe_connect_live`, identidad de producción, un destino propio de producción en `https://gymindex.app/api/stripe/connect/webhook` con su secreto y autorización por titular en `private.stripe_connect_authorizations`. Esa tabla se crea vacía y sin permisos de escritura para la aplicación. Un cambio de variables por sí solo no abre los cobros. No añadir autorizaciones como parte de una migración.

Para detener nuevas altas de un titular retirar su autorización de forma controlada. Mantener el destino y la conciliación de operaciones previas y tramitar las bajas de suscripciones con Stripe. Revocar una autorización no cancela las suscripciones ya creadas. En caso de fallo de la web anterior a la apertura, restaurar la versión anterior de Vercel sin eliminar tablas ni historial de pagos.

## Referencias

[Plataformas SaaS con Accounts v1](https://docs.stripe.com/connect/end-to-end-saas-platform), [cargos directos](https://docs.stripe.com/connect/direct-charges), [eventos de Connect](https://docs.stripe.com/connect/webhooks) y [pruebas de verificación](https://docs.stripe.com/connect/testing-verification?accounts-namespace=v1).
