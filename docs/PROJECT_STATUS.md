# Estado vigente de gymindex

18/10/2026. Contratación SaaS publicada y habilitada en gymindex.app con Stripe real de gymindex. Primera sede: 49 EUR totales al mes o 490 EUR al año; adicional: 29/290. Sin Stripe Tax ni recargos, por decisión del titular. Siete días sin tarjeta y contratación con los días gratuitos restantes. El titular ha completado un Checkout live privado con descuento permanente del 100 %, factura pagada de cero y sin tarjeta. Ningún cargo positivo realizado.

Código publicado: ee630439162740effb38f54dcbcb5bf20598f32a. Principal Ready dpl_2YQ826reY3aCCmbEEYWkh6LJYH54, con gymindex.app y www; staging Ready dpl_aJdKwvvNH7WancNohy5T9M9bAsdP. CI 39139574422 aprobada sobre la contratación e1a4ff4: 59 pruebas unitarias, 60 PostgreSQL, tipos, lint, compilación y exportación. El cambio posterior del encabezado pasó typecheck, lint y tres recorridos locales de navegador a 1440, 390 y 320 px; las compilaciones Vercel de ambos entornos están aprobadas. Los commits posteriores de documentación no modifican el código desplegado.

Sesenta migraciones en principal, staging y local, con copias previas y siete tablas de negocio conservadas al aplicar la 60. Principal tiene política SaaS live limitada a su cuenta y contratación habilitada. Cuotas de alumnos y biometría siguen desactivadas. La política de borrado de academias de prueba permanece desactivada; revisar su apertura para nuevas pruebas por separado, sin inscribir cuentas retroactivamente.

## Verificación de esta entrega

Revisión posterior del registro público: el titular completó un alta nueva y la confirmación real del correo en gymindex.app, llegando a Tu equipo. Verificado también en Auth. Trece recorridos locales aprobados y seis registros ES/EN/PT repetidos desde la landing, en Chrome y WebKit móvil, con correo real capturado en Mailpit y confirmación en otro contexto. Se corrigió la configuración de correo local y el texto del onboarding que prometía una fecha de borrado aún no programada en principal. Dos sesiones Sandbox normales nuevas verifican 0 EUR durante la prueba y 49 EUR al terminar, sin duplicados; no se completaron en navegador por indisponibilidad del control, y se vencieron después. Los Checkouts Sandbox anteriores siguen completos y correctamente asociados. Las 59 pruebas unitarias, nueve SQL pertinentes, tipos, lint y compilación pasan. La revisión alojada no encuentra pendientes ni fallos de cobros o correo. Detalle y límites en la sección más reciente de HANDOFF_LATEST.

- Oferta privada comprobada primero con Checkout Sandbox externo: una sesión tras reintento, suscripción activa, factura pagada de cero y ausencia de cargos. Procesamiento alojado invocado manualmente, sin atribuirlo al programador automático. Los destinatarios ficticios .test no recibieron correo externo.
- Principal live: un Checkout completado, una suscripción activa y una factura de cero, sin tarjeta ni cargos. Descuento permanente del 100 % restringido al cliente del equipo Test. Cinco eventos completados sin errores, incluidos los avisos externos firmados y la recuperación del retorno. El ciclo automático de las 15:32 UTC terminó a las 15:32:06, con HTTP 200 y sin error; no se invocó manualmente para completar esta contratación. El panel cambió a Suscripción activa sin recarga manual. Portal real abierto, factura pagada y siguiente importe estimado de cero comprobados en navegador.
- Correo real de alta de la oferta: un mensaje enviado al titular por el ciclo alojado de las 15:35 UTC, HTTP 200. Resend confirmó sent y delivered mediante sus eventos firmados. No se necesitó enviar contraseñas ni invocar manualmente el correo para esta contratación.
- El encabezado muestra las siglas y el nombre del equipo a su derecha. Se conservan logos personalizados. TF y Team FM, nombres largos, enlace a configuración y ausencia de desbordamiento comprobados con Supabase Auth local y Playwright; Configurar Test observado en producción.
- Sandbox externo: Checkout sin importe inicial durante la prueba y otro Checkout con factura pagada de 49 EUR. Retorno, asociación al equipo correcto, reintentos sin duplicación y cancelación conservando el período. Portal usado en navegador; la baja de la cuota pagada se ejecutó mediante API Sandbox.
- Cuatro correos de suscripción entregados al destinatario autorizado, confirmados mediante eventos firmados de Resend. soporte@gymindex.app reenvía al buzón del titular, que confirmó la recepción. El reenvío no configura un buzón de salida para responder manualmente como soporte.
- Se corrigió account.updated de la cuenta propia de Stripe y se reprocesaron dieciséis eventos sin incidencias. Backlog de cobros de staging vacío. Se cancelaron 400 correos ficticios antiguos de principal preservando sus registros; .test ya no consume capacidad de envío externo.
- Cinco recorridos locales con Supabase Auth y navegador aprobados. Stripe está simulado en esas pruebas locales. No se confunden con los dos Checkouts externos Sandbox.
- Principal: ES/EN/PT HTTP 200; acceso privado sin sesión redirige al login y mantiene no-store. Redirección comprobada en Chrome. Procesos de correo y cobros HTTP 200, sin fallos ni pendientes; solicitudes anónimas 401. Webhook sin firma 400; evento sintético firmado de tipo ignorado 200. Esta última prueba valida configuración y firma, no acredita entrega externa live.
- Doce comprobaciones legales en cada entorno, ES/EN/PT a 390 y 1440 px, sin desbordamiento. Once scripts públicos de principal comprobados sin coincidencias con las credenciales privadas configuradas.

El panel Stripe muestra cobros y transferencias activos. La API omite requirements; el auditor lo declara no disponible y devuelve código 1 por ese control, con los otros 17 aprobados. La suscripción bonificada live no acredita un cargo bancario, 3DS ni una transferencia. Reembolsos y disputas SaaS requieren revisión operativa. Detalle y comandos en HANDOFF_LATEST.md y STRIPE_LIVE_LAUNCH.md.

## Módulos conservados y límites

| Área | Evidencia conservada | Estado publicado y pendiente |
| --- | --- | --- |
| Acceso, sedes, clases y asistencia | Auth local, navegación V5, ES/EN/PT y PWA | Publicados; teléfonos físicos y piloto supervisado pendientes |
| Incidencias | Migración 52, filtros, paginación, RLS y prueba de 45 registros | Publicadas; sin nueva condición comercial |
| Archivos y colas | Migraciones 53 y 57, diez comprobaciones R2 y dos recorridos locales. Subida y limpieza automática con archivos ficticios comprobadas en gymindex.app | Limpieza activa; sin barrido de objetos históricos sin metadatos |
| Stripe SaaS | Renovaciones Sandbox con Test Clocks y Checkout live bonificado con factura de cero | Contratación real habilitada; cobro bancario y transferencia no verificados |
| Square deportivo | SDK/3DS, tarjeta, baja, correo, renovación de credenciales, devoluciones y disputas ES/IE comprobados anteriormente en staging | Solo Sandbox; sin repetición de esos recorridos en esta entrega ni autorización live |
| Correo | Avisos con logo, deduplicación, validación del propietario y entrega firmada | Principal comercial habilitado; staging mantiene destinatarios restringidos |
| Prueba y conservación | Exportación, avisos y borrado condicionado; PostgreSQL aislado con R2 real | Política de eliminación solo en staging; revisar apertura para nuevas pruebas en principal |
| Biometría | Consentimientos y controles de retención conservados | Desactivada; motor, revisión documental y piloto pendientes |
| Recuperación | Copias antes de migrar; restauración aislada y MFA verificados en V5 | Restauración completa de Auth, Vault, cron y almacenamiento pendiente |
| Importación | CSV con revisión, errores, idempotencia y lote de 250 fichas; escritorio y móviles emulados | Fichas publicadas; saldos, cobertura histórica y formato real anonimizado pendientes |

Los programadores de correo, cobros y archivos están alojados; no dependen del PC. Su ejecución automática fue verificada en entregas anteriores y la limpieza R2 se comprobó en principal. No se realizó un ensayo apagando el PC ni una espera natural de 21 días. Las pruebas históricas y sus límites permanecen en HANDOFF_LATEST.md, PAYMENT_STAGING.md, TRIAL_LIFECYCLE.md y R2_RETENTION.md.

## Decisiones y siguientes pasos

- El titular gestiona sus impuestos y facturas por separado. Los datos comerciales autorizados están en variables privadas; no se guardan en Git. Aimos permanece fuera de alcance.
- El titular autorizó y completó la suscripción privada de cero euros. No se exige una autocompra de 49 EUR. Cualquier futuro cargo positivo de prueba requiere autorización específica; verificar la primera operación bancaria cuando exista.
- Tras comprobar la contratación real, revisar la activación de conservación y borrado para nuevas pruebas. No realizar eliminación retroactiva ni ampliar alcance sin autorización.
- Square real y biometría tienen validaciones independientes. Las credenciales de staging y sus datos ficticios no habilitan ninguna de ellas en principal.
- Etapa B pendiente: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas, según STAGE_B_PLAN.md. R2 de staging, teléfonos físicos y recuperación completa conservan sus límites documentados.

Guía reproducible y recuperación: OPERATIONS_V5.md. Arranque local y evidencia detallada: HANDOFF_LATEST.md.
