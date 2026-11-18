# Incidencias de Square Sandbox, 24/10/2026

## 18/11/2026. Renovación posterior al cambio de hora en Dublín

Se recuperó la segunda factura de una suscripción ficticia iniciada en octubre. El período y el pago permanecieron correctos tras repetir un aviso de pago y otro de fallo tardío. El cambio de tarjeta en iPhone se completó en otra suscripción ficticia. [Resultados, condiciones y límites actuales](RELEASE_READINESS.md).

## 27/10/2026. Resultado publicado del intento independiente

ff57543 publicado en ambos dominios, CI 40520816272 y puertas de despliegue
aprobadas. Migración 95 aplicada. Este resultado actualiza los pendientes de
publicación de los apartados históricos inferiores.

Tres contrataciones nuevas de Sandbox: dos Madrid y una Dublín, una suscripción,
cuota y pago por contrato. Facturas PAID y pagos COMPLETED de 105 EUR. Matrícula
de 30 EUR solo en la primera fase; después 75 EUR. Las tres bajas, solicitadas
con el propietario ficticio, quedaron conciliadas por el ejecutor alojado.
Square y Gymindex conservan cobertura y baja el 27/11/2026, sin renovación.
La discrepancia del recurso antiguo no se reproduce en estas tres altas, pero
el recurso antiguo se mantiene intacto y no se declara corregido.

El rechazo de autenticación publicado ya retira automáticamente el intento.
El antiguo caso SOURCE_USED quedó cerrado con evidencia de ausencia de tarjeta,
suscripción y cuota, mediante la retirada normal y auditoría específica.
La sustitución de tarjeta tiene pruebas de DB y 16 casos móviles simulados.
El correo real de identidad llegó con autenticación de dominio correcta, pero
el conector oculta el código. El ensayo alojado se detuvo antes de verificar
identidad y sustituir tarjeta; se conserva ese fallo. Pendiente de entrada humana.

Doce controles públicos móviles y PWA aprobados. Entorno Sandbox explícito de
la respuesta alojada y SDK renderizado comprobados. El TypeError externo STORE
permanece visible y la prueba estricta sigue roja. Soporte queda como vía adicional,
sin requisito autónomo de respuesta. Tampoco se rebajan los controles de modo real.

## 27/10/2026. Continuación al cambiar tarjeta

dd1e90d publicado y comprobado en ambos dominios, CI 40515242457. La nueva
verificación fallida en WebKit retira el intento de compra sin recursos financieros.
Las nuevas altas de Madrid y Dublín confirman factura, pago y ledger por 105 EUR,
una vez; 75 EUR mensuales y matrícula de 30 EUR solo en la primera fase.

El mismo rechazo durante el cambio de tarjeta conservaba la fuente inválida.
Migración 95 y manejo de error específico permiten otra tarjeta sin repetir el
correo de identidad. Nueva generación solo después de rechazo definitivo,
con lease vigente y sin tarjeta guardada. Los errores inciertos no cambian la
clave ni la fuente. Tarjeta original, cobertura y deuda se conservan. RLS,
aislamiento de otra persona, leases antiguos y respuesta perdida comprobados.
95 aplicada en ambos proyectos: 15 tablas sin cambios, copias y permisos
verificados. No se activa modo real. Código de este segundo bloque publicado
como ff57543. Prueba externa completa de tarjeta pendiente del código de correo.

Puerta final: 116 unitarias, 115 DB, tipos, lint y build aprobados. Dieciséis
regresiones móviles simuladas ES/EN/PT aprobadas sobre la compilación correcta.
La primera puerta detectó tipos desactualizados por la RPC nueva; corregidos
mediante el generador y repetida. Se conservan los fallos del diagnóstico.

## 27/10/2026. Correcciones propias sin esperar a soporte

Se conserva la consulta abierta, pero una respuesta de soporte no es por sí
misma un requisito técnico de aceptación. Se exige evidencia del recorrido y
se mantienen las puertas de cobro real cerradas. No se modifica el simulador
ni se resta un día a las respuestas del proveedor.

Dos defectos propios reproducidos y corregidos:

1. Una repetición de las peticiones originales del 23/10 devuelve INVALID_DATE
   aunque la suscripción existente sigue siendo recuperable. Antes quedaba
   pendiente indefinidamente. Ahora, solo ante ese error, se busca la suscripción
   por cliente, variación, sede, inicio y zona exactos. Debe existir una sola y
   la búsqueda no puede estar paginada. Se vincula el recurso original, sin
   cambiar el cuerpo, la clave ni las fechas. Los ocho casos negativos rechazan
   otra persona, sede, plan, calendario, ambigüedad o evidencia incompleta.
   Prueba externa UTC y Madrid: una suscripción por cliente, misma respuesta
   antes y después; ejecución del código local contra Sandbox, sin nuevas altas.
   Los recursos tienen cuatro días. No se atribuye el rechazo al orden interno
   de idempotencia ni se acredita con esto la retención de claves durante 23 horas.
2. CARD_DECLINED_VERIFICATION_REQUIRED se trataba como fallo temporal. La prueba
   alojada con la tarjeta oficial de verificación fallida devolvió un token, pero
   CreateCard rechazó su autorización. No se guardaron tarjeta, suscripción o
   pago. El trabajador reintentó después y recibió SOURCE_USED. Ahora el rechazo
   original se clasifica como definitivo y utiliza la retirada de intento ya
   existente para permitir una nueva verificación. SOURCE_USED no se convierte
   globalmente en rechazo seguro: podría requerir conciliación en otros contextos.

Ambas regresiones se observaron rojas antes de corregirlas. Quince pruebas
dirigidas de recorrido, contrato y modo real aprobadas. Verificación general
final aprobada: 116 unitarias, 115 DB, tipos, lint y build. Publicación y
comprobación alojada de la corrección pendientes de finalizar en este bloque.
Diez pruebas móviles simuladas Chrome/WebKit aprobadas. Se conserva el primer
fallo de WebKit: su service worker evitaba las rutas simuladas. La corrección
limita serviceWorkers=block a esas suites, sin cambiar el producto o sus pruebas
de PWA real. Tipos y lint repetidos y aprobados después del ajuste de pruebas.

El defecto del simulador STORE sigue separado: tres reproducciones Chrome/WebKit
devuelven OK y el TypeError. El HTML servido por Square ejecuta setAttribute
sobre purchaseDetails, que no existe en el documento de guardado. Se conserva
la prueba estricta roja. Añadir moneda o importe no es una solución: las tres
variantes probadas devuelven Invalid. No se adopta un modo de cobro distinto,
verifyBuyer antiguo, ni un parche en el iframe externo.

Cancelar el desafío en Chrome devuelve al formulario sin enviar square_charge.
La prueba funcional registra el error externo y no equivale a consola limpia.
La expectativa inicial de que la tarjeta oficial fallida fuera rechazada antes
de llegar al servidor era incorrecta; el rechazo autoritativo ocurre en Cards API.
Se conserva ese fallo y se verifica la retirada del intento, no solo el texto.

Evidencias privadas en .local/square-independent-20261027. La fila del rechazo
ficticio ejecutada con la versión anterior se aplaza dos horas, con copia,
huella del origen, intentos y error intactos, para evitar consumir más reintentos
durante la publicación. No se aplazan otros contratos ni se silencian monitores.
Debe quedar resuelta y auditada después de verificar la nueva versión.

## Seguimiento verificado del 25/10

El hilo 28325 conserva dos publicaciones, ambas de gymindex_app; última respuesta
propia del 24/10 a las 18:37 UTC. Sesión del foro comprobada: todas las
notificaciones muestran solo la insignia Editor, sin respuesta o aviso de mensaje
privado. Búsquedas del asunto y remitentes de Square en el Gmail autorizado sin
resultados nuevos. No se ha enviado otro mensaje ni compartido identificadores.

Tres reproducciones aisladas nuevas, Chrome con y sin contacto y WebKit sin
contacto: tokenización OK, un TypeError de purchaseDetails por caso y cero llamadas
para crear tarjetas, pagos o suscripciones. La prueba estricta sigue fallando y
se conserva. La documentación oficial mantiene el flujo STORE que usa la aplicación.

Lecturas nuevas con las API 2026-09-16 y 2026-08-19 conservan el caso UTC con
cobertura y baja 23/11 y el de Madrid con cobertura 23/11 y baja 22/11.
Los otros hilos oficiales 28078 y 28267 no añaden confirmación aplicable al caso.
No se han creado suscripciones ni alterado fechas o coberturas.

Una prueba exploratoria local prepara el estado que encontraría un reintento tras
cambiar de día: dos repeticiones conservan una sola operación, un solo intento y
el contenido congelado. Aprobada con las migraciones vigentes. No prueba cómo
acepta Square ese alta después de medianoche ni resuelve la discrepancia externa.
El primer guion omitió argumentos del fixture local; se corrigió, sin cambios de
producto. Evidencias privadas en `.local/square-followup-20261025`.

Enlace del iPhone abierto en Chrome y WebKit móvil, con oferta real de staging:
12 EUR Sandbox, inicio 25/10, cero intentos y condiciones sin aceptar. Solo se
abrió y consultó la oferta. Captura revisada, sin errores ni desbordamiento.
Guía vigente en PILOT_IPHONE; el enlace individual se conserva fuera de Git.

## Seguimiento del 24/10 por la tarde

Lecturas nuevas con ambas versiones de API mantienen el desfase antiguo. Los
registros conservados añaden una variable que faltaba contrastar: las dos altas
se hicieron hacia 23:12 UTC del 23/10. En Madrid ya era 24/10, pero se había
solicitado start_date 23/10. El ensayo original no aísla solo la zona horaria.
No está comprobado que esta diferencia cause el resultado ni que las facturas
antiguas estuvieran PAID al cancelar. Los controles posteriores sí esperaron PAID
y usaron la fecha local vigente. No se modifica el caso antiguo ni se inventa
un día de cobertura. La semántica del límite sigue pendiente de Square.

La aplicación ya calcula la fecha en la sede y la RPC rechaza una fecha local
pasada antes de crear un intento o aceptar términos. Nueva regresión en
square-ledger.test.ts: rechazo contract_start_expired, cero intentos, condiciones
sin aceptar y vínculo provisional del contrato conservado sin modificaciones.

Esta protección se refiere a crear un intento nuevo. Un intento existente
conserva los parámetros congelados por idempotencia. El reintento que cruza la
medianoche local necesita contraste específico; no queda acreditado por esa
regresión. Se ha precisado también en la misma respuesta del foro, sin crear
otra consulta ni modificar la duración de los intentos.

Se ha enviado una [aclaración sin datos privados](https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325/3).
Está visible y se ha guardado captura. No hay respuesta ni canal privado; no se
han enviado IDs. La actualización del paquete privado local fue rechazada por
el control automático del PC; se conserva el paquete anterior sin reenviar.

STORE repetido fuera de Gymindex en Chrome con y sin contacto, y WebKit:
tres OK con TypeError de purchaseDetails, cero peticiones financieras. La
comprobación estricta sigue fallando y no se ha debilitado. Evidencias actuales
en .local/cloud-recovery y .local/square-live-prep. No prueba un cargo, una
renovación futura ni Safari en un iPhone físico. Square real sigue cerrado.


## Nueva comprobación del 24/10 y soporte autorizado

Relectura de las suscripciones originales con API 2026-09-16 y 2026-08-19:
mismo desfase de cancelación. No se crean suscripciones ni se cambian fechas.
El desafío aislado se repite en Chrome con y sin contacto completo, y en
WebKit: tres OK y un TypeError por caso, purchaseDetails ausente. La expectativa
estricta sigue fallando; cero peticiones de CreateCard, CreatePayment o
CreateSubscription. Evidencia nueva sca-isolated.local.json, sca-isolated.log y
square-readonly-followup.log en .local/square-live-prep; anteriores conservados.

El propietario crea y activa gymindex_app y autoriza publicar una versión
sin datos privados. [Consulta 28325](https://developer.squareup.com/forums/t/sandbox-store-challenge-typeerror-and-monthly-cancellation-date-mismatch/28325) recibida y visible en UI,
sin nombre, correo, credenciales ni IDs de aplicación, vendedor o contratos.
Se pide a un empleado abrir un mensaje privado; los perfiles consultados no
ofrecen iniciarlo. Paquete privado completo actualizado, no enviado. Falta
respuesta de Square; no declarar corregida ninguna incidencia por abrir un hilo.

Preparación de código y migración real f5bc3f7 publicada y cerrada. Las
referencias anteriores a adaptación pendiente son históricas; el estado actual
está en SQUARE_PRODUCTION_PREPARATION y RELEASE_READINESS. Se conserva cobertura
pagada. Renovación futura, elegibilidad y ensayo real siguen sin verificar.

## Seguimiento del 24/10: reproducción aislada y segunda localización

Revisión iniciada en e791e6f. No se ha contactado con soporte. El propietario
preguntó para qué se proponía ese contacto; no autorizó el envío. El paquete
privado está preparado en `.local/square-fixes/square-support-request.local.json`,
sin credenciales ni datos de alumnos reales.

Desafío: tres pruebas aisladas, sin React, rutas de Gymindex ni llamadas para
crear tarjetas guardadas, pagos o suscripciones. Chrome con contacto vacío,
Chrome con contacto ficticio completo y WebKit con contacto vacío devuelven OK
tras el OTP, pero cada una emite el error de `purchaseDetails` ausente en el
documento de Square. La expectativa estricta de cero errores falla y se conserva.
No es un problema de desmontaje del componente o de datos de facturación.
Guion: `sca-isolated.mjs`; resultados en `sca-isolated.local.json`.

Fechas: las dos suscripciones de control anteriores conservan el desfase en
lecturas nuevas. Responden igual con API 2026-09-16 y 2026-08-19. Se comprobó
además que la localización original de Square utiliza UTC. Se creó por el panel
Sandbox una localización independiente, «Madrid control», Europe/Madrid; no se
modificó la original ni el contrato reservado para el iPhone.

Dos controles nuevos, inicio 24/10, mensualidad ficticia 12 EUR y suscripción en
Europe/Madrid, se cancelaron después de confirmar la factura PAID. Uno utiliza
la localización UTC y otro la de Madrid. Ambos devuelven inicio/evento START
24/10, cobrado hasta 24/11 y baja 24/11. Cambiar la localización por sí solo no
explica los casos anteriores. Un tercer control se canceló antes de tener
factura; devolvió STOP y baja el día de inicio, sin período cobrado confirmado.
No se confunde esa baja antes del primer pago con una cuota mensual ya pagada.
Los tres controles tienen cancelación registrada. No se ha esperado una renovación.

Un cuarto ensayo utilizó el día actual de America/New_York mientras UTC ya
estaba en el día siguiente. Square rechazó la creación con `INVALID_DATE`;
no se obtuvo suscripción ni se reemplazó la fecha. Se conserva como otra
limitación de calendario de Sandbox, no como comprobación de una renovación
ni de la configuración europea real. No repetir ese intento con otra clave.

Queda sin verificar el cambio de fecha entre UTC y Madrid que coincidió con los
casos originales ni la semántica exacta del límite facturado. No se desplazan
fechas para hacerlas coincidir. El
[caso oficial 28078](https://developer.squareup.com/forums/t/sandbox-subscription-returns-november-3-for-requested-november-2-start/28078)
contiene reconocimiento de un fallo de Sandbox por Square el 6/10, con arreglo
anunciado sin fecha fija. No demuestra que ese arreglo esté aplicado a nuestro
caso. El
[caso 28267](https://developer.squareup.com/forums/t/sandbox-subscription-billing-period-dates-and-unknown-creation-outcome/28267)
muestra una investigación similar pendiente de correlacionar peticiones; no es
confirmación de comportamiento correcto ni autorización para probar en producción.

La segunda localización reprodujo un defecto propio: avisos de contratos
externos verificados quedaban en `square_subscription_scope` o
`square_unmapped_resource` por compararse con la primera localización del vendedor.
Se añade una lectura de identidad del recurso y de su localización, comprobando
el mismo vendedor. La clasificación posterior exige el cliente y su referencia
exacta a un contrato ausente de Gymindex, y la RPC conserva su auditoría. Un
contrato conocido o una referencia dudosa siguen requiriendo revisión. Las
lecturas de contratos enlazados, bajas y cambios de tarjeta mantienen su sede.
No cambian dinero, permisos, filas financieras ni esquema.

Regresión `square-event-scope.test.ts`: falla antes con `square_subscription_scope`
y pasa después para suscripción, factura y pago de otra localización del mismo
vendedor. Rechaza otro vendedor, contrato local y referencia incompleta. También
comprueba que no se puede cancelar ni cambiar tarjeta fuera de la sede y que
no hay peticiones de escritura. Suite dirigida: 19 aprobadas. Unitarias: 101.
Tipos y lint aprobados. La primera comprobación de tipos detectó un import de
tipo duplicado en el test; corregido, sin modificar requisitos.

Fallos de diagnóstico conservados: placeholder postal dependía del idioma; el
simulador habilita el botón OTP con eventos de teclado, no con `fill`; una
consulta usaba `last_error` en vez de `error_code`. Un intento de reconciliar
cinco avisos concretos desde el PC fue rechazado por `square_not_configured`.
No se alteró ese control ni se simuló Vercel. Se conserva la evidencia y la
recuperación se verificó después en el alojamiento, sin alterar ese control.

Para no agotar reintentos mientras el despliegue conservaba el código anterior,
se aplazaron ocho avisos de este lote ficticio mediante una transacción acotada
y auditada en staging. Se comprobaron recursos, clientes y referencias ajenas
a contratos locales antes de seleccionar los avisos. No se cambiaron errores,
estados financieros, intentos ni contadores. Una consulta posterior confirmó
los ocho aplazamientos y los valores originales. Copia de filas y auditoría en
`deferred-events.local.json`; reanudación prevista solo tras READY del commit
8a7d20d en staging. Los controles de configuración se mantienen.

La CI 40045399303 sobre 8a7d20d aprobó 101 unitarias, 104 DB, tipos, lint y build.
Ambos dominios publicaron el mismo commit y aprobaron sus propias puertas.
Principal dpl_3w8zxKhd768rb4ESmzRvPAwbeRGD y staging
dpl_8Hw1XCiUmNBm22TzbnGiD4vSiSLf. La prueba aislada 3DS sigue roja y no se
incluye en ese resultado verde.

Tras READY se reanudaron los ocho avisos con auditoría, sin reiniciar contadores.
El ejecutor alojado los completó con checkpoint external_contract. El observador
comprobó un nuevo intento por la vía alojada, errores despejados por finalización
correcta, fallos previos conservados y cero vínculos, pagos o cuotas para esos
recursos. No se ejecutó conciliación ni cron desde el PC después de publicar.
El ciclo del 24/10 a las 01:02 UTC terminó sano; last_succeeded 01:02:15 UTC,
last_error null. Evidencias hosted-recovery.json y deferred-events.local.json.
El primer monitor agotó diez minutos mientras staging compilaba; no fue un
fallo de despliegue ni se evitó su puerta. La lectura siguiente confirmó READY.

Producción pública: seis comprobaciones móviles Chrome/WebKit ES/EN/PT, PWA
activa, sin errores ni desbordamiento, acceso anónimo privado redirigido y origen
ajeno rechazado con 403. Square real devuelve 503. Staging rechaza webhook sin
firma con 400. No se probó una sesión administrativa de producción ni Safari
físico. Los nuevos casos de fechas no cierran las discrepancias antiguas.

### Requisitos concretos antes de cobros deportivos reales

1. Aclarar o corregir el desafío 3DS de Square y cerrar la interpretación de
   fechas y renovación, con las reproducciones de Sandbox. Completar Safari
   físico con código recibido por correo, cambio de tarjeta y baja.
2. Adaptar explícitamente el código al entorno real, conservando Sandbox aislado:
   `square-config.ts`, `square-sandbox.ts`, `square-connection.ts`, SDK y CSP,
   webhook, conciliación y mantenimiento. Actualmente están fijados a Sandbox;
   no existe un adaptador real listo que se active cambiando una variable.
3. Migración compatible de conexiones, credenciales y RPC: `square_connections`
   solo admite `sandbox`; cuentas y eventos usan prefijos y entorno Sandbox en
   las funciones. Separar de forma comprobable vendedor, entorno, sede,
   recursos e idempotencia, sin reinterpretar los contratos existentes.
   Conectar por OAuth no importa ni sustituye las suscripciones previas del
   vendedor. El primer piloto debe delimitar contratos nuevos y evitar doble
   renovación. La nueva corrección solo archiva referencias inequívocamente
   externas; los demás avisos ambiguos conservan su revisión y su gestión
   debe completarse antes de conectar una cuenta con actividad previa.
4. Configurar la aplicación Production de Square: credenciales exclusivas,
   cifrado protegido, OAuth HTTPS y webhook firmado de producción, eventos
   necesarios y renovación. Verificar por API identidad, sede, moneda y
   capacidad de procesar tarjeta. Nada de esto se deduce de Sandbox ACTIVE.
5. Un vendedor real habilitado debe autorizar la conexión por OAuth. No pedir
   su token personal. Puede ser otro vendedor elegible; no es necesario utilizar
   la cuenta de Felipe. La activación de una cuenta real y sus datos requieren
   intervención de su titular. No se ha validado un vendedor real en esta revisión.
6. Con autorización específica, realizar un cobro real acotado y su devolución,
   confirmar eventos, conciliación, recibo, cobertura, baja y trazabilidad. El
   importe debe aprobarse antes del cargo. Un Sandbox o descuento del 100 % no
   acredita el recorrido bancario de Square.

Consola revisada en modo lectura: la aplicación Production ya existe. Su URL
OAuth aparece como `None` y no hay suscripciones de webhook Production. La
página muestra un contador de un token, pero no se ha identificado su vendedor,
permisos o capacidad de cobro y no se ha copiado ni usado. La existencia de una
credencial no acredita una conexión real de Gymindex. No se han cambiado
ajustes Production. Además de ACTIVE, debe verificarse la capacidad
`CREDIT_CARD_PROCESSING` de la sede real.

Fuentes: [OAuth a producción](https://developer.squareup.com/docs/oauth-api/movetoprod)
y [webhooks a producción](https://developer.squareup.com/docs/webhooks/movetoprod).
Ver también [requisitos de despliegue](https://developer.squareup.com/docs/web-payments/quickstart/deploy-app).
La suscripción SaaS sigue usando Stripe y no forma parte de esta activación.

## Historial de la primera revisión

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
