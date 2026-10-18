# Estado vigente de gymindex

## 18/10/2026. Consentimientos por país e idioma

Implementado y verificado localmente: país explícito por documento de sede, separado del país del equipo y del idioma. Bases para España, Irlanda y Alemania; documentos y firma en ES/EN/PT/DE. Otro país requiere texto revisado localmente. Alemania solicita autoridad competente del estado federado y explica el requisito condicionado de delegado. Cambiar contexto exige regenerar o confirmar adaptación. Detalle y fuentes oficiales en CONSENT_JURISDICTIONS.md.

Migración 67 aplicada con copia de esquema, datos y roles en staging y principal. Trece tablas conservan sus valores anteriores, excluyendo únicamente las tres columnas nuevas y vacías de políticas. Las firmas y hashes anteriores no se modifican. Pendiente registrar el despliegue de esta ampliación.

Verificación: npm test, 63 aprobadas; npm run test:db, 68 aprobadas; tipos, lint y compilación aprobados. Dos recorridos nuevos de país, idioma y firma alemana en Chrome y WebKit móvil, y dos recorridos de lectura, firma, nueva versión y retirada aprobados. Además, tres recorridos de fotos/cámara sintética aprobados y una cámara móvil omitida. Un selector inicial de la prueba no coincidía con el nombre accesible; se cambió a rol combobox y se repitieron los dos recorridos afectados, sin rebajar aserciones. PDF alemán real de cuatro páginas renderizado y leído; interacción adicional con Playwright CLI a 390 px sin desbordamiento. No hay prueba en móviles físicos ni dictamen jurídico de una academia.


## 18/10/2026. Catálogo y revisión del consentimiento

Código publicado: 08f6792210c95058491db4225e1b919503b7c25f. CI 39156231649 aprobada. Principal Ready dpl_AFQNR1EeRU5kbdfwdxEacGGEM6bx y staging Ready dpl_AENA6i6WYCwRraM4j9QU8U1zP73L, con los dominios correctos. Migraciones 65 y 66 aplicadas en staging y principal, después de copias de esquema, datos y roles. Trece tablas de negocio y documentos conservan los mismos registros inmediatamente después en cada entorno. Los nuevos campos de color no reescriben niveles anteriores ni evidencias firmadas.

Cinturones normalizados ES/EN/PT, opción personalizada con color, dibujo de rayas y límites BJJ comprobados en servidor. Gráficos agrupan traducciones conocidas. Valores ambiguos se conservan para que el profesor los corrija. Generador de consentimiento ampliado con datos de tratamiento exigidos, sin activar biometría ni certificar validez jurídica. Detalle en STUDENT_PROGRESS.md y CONSENT_REVIEW_2026_10_18.md.

Verificado: 62 pruebas unitarias y 67 PostgreSQL, más nueve pruebas SQL afectadas repetidas tras la compatibilidad final. Typecheck, lint y compilación local aprobados. Seis recorridos de alumnos/gráficos en Chrome y WebKit móvil aprobados; cinco de firma/fotos/cámara sintética aprobados y una cámara móvil omitida. PDF de cuatro páginas renderizado y leído, idiomas y alfabeto georgiano comprobados. Playwright CLI usado para inspección interactiva a 390 px. No se han probado dispositivos físicos. Staging externo confirma agrupación de tres traducciones, rechazo de grados inválidos y persistencia de color con un nuevo equipo ficticio. El primer intento reutilizó una identidad con un equipo anterior y contaba un cuarto alumno; se corrigió el aislamiento de la prueba, no el criterio de agrupación.

Publicación y navegación alojada comprobadas: diez grupos de comprobaciones HTTP aprobados. Firma de alumno ficticio, persistencia y PDF privado de staging comprobados también por navegador. La biometría real sigue bloqueada por sus controles técnicos y jurídicos, descritos en la revisión.

18/10/2026. Contratación SaaS publicada y habilitada en gymindex.app con Stripe real de gymindex. Primera sede: 49 EUR totales al mes o 490 EUR al año; adicional: 29/290. Sin Stripe Tax ni recargos, por decisión del titular. Siete días sin tarjeta y contratación con los días gratuitos restantes. El titular ha completado un Checkout live privado con descuento permanente del 100 %, factura pagada de cero y sin tarjeta. Ningún cargo positivo realizado.

Código funcional publicado: bba95eb8500d2aa947fac3b213a75bd9635a45c1. Principal Ready dpl_6aRim3LaaBiuHM4g7k6L6tgNfVVb, con gymindex.app y www; staging Ready dpl_qVyyTGvVeYTPKAd9qw62qVRxtU7S. CI 39152652026 aprobada: 60 pruebas unitarias, 65 PostgreSQL, tipos generados sin diferencias, typecheck, lint, build y exportación de revisión. Los commits posteriores de documentación no modifican el código funcional.

Sesenta y cuatro migraciones en principal, staging y local. La 63 añade fichas personales protegidas, varias inscripciones deportivas, progreso e historial compatible; la 64 añade agregados del resumen. Copias previas y diez tablas de negocio con idénticos registros al aplicar las migraciones en cada entorno. Principal conserva también esos registros después de la publicación. Principal tiene política SaaS live limitada a su cuenta y contratación habilitada. Cuotas de alumnos y biometría siguen desactivadas. Conservación y borrado activados por autorización expresa para equipos nuevos desde el 18/10/2026 a las 16:21:34 UTC. Las 511 cuentas anteriores quedan excluidas.

## Gráficos, fichas y permisos publicados

Resumen con seis meses de ingresos, diez movimientos de cuotas y material y cinturones por deporte. Las cifras conservan RLS y la definición económica de Informes; los profesores no reciben información financiera. Lista de alumnos con filtros y tarjetas móviles. Ficha con varios deportes, niveles y grados, clases y horas completas y desde la fecha declarada del nivel. Nacimiento e identificación opcional separados y ocultos para instructores. Conserva contratos y el importador de disciplina principal. Detalles y límites en STUDENT_PROGRESS.md.

Documento generado con los datos de la sede, proveedor y conservación declarados por la academia. Lectura, comprobación presencial, firma dibujada y PDF firmado descargable, con fecha, versión y hash. No es firma cualificada ni validación jurídica. Cambiar el nacimiento exige renovar el permiso. No se activa reconocimiento facial; las condiciones y el tratamiento requieren revisión del responsable de privacidad. Véase BIOMETRIC_CONSENT.md.

Verificación final: 60 unitarias y 65 PostgreSQL; 18 recorridos de paneles, sedes, alumnos y gráficos, y cinco de consentimiento, fotos y cámara sintética, aprobados. Una prueba de cámara se omite expresamente en WebKit móvil porque no demuestra una cámara física. Chrome y emulación de iPhone, ES/EN/PT, anchos de 320 a 1440 px, movimiento reducido y permisos comprobados. Typecheck, lint, build local y CI aprobados. Cero vulnerabilidades notificadas en dependencias de ejecución.

En staging alojado se recorrió el resumen, el filtro por deporte, la ficha, la lectura y la firma con un alumno ficticio. PDF firmado real de tres páginas, 21.843 bytes, descargado desde Vercel con HTTP 200 y no-store; revisado con Poppler. Sin errores de navegador ni desbordamiento a 390 px. Diez grupos HTTP aprobados en ambos dominios, incluidos rechazo de documentos sin sesión y procesos sin credencial. Las diez tablas de negocio de principal siguen intactas. En staging, una comprobación posterior solo encontró cambios en last_synced_at de cuatro contratos existentes; no cambiaron sus estados ni importes. La comparación inmediata de las migraciones había sido idéntica. No se restauraron ni sobrescribieron esas marcas de sincronización. Detalle en HANDOFF_LATEST.

## Resumen operativo publicado

Indicadores reales de alumnos activos, cobros netos del mes, alumnos con cuotas vencidas y asistencias de hoy. Enlaces con filtros, sede conservada y permisos de profesor. Migración 62 de lectura y filtro compatible de cuotas. 59 pruebas unitarias, 62 PostgreSQL y 14 recorridos de navegador aprobados. Comprobados enlaces, primer uso, ES/EN/PT, profesores, sede, teclado, movimiento reducido y pantallas de 320 a 1440 px. Registro de dos pagos ficticios en local comprobado hasta actualizar deuda e ingresos. Staging alojado confirma resumen, cuotas e informes con su propia cuenta ficticia; sin cargos externos. Ambas publicaciones Ready y ocho grupos de comprobaciones HTTP de acceso aprobados. Los registros de las diez tablas auditadas en principal permanecen iguales después de la publicación. Detalle en la sección más reciente de HANDOFF_LATEST.

## Conservación y borrado, evidencia anterior

Política activada en principal el 18/10/2026 a las 16:21:34 UTC, exclusivamente para nuevos equipos. Las 511 cuentas SaaS anteriores permanecen sin cambios y sin inscripción retroactiva. Un equipo ficticio creado después recibió siete días de prueba y catorce de conservación. El proceso automático encoló y envió un aviso al correo autorizado; Resend confirmó su entrega. Con fechas aceleradas solo en esa prueba, los procesos alojados eliminaron sus dos objetos R2 y sus registros operativos. Se comprobó la ausencia física de los objetos, la conservación del usuario de acceso y la ausencia de modificaciones en las cuentas anteriores. Después se retiró la identidad ficticia.

Confirmación de correo con separación, acción clara y estado de verificación. Cambios de equipo y sede con indicador visible tras cerrar el menú, nombre del destino, recuperación sin conexión y movimiento reducido. Lecturas independientes del panel en paralelo, conservando RLS y comprobación de pertenencia; no se atribuye una reducción porcentual de tiempos. 59 pruebas unitarias, 60 PostgreSQL, 14 recorridos de navegador en Chrome y WebKit móvil y diez comprobaciones externas de R2 aprobados. Se repitieron los seis registros ES/EN/PT tras ajustar la captura de pantalla. Typecheck, lint y compilación local aprobados. CI 39145580399 aprobada. Doce comprobaciones HTTP después del despliegue; confirmación publicada a 390 px con 32 px de separación y sin desbordamiento.

El reloj de la prueba, la antigüedad del aviso y la espera de archivos se aceleraron únicamente en registros ficticios. El envío, los eventos de entrega, R2 y los ejecutores de producción son reales. No se esperaron 21 días naturales ni se probaron teléfonos físicos.

## Evidencia conservada de contratación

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
| Prueba y conservación | Exportación, avisos y borrado condicionado; PostgreSQL aislado con R2 real | Activada en principal solo para nuevos equipos. Aviso, limpieza R2 y borrado automáticos comprobados con datos ficticios |
| Biometría | Consentimientos y controles de retención conservados | Desactivada; motor, revisión documental y piloto pendientes |
| Recuperación | Copias antes de migrar; restauración aislada y MFA verificados en V5 | Restauración completa de Auth, Vault, cron y almacenamiento pendiente |
| Importación | CSV con revisión, errores, idempotencia y lote de 250 fichas; escritorio y móviles emulados | Fichas publicadas; saldos, cobertura histórica y formato real anonimizado pendientes |

Los programadores de correo, cobros y archivos están alojados; no dependen del PC. Su ejecución automática fue verificada en entregas anteriores y la limpieza R2 se comprobó en principal. No se realizó un ensayo apagando el PC ni una espera natural de 21 días. Las pruebas históricas y sus límites permanecen en HANDOFF_LATEST.md, PAYMENT_STAGING.md, TRIAL_LIFECYCLE.md y R2_RETENTION.md.

## Decisiones y siguientes pasos

- El titular gestiona sus impuestos y facturas por separado. Los datos comerciales autorizados están en variables privadas; no se guardan en Git. Aimos permanece fuera de alcance.
- El titular autorizó y completó la suscripción privada de cero euros. No se exige una autocompra de 49 EUR. Cualquier futuro cargo positivo de prueba requiere autorización específica; verificar la primera operación bancaria cuando exista.
- Conservación activa solo para nuevas pruebas desde el momento registrado. Mantener excluidas las 511 cuentas anteriores y revisar las suspensiones por avisos, relaciones de pago o registros que deban conservarse.
- Square real y biometría tienen validaciones independientes. Las credenciales de staging y sus datos ficticios no habilitan ninguna de ellas en principal.
- Etapa B pendiente: saldos y cobertura, contactos/tutores, recepción y revisión de múltiples disciplinas, según STAGE_B_PLAN.md. R2 de staging, teléfonos físicos y recuperación completa conservan sus límites documentados.

Guía reproducible y recuperación: OPERATIONS_V5.md. Arranque local y evidencia detallada: HANDOFF_LATEST.md.
