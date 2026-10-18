# Estado vigente de gymindex

18/10/2026. Contratación SaaS publicada y habilitada en gymindex.app con Stripe real de gymindex. Primera sede: 49 EUR totales al mes o 490 EUR al año; adicional: 29/290. Sin Stripe Tax ni recargos, por decisión del titular. Siete días sin tarjeta y contratación con los días gratuitos restantes. No se ha ejecutado ninguna compra real de prueba.

Código publicado: 7d2f9dde19b208dcf2e23c4edb8ca490016e9c58. Principal Ready dpl_8e76suk1TyC3UiFgjix7gWDAhxHW, con gymindex.app y www; staging Ready dpl_73NavGSmsTPV2wR3utAXczxZg6YH. CI 39136555033 aprobada sobre ese código: 58 pruebas unitarias, 59 PostgreSQL, tipos, lint, compilación y exportación. Los commits posteriores de documentación no modifican el código desplegado.

Migraciones 58 y 59 en principal, staging y local, con copias previas y siete tablas de negocio conservadas. Principal tiene política SaaS live limitada a su cuenta y contratación habilitada. Cuotas de alumnos y biometría siguen desactivadas. La política de borrado de academias de prueba permanece desactivada hasta comprobar la primera contratación real; no se han inscrito cuentas retroactivamente.

## Verificación de esta entrega

- Sandbox externo: Checkout sin importe inicial durante la prueba y otro Checkout con factura pagada de 49 EUR. Retorno, asociación al equipo correcto, reintentos sin duplicación y cancelación conservando el período. Portal usado en navegador; la baja de la cuota pagada se ejecutó mediante API Sandbox.
- Cuatro correos de suscripción entregados al destinatario autorizado, confirmados mediante eventos firmados de Resend. soporte@gymindex.app reenvía al buzón del titular, que confirmó la recepción. El reenvío no configura un buzón de salida para responder manualmente como soporte.
- Se corrigió account.updated de la cuenta propia de Stripe y se reprocesaron dieciséis eventos sin incidencias. Backlog de cobros de staging vacío. Se cancelaron 400 correos ficticios antiguos de principal preservando sus registros; .test ya no consume capacidad de envío externo.
- Cinco recorridos locales con Supabase Auth y navegador aprobados. Stripe está simulado en esas pruebas locales. No se confunden con los dos Checkouts externos Sandbox.
- Principal: ES/EN/PT HTTP 200; acceso privado sin sesión redirige al login y mantiene no-store. Redirección comprobada en Chrome. Procesos de correo y cobros HTTP 200, sin fallos ni pendientes; solicitudes anónimas 401. Webhook sin firma 400; evento sintético firmado de tipo ignorado 200. Esta última prueba valida configuración y firma, no acredita entrega externa live.
- Doce comprobaciones legales en cada entorno, ES/EN/PT a 390 y 1440 px, sin desbordamiento. Once scripts públicos de principal comprobados sin coincidencias con las credenciales privadas configuradas.

El panel Stripe muestra cobros y transferencias activos. La API omite requirements; el auditor lo declara no disponible. Falta la primera compra real autorizada, su aviso externo, factura, correo y transferencia bancaria. Reembolsos y disputas SaaS requieren revisión operativa. Detalle y comandos en HANDOFF_LATEST.md y STRIPE_LIVE_LAUNCH.md.

## Módulos conservados y límites

| Área | Evidencia conservada | Estado publicado y pendiente |
| --- | --- | --- |
| Acceso, sedes, clases y asistencia | Auth local, navegación V5, ES/EN/PT y PWA | Publicados; teléfonos físicos y piloto supervisado pendientes |
| Incidencias | Migración 52, filtros, paginación, RLS y prueba de 45 registros | Publicadas; sin nueva condición comercial |
| Archivos y colas | Migraciones 53 y 57, diez comprobaciones R2 y dos recorridos locales. Subida y limpieza automática con archivos ficticios comprobadas en gymindex.app | Limpieza activa; sin barrido de objetos históricos sin metadatos |
| Stripe SaaS | Primera renovación mensual y anual en Sandbox con Test Clocks, además de los dos Checkouts de esta entrega | Contratación real habilitada; compra real y transferencia no verificadas |
| Square deportivo | SDK/3DS, tarjeta, baja, correo, renovación de credenciales, devoluciones y disputas ES/IE comprobados anteriormente en staging | Solo Sandbox; sin repetición de esos recorridos en esta entrega ni autorización live |
| Correo | Avisos con logo, deduplicación, validación del propietario y entrega firmada | Principal comercial habilitado; staging mantiene destinatarios restringidos |
| Prueba y conservación | Exportación, avisos y borrado condicionado; PostgreSQL aislado con R2 real | Política de eliminación solo en staging; principal espera contratación real comprobada |
| Biometría | Consentimientos y controles de retención conservados | Desactivada; motor, revisión documental y piloto pendientes |
| Recuperación | Copias antes de migrar; restauración aislada y MFA verificados en V5 | Restauración completa de Auth, Vault, cron y almacenamiento pendiente |
| Importación | CSV con revisión, errores, idempotencia y lote de 250 fichas; escritorio y móviles emulados | Fichas publicadas; saldos, cobertura histórica y formato real anonimizado pendientes |

Los programadores de correo, cobros y archivos están alojados; no dependen del PC. Su ejecución automática fue verificada en entregas anteriores y la limpieza R2 se comprobó en principal. No se realizó un ensayo apagando el PC ni una espera natural de 21 días. Las pruebas históricas y sus límites permanecen en HANDOFF_LATEST.md, PAYMENT_STAGING.md, TRIAL_LIFECYCLE.md y R2_RETENTION.md.

## Decisiones y siguientes pasos

- El titular gestiona sus impuestos y facturas por separado. Los datos comerciales autorizados están en variables privadas; no se guardan en Git. Aimos permanece fuera de alcance.
- Acordar importe y pagador antes de una compra real de prueba. El titular introduce su tarjeta y completa la autenticación bancaria. No se ha autorizado ese cargo.
- Tras comprobar la contratación real, revisar la activación de conservación y borrado para nuevas pruebas. No realizar eliminación retroactiva ni ampliar alcance sin autorización.
- Square real y biometría tienen validaciones independientes. Las credenciales de staging y sus datos ficticios no habilitan ninguna de ellas en principal.
- Etapa B pendiente: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas, según STAGE_B_PLAN.md. R2 de staging, teléfonos físicos y recuperación completa conservan sus límites documentados.

Guía reproducible y recuperación: OPERATIONS_V5.md. Arranque local y evidencia detallada: HANDOFF_LATEST.md.
