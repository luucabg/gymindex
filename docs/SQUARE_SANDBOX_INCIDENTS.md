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

## Evidencia de publicación y operación

Commit de aplicación: `8feb1c504f3d1f5fc4a6a14d69edafd94ce72787`.
CI 40039980738 aprobada: 100 unitarias, 104 DB, tipos generados, TypeScript,
lint y compilación. Staging y producción publicaron ese commit y pasaron sus
propias puertas de verificación. No hay migraciones nuevas. Despliegues READY:
`dpl_C4nCaqPXXin1v6XzrsWL4gUzQFLi` y `dpl_GVhCB8MVH4Z4KLmmpRGtMpyqgDNS`.
Comprobación de SHA, dominios y puertas: `deploy-status.mjs verify`.

La prueba UI alojada pasó en WebKit móvil para ES, EN y PT en ambos dominios. Las respuestas de
pago son simuladas para provocar rechazo y pérdida de conexión, sin operaciones
del proveedor. Primer intento: tres fallos porque la PWA activa impedía a
Playwright interceptar solicitudes posteriores; el servidor rechazó correctamente
la referencia ficticia. Se conserva `webkit-staging-routing-failure.log`.
La configuración privada de esa prueba bloquea Service Workers, según la
[documentación de Playwright](https://github.com/microsoft/playwright/blob/main/docs/src/network.md).
No se cambia la PWA ni la aplicación para acomodar el ensayo. La apertura real
del enlace reservado para iPhone se probó aparte con el Service Worker habilitado:
sin consumo, sin errores de página ni desbordamiento a 390 px.

El ejecutor alojado confirmó por sí solo las dos nuevas bajas de las pruebas
de 105 EUR. Lectura independiente a las 23:33 UTC del 23/10: renovación detenida,
sin sincronización pendiente, cobertura y aviso de baja hasta 24/11, una factura
PAID y un pago COMPLETED por contrato. La fecha CANCEL de Square permanece
23/11 y sigue abierta. Evidencia: `final-sandbox.local.json`.

La guía personal «gymindex: prueba Square en iPhone» llegó al Gmail autorizado
a las 23:23 UTC. Usa tarjetas oficiales sin desafío para probar pago, código de
gestión, tarjeta nueva y baja. La cuota reservada permanece sin consumir,
preparada para el 24/10. Si se prueba otro día, la fecha requiere revisión;
no se elude el control de inicio pasado. El cambio automatizado de tarjeta
usó el código de un buzón ficticio, no acredita el recorrido físico con Gmail.

`production-smoke.mjs`: seis accesos públicos Chrome/WebKit a 390 px, ES/EN/PT,
con Service Worker activo, sin errores de página ni desbordamiento. Acceso
anónimo a ruta privada redirigido al login; origen ajeno rechazado con 403.
Capturas reales revisadas. No prueba una sesión administrativa de producción.
El primer monitor de despliegue agotó sus 15 minutos mientras producción seguía
en cola; se comprobó después READY y puerta aprobada, sin alterar ni repetir
la publicación para acortar sus controles.

Configuración alojada consultada sin modificarla: Stripe SaaS real en producción,
Square deportivo desactivado; staging con Stripe y Square Sandbox. El primer
comprobador exigía una variable deportiva explícita que no existe en producción.
Se contrastó con `deploymentErrors`: su ausencia significa `disabled`. La
comprobación corregida conserva esa distinción en `provider-flags.json`; no se
añadió una variable ni se cambió ningún servicio.
