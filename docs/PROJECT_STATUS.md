# Estado vigente de gymindex

18 de octubre de 2026: staging separado publicado en cc5685f con 54 migraciones y tres organizaciones ficticias. DNS, HTTPS y webhooks configurados. Stripe mensual y anual pagados en Sandbox; Square España conectado, dos mensualidades y un mes suelto cobrados sin duplicados. Avisos y conciliación automática alojada comprobados. El DNS del PC todavía impide el retorno normal y la conexión de Irlanda. Detalles y límites en PAYMENT_STAGING.md. gymindex.app también publica cc5685f, conservando los proveedores desactivados.

Entrega: V5, operación e importación inicial de fichas. Actualización: 18 de octubre de 2026. Publicado cc5685fbac0d367a081a5f37a1e1347ae4e57989, Vercel dpl_G4kWB8J5FswBWNm5WvHofXE75WGG, Production y Ready. Esta es la única matriz de estado actual. Historial previo en STATUS_HISTORY.md y HANDOFF_LATEST.md.

| Área | Implementado y pruebas locales nuevas | Sandbox externo | Publicado | Pendiente para operación comercial |
| --- | --- | --- | --- | --- |
| Acceso, sedes, clases y asistencia | Conservados. Auth local y navegación de incidencias verificados en V5 | No aplica | gymindex.app, ES/EN/PT y PWA existentes | Teléfonos físicos y piloto supervisado |
| Incidencias | Migración 52. Total, páginas, filtros, RLS, contacto separado y actualización por cambios. Prueba de 45 registros aprobada | No requiere proveedor | Publicado db7b5fe, Vercel Ready | Ninguna condición comercial nueva |
| Archivos y colas | Migración 53. Lotes, reservas, reintentos por objeto, métricas y panel MFA. Prueba de 205 archivos con fallo y recuperación aprobada | No se ha provocado un fallo en R2 | Publicado db7b5fe; archivos programados cada cinco minutos | Vigilar carga, capacidad y fallos reales |
| Stripe SaaS | Código conservado, regresiones locales y política de impago probadas | Mensual y anual verificados de nuevo en staging, incluidos avisos y conciliación automática | Contratación en gymindex.app desactivada | Retorno normal tras resolver DNS y posterior verificación/autorización live del titular |
| Square deportivo | Contratos, QR, cobertura, deuda y bajas conservados | España repetida en staging con tarjeta, dos alumnos, mes suelto y reintentos. Irlanda conserva evidencia local anterior | Cobros en gymindex.app desactivados | Resolver DNS, repetir Irlanda y autoservicio por correo; autorización live posterior |
| Correo | Límite de drenaje ampliado, fallos visibles y métricas | Resend ya integrado; esta entrega no envía mensajes nuevos de prueba | Correo existente y programador cada cinco minutos comprobados | Entrega de nuevas funciones de pago alojadas no verificada |
| Biometría | Consentimiento, retención y controles conservados | Motor real pendiente | Desactivada | Proveedor, revisión de documentación y piloto autorizado |
| Recuperación y CI | Dump/restore sintético PostgreSQL, RLS y cuarentena de colas aprobados. CI real de GitHub aprobada sobre fd79ad1; ajuste posterior de formulario verificado en navegador, tipos, lint y compilación de Vercel | No aplica | No se ha restaurado la base alojada | Ensayo completo de Auth, Vault, cron y almacenamiento |
| Importación de alumnos | CSV con revisión, validación, confirmación e idempotencia. Migración 54 | No necesita proveedor | Publicado 25a3578 con migración 54 | Saldos, cobertura histórica y validación de un formato de origen real anonimizado |

## Evidencia nueva

Node 24.19.0. Staging: 40 pruebas unitarias y 52 PostgreSQL/PGlite, tipos, lint y compilación aislada aprobados. CI 39075190406 aprobada sobre 83c8c62. V5 B anterior tenía 38 unitarias y las mismas 52 PostgreSQL/PGlite. Tres recorridos nuevos de importación con Auth local en escritorio, iPhone y Android emulados, incluida repetición concurrente. Lote de 250 alumnos probado también en Supabase local; repetición sin altas adicionales. La restauración aislada y el recorrido de plataforma con MFA son evidencias de la entrega A anterior. Código 25a3578 publicado con 54 migraciones. Ver HANDOFF para comandos y límites. La firma de webhooks y conciliación de esas suites son pruebas locales con dobles. Las nuevas pruebas externas de staging se detallan por separado en HANDOFF_LATEST y PAYMENT_STAGING.

Tras publicar, los programadores alojados de correo, conciliación y archivos se ejecutaron a las 20:20, 20:22 y 20:23 UTC, respectivamente. Los tres tienen frecuencia de cinco minutos; el generador de horarios conserva su frecuencia horaria. La conciliación terminó sin error y registró su métrica en la aplicación. Las doce respuestas de pg_net de la última hora eran HTTP 200. Correo y archivos no emitieron nuevas peticiones al no haber trabajo elegible. El PC no es su ejecutor, pero no se ha realizado un ensayo apagándolo. Los pagos en gymindex.app siguen desactivados. Staging tiene ahora webhooks permanentes y conciliación automática verificada con cobros ficticios, como se describe al inicio.

## Decisiones y bloqueos

- No se cambian precios, cuentas, bancos, permisos externos, Stripe live ni Square live. Aimos fuera de alcance.
- No se introduce gracia SaaS arbitraria. Propuesta y capacidades actuales en SAAS_DELINQUENCY.md.
- Staging autorizado. Barreras de compilación y ejecución restringidas al nuevo proyecto, dominio, base e identidades Sandbox. Proveedores de gymindex.app conservados como desactivados. Stripe y Square España tienen nuevas pruebas externas alojadas. Irlanda y los límites de correo permanecen pendientes.
- No se necesita una credencial nueva para importar fichas. Para finalizar staging faltan los pasos concretos de PAYMENT_STAGING.md. La autorización de sus recursos ya está concedida.
- Etapa B iniciada con fichas de alumnos. El resto está en STAGE_B_PLAN.md: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas permanecen pendientes.

Guía reproducible y recuperación: OPERATIONS_V5.md. Resultado exacto y límites de aceptación: HANDOFF_LATEST.md.
