# Estado vigente de gymindex

18 de octubre de 2026: staging accesible, Square España e Irlanda conectados. Recorrido nuevo completo con cuota ficticia pagada, código de correo entregado, cambio de tarjeta y baja al final del período. Una suscripción y un pago conservados. Justificante entregado y conciliación automática sin errores. Las incidencias técnicas de pruebas antiguas están resueltas con evidencia y auditoría, detalladas en PAYMENT_STAGING.md.

Entrega: V5, operación e importación inicial de fichas. Código verificado 5f057edff6ffe65b09964c5692378cc84cfc0dc1, staging Ready dpl_7MWjVD8r1JZfWPap9SkLBigFA5bS y gymindex.app Ready dpl_FgNp6E7d2uXFSHUgk5neqkep3FDr. 55 migraciones en staging y 54 en la base principal. Los cobros en gymindex.app siguen desactivados. Esta es la matriz vigente; historial en HANDOFF_LATEST.md y STATUS_HISTORY.md.

| Área | Implementado y pruebas locales nuevas | Sandbox externo | Publicado | Pendiente para operación comercial |
| --- | --- | --- | --- | --- |
| Acceso, sedes, clases y asistencia | Conservados. Auth local y navegación de incidencias verificados en V5 | No aplica | gymindex.app, ES/EN/PT y PWA existentes | Teléfonos físicos y piloto supervisado |
| Incidencias | Migración 52. Total, páginas, filtros, RLS, contacto separado y actualización por cambios. Prueba de 45 registros aprobada | No requiere proveedor | Publicado db7b5fe, Vercel Ready | Ninguna condición comercial nueva |
| Archivos y colas | Migración 53. Lotes, reservas, reintentos por objeto, métricas y panel MFA. Prueba de 205 archivos con fallo y recuperación aprobada | No se ha provocado un fallo en R2 | Publicado db7b5fe; archivos programados cada cinco minutos | Vigilar carga, capacidad y fallos reales |
| Stripe SaaS | Código conservado, regresiones locales y política de impago probadas | Mensual y anual verificados de nuevo en staging, incluidos avisos y conciliación automática | Contratación en gymindex.app desactivada | Repetir retorno automático normal de Stripe; verificación y autorización live posteriores del titular |
| Square deportivo | Prevalidación atómica y clasificación auditada de eventos externos; contratos, deuda y bajas conservados | Pago con SDK/3DS, cambio de tarjeta, baja pagada y correo real en un único recorrido. Una suscripción y un pago. Cola sin errores | Cobros en gymindex.app desactivados | Aplicar migración 55 en principal antes de cualquier habilitación futura; validación y autorización live posteriores |
| Correo | Aislamiento de eventos por entorno, plantillas y firmas conservados | Seis mensajes entregados en total. Código y justificante nuevos usados en la prueba pagada; justificante enviado por cron | Staging comprobado, correo principal conserva restricciones | Registro público de staging cerrado; no acredita lectura en Gmail |
| Biometría | Consentimiento, retención y controles conservados | Motor real pendiente | Desactivada | Proveedor, revisión de documentación y piloto autorizado |
| Recuperación y CI | CI 39080862576 aprobada sobre 5f057ed: 46 unitarias, 52 PostgreSQL, tipos, lint, compilación y exportación | No aplica | No se ha restaurado la base alojada | Ensayo completo de Auth, Vault, cron y almacenamiento |
| Importación de alumnos | CSV con revisión, validación, confirmación e idempotencia. Migración 54 | No necesita proveedor | Publicado 25a3578 con migración 54 | Saldos, cobertura histórica y validación de un formato de origen real anonimizado |

## Evidencia nueva

Node 24.19.0. Código actual: 46 pruebas unitarias, 52 PostgreSQL/PGlite y CI 39080862576 aprobada sobre 5f057ed, incluidos tipos, lint, compilación y exportación. Nuevo recorrido pagado con SDK/3DS, correo real, cambio de tarjeta y baja programada; Playwright CLI en ES/EN/PT a tamaños móviles. Pruebas negativas sin verificación y repetición sin cobro adicional aprobadas. Tras publicar: ES/EN/PT HTTP 200, www 308, privado no-store, cron anónimo 401, pagador inválido 400 y trece scripts sin coincidencias de credenciales privadas. Cola de staging sin errores y seis mensajes entregados. HANDOFF_LATEST y PAYMENT_STAGING separan esta evidencia externa de las pruebas locales con dobles y documentan los límites.

Evidencia anterior conservada: tres recorridos de importación con Auth local en escritorio, iPhone y Android emulados, incluida repetición concurrente. Lote de 250 alumnos probado también en Supabase local, sin duplicados. La restauración aislada y el recorrido de plataforma con MFA pertenecen a la entrega A. No se repitieron en este encargo.

Tras publicar, los programadores alojados de correo, conciliación y archivos se ejecutaron a las 20:20, 20:22 y 20:23 UTC, respectivamente. Los tres tienen frecuencia de cinco minutos; el generador de horarios conserva su frecuencia horaria. La conciliación terminó sin error y registró su métrica en la aplicación. Las doce respuestas de pg_net de la última hora eran HTTP 200. Correo y archivos no emitieron nuevas peticiones al no haber trabajo elegible. El PC no es su ejecutor, pero no se ha realizado un ensayo apagándolo. Los pagos en gymindex.app siguen desactivados. Staging tiene ahora webhooks permanentes y conciliación automática verificada con cobros ficticios, como se describe al inicio.

## Decisiones y bloqueos

- Se conservan precios, bancos y cuentas de pago. Nuevas credenciales Resend de staging autorizadas expresamente, con dominio y destinatarios restringidos. Stripe live y Square live desactivados; Aimos fuera de alcance.
- No se introduce gracia SaaS arbitraria. Propuesta y capacidades actuales en SAAS_DELINQUENCY.md.
- Staging autorizado. Barreras de compilación y ejecución restringidas al nuevo proyecto, dominio, base e identidades Sandbox. Proveedores de gymindex.app conservados como desactivados. Stripe y Square España e Irlanda tienen pruebas externas alojadas. Correo limitado a dos destinatarios autorizados. Incidencias de fixtures resueltas y límites restantes en PAYMENT_STAGING.md.
- No se necesita una credencial nueva para importar fichas. Para finalizar staging faltan los pasos concretos de PAYMENT_STAGING.md. La autorización de sus recursos ya está concedida.
- Etapa B iniciada con fichas de alumnos. El resto está en STAGE_B_PLAN.md: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas permanecen pendientes.

Guía reproducible y recuperación: OPERATIONS_V5.md. Resultado exacto y límites de aceptación: HANDOFF_LATEST.md.
