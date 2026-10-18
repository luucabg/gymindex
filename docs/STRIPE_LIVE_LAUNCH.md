# Contratación SaaS con Stripe

Estado del 18 de octubre de 2026. La activación corresponde exclusivamente a la suscripción de academias a gymindex. No habilita cuotas de alumnos reales ni modifica Aimos.

## Decisiones confirmadas

Primera sede: 49 EUR al mes o 490 EUR al año. Sede adicional: 29 EUR al mes o 290 EUR al año. Son los importes totales. Sin Stripe Tax, cálculo automático, tipos adicionales ni campos fiscales en Checkout. El titular gestiona sus obligaciones y facturas por separado.

Siete días sin tarjeta. Contratar conserva los días gratuitos restantes y utiliza la cuenta verificada. No se envían contraseñas temporales. La credencial live exclusiva está autorizada para Vercel gymindex y el archivo local ignorado. No hay autorización para una compra real de prueba.

Los datos comerciales facilitados por el titular se almacenan en variables privadas. soporte@gymindex.app reenvía al buzón autorizado y el titular ha confirmado la recepción. El reenvío no configura una cuenta de salida para respuestas manuales.

## Implementación

Cuenta real acct_1URcU0L1q22tuLIq, Sandbox acct_1URcU7LTwBWJk28b. Cuatro precios, portal y webhook real creados. Portal con tarjeta, facturas y cancelación al final del período. Recibos de pago y devolución, renovación, caducidad de tarjeta y fallo de cobro activados en Stripe. Icono de gymindex configurado.

El modo live exige proyecto, dominio, base, cuenta, entorno y credenciales correctos. Las cuotas de alumnos conservan sus controles Sandbox. SAAS_CHECKOUT_ENABLED cierra nuevas altas sin detener la conciliación. La migración 58 vincula cliente, operación, suscripción y evento al entorno y cuenta; conserva idempotencia, baja programada y períodos. Añade recuperación de avisos perdidos y correos de estado con validación de destinatario antes de enviar.

Condiciones y privacidad en ES/EN/PT enlazadas desde registro, pie, Checkout y portal. No se incluyen datos personales del titular en Git. Estos textos describen el servicio; no se presentan como dictamen jurídico ni sustituyen la revisión de funciones sensibles.

## Evidencia y límites

- 58 pruebas unitarias, 59 de base y cinco recorridos locales Auth/navegador aprobados. Stripe está simulado en estas suites locales.
- API Sandbox externa: sesión creada, cero euros iniciales durante la prueba, días restantes conservados y una sola sesión al reintentar. Finalización, retorno y baja comprobados. Otra suscripción pagó 49 EUR en Sandbox, conservó su período al cancelar y generó correos delivered.
- Migraciones 58 y 59 en los tres entornos con copia previa. La 59 excluye destinatarios .test de la cuota externa.
- Panel live con cobros y transferencias activos. La API omite requirements: el comprobador declara ese dato no disponible, sin inventar una aprobación.
- No se ha realizado un cargo real ni comprobado una transferencia bancaria.
- Reembolsos y disputas SaaS se derivan a revisión operativa, sin resolución ni devolución automática.

Código 7d2f9dd publicado en principal y staging, con migraciones 58 y 59. Contratación SaaS abierta en servidor y base principal. Comprobaciones HTTP, acceso privado, procesos, firma sintética y páginas legales aprobadas. La política de eliminación de academias de prueba permanece desactivada hasta comprobar la primera contratación real. Evidencia exacta en HANDOFF_LATEST.md y PROJECT_STATUS.md.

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

## Paso humano pendiente

Acordar importe y pagador de la primera compra real. El titular introduce su tarjeta y completa la autenticación bancaria. Comprobar factura, aviso firmado, permisos, correo y posterior transferencia. Distinguir ese resultado de Sandbox.
