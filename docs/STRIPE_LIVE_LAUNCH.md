# Contratación SaaS con Stripe

Estado del 18 de octubre de 2026. La activación corresponde exclusivamente a la suscripción de academias a gymindex. No habilita cuotas de alumnos reales ni modifica Aimos.

## Decisiones confirmadas

Primera sede: 49 EUR al mes o 490 EUR al año. Sede adicional: 29 EUR al mes o 290 EUR al año. Son los importes totales. Sin Stripe Tax, cálculo automático, tipos adicionales ni campos fiscales en Checkout. El titular gestiona sus obligaciones y facturas por separado.

Siete días sin tarjeta. Contratar conserva los días gratuitos restantes y utiliza la cuenta verificada. No se envían contraseñas temporales. La credencial live exclusiva está autorizada para Vercel gymindex y el archivo local ignorado. El titular autoriza una contratación real bonificada al 100 % para su equipo. No autoriza un cargo positivo ni introducir una tarjeta real para probar.

Los datos comerciales facilitados por el titular se almacenan en variables privadas. soporte@gymindex.app reenvía al buzón autorizado y el titular ha confirmado la recepción. El reenvío no configura una cuenta de salida para respuestas manuales.

## Implementación

Cuenta real acct_1URcU0L1q22tuLIq, Sandbox acct_1URcU7LTwBWJk28b. Cuatro precios, portal y webhook real creados. Portal con tarjeta, facturas y cancelación al final del período. Recibos de pago y devolución, renovación, caducidad de tarjeta y fallo de cobro activados en Stripe. Icono de gymindex configurado.

El modo live exige proyecto, dominio, base, cuenta, entorno y credenciales correctos. Las cuotas de alumnos conservan sus controles Sandbox. SAAS_CHECKOUT_ENABLED cierra nuevas altas sin detener la conciliación. La migración 58 vincula cliente, operación, suscripción y evento al entorno y cuenta; conserva idempotencia, baja programada y períodos. Añade recuperación de avisos perdidos y correos de estado con validación de destinatario antes de enviar.

Condiciones y privacidad en ES/EN/PT enlazadas desde registro, pie, Checkout y portal. No se incluyen datos personales del titular en Git. Estos textos describen el servicio; no se presentan como dictamen jurídico ni sustituyen la revisión de funciones sensibles.

## Evidencia y límites

- 59 pruebas unitarias y 60 de base aprobadas en CI 39139574422. Cinco recorridos locales Auth/navegador de la entrega anterior conservan su evidencia. Stripe está simulado en estas suites locales.
- API Sandbox externa: sesión creada, cero euros iniciales durante la prueba, días restantes conservados y una sola sesión al reintentar. Finalización, retorno y baja comprobados. Otra suscripción pagó 49 EUR en Sandbox, conservó su período al cancelar y generó correos delivered.
- Migraciones 58 a 60 en los tres entornos con copia previa. La 59 excluye destinatarios .test de la cuota externa; la 60 incorpora ofertas privadas y mantiene el aislamiento y los reintentos.
- Panel live con cobros y transferencias activos. La API omite requirements: el comprobador declara ese dato no disponible, sin inventar una aprobación.
- No se ha realizado un cargo real ni comprobado una transferencia bancaria.
- Oferta privada live: asociación y acceso activo automáticos, cinco eventos completados y un correo real entregado al titular, confirmado por Resend. Portal con siguiente importe estimado cero, sin método de pago. La oferta no cambia los precios de otros clientes.
- Reembolsos y disputas SaaS se derivan a revisión operativa, sin resolución ni devolución automática.

Código ee63043 publicado en principal y staging, con 60 migraciones. Contratación SaaS abierta en servidor y base principal. Checkout real completado por el titular con descuento privado permanente del 100 %, factura de cero, sin tarjeta ni cargo. La política de eliminación de academias de prueba permanece desactivada y requiere revisar su apertura para nuevas altas. Evidencia exacta de publicación, avisos y correo en HANDOFF_LATEST.md y PROJECT_STATUS.md.

## Comprobaciones

```powershell
npm test
npm run test:db
npm run typecheck
npm run lint
node scripts/check-stripe-readiness.mjs --live
node scripts/check-stripe-readiness.mjs --sandbox
node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test tests/integration/saas-billing.spec.ts --config=.local/review.playwright.config.ts --project=review-private
```

Los comprobadores de Stripe solo consultan configuración. Los archivos de credenciales, copias y evidencia de .local/stripe-launch están excluidos de Git. No imprimir sus valores.

## Oferta privada sin cargo

La migración 60 permite al operador asignar una promoción de Stripe a un equipo ya vinculado al cliente correcto. Ningún usuario ni cliente administrativo puede asignarla mediante escritura ordinaria. Checkout versión 3 congela la promoción, valida cuenta, cliente y descuento permanente del 100 %, exige total cero y omite tarjeta cuando no hay importe. Las operaciones versión 2 conservan sus parámetros y días de prueba. No hay campo público para introducir cupones.

La oferta del titular se limita a un cliente y una contratación. El descuento se mantiene en sus renovaciones, sin conversión automática a precio completo. Los precios públicos permanecen iguales. La clave restringida recibió únicamente los permisos adicionales de cupones y códigos promocionales con autorización expresa; no se rotó.

Una contratación bonificada en producción comprueba alta real, factura de cero, asociación, avisos y correo. No demuestra un cargo bancario ni una transferencia. Las pruebas con tarjetas se mantienen en Sandbox. No exigir una autocompra de 49 EUR como condición de lanzamiento. La evidencia vigente de cada entorno está en PROJECT_STATUS y HANDOFF_LATEST.
