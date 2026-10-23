# Incidencias de Square Sandbox, 24/10/2026

Alcance: staging aislado, vendedor y tarjetas ficticias. No se habilita Square
real ni se modifica Stripe SaaS. Aplicación de partida b5bce56; revisión iniciada
en e45b33a. Los archivos privados de evidencia están en `.local/square-fixes`.

## 1. Error del desafío bancario

Reproducido con el SDK alojado de Square, intención `STORE` y tarjeta oficial
Sandbox que exige desafío. El error aparece al cargar el desafío, antes de
introducir el código, en el documento de Square
`/tds-ds-acs-sim/acs/challenge`, línea 58.

Ese documento contiene `messageCategory = "02"` y ejecuta
`document.getElementById('purchaseDetails').setAttribute(...)`, pero no contiene
un elemento con ese identificador. La captura de HTML permanece privada y no
se incorpora al repositorio, porque incluye identificadores de la operación.

El ensayo estricto de cero errores falla y se conserva. La tokenización y la
contratación sí terminan. No se intercepta el JavaScript externo ni se filtra el
error. Tampoco se cambia `STORE` por `CHARGE_AND_STORE`: la integración guarda
primero la tarjeta y después crea la suscripción. La documentación exige STORE
para ese recorrido; CHARGE_AND_STORE exige cobrar primero y usar el identificador
del pago para guardar la tarjeta.

Otro contrato ficticio de 105 EUR, con tarjeta oficial de verificación sin
desafío, pasó en Chromium móvil sin errores de página. Square confirma una
factura PAID, un pago COMPLETED y una sola suscripción. No equivale a corregir
el desafío 3DS, que continúa pendiente del proveedor.

Fuentes oficiales consultadas:

- [Tarjetas de prueba y desafíos](https://developer.squareup.com/docs/devtools/sandbox/payments).
- [Verificar y guardar tarjeta](https://developer.squareup.com/docs/web-payments/sca-add-card).
- [Cobrar y guardar tarjeta](https://developer.squareup.com/docs/web-payments/charge-and-store-cards).

## 2. Fecha de baja y período pagado

Prueba comparativa con dos suscripciones nuevas de 12 EUR, el mismo vendedor,
misma fecha de inicio y cadencia mensual. Recursos separados, claves de
idempotencia persistidas y cancelación de ambas al terminar. No se modificaron
las cuotas anteriores ni la zona horaria de la sede.

| Zona de la suscripción | Inicio solicitado | Cobrado hasta | Fecha CANCEL | Evento START |
| --- | --- | --- | --- | --- |
| UTC | 23/10/2026 | 23/11/2026 | 23/11/2026 | 23/10/2026 |
| Europe/Madrid | 23/10/2026 | 23/11/2026 | 22/11/2026 | 22/10/2026 |

La zona de la suscripción es la diferencia controlada. Square devuelve los
eventos y la cancelación desplazados respecto a sus propias fechas de inicio y
fin cobrado. La documentación no explica inequívocamente ese contraste. No se
normaliza añadiendo un día indiscriminadamente ni se cambia la zona a UTC para
eludirlo. La comparación anterior que exigía igualdad literal sigue fallando;
se conserva como evidencia de la discrepancia, no como prueba de acceso perdido.

Gymindex obtiene la cobertura de los recibos pagados, no de `canceled_date`.
La baja solicitada al terminar el período conserva su fecha contractual. Una
nueva prueba PostgreSQL comprueba, para Madrid y Dublín, una respuesta externa
con un día de adelanto, estados ACTIVE y CANCELED, acceso hasta el último minuto
pagado, vencimiento en el límite exacto, renovación detenida y un solo pago
tras repetir el recibo. También conserva la matrícula inicial de 30 EUR.

Fuente: [cancelación de suscripciones](https://developer.squareup.com/docs/subscriptions-api/pause-resume-cancel-subscriptions).

## Comprobaciones y límites

Se corrigió una incidencia adicional de Gymindex reproducida durante la revisión:
una baja aceptada conservaba el texto de próxima renovación si fallaba la
recarga. La aceptación ahora retira ese texto y la oferta de otro pago. El error
de red se muestra en el idioma elegido, sin exponer el mensaje interno del motor.
Si se rechaza la baja se conserva el estado anterior. Nueve casos de interfaz
comprueban rechazo, aceptación y recarga fallida con respuestas simuladas;
las comprobaciones del proveedor se mantienen separadas.

- `node --experimental-strip-types --test tests/db/square-cancellation-coverage.test.ts`: aprobada.
- Suite dirigida de Square, recibos y cola de bajas: 18 pruebas aprobadas.
- Primer intento de extender el caso de libro mayor existente: falló porque
  mezclaba el contrato ya sustituido con una reactivación simulada. Se retiró
  esa extensión y se creó un caso aislado, conservando la prueba original.
- `diagnose-sca.mts`: fallo confirmado de cero errores, dentro del simulador.
- `cancellation-control.mjs`: dos controles externos con CANCEL comprobado.
- `pay-management.mts` y `check-management.mjs`: alta alojada, SDK y cobro
  ficticio confirmados. La primera consulta de cobertura precedió al ejecutor;
  la posterior confirmó el recibo sin ejecutar el cron desde el PC.

No se ha esperado al mes siguiente ni probado una tarjeta real. Para cerrar la
integración deportiva real falta resolver o aclarar estos dos comportamientos
con Square y completar el ensayo en Safari físico. Este informe no afirma que
el proveedor haya corregido su código. No se ha contactado con terceros.
