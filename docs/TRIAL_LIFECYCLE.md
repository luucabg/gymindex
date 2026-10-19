# Prueba, conservación y salida

## Decisión vigente del 19/10/2026

Autorización expresa del titular: siete días sin tarjeta y 30 días adicionales de
consulta y exportación para las nuevas academias. Migración 73 sin actualizaciones
retroactivas. Las fechas de cuentas actuales no cambian. El correo deriva el
número de días de sus fechas; el panel conserva la fecha exacta. La recuperación
por cambio de proveedor tiene requisitos adicionales que no se sustituyen por
este plazo, detallados en LEGAL_REVIEW_2026-10-19.md.

Antecedente del 18 de octubre de 2026: siete días sin tarjeta desde la creación del equipo, seguidos de catorce días de consulta y exportación si no se contrata. Contratar antes conserva el fin original de la prueba. No cambia precios, contratos deportivos ni la política de impago de suscripciones ya pagadas.

## Activación y límites

La migración 56 incorpora una política desactivada inicialmente. `configure_trial_policy(true)`, solo para el servicio, inscribe exclusivamente equipos creados después de activarla. No modifica plazos ni elimina cuentas anteriores. La contratación ya está habilitada. Por autorización expresa del titular, gymindex.app activó esta política el 18/10/2026 a las 16:21:34 UTC; las 511 cuentas anteriores quedan excluidas. La activación es de conservación, sin cambios en Stripe. Se utilizó scripts/activate-new-trial-retention.sql, con copias previas, comprobación de cuentas y rechazo si existe una inscripción anterior. Desactivar la política detiene nuevas inscripciones y su avance; no equivale a retirar mensajes ya en cola ni a revertir eliminaciones ya iniciadas. Esos casos necesitan revisión operativa.

Antes de habilitar nuevas pruebas con eliminación: comprobar contratación, correo y ejecutores en ese entorno; informar del plazo durante el alta; conservar evidencia de aceptación y de los avisos. El onboarding y Configuración explican el recorrido. Desde la migración 73 la base fija `delete_after` en el fin de prueba más treinta días solo para nuevas inscripciones. Las anteriores conservan catorce días o su exclusión original. No se prolonga por volver a entrar o reintentar Checkout.

## Stripe

La operación existente guarda `free_until` calculado en servidor. Checkout usa `billing_cycle_anchor` y `proration_behavior: none`: guarda el medio de pago y no factura el tramo restante. Esto admite menos de 48 horas, a diferencia del parámetro `trial_end` de Checkout. No se crea una factura de importe cero. Al completarse, la sesión indica `no_payment_required`; la suscripción sigue como prueba en gymindex hasta el final del tramo gratuito. Solo la conciliación autenticada confirma el estado. La URL de retorno no concede permisos.

Se conserva el cuerpo de la petición y la clave de idempotencia. Al cambiar mensual/anual o sedes, se confirma la caducidad de la sesión anterior. Una sesión completada no se sustituye. Si una petición antigua sin respuesta tiene el inicio de cobro en el pasado, se intenta primero recuperar con la misma clave; solo ante rechazo de validación y ausencia comprobada de una sesión asociada se retira la operación. Stripe puede omitir `param` en ese error; se admite también el mensaje exacto verificado en Sandbox, sin tratar otros errores como autorizaciones para reemplazar una operación.

Fuente oficial consultada: https://docs.stripe.com/payments/checkout/billing-cycle?payment-ui=stripe-hosted. Stripe 23.0.0, API 2026-09-30.endive. No hay actualización de dependencias.

## Avisos y eliminación

El ejecutor existente de facturación revisa como máximo 25 pruebas por pasada. Encola un aviso por propietario y etapa: dos días antes del fin de prueba, al terminar, siete días antes del borrado y tres días antes. Una pasada tardía envía la etapa pertinente, sin acumular todos los avisos atrasados. La cola de correo conserva sus límites, reintentos y separación entre entornos. Antes de enviar se comprueba que el destinatario sigue siendo propietario y que no se ha contratado.

La migración 61 comprueba el aviso final mediante su clave de deduplicación, vinculada al equipo, al propietario y a la fecha exacta. El envío limpia el contenido del mensaje; conservarlo no es necesario para acreditar esta comprobación. La regresión ejecuta la finalización real de la cola, verifica esa limpieza y rechaza avisos demasiado recientes o correspondientes a otra fecha.

Al llegar la fecha, se exige un aviso final enviado al menos tres días antes y un destinatario sin supresión. Si falla, se suspende el borrado para revisión y se muestra la suspensión, sin fingir entrega. La lectura de correo no puede acreditarse. Una operación de Stripe, conexión de cobros, contrato deportivo, asiento económico o consentimiento firmado también detiene la eliminación automática. Esos casos requieren revisar obligaciones y relaciones externas; no se cancelan cuotas de alumnos ni se borran pruebas económicas por perder la suscripción a gymindex.

Para una prueba sin esas excepciones, primero se cierran nuevas operaciones y se vencen sus archivos. La limpieza de almacenamiento existente debe confirmar cada eliminación antes de retirar sus metadatos. Un fallo conserva el trabajo pendiente. Después se elimina la información operativa de esa organización en una transacción, con orden explícito y sin cascadas generales. Una dependencia inesperada provoca fallo y revisión. Se conserva el usuario de acceso, que podría pertenecer a otros equipos. Las copias de seguridad tienen su ciclo separado; el borrado operativo no promete purgarlas inmediatamente. Una restauración debe reaplicar las eliminaciones correspondientes antes de reabrir acceso.

La revisión de conservación se ejecuta después de conciliar pagos. Sus fallos no impiden procesar primero eventos de Stripe o Square. Los bloqueos se reflejan en la métrica de facturación con `trial_retention_requires_review`; las filas de `trial_retention` concretan el motivo. No se resuelven alterando manualmente fechas de cuentas reales.

## Exportación

Configuración ofrece alumnos en CSV y registros de todas las sedes en JSON, también con la prueba caducada. Solo el propietario puede solicitarlo. Cada página vuelve a comprobar sesión y pertenencia. Selección explícita de tablas y columnas, 500 filas por página, orden por clave primaria; excluye credenciales, tokens, cola de correo y claves de almacenamiento. El cliente solo genera la descarga si todas las páginas han terminado. Un corte permite repetir sin entregar una copia parcial como completa. La exportación registra una acción y limita los inicios a cinco por hora y propietario.

El JSON incluye fichas, horarios, clases, asistencias, cuotas, pagos, incidencias, inventario, políticas y registros de consentimiento. No incluye fotos ni adjuntos binarios, y la interfaz lo indica. Los datos se leen en páginas; en una cuenta activa puede haber cambios concurrentes entre ellas. Para una copia coherente de actividad en curso, evitar modificaciones durante la descarga. La exportación de una prueba caducada tiene las escrituras ordinarias bloqueadas.

## Verificación reproducible

`node --experimental-strip-types --test tests/db/trial-lifecycle.test.ts tests/saas-trial.test.ts`: límites, aislamiento, 501 alumnos, avisos sin duplicados, cancelación de avisos al contratar, bloqueo por operaciones externas, espera de almacenamiento y borrado idempotente. Tiempos, envíos y confirmaciones de archivos de estas pruebas son artificiales.

`node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test saas-billing.spec.ts --config=.local/review.playwright.config.ts --project=review-private --reporter=line`: Auth y base locales, CSV y JSON reales, fallo de red y recuperación, retorno sin permisos concedidos por URL y reintentos de Checkout con transporte simulado. La configuración local ignorada mantiene las pruebas separadas de gymindex.app.

Las pruebas externas y la publicación efectiva se registran en HANDOFF_LATEST y PROJECT_STATUS. Estas instrucciones no acreditan por sí solas un envío, cobro o borrado alojado.

La verificación externa de conservación y eliminación en R2, las ventanas de escritura y el comando reproducible se describen en R2_RETENTION.md. La migración 57 conserva el destino antes de escribir y evita confirmar una eliminación mientras la reserva aún admite nuevas subidas.
