# V3. Cobros de alumnos, bajas y control de asistencia

## 1. Encargo y contexto

Ampliación propuesta sobre el proyecto existente; no es código ya implementado. El propietario relata que en Cork ocho alumnos dejaron de pagar cuotas de 120 EUR durante tres o cuatro meses. Son 2.880–3.840 EUR sin cobrar según esas cifras; no se ha verificado la causa ni si todo ese importe era jurídicamente exigible.

Objetivo: que ninguna mensualidad vencida, baja o asistencia sin cobertura pase inadvertida. No prometer cobro garantizado, disponibilidad total ni cancelación imposible.

Conservar el producto, diseño, ES/EN/PT, equipo/sedes, PWA, precios del SaaS y los avances existentes. No reintroducir preguntas de onboarding que la última versión eliminó sin justificar su utilidad. No confundir la baja del gimnasio con la cancelación de la suscripción SaaS de su propietario.

## 2. Cuatro conceptos diferentes

Separar en el modelo y en la lógica:
- Ficha del alumno: datos, disciplinas, condición administrativa y vínculo con el pagador.
- Contrato y renovación: plan, condiciones aceptadas/versionadas, duración, periodicidad, fechas de inicio y baja.
- Dinero: obligación por período, vencimiento, intento de pago, pago confirmado, imputación, devolución, disputa y ajustes.
- Derecho a participar: acceso por sede, disciplina y fecha, calculado con reglas y excepciones auditadas.

`student.active`, `subscription.status=active`, «tarjeta guardada» o «última factura pagada» no significan «todo al corriente». Una autorización de cobro tampoco es un pago ni una liquidación bancaria.

No vincular acceso a que el proveedor haya transferido ya los fondos al banco: usar confirmación del pago adecuada al método, no payout.

## 3. Baja comunicada y administración

Diseñar «Comunicar baja / gestionar renovación», con acceso web claro, identidad verificada, resguardo y fecha/hora de recepción. No convertirlo en una petición que solo surta efecto si el administrador quiere aceptarla. Respetar los derechos y condiciones válidas del contrato; validar las políticas de España e Irlanda antes de producción. Los plazos de revisión interna son objetivos operativos, no condiciones para ejercer derechos.

Al recibir una comunicación:
1. Guardar el aviso original y la versión del contrato; calcular o revisar fecha efectiva.
2. Generar notificación persistente para la sede y sus responsables, y confirmación al alumno/pagador autorizado.
3. Mostrar «Baja programada» y el último día cubierto, sin borrar historial ni cortar anticipadamente el período ya pagado.
4. Sincronizar el proveedor y verificar que no siga cobrando después de la fecha que corresponde.
5. Si hay incidencia de sincronización, mantener la comunicación válida y escalar el problema; no seguir cobrando por silencio del administrador.

El cliente no puede modificar importes, fechas o su propio saldo a voluntad. Sí debe disponer de un canal real de baja o retirada de autorización. Motivo opcional, nunca interrogatorio obligatorio. Si tiene deuda anterior, conservarla separadamente solo cuando sea exigible; no condiciona indefinidamente la baja. Distinguir desistimiento, baja al final de período, fin anticipado y pausa.

Registrar cualquier cancelación desde el propio proveedor o panel externo. No reactivar ni crear otra suscripción para eludir una cancelación o retirada de consentimiento. No asumir que Square permite suprimir todos sus enlaces externos.

## 4. Alta y tarjeta: QR de pago, no formulario de administración

Flujo principal:
1. Felipe abre Nuevo alumno y selecciona sede, disciplina y plan. No necesita entrar en Sign up como alumno.
2. Distingue mensualidad automática, mes suelto y matrícula. Identifica al pagador si no es el alumno.
3. Muestra un QR individual o copia/envía un enlace correspondiente a ESA oferta y alumno.
4. El pagador ve academia, importe, periodicidad, cobro inicial, siguiente cobro y condiciones, y facilita la tarjeta al proveedor.
5. Tras confirmación fiable, se imputan los importes al período correcto y se habilita el acceso previsto.

El alumno no necesita crear una contraseña para pagar. El enlace no da acceso a datos de otros alumnos ni al panel administrativo. Utilizar tokens opacos, limitados a su finalidad y con caducidad/revocación. No exponer datos privados en el QR, logs, referers o páginas públicas. Reemitir enlaces expirados sin crear otra obligación ni duplicar la suscripción.

La ruta de retorno del pago es externa, segura y de información mínima, no /app/o/... para personal de academia. La pantalla «correcto» no activa acceso por sí sola; consulta resultado del servidor y admite pendiente/sin confirmar.

Tarjeta y CVC nunca pasan por Supabase ni por logs de GymIndex. Componentes tokenizados o checkout alojado del proveedor. Usar autorización explícita para recurrencia y para guardar tarjeta. Separar esta autorización de marketing y biometría. Cambiar tarjeta o datos contractuales exige acreditar al pagador; el mero QR de pago no autoriza cambios de identidad.

No obligar a escanear un QR ni pagar de nuevo cada mes si existe una suscripción válida. No ofrecer Apple Pay/Google Pay como solución recurrente hasta verificar que ese flujo concreto lo soporta.

## 5. Cobertura, saldos y estados

Añadir la representación necesaria, mediante migraciones aditivas, de períodos de servicio e imputaciones. Nombres ilustrativos, no orden de crear todas estas tablas literalmente:
- renewal/cancellation requested_at, effective_at, renews, provider_status, last_synced_at.
- service_period_start/end, due_at, amount_due, paid/refunded/disputed amounts.
- access_decision: allowed, grace, review, blocked con reason y valid_until.
- excepciones: actor, permiso, razón, alcance y expiración.

La cobertura debe respetar huecos entre períodos. `max(fecha_pagada)` no basta. Un pago tardío de septiembre en diciembre no da automáticamente un mes nuevo. Debe haber reglas explícitas para pagos parciales, créditos, becas y planes sin coste.

No igualar todas las situaciones a «pendiente»: distinguir vencido real, en procesamiento, acción del titular requerida, cancelación futura, pago fallido, datos desactualizados y ausencia de plan.

Si el proveedor deja de generar facturas porque canceló la suscripción, detectar el cambio y el fin de cobertura. No seguir creando deudas ficticias después de una baja válida. Una cuota esperada cuyo estado no se consigue verificar genera una incidencia, no una afirmación inventada de impago.

Fechas coherentes con Europe/Madrid y Europe/Dublin, DST y fines de mes. La fecha de vencimiento no sustituye al período que compra el alumno. Política de tolerancia configurable, explícita y validada; no fijar días como obligación legal universal.

## 6. Inicio útil para Felipe

Dar prioridad a «Requiere atención», filtrable por sede, con:
- Mensualidades vencidas y antigüedad.
- Bajas comunicadas/programadas o detectadas externamente.
- Tarjetas que requieren acción y cobros fallidos.
- Alumnos que han asistido sin cobertura o sin plan.
- Desajustes de sincronización, cola detenida o conexión de pagos revocada.

Cada incidencia ofrece la siguiente acción: abrir ficha, reenviar enlace, actualizar tarjeta, registrar pago realmente recibido, autorizar excepción, registrar contacto o resolver causa. «Leído» no equivale a «resuelto». Deduplicar notificaciones y escalar solo lo necesario.

Los detalles de deuda se muestran a quien tiene permiso de finanzas. El instructor puede ver solo «Al corriente», «Revisar en recepción», «No autorizado», «Baja programada» y fecha pertinente. No publicar listas de deudores ni información económica en pantallas compartidas con alumnos.

Conservar el histórico contable en una sección secundaria; no sustituirlo por métricas decorativas. Panel legible en teléfono, acciones grandes, sin scroll horizontal para lo esencial, icono más texto en estados, focus/teclado y prefers-reduced-motion. No añadir múltiples clics a pasar lista por una animación.

## 7. Asistencias y acceso

No borrar ni impedir registrar un hecho real porque alguien deba dinero. Guardar presencia observada por separado de autorización de acceso. Si ya entrenó, registrar su asistencia y la incidencia. Si el objetivo es prevenir entrada, comprobar ANTES de clase, no solo con la foto del final.

Usar la misma función de decisión para lista manual, futuro QR de asistencia y coincidencias faciales confirmadas. Una coincidencia facial dudosa no genera una acusación o bloqueo automático.

QR de asistencia y QR de pago son propósitos distintos. Para el piloto, priorizar pago individual y lista manual con estado; no exigir un control de tornos ni un segundo QR si Felipe no lo necesita. Si se incorpora carné QR, debe identificar, no certificar «pagado» dentro de un token inmutable: el servidor calcula el estado actual. Las capturas de QR pueden compartirse; no prometer seguridad biométrica.

Si se permite entrenar excepcionalmente, pedir una confirmación al empleado autorizado y registrar motivo/expiración. No poner «pagado» por una promesa de pago. Una incidencia técnica usa estado de revisión, no moroso por defecto. El funcionamiento sin conexión es limitado en esta PWA: no habilitar silenciosamente caché de datos sensibles para resolverlo.

## 8. Proveedor y alcance

Square es candidato prioritario para los alumnos de Felipe porque informa de que ya lo utiliza. Confirmar proveedor, cuenta titular, país, acceso OAuth y suscripciones/tarjetas existentes. Mantener Stripe para cobrar el SaaS si sigue siendo la decisión del propietario. No eliminar el código Stripe existente ni implementar tres proveedores completos por anticipación.

Primera prueba Square de extremo a extremo: alta y enlace, pago confirmado, fallo, cancelación desde fuera, devolución, actualización de tarjeta y reflejo en GymIndex. Verificar efectos de correos/enlaces del proveedor. Documentar lo que no pueda probarse en sandbox y las diferencias de país. No usar endpoints de prueba inventados para provocar eventos ni afirmar que un mock ha probado un banco real.

Usar IDs externos con proveedor, entorno y entidad/merchant, nunca IDs sin ámbito. No deduplicar clientes solo por nombre o email. Comprobar permisos OAuth, rotación/renovación segura de tokens y revocación de conexión. Cuentas bancarias y tarjetas existentes no se migran por suposición.

El estado de suscripción SaaS del gimnasio no debe alterar de forma errónea las deudas de sus alumnos. Una suspensión del SaaS no puede eliminar los canales de baja/pago/consulta legalmente necesarios.

## 9. Fiabilidad y recuperación

Reutilizar provider_events/outbox donde encaje. Webhook: verificar firma, validar entidad y entorno, persistir de forma duradera y responder pronto. No dar por atendido un evento que solo se recibió en memoria. Deduplicación por evento y por movimiento financiero, control de concurrencia y orden/versiones, reintentos con límite y cola de fallos revisable.

Desplegar un ejecutor real con heartbeat, métricas y alertas. No basta con scripts/work-stripe.mjs ni con dejar un terminal del desarrollador abierto. No añadir una VPS o nuevas colas si los recursos actuales resuelven el volumen.

Añadir conciliación periódica limitada por cuotas: comparar estado actual de suscripciones, facturas, pagos, devoluciones/disputas y cobertura con la pasarela. Detectar cambios aun sin webhook. Alarmar por último éxito demasiado antiguo o trabajos agotados, no solo por excepciones HTTP.

Square documenta reintentos de notificaciones durante hasta 24 horas, sin garantía de orden. No depender de recibir para siempre cada evento. Medir latencia y definir objetivo operativo, sin prometer inmediatez absoluta.

Avisos: panel persistente + correo transaccional a los responsables autorizados, usando Resend/outbox existentes. La PWA actual no tiene push con la app cerrada; no afirmar que vibra o notifica en segundo plano si no se implementó y autorizó. Reintentos y rebotes de email tampoco sustituyen una bandeja visible. Agrupar resúmenes y respetar límites.

## 10. Pruebas de aceptación imprescindibles

1. Primer pago confirmado concede exactamente el período previsto; redirect falso no concede nada.
2. Tarjeta vinculada sin pago no crea cobertura salvo prueba/beca explícita.
3. Baja programada avisa al personal y respeta la fecha final sin cobrar otro período indebidamente.
4. Baja externa Square/Stripe se refleja aunque nadie pulse nada en GymIndex.
5. Comunicación de baja no desaparece ni pierde su fecha porque el administrador no abra el panel.
6. Un fallo de tarjeta crea aviso antes de que pase otro período y no borra el historial.
7. Tres meses pendientes y último pagado: se conservan importes y períodos correctos; el estado no pasa a «todo al día».
8. Ocho alumnos sintéticos a 120 EUR durante cuatro períodos: mostrar 3.840 EUR solo cuando existan ocho contratos y obligaciones válidas por esos períodos. No esperar cuatro meses para avisar.
9. Suscripción cancelada sin nuevas facturas: detectar fin de cobertura sin fabricar deuda posterior.
10. Eventos repetidos, fuera de orden y pago que se confirma mientras se abre otro enlace: no doble cargo ni doble imputación.
11. Sin webhook durante más de 24 horas: la conciliación recupera el resultado correcto con alerta de salud.
12. Job detenido/agotado, OAuth revocado, proveedor inaccesible: estado desactualizado y revisión, no falsa confirmación.
13. Pago en efectivo confirmado, parcial, anulación y devolución: saldos correctos y auditados.
14. Disputa de un cobro antes confirmado: incidente y cobertura/deuda revisadas, no pago intacto silencioso.
15. Instructor sin permiso no ve importes ni modifica deuda, pero ve el aviso operativo; otra sede/empresa no ve registros ajenos.
16. QR reenviado o caducado no permite ver una ficha, editar el precio ni crear otra suscripción; pagador de menor bien vinculado.
17. Alumno sin plan, beca, prueba y permiso extraordinario: estados diferenciados, sin bloquear gratuitamente a quien corresponde.
18. Presencia real de alumno sin cobertura queda registrada junto con la incidencia; revisión facial humana antes de atribuir deuda.
19. Europe/Dublin, Europe/Madrid, DST, febrero y día 31: ventanas y avisos correctos.
20. Pago/cancelación/resolución probados en móvil por Felipe sin instrucciones del desarrollador. Registrar pasos y fricciones, no afirmar aceptación por él sin observarla.

## 11. Orden de trabajo y autorizaciones

Leer el estado real antes de cambiar nada. Empezar por R1–R4 y las pruebas de estados; desarrollar en local con datos sintéticos. Implementar un recorrido completo de sandbox antes de activar producción. Mantener las migraciones previas y crear nuevas incrementales.

No leer ni imprimir claves para la revisión. No contratar, crear cuentas nuevas, rotar claves, cobrar, enviar mensajes a alumnos reales, procesar rostros reales ni modificar Aimos. No hacer push ni deploy: en este repositorio un push puede publicar automáticamente. Solo autorización posterior expresa cambia estos límites.

Si Square está pendiente de credenciales, preparar el adaptador y pruebas contractuales claramente etiquetadas, continuar con control de cuotas y avisos y registrar el bloqueo. Nunca presentar una maqueta como integración real.

Antes de migrar: exportación y respaldo verificados, mapa de alumnos/contratos/cuentas, fecha de corte y un único sistema emitiendo cobros por contrato. La fase en paralelo compara y observa: no cobra dos veces. Preservar solicitudes de baja y autorizaciones vigentes.

## 12. Fuentes externas verificadas el 16/10/2026

Estas referencias fundamentan capacidades y límites de los proveedores y consideraciones legales; el resto es una propuesta de diseño para este proyecto, no un dictamen jurídico.

- España, TRLGDCU art. 62: https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555#a62
- Irlanda, CCPC cancelación de servicios: https://www.ccpc.ie/consumer-advice/consumer-rights/cancelling-a-service-or-contract/
- Irlanda, CCPC pagos periódicos con tarjeta: https://www.ccpc.ie/manage-your-money/day-to-day-finances/current-accounts-and-bank-cards/paying-your-bills
- Square: gestión de planes y enlaces del cliente: https://squareup.com/help/es/es/article/7627-get-started-with-subscriptions-in-dashboard
- Square: facturación, fallos y estado de suscripción: https://developer.squareup.com/docs/subscriptions-api/subscription-billing
- Square: checkout para suscripciones: https://developer.squareup.com/docs/checkout-api/subscription-plan-checkout
- Square: eventos de suscripción: https://developer.squareup.com/reference/square/subscriptions-api/webhooks
- Square: entrega, reintentos y recuperación: https://developer.squareup.com/docs/webhooks/overview
- Square: validación de firma: https://developer.squareup.com/docs/webhooks/step3validate
- Stripe: configuración del portal: https://docs.stripe.com/customer-management/configure-portal
- Stripe: cancelación: https://docs.stripe.com/billing/subscriptions/cancel
- Stripe: webhooks: https://docs.stripe.com/webhooks
