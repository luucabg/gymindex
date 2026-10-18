# Estado vigente de gymindex

18 de octubre de 2026: staging accesible, Square España e Irlanda conectados. Reembolsos parcial y total, disputas abierta, aceptada como pérdida y ganada, renovación automática de las dos conexiones y retorno normal de Stripe comprobados. Cobertura recuperada y aviso cerrado tras ganar la disputa, sin pagos duplicados. Se conserva el recorrido previo de cambio de tarjeta, baja pagada y correo entregado. Cola automática sin errores; evidencia y límites en PAYMENT_STAGING.md.

Entrega: V5, operación e importación inicial de fichas. Código verificado 949fb2d150cbadce42efbe8b42a66d60fde18e19, staging Ready dpl_3F95QaePBNdiFi2x7PPS9snruJCr y gymindex.app Ready dpl_91SKYrB3PtZuXjHyZJZAvLDTDvp9. 55 migraciones en staging y 54 en la base principal. Los cobros en gymindex.app siguen desactivados. Esta es la matriz vigente; historial en HANDOFF_LATEST.md y STATUS_HISTORY.md.

| Área | Implementado y pruebas locales nuevas | Sandbox externo | Publicado | Pendiente para operación comercial |
| --- | --- | --- | --- | --- |
| Acceso, sedes, clases y asistencia | Conservados. Auth local y navegación de incidencias verificados en V5 | No aplica | gymindex.app, ES/EN/PT y PWA existentes | Teléfonos físicos y piloto supervisado |
| Incidencias | Migración 52. Total, páginas, filtros, RLS, contacto separado y actualización por cambios. Prueba de 45 registros aprobada | No requiere proveedor | Publicado db7b5fe, Vercel Ready | Ninguna condición comercial nueva |
| Archivos y colas | Migración 53. Lotes, reservas, reintentos por objeto, métricas y panel MFA. Prueba de 205 archivos con fallo y recuperación aprobada | No se ha provocado un fallo en R2 | Publicado db7b5fe; archivos programados cada cinco minutos | Vigilar carga, capacidad y fallos reales |
| Stripe SaaS | Espera ajustada al ciclo alojado, tres pruebas de integración con Auth/base locales aprobadas, dos en navegador; política de impago conservada | Mensual/anual previos y nueva mensualidad para dos sedes. Retorno automático normal, una suscripción y una factura pagada | Corrección publicada; contratación en gymindex.app desactivada | Verificación y autorización live posteriores del titular |
| Square deportivo | Prevalidación atómica y clasificación auditada de eventos externos; contratos, deuda y bajas conservados | SDK/3DS, tarjeta, baja y correo previos. Nuevas devoluciones, disputas y renovación ES/IE comprobadas con conciliación automática | Cobros en gymindex.app desactivados | Aplicar migración 55 en principal antes de cualquier habilitación futura; validación y autorización live posteriores |
| Correo | Aislamiento de eventos por entorno, plantillas y firmas conservados | Seis mensajes entregados en total. Código y justificante nuevos usados en la prueba pagada; justificante enviado por cron | Staging comprobado, correo principal conserva restricciones | Registro público de staging cerrado; no acredita lectura en Gmail |
| Biometría | Consentimiento, retención y controles conservados | Motor real pendiente | Desactivada | Proveedor, revisión de documentación y piloto autorizado |
| Recuperación y CI | CI 39082985125 aprobada sobre 949fb2d: 46 unitarias, 52 PostgreSQL, tipos, lint, compilación y exportación | No aplica | No se ha restaurado la base alojada | Ensayo completo de Auth, Vault, cron y almacenamiento |
| Importación de alumnos | CSV con revisión, validación, confirmación e idempotencia. Migración 54 | No necesita proveedor | Publicado 25a3578 con migración 54 | Saldos, cobertura histórica y validación de un formato de origen real anonimizado |

## Evidencia nueva

Node 24.19.0. Código actual: 46 pruebas unitarias, 52 PostgreSQL/PGlite y CI 39082985125 aprobada sobre 949fb2d, incluidos tipos, lint, compilación y exportación. Tres pruebas de integración con Auth/base locales, dos en navegador: reintentos de checkout, espera y comprobación manual, confirmación tras cuatro minutos. Esta última reprodujo el fallo antes del cambio. Los relojes y liquidaciones de esa suite son artificiales. Separadamente, API de proveedor, webhooks, programador alojado y navegador normal verificaron reembolsos, disputas, renovación y retorno Stripe. El ciclo de las 00:32:07 UTC procesó tres trabajos sin error. Tras publicar: ES/EN/PT HTTP 200, www 308, privado no-store, cron anónimo 401, pagador inválido 400 y trece scripts sin coincidencias de credenciales privadas. Proveedores principal disabled y staging exclusivamente Sandbox comprobados. HANDOFF_LATEST y PAYMENT_STAGING documentan comandos y límites.

Evidencia anterior conservada: tres recorridos de importación con Auth local en escritorio, iPhone y Android emulados, incluida repetición concurrente. Lote de 250 alumnos probado también en Supabase local, sin duplicados. La restauración aislada y el recorrido de plataforma con MFA pertenecen a la entrega A. No se repitieron en este encargo.

Tras publicar, los programadores alojados de correo, conciliación y archivos se ejecutaron a las 20:20, 20:22 y 20:23 UTC, respectivamente. Los tres tienen frecuencia de cinco minutos; el generador de horarios conserva su frecuencia horaria. La conciliación terminó sin error y registró su métrica en la aplicación. Las doce respuestas de pg_net de la última hora eran HTTP 200. Correo y archivos no emitieron nuevas peticiones al no haber trabajo elegible. El PC no es su ejecutor, pero no se ha realizado un ensayo apagándolo. Los pagos en gymindex.app siguen desactivados. Staging tiene ahora webhooks permanentes y conciliación automática verificada con cobros ficticios, como se describe al inicio.

## Decisiones y bloqueos

- Se conservan precios, bancos y cuentas de pago. Nuevas credenciales Resend de staging autorizadas expresamente, con dominio y destinatarios restringidos. Stripe live y Square live desactivados; Aimos fuera de alcance.
- No se introduce gracia SaaS arbitraria. Propuesta y capacidades actuales en SAAS_DELINQUENCY.md.
- Staging autorizado. Barreras de compilación y ejecución restringidas al nuevo proyecto, dominio, base e identidades Sandbox. Proveedores de gymindex.app conservados como desactivados. Stripe y Square España e Irlanda tienen pruebas externas alojadas. Correo limitado a dos destinatarios autorizados. Incidencias de fixtures resueltas y límites restantes en PAYMENT_STAGING.md.
- No se necesita intervención ni credencial nueva para los cuatro recorridos comprobados. R2 de staging, teléfonos físicos, registro público/SMTP y recuperación completa conservan sus límites documentados. La autorización de los recursos de staging ya está concedida; no habilita cobros reales.
- Etapa B iniciada con fichas de alumnos. El resto está en STAGE_B_PLAN.md: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas permanecen pendientes.

Guía reproducible y recuperación: OPERATIONS_V5.md. Resultado exacto y límites de aceptación: HANDOFF_LATEST.md.
