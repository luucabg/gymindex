# Activación comercial de Stripe SaaS

Revisión del 18 de octubre de 2026. Esta entrega prepara y comprueba la configuración; no habilita pagos reales ni presenta Sandbox como producción. Solo se cobra la suscripción de las academias a gymindex. Square, las cuotas de alumnos y Aimos quedan fuera de esta activación.

## Estado comprobado

| Elemento | Resultado |
| --- | --- |
| Cuenta propia gymindex | `acct_1URcU0L1q22tuLIq`. Stripe abre el asistente de verificación del negocio. País España. No se enviaron datos fiscales, identidad ni banco. |
| Independencia | Se eligió el formulario manual. No se reutilizaron datos, bancos, ajustes ni claves de otras cuentas. |
| Sandbox gymindex-dev | `acct_1URcU7LTwBWJk28b`. Doce controles de configuración aprobados mediante consultas reales de API. |
| Precios comprobados | Primera sede: 49 EUR/mes o 490 EUR/año. Sede adicional: 29 EUR/mes o 290 EUR/año. EUR, activos, intervalos correctos y metadatos gymindex. |
| Marca | Icono configurado en el Sandbox. No demuestra que ya esté configurado en la cuenta real. |
| Portal Sandbox | Historial de facturas, cambio de tarjeta y cancelación al final del período. Cambio libre de cantidades desactivado para conservar los controles de sedes de gymindex. |
| Webhook Sandbox | Un destino activo en staging, versión de API coincidente y eventos necesarios presentes. La presencia de la clave no demuestra su correspondencia: las entregas firmadas tienen evidencia de la entrega anterior. |
| gymindex.app | Proveedores de cobro desactivados. APP_ENV staging. Correo transaccional Resend restringido a dos destinatarios. No se han ampliado destinatarios. |
| Base principal | Restricción efectiva `environment = 'sandbox'` en provider_events. Cero clientes SaaS Stripe, cero suscripciones SaaS Stripe y cero eventos de proveedor en esta consulta. |
| Credenciales live | No hay archivo `.env.stripe-live.local`. No se buscaron, copiaron ni instalaron claves reales. |

## Qué debe completar el titular

1. Verificar el negocio en la cuenta **gymindex**: [formulario de Stripe](https://dashboard.stripe.com/acct_1URcU0L1q22tuLIq/account/onboarding). Indicar su situación real, la identidad fiscal que emitirá las facturas y la cuenta bancaria correspondiente. La pestaña quedó en el primer paso, sin enviar esos datos. No seleccionar la reutilización de Aimos. La comprobación final debe mostrar cobros y transferencias habilitados, sin requisitos vencidos o verificación pendiente. No enviar documentos, contraseñas ni claves por el chat.
2. Facilitar los datos que deban publicarse del prestador y un correo de soporte operativo, y validar las condiciones de contratación, cancelación, devolución y privacidad. No se ha deducido un correo comercial de las cuentas personales de los proveedores. La landing actual no enlaza estas condiciones ni identifica al prestador comercial.
3. Confirmar con quien gestione su fiscalidad el tratamiento de las facturas según el país y tipo de cliente. El precio publicado ya dice «Impuestos no incluidos». No se ha decidido un IVA universal ni activado Stripe Tax. La activación del procesador no sustituye esta definición. Si se elige un servicio de cálculo con coste adicional, requiere aprobación separada.
4. Cuando la preparación técnica y fiscal esté comprobada, autorizar expresamente instalar las credenciales live de **esta cuenta** en Vercel gymindex y realizar una compra real con importe y pagador acordados. La autorización de publicación no autoriza cargos. Una prueba puede exigir autenticación bancaria del titular de la tarjeta.

## Trabajo técnico pendiente antes de activar

Esto también es trabajo de implementación, no una lista de datos que deba resolver el propietario:

1. Incorporar un modo SaaS live cerrado por defecto y limitado simultáneamente al proyecto Vercel principal, gymindex.app, su base Supabase y la cuenta Stripe propia. No cambiar sandboxStripe para permitir también Connect o las cuotas deportivas. Probar que staging, preview, otra cuenta, otro dominio o claves del entorno equivocado no lo habilitan.
2. Migración compatible para separar los eventos reales de Sandbox y vincular el cliente y la suscripción SaaS a su cuenta y entorno. Corregir ingestión, recuperación y conciliación periódica. La restricción actual y la función ingest_stripe_event fuerzan Sandbox; no basta con quitar el rechazo de livemode. Copia previa, permisos y pruebas de aislamiento, reintentos y asociación. No borrar ni reasignar registros de otros entornos como solución.
3. Crear los cuatro precios, portal y webhook live propios después de la autorización de credenciales. No reutilizar sus identificadores de Sandbox. Mantener las cantidades, permisos, baja al final del período y ancla de facturación comprobadas. Replicar únicamente la configuración de gymindex revisada.
4. Solicitar los datos de facturación y la identificación fiscal apropiada en Checkout, aplicar la política fiscal validada y mostrar el importe completo antes de confirmar. El Checkout actual no solicita explícitamente dirección completa ni identificación fiscal, ni configura cálculo o tipos de impuestos. Versionar los parámetros en la operación persistida para no alterar la clave de idempotencia de un intento pendiente.
5. Publicar condiciones y contacto reales en ES/EN/PT y enlazarlos desde registro, Checkout y portal. Comprobar que la descripción comercial no promete como disponible el reconocimiento facial, que sigue desactivado. No publicar identidades o textos legales inventados.
6. Abrir el correo comercial solo en el proyecto principal y probar registro, confirmación, recuperación, invitación, avisos de impago y bajas con el buzón autorizado. Supabase Auth usa SMTP propio: es una comprobación distinta de la cola Resend. Revisar antes de ampliar destinatarios cualquier correo de prueba pendiente; no liberar envíos antiguos a terceros por cambiar APP_ENV.
7. Repetir en staging los recorridos afectados con la configuración fiscal aprobada: alta, siete días gratis restantes, pago inicial y renovación, SCA, fallo y recuperación, cambio de tarjeta, sedes adicionales, baja conservando cobertura y retorno. Comprobar duplicados, avisos perdidos y conciliación. Completar el procedimiento de revisión de reembolsos y disputas SaaS; el código actual los deriva a revisión y no debe ignorarlos.
8. Activar live de forma controlada tras esas verificaciones. Probar una compra real autorizada y su correspondencia entre Checkout, cliente, suscripción, factura, webhook, permisos y correo. Registrar por separado el resultado de la transferencia al banco, que no es inmediato. Mantener la capacidad de cerrar nuevas contrataciones sin detener la conciliación de suscripciones ya creadas.
9. Activar la política de conservación de nuevas pruebas en principal únicamente cuando contratar funcione. No inscribir retroactivamente academias existentes ni adelantar borrados.

## Preparación entregada

`scripts/check-stripe-readiness.mjs` consulta solo cuenta, precios, portal y endpoints. Comprueba primero la cuenta exacta y no inspecciona sus otros recursos si la clave corresponde a otra cuenta. No crea ni modifica recursos, no envía correos y no hace cargos. Lee un archivo explícito, nunca mezcla claves heredadas del terminal o de otro servicio. No imprime claves, direcciones, datos bancarios ni mensajes de error del proveedor.

```powershell
node scripts/check-stripe-readiness.mjs --sandbox
node --experimental-strip-types --test tests/stripe-readiness.test.ts
```

Sandbox lee `.env.payment-staging.local`. El resultado nuevo fue doce controles aprobados. Las cuatro pruebas del comprobador usan respuestas artificiales, incluido el caso live. La suite general pasó 53 pruebas; typecheck y lint también pasaron. No se ha repetido una compra Sandbox en esta entrega.

La plantilla `.env.stripe-live.example` está vacía y separada de la configuración de la aplicación. Después de autorizar el uso de una credencial real, copiarla a `.env.stripe-live.local`, excluido de Git, y ejecutar:

```powershell
node scripts/check-stripe-readiness.mjs --live
```

Sin ese archivo termina con `configuration_file_missing` y no hace peticiones. Incluso con todos los controles aprobados, `scope: stripe_configuration_only` **no acredita que la aplicación admita live**. El informe enumera lo que no comprueba. Una clave restringida sin permisos de lectura suficientes produce un error de auditoría, no un resultado favorable. No se ha creado ninguna credencial restringida ni ampliado permisos en esta entrega.

Evidencia ignorada en `.local/stripe-launch`: `business-verification.png`, `current-state.json`, `unit.log`, `typecheck.log`, `lint.log`. El código público mantiene los bloqueos actuales y no hay migraciones nuevas. No se ha contratado un servicio ni cambiado facturación.

Publicación: código `14228e2`, CI `39127954371` aprobada con 53 unitarias y 58 PostgreSQL, tipos, lint, compilación y exportación. gymindex.app y www en Ready `dpl_EHWJy1mYFtN4P7b2JyXGZnDXVDpm`. Comprobaciones posteriores HTTP y variables efectivas aprobadas, sin habilitar cobros. Detalle en HANDOFF_LATEST.md. Esta publicación distribuye la preparación, no una nueva modalidad de pago.

## Referencias directas

- [Verificación del negocio y activación de Stripe](https://docs.stripe.com/get-started/account/set-up).
- [Lista oficial de puesta en marcha](https://docs.stripe.com/get-started/checklist/go-live).
- [Condiciones, contacto y privacidad en la web](https://docs.stripe.com/get-started/checklist/website).
- [Datos fiscales del cliente en Checkout](https://docs.stripe.com/tax/checkout/tax-ids).
- [Impuestos en Checkout](https://docs.stripe.com/tax/checkout).

Estas fuentes describen el proveedor. No determinan la situación fiscal del titular ni sustituyen la revisión de sus condiciones comerciales.
