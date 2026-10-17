# Estado vigente de gymindex

18 de octubre de 2026: staging separado accesible desde el DNS y navegador normales. Square España e Irlanda conectados; Irlanda tiene un cobro mensual externo de 12 EUR, conciliación automática y cobertura comprobadas. Resend de staging entrega código, invitación y justificante; aceptación y permisos de instructor verificados. La cola de correo funciona automáticamente. La conciliación conserva incidencias de pruebas identificadas, detalladas en PAYMENT_STAGING.md.

Entrega: V5, operación e importación inicial de fichas. Código publicado d6713bee9a5738142cd1e212e3ac12b02f96f742. Vercel Ready, producción dpl_wPcMLTjJ8TmG4MpEYG6YaDzrL9Zg y staging dpl_ES1QRMWP6EvKP2XntFwhn6YB8YpU. 54 migraciones conservadas. Los cobros en gymindex.app siguen desactivados. Esta es la matriz vigente; historial en HANDOFF_LATEST.md y STATUS_HISTORY.md.

| Área | Implementado y pruebas locales nuevas | Sandbox externo | Publicado | Pendiente para operación comercial |
| --- | --- | --- | --- | --- |
| Acceso, sedes, clases y asistencia | Conservados. Auth local y navegación de incidencias verificados en V5 | No aplica | gymindex.app, ES/EN/PT y PWA existentes | Teléfonos físicos y piloto supervisado |
| Incidencias | Migración 52. Total, páginas, filtros, RLS, contacto separado y actualización por cambios. Prueba de 45 registros aprobada | No requiere proveedor | Publicado db7b5fe, Vercel Ready | Ninguna condición comercial nueva |
| Archivos y colas | Migración 53. Lotes, reservas, reintentos por objeto, métricas y panel MFA. Prueba de 205 archivos con fallo y recuperación aprobada | No se ha provocado un fallo en R2 | Publicado db7b5fe; archivos programados cada cinco minutos | Vigilar carga, capacidad y fallos reales |
| Stripe SaaS | Código conservado, regresiones locales y política de impago probadas | Mensual y anual verificados de nuevo en staging, incluidos avisos y conciliación automática | Contratación en gymindex.app desactivada | Repetir retorno automático normal de Stripe; verificación y autorización live posteriores del titular |
| Square deportivo | Contratos, QR, cobertura, deuda y bajas conservados | España e Irlanda verificadas en staging. Irlanda: OAuth y retorno normal, mensualidad con nonce Sandbox, avisos firmados y cobertura | Cobros en gymindex.app desactivados | Tratar incidencias de fixtures; repetir tarjeta y baja con pago y correo en un solo recorrido; autorización live posterior |
| Correo | Aislamiento de eventos por entorno, plantillas corregidas y pruebas de firmas | Cuatro mensajes entregados; código final usado en navegador normal, invitación aceptada y baja comunicada | Código final en ambos proyectos; cron de staging envió dos mensajes sin errores | Cambio de tarjeta y baja pagada con correo en el mismo recorrido; registro público de staging cerrado |
| Biometría | Consentimiento, retención y controles conservados | Motor real pendiente | Desactivada | Proveedor, revisión de documentación y piloto autorizado |
| Recuperación y CI | Dump/restore sintético PostgreSQL, RLS y cuarentena de colas aprobados. CI real de GitHub 39079841792 aprobada sobre d6713be, con pruebas, tipos, lint, compilación y exportación | No aplica | No se ha restaurado la base alojada | Ensayo completo de Auth, Vault, cron y almacenamiento |
| Importación de alumnos | CSV con revisión, validación, confirmación e idempotencia. Migración 54 | No necesita proveedor | Publicado 25a3578 con migración 54 | Saldos, cobertura histórica y validación de un formato de origen real anonimizado |

## Evidencia nueva

Node 24.19.0. Código actual: 43 pruebas unitarias aprobadas y CI 39079841792 aprobada sobre d6713be, incluida la suite PostgreSQL/PGlite completa, tipos, lint, compilación y exportación. Seis pruebas de base dirigidas a correo/invitaciones también aprobadas. V5 B anterior tenía 38 unitarias y las mismas 52 PostgreSQL/PGlite. Tres recorridos nuevos de importación con Auth local en escritorio, iPhone y Android emulados, incluida repetición concurrente. Lote de 250 alumnos probado también en Supabase local; repetición sin altas adicionales. La restauración aislada y el recorrido de plataforma con MFA son evidencias de la entrega A anterior. Código 25a3578 publicado con 54 migraciones. Ver HANDOFF para comandos y límites. La firma de webhooks y conciliación de esas suites son pruebas locales con dobles. Las nuevas pruebas externas de staging se detallan por separado en HANDOFF_LATEST y PAYMENT_STAGING.

Tras publicar, los programadores alojados de correo, conciliación y archivos se ejecutaron a las 20:20, 20:22 y 20:23 UTC, respectivamente. Los tres tienen frecuencia de cinco minutos; el generador de horarios conserva su frecuencia horaria. La conciliación terminó sin error y registró su métrica en la aplicación. Las doce respuestas de pg_net de la última hora eran HTTP 200. Correo y archivos no emitieron nuevas peticiones al no haber trabajo elegible. El PC no es su ejecutor, pero no se ha realizado un ensayo apagándolo. Los pagos en gymindex.app siguen desactivados. Staging tiene ahora webhooks permanentes y conciliación automática verificada con cobros ficticios, como se describe al inicio.

## Decisiones y bloqueos

- Se conservan precios, bancos y cuentas de pago. Nuevas credenciales Resend de staging autorizadas expresamente, con dominio y destinatarios restringidos. Stripe live y Square live desactivados; Aimos fuera de alcance.
- No se introduce gracia SaaS arbitraria. Propuesta y capacidades actuales en SAAS_DELINQUENCY.md.
- Staging autorizado. Barreras de compilación y ejecución restringidas al nuevo proyecto, dominio, base e identidades Sandbox. Proveedores de gymindex.app conservados como desactivados. Stripe y Square España e Irlanda tienen pruebas externas alojadas. Correo limitado a dos destinatarios autorizados. Incidencias de fixtures y límites pendientes en PAYMENT_STAGING.md.
- No se necesita una credencial nueva para importar fichas. Para finalizar staging faltan los pasos concretos de PAYMENT_STAGING.md. La autorización de sus recursos ya está concedida.
- Etapa B iniciada con fichas de alumnos. El resto está en STAGE_B_PLAN.md: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas permanecen pendientes.

Guía reproducible y recuperación: OPERATIONS_V5.md. Resultado exacto y límites de aceptación: HANDOFF_LATEST.md.
