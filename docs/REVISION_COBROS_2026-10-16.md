# Revisión de cobros, bajas y control de asistencia

Fecha: 16 de octubre de 2026.
Base: `gymindex app(1).zip` proporcionado por el propietario.
SHA-256 del ZIP revisado: `d0d0470716d74765fd0b1b77c3babcd34295eb631cac6c57081cf868e9de2211`.

## Alcance y límites

Revisión estática de código, migraciones SQL, pruebas y documentación, y de capturas de la interfaz incluidas en el ZIP. No se han utilizado las credenciales de los archivos locales, contactado con las cuentas del propietario, ejecutado cobros, modificado producción ni comprobado el estado actual de los despliegues.

Se ejecutaron 9 pruebas unitarias existentes en una copia aislada sin `.env`: autenticación/redirects, validación de despliegue, importes, precios y fechas. Resultado: 9 aprobadas, 0 fallidas. Runtime utilizado: Node 22.16.0 con experimental-strip-types. El proyecto declara Node 24; esto NO sustituye la compilación, la suite completa en el runtime requerido, las pruebas de base de datos ni una integración con Square o Stripe.

Comando:
```sh
node --experimental-strip-types --test tests/money.test.ts tests/report-dates.test.ts tests/pricing.test.ts tests/deployment.test.ts tests/auth.test.ts
```

Las ejecuciones anteriores relatadas en PROJECT_STATUS y HANDOFF son evidencia documental del agente que las hizo, no comprobaciones remotas repetidas en esta revisión.

## Lo que se conserva

Ya hay panel privado de equipo y sedes, roles, RLS, alumnos, clases, asistencias, cuotas, pagadores, movimientos y devoluciones, inventario, correo y PWA. Se han separado pagador y alumno, y las entidades de cobro no se confunden con la marca. Hay restricciones, idempotencia y trazabilidad que conviene ampliar, no reemplazar.

## Hallazgos verificables en esta copia

### R1. Se comprueba actividad administrativa, no derecho a entrenar
- `supabase/migrations/202610160001_core.sql:291-304`: `record_attendance` comprueba permisos, clase no cancelada y alumno `active`. No calcula cobertura de cuota, deuda ni autorización excepcional.
- `src/components/private/academy-pages.tsx:83-93`: la lista muestra presencia/ausencia; no el estado de pago o de acceso.
- Interpretación: es posible registrar un alumno activo sin que esta operación avise de su situación económica. No debe resolverse borrando o prohibiendo registrar asistencias reales: añadir una decisión de acceso separada y alertas.

### R2. Una baja futura no queda representada en la ficha de contrato
- `src/modules/billing/stripe-actions.ts:48-50` solicita `cancel_at_period_end: true`.
- `src/lib/payments/reconcile.ts:7-34` interpreta estado del proveedor y última factura; no proyecta ese indicador ni la fecha de baja solicitada.
- `supabase/migrations/202610160004_billing.sql:30-40` no incluye fechas de solicitud/baja/cobertura en student_contracts.
- `supabase/migrations/202610160009_stripe.sql:119-137` escribe `current_period_end` para el SaaS, pero en el contrato del alumno solo actualiza ID de suscripción y estado.
- Consecuencia: falta mostrar una baja programada mientras todavía se conserva una suscripción activa. No equivale a comprobar un fallo en producción: la integración está bloqueada para pruebas.

### R3. Última factura pagada no demuestra ausencia de deuda
- `src/lib/payments/reconcile.ts:7-23` marca active cuando la suscripción está active y la última factura está paid.
- `supabase/migrations/202610160005_balances.sql:1-12` sí calcula saldos por cuota, incluidos pagos y devoluciones. Es una base útil.
- Falta derivar el estado económico del alumno, el período cubierto y la deuda vencida completa. Una factura reciente pagada no puede borrar tres anteriores pendientes ni cubrir meses nuevos por el mero día en que se pagó.

### R4. La interfaz de cobros es un registro, no una bandeja operativa de incidencias
- `src/components/private/billing-page.tsx:19-40` lista cuotas, saldos y formularios manuales.
- La condición visual distingue pendiente/pagado; no prioriza atraso, alumnos sin plan, baja programada, cobro fallido ni asistencia tras vencimiento.
- `src/components/private/academy-pages.tsx:42-50`: el resumen ofrece alumnos, clases y asistencias, sin esas incidencias económicas.
- Mantener el histórico, pero priorizar una sección «Requiere atención» con acciones concretas y ámbito por sede.

### R5. No está implementado Square ni el recorrido externo QR → pago del alumno
- `package.json` y `src/lib/payments/`: integración Stripe, no adaptador Square.
- `src/lib/payments/stripe.ts:3-14`: solo acepta sandbox de desarrollo con identidad de cuenta comprobada.
- `src/modules/billing/stripe-actions.ts:21-23,44-60`: checkout desde administración, pagador sintético y retorno a una ruta privada administrativa.
- El QR que aparece en el código de autenticación es para MFA, no para cobros de alumnos.
- No llamar terminada una integración porque exista el botón o porque el agente simule un webhook.

### R6. La conciliación Stripe aún requiere un ejecutor operativo
- `src/app/api/stripe/webhook/route.ts` recibe eventos y los persiste.
- `scripts/work-stripe.mjs` procesa hasta diez trabajos en una ejecución; la documentación lo describe como proceso manual.
- `src/lib/payments/stripe.ts:14`: conjunto limitado de eventos, sin eventos de disputas.
- Falta un funcionamiento desplegado y monitorizado del worker, recuperación de eventos perdidos, comprobación periódica de estado y alertas de trabajos agotados. El código de un script no demuestra que esté programado ni que se ejecute correctamente.

### R7. Alcance no comercial y funciones todavía no habilitadas
- PROJECT_STATUS y HANDOFF indican staging, pagos externos no verificados y reconocimiento real desactivado.
- Existen fotos y estructura de candidatos/revisión, pero subir una foto no implica reconocimiento funcionando.
- El último alcance documentado mantiene esta entrega local: un push puede iniciar un despliegue. No publicar ni hacer push por defecto.

### R8. El ZIP incluye configuración sensible
Se han observado valores no vacíos en variables sensibles dentro de `.env.local` y `.env.services.local`, correspondientes a Supabase, R2 y correo/cron. También hay artefactos `.local/` y capturas operativas. No se han reproducido sus valores ni verificado su vigencia. `.gitignore` los excluye de Git, pero eso no los excluye de un ZIP manual.

Recomendación: preparar una exportación revisada que incluya código y ejemplos sin secretos; excluir .env reales, .local, .local-data, estados del navegador y configuración temporal. Evaluar con el propietario la rotación de las credenciales compartidas; hacerlo ordenadamente, actualizando consumidores y revocando después las anteriores. No rotar automáticamente desde este encargo.

## Prioridades propuestas

1. Estado de deuda y cobertura por alumno y período, con alta/baja y asistencia independientes.
2. Avisos en panel y clases, excepciones autorizadas y bajas con fecha efectiva.
3. Prueba vertical del proveedor de tarjetas, QR/enlace y conciliación desplegada.
4. Simulación de impagos, devoluciones, cancelaciones externas y fallos de comunicación.
5. Migración supervisada y piloto antes de sustituir el cobro existente.

El fallo de negocio descrito por el propietario no se resuelve impidiendo una baja legítima. Se resuelve haciendo visibles y accionables las cancelaciones, los cobros fallidos y las presencias sin cobertura, incluso cuando no se generó una nueva factura.
