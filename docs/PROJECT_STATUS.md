# Estado vigente de gymindex

18 de octubre de 2026: conservación y borrado R2 verificados y publicados. Código 8321c45ccb3571399fc625b61c848c02fac9a2f3, CI 39126133820 aprobada. gymindex.app Ready dpl_3CWSbB11ksRTyyFdPSHhoko2L6at; staging Ready dpl_DD11ZNqSTFiGACfuAtYDb4UB6oAq. Ambas bases tienen 57 migraciones, con copia previa y diez tablas de negocio sin cambios al aplicar. Diez comprobaciones con R2 real y dos recorridos locales de navegador aprobados. La subida y eliminación automática de dos archivos ficticios también se verificaron en gymindex.app, conservando una foto vigente. Detalle en HANDOFF_LATEST.md y R2_RETENTION.md.

Se mantienen los siete días sin tarjeta y catorce días de conservación. La política de eliminación de cuentas nuevas sigue activada solo en staging. En principal permanece desactivada mientras no sea posible contratar, con cero cuentas inscritas. La limpieza de archivos caducados sí está activa y comprobada. No se activaron cobros reales.

Stripe Sandbox: mensual con 24 horas restantes y anual con siete días, tarjeta guardada con 0 EUR iniciales y primera factura pagada de 49 o 490 EUR en el fin original, usando Test Clocks. Una sesión, una suscripción y una factura por caso. Webhooks y conciliación alojada confirmaron ambos estados activos. Aviso de conservación entregado por Resend al correo autorizado y exportación alojada comprobada en móvil. Detalle, límites y comandos en HANDOFF_LATEST.md y TRIAL_LIFECYCLE.md.

Se conservan V5, importación CSV, Square España e Irlanda y sus pruebas anteriores de devoluciones, disputas, cambio de tarjeta, baja y renovación de credenciales. No se repitieron esos recorridos Square en esta entrega. Los proveedores de gymindex.app siguen desactivados. Esta es la matriz vigente; historial en HANDOFF_LATEST.md y STATUS_HISTORY.md.

| Área | Implementado y pruebas locales nuevas | Sandbox externo | Publicado | Pendiente para operación comercial |
| --- | --- | --- | --- | --- |
| Acceso, sedes, clases y asistencia | Conservados. Auth local y navegación de incidencias verificados en V5 | No aplica | gymindex.app, ES/EN/PT y PWA existentes | Teléfonos físicos y piloto supervisado |
| Incidencias | Migración 52. Total, páginas, filtros, RLS, contacto separado y actualización por cambios. Prueba de 45 registros aprobada | No requiere proveedor | Publicado db7b5fe, Vercel Ready | Ninguna condición comercial nueva |
| Archivos y colas | Migraciones 53 y 57: seguimiento antes de escribir, espera de subidas, lotes y reintentos | Diez comprobaciones R2; fallo de transporte inyectado, sin provocar fallo del proveedor | Subida y eliminación automática de dos archivos sintéticos comprobadas en gymindex.app | Vigilar carga y fallos reales; sin barrido histórico de objetos huérfanos |
| Stripe SaaS | Conserva días gratis, retorno confirmado y recuperación de petición caducada sin duplicados | Altas sin cargo, renovación mensual/anual, retorno normal, webhooks y cola alojada comprobados | Código publicado; contratación en gymindex.app desactivada | Verificación y autorización live posteriores del titular |
| Square deportivo | Prevalidación atómica y clasificación auditada de eventos externos; contratos, deuda y bajas conservados | SDK/3DS, tarjeta, baja y correo previos. Nuevas devoluciones, disputas y renovación ES/IE comprobadas con conciliación automática | Cobros en gymindex.app desactivados | Validación y autorización live posteriores |
| Correo | Avisos de prueba con fechas, logo y enlace a exportación; deduplicación y comprobación del propietario | Nuevo aviso real entregado a lucabenidze2@gmail.com por cron, un intento; controles anteriores conservados | Código publicado; principal mantiene restricciones y política desactivada | Registro público de staging cerrado; entrega no acredita lectura en Gmail |
| Prueba y conservación | Exportación, avisos y borrado condicionado a almacenamiento y obligaciones | Borrado integral con PostgreSQL aislado y R2 real; aviso real y exportación alojada de la entrega anterior | Código publicado; política solo en staging, sin altas retroactivas | Habilitar contratación antes de activar la eliminación de cuentas en principal |
| Biometría | Consentimiento, retención y controles conservados | Motor real pendiente | Desactivada | Proveedor, revisión de documentación y piloto autorizado |
| Recuperación y CI | CI 39126133820 sobre 8321c45: 49 unitarias, 58 PostgreSQL, tipos, lint, compilación y exportación | No aplica | Copias antes de migrar ambos entornos; no restauración alojada | Ensayo completo de Auth, Vault, cron y almacenamiento |
| Importación de alumnos | CSV con revisión, validación, confirmación e idempotencia. Migración 54 | No necesita proveedor | Publicado 25a3578 con migración 54 | Saldos, cobertura histórica y validación de un formato de origen real anonimizado |

## Evidencia nueva

Node 24.19.0. CI 39126133820 aprobada sobre 8321c45: 49 unitarias, 58 PostgreSQL/PGlite, tipos, lint, compilación y exportación. Diez comprobaciones R2, con siete objetos retirados al terminar; dos recorridos locales con Auth real en Chrome y Safari móvil emulado. Proceso publicado de archivos a 2026-10-18 12:18:02.095249+00: dos archivos marcados como eliminados, tres objetos ausentes en R2, foto vigente conservada y HTTP 200. Fixtures publicados retirados después. Las fechas de conservación y el fallo parcial del ensayo aislado son artificiales. No se esperó el plazo natural de 21 días. Resultado exacto en HANDOFF_LATEST.

Se conserva la prueba previa de Stripe con días restantes, renovación mensual/anual en Test Clocks, aviso entregado por Resend y exportación alojada. Esos recorridos no se repitieron en esta entrega.

Evidencia anterior conservada: tres recorridos de importación con Auth local en escritorio, iPhone y Android emulados, incluida repetición concurrente. Lote de 250 alumnos probado también en Supabase local, sin duplicados. La restauración aislada y el recorrido de plataforma con MFA pertenecen a la entrega A. No se repitieron en este encargo.

Comprobación de la entrega V5 anterior: los programadores alojados de correo, conciliación y archivos se ejecutaron a las 20:20, 20:22 y 20:23 UTC, respectivamente. Los tres tienen frecuencia de cinco minutos; el generador de horarios conserva su frecuencia horaria. La conciliación terminó sin error y registró su métrica en la aplicación. Las doce respuestas de pg_net de aquella última hora eran HTTP 200. Correo y archivos no emitieron nuevas peticiones al no haber trabajo elegible. El PC no es su ejecutor, pero no se ha realizado un ensayo apagándolo. Los pagos en gymindex.app siguen desactivados. Staging tiene webhooks permanentes y conciliación automática verificada con cobros ficticios, como se describe al inicio.

## Decisiones y bloqueos

- Se conservan precios, bancos y cuentas de pago. Nuevas credenciales Resend de staging autorizadas expresamente, con dominio y destinatarios restringidos. Stripe live y Square live desactivados; Aimos fuera de alcance.
- Se acuerdan siete días sin tarjeta y catorce de conservación para nuevas pruebas, con exportación y avisos. No modifica la política de impago de suscripciones ya pagadas. Principal no activa la eliminación mientras contratar esté deshabilitado. Véanse TRIAL_LIFECYCLE.md y SAAS_DELINQUENCY.md.
- Staging autorizado. Barreras de compilación y ejecución restringidas al nuevo proyecto, dominio, base e identidades Sandbox. Proveedores de gymindex.app conservados como desactivados. Stripe y Square España e Irlanda tienen pruebas externas alojadas. Correo limitado a dos destinatarios autorizados. Incidencias de fixtures resueltas y límites restantes en PAYMENT_STAGING.md.
- No se necesita intervención ni credencial nueva para los cuatro recorridos comprobados. R2 de staging, teléfonos físicos, registro público/SMTP y recuperación completa conservan sus límites documentados. La autorización de los recursos de staging ya está concedida; no habilita cobros reales.
- Etapa B iniciada con fichas de alumnos. El resto está en STAGE_B_PLAN.md: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas permanecen pendientes.

Guía reproducible y recuperación: OPERATIONS_V5.md. Resultado exacto y límites de aceptación: HANDOFF_LATEST.md.
