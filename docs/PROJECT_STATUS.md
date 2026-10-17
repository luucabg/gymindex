# Estado vigente de gymindex

Entrega: V5, primera parte de B en verificación; etapa A publicada. Actualización: 17 de octubre de 2026. Publicado db7b5fe88fdeb3f3b2dd5f04661536e2d65cd904, Vercel dpl_CtqUpq5K4Jd2bmuuFCnSVgPWBx76, Ready. Esta es la única matriz de estado actual. Los hitos previos están resumidos en STATUS_HISTORY.md; sus pruebas no se presentan como ejecuciones nuevas.

| Área | Implementado y pruebas locales nuevas | Sandbox externo | Publicado | Pendiente para operación comercial |
| --- | --- | --- | --- | --- |
| Acceso, sedes, clases y asistencia | Conservados. Auth local y navegación de incidencias verificados en V5 | No aplica | gymindex.app, ES/EN/PT y PWA existentes | Teléfonos físicos y piloto supervisado |
| Incidencias | Migración 52. Total, páginas, filtros, RLS, contacto separado y actualización por cambios. Prueba de 45 registros aprobada | No requiere proveedor | Publicado db7b5fe, Vercel Ready | Ninguna condición comercial nueva |
| Archivos y colas | Migración 53. Lotes, reservas, reintentos por objeto, métricas y panel MFA. Prueba de 205 archivos con fallo y recuperación aprobada | No se ha provocado un fallo en R2 | Publicado db7b5fe; archivos programados cada cinco minutos | Vigilar carga, capacidad y fallos reales |
| Stripe SaaS | Código conservado, regresiones locales y política de impago probadas | Recorrido real comprobado en entrega anterior; no repetido externamente en V5 | Contratación alojada desactivada | Staging separado y posterior verificación/autorización live del titular |
| Square deportivo | Contratos, QR, cobertura, deuda y bajas conservados | Vendedores ES/IE comprobados anteriormente; no repetidos externamente en V5 | Cobros alojados desactivados | Staging separado, OAuth del vendedor y autorización live posterior |
| Correo | Límite de drenaje ampliado, fallos visibles y métricas | Resend ya integrado; esta entrega no envía mensajes nuevos de prueba | Correo existente y programador cada cinco minutos comprobados | Entrega de nuevas funciones de pago alojadas no verificada |
| Biometría | Consentimiento, retención y controles conservados | Motor real pendiente | Desactivada | Proveedor, revisión de documentación y piloto autorizado |
| Recuperación y CI | Dump/restore sintético PostgreSQL, RLS y cuarentena de colas aprobados. CI real de GitHub aprobada sobre la base V5 A | No aplica | No se ha restaurado la base alojada | Ensayo completo de Auth, Vault, cron y almacenamiento |
| Importación de alumnos | CSV con revisión, validación, confirmación e idempotencia. Migración 54 | No necesita proveedor | Pendiente de publicación de este lote | Saldos, cobertura histórica y validación de un formato de origen real anonimizado |

## Evidencia nueva

Node 24.19.0. Pasan 36 pruebas unitarias, 50 de PostgreSQL/PGlite, TypeScript, ESLint y compilación. Restauración de bases nuevas aisladas aprobada. Navegador aprobado en escritorio, iPhone y Android emulados, más el recorrido de plataforma con MFA. Código db7b5fe publicado con 53 migraciones. Ver HANDOFF para comandos y límites. La firma de webhooks y conciliación de las suites son pruebas locales con dobles; no pagos externos nuevos.

Tras publicar, los programadores alojados de correo, conciliación y archivos se ejecutaron a las 20:20, 20:22 y 20:23 UTC, respectivamente. Los tres tienen frecuencia de cinco minutos; el generador de horarios conserva su frecuencia horaria. La conciliación terminó sin error y registró su métrica en la aplicación. Las doce respuestas de pg_net de la última hora eran HTTP 200. Correo y archivos no emitieron nuevas peticiones al no haber trabajo elegible. El PC no es su ejecutor, pero no se ha realizado un ensayo apagándolo. Los pagos alojados siguen desactivados y los Sandbox anteriores dependían de webhooks locales.

## Decisiones y bloqueos

- No se cambian precios, cuentas, bancos, permisos externos, Stripe live ni Square live. Aimos fuera de alcance.
- No se introduce gracia SaaS arbitraria. Propuesta y capacidades actuales en SAAS_DELINQUENCY.md.
- La preparación de staging valida configuración pero no habilita proveedores ni despliegue. Falta un entorno separado autorizado y pruebas externas persistentes.
- No se necesita una credencial nueva para desarrollar la etapa A. Las decisiones comerciales y el staging pendiente no se ocultan como funciones operativas.
- Etapa B iniciada con fichas de alumnos. El resto está en STAGE_B_PLAN.md: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas permanecen pendientes.

Guía reproducible y recuperación: OPERATIONS_V5.md. Resultado exacto y límites de aceptación: HANDOFF_LATEST.md.
