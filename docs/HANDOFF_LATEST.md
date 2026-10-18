# Entrega y reanudación

## Prueba sin tarjeta y conservación, 18 de octubre de 2026, en verificación

Implementados siete días de prueba desde la creación del equipo, catorce días posteriores de consulta y exportación para nuevas altas inscritas en la política, avisos deduplicados, retención protegida y Checkout que conserva el fin original mediante ancla de facturación sin prorrateo. No se alteran precios ni suscripciones existentes. Detalle y comandos reproducibles en TRIAL_LIFECYCLE.md.

Verificado localmente: 49 unitarias, 56 PostgreSQL/PGlite, cuatro integraciones con Auth y base locales, CSV/JSON en móvil, error de red y recuperación, tipos, lint y compilación. Stripe y tiempos de esas pruebas son artificiales. El borrado se probó con fixtures y confirmación de archivos simulada. Migración 56 aplicada a staging con copia previa y comparación de siete tablas de negocio sin cambios. Principal pendiente de migración/publicación; la política permanecerá desactivada allí mientras no pueda contratarse.

Stripe Sandbox: dos Checkout reales preparados, mensual con 24 horas restantes y anual con siete días. Ambos 0 EUR al abrir y reintento con la misma sesión. Falta completar ambos, comprobar conciliación alojada, avanzar el reloj de pruebas y verificar primera factura. Un primer diagnóstico esperaba `no_payment_required` en una sesión abierta; Stripe devuelve `unpaid` antes de completarla. No se ha presentado ese estado abierto como un pago fallido ni como una contratación completada. Pendiente un aviso real al correo autorizado.

## Staging: reembolsos, disputas, renovación y retorno Stripe, 18 de octubre de 2026

Código 949fb2d150cbadce42efbe8b42a66d60fde18e19. CI 39082985125 aprobada sobre esa revisión: 46 unitarias, 52 PostgreSQL/PGlite, tipos generados, TypeScript, lint, compilación y exportación. Staging Ready dpl_3F95QaePBNdiFi2x7PPS9snruJCr. gymindex.app y www Ready dpl_91SKYrB3PtZuXjHyZJZAvLDTDvp9, mismo código. No se añadió ninguna migración: staging conserva 55 y principal 54.

Recorridos externos nuevos comprobados con datos ficticios:

- Devolución de 3 EUR y después 9 EUR sobre un único cobro Square de 12 EUR. Repetir cada petición reutilizó su devolución. Webhooks y programador alojado persistieron exactamente dos devoluciones, sin duplicar pago ni saldo. Incidencia de falta de cobertura visible. La prueba ejercita devoluciones iniciadas en Square, no un nuevo botón en gymindex.
- Disputas de 88,03 EUR en España e Irlanda. Abierta conserva revisión; aceptada en Sandbox se refleja como perdida. Otra pasó a WON mediante el PDF sintético oficial evidence_won.pdf: se recuperó la cobertura, saldo cero y cierre automático de la incidencia. El panel publicado confirma Pagado. Las acciones del vendedor se hicieron desde su acceso ya existente en API Explorer, sin ampliar los permisos de gymindex. Los estados los genera el simulador oficial de Square, no un banco real ni una respuesta inventada por la prueba.
- Renovación de las dos conexiones por el proceso alojado de las 00:17 UTC. Se adelantó solo la antigüedad guardada de esos fixtures; Square renovó realmente los tokens. Revisión 1 a 2, cifrado actualizado, caducidad nueva y misma aplicación, vendedor y permisos comprobados por API. No se esperaron treinta días.
- Stripe Checkout de 78 EUR ficticios para dos sedes. Retorno automático normal al panel, sesión conservada y suscripción activa tras conciliación, sin trasladar manualmente el callback. Una sesión completa, una factura pagada y una suscripción; cuatro eventos completados y livemode false.

Corrección: la espera del retorno Stripe duraba dos minutos, menos que el ciclo de conciliación de cinco. Ahora espera hasta seis minutos y consulta cada quince segundos solo con la pestaña visible. No ofrece repetir un pago pendiente. Al agotar el plazo conserva la comprobación manual. Tres pruebas de integración con Auth y base locales aprobadas, dos de ellas en navegador. La nueva regresión reprodujo el fallo a los cuatro minutos antes del cambio y pasó después; reloj y liquidación de ese test son artificiales. Se corrigió además una carrera en la prueba manual, esperando el final de la última petición antes de cambiar el fixture.

Verificación local adicional: npm test, npm run typecheck, npm run lint y node .local/build-payment-staging.mjs aprobados; git diff --check limpio. Detector Impeccable sin hallazgos para el componente modificado. El panel alojado se abrió y se comprobaron saldos y avisos después de publicar en staging. El ciclo automático de las 00:32:07 UTC procesó tres trabajos sin error; cero eventos fallidos y cero operaciones Square que requieran atención técnica. Las incidencias económicas abiertas de fixtures son resultados esperados y no errores de la cola.

Comandos y referencias exactas en PAYMENT_STAGING.md. Evidencia local ignorada: adjustment-partial-open-evidence.json, adjustment-final-evidence.json, refresh-evidence.json, stripe-normal-return-evidence.json, return-regression-red.log, return-regression-final.log y adjustments-ci.log. Capturas sin secretos: adjustments-published-panel.png y refund-published-panel.png. Los helpers de solo lectura conservan aserciones; antes del ciclo automático algunas fallaron por estado todavía pendiente y pasaron después. No repetir los preparadores o cargos para comprobar estado.

Comprobación posterior a la publicación principal: ES/EN/PT HTTP 200, www 308, rutas privadas no-store, cron anónimo 401 y pagador inválido 400. Trece scripts públicos sin coincidencias de las credenciales privadas comprobadas. Variables efectivas verificadas en ambos proyectos: principal disabled y staging solo stripe_sandbox y square_sandbox.

Límites: no se ensayaron pagos reales, caducidad natural de credenciales, teléfonos físicos ni un ciclo mensual futuro. R2 de staging y registro público/SMTP siguen fuera de estas verificaciones. No se necesita intervención del titular para estos cuatro recorridos. No se tocaron Aimos ni datos reales de alumnos. Los proveedores de gymindex.app siguen desactivados y staging solo admite Sandbox.

## Staging: cuota pagada, tarjeta, baja y cola resuelta, 18 de octubre de 2026

Encargo completado en el entorno aislado con datos de alumno ficticios y el correo del titular expresamente autorizado. Código 5f057edff6ffe65b09964c5692378cc84cfc0dc1, CI 39080862576 aprobada sobre ese commit. Staging Ready dpl_7MWjVD8r1JZfWPap9SkLBigFA5bS. gymindex.app y www verificados Ready en dpl_FgNp6E7d2uXFSHUgk5neqkep3FDr, mismo commit.

Se aplicó la migración 55 solo a Supabase staging. La base principal conserva 54 migraciones y sus proveedores de cobro desactivados. El nuevo código no llama a las funciones Square nuevas cuando el proveedor está desactivado; aplicar 55 en la base principal forma parte de una futura habilitación autorizada, no de esta prueba. No se cambió ninguna credencial, cuenta real, contrato comercial ni Aimos.

Correcciones comprobadas:

- Validación del correo antes de crear la operación de checkout, dentro de la transacción. Se admiten contactos de prueba con buzón real solo en el proyecto, origen, base y aplicación Sandbox autorizados, y solo desde la lista de destinatarios de correo configurada. Local continúa limitado a example.test. Usuarios de academia y anónimos no pueden invocar la función privilegiada ni ampliar la lista.
- Los avisos sin vinculación consultan la referencia exacta del cliente en Square. Solo se clasifican como externos si el contrato no existe en esta base y tampoco existen cliente ni recurso vinculados localmente. Se conserva la evidencia y auditoría. Referencias ausentes, ambiguas o contratos conocidos siguen pendientes de conciliación; no se asocian por correo ni importe.
- Se revisó la operación histórica rechazada antes de llamar al proveedor. La búsqueda exacta de su contrato en Square devolvió cero clientes; la base no tenía recursos, cuotas ni pagos. Reparación acotada y auditada en staging: intento expirado y baja cerrada sin inventar un pago. Los 14 avisos antiguos de España e Irlanda quedaron clasificados y conservados. El ciclo automático de las 23:57 UTC procesó 22 trabajos sin errores; cero solicitudes Square que requieran atención.

Recorrido externo nuevo, contrato sintético 3a1c6376-f82b-46c7-bb32-b4ed6d35cf16:

1. Cuota mensual de 12 EUR, formulario real de Square, Visa ficticia y desafío 3DS completados en el navegador normal. Suscripción 09259be6-37ff-4d09-a278-6c749a972b7a. API externa: factura PAID, pago COMPLETED, una suscripción y un solo pago. Conciliación automática, cobertura del 18 de octubre al 18 de noviembre exclusivo.
2. Código enviado por Resend, estado Delivered y eventos firmados recibidos en staging. Se obtuvo del mensaje real, se introdujo en el navegador y se habilitó la gestión del pagador. No se usó un código extraído de la cola de la base.
3. Sustitución por una Mastercard ficticia mediante el formulario. La API de Square confirmó otro card_id en la misma suscripción; factura, pago e importe permanecieron exactamente iguales. No se creó una segunda suscripción ni se saldó deuda mediante un cambio de tarjeta.
4. Baja al final del período desde la página del pagador. Justificante con logo enviado por el programador alojado a las 00:00 UTC y entregado. El ciclo de conciliación de las 00:02 UTC procesó siete trabajos sin error; renews false y cancellation_sync_pending false. Square devuelve una acción CANCEL para el 17 de noviembre, último día activo, mientras el límite exclusivo del período de gymindex es el 18. La primera comprobación comparaba ambas fechas como si fueran equivalentes y falló; se contrastó la definición oficial y la acción programada. No se cambió la cobertura para hacer pasar esa comparación. Consulta con permisos normales: 17 de noviembre covered, 18 ended. No se adelantó el calendario del proveedor.

Verificaciones: 46 pruebas unitarias, 52 PostgreSQL/PGlite, tipos, lint, generación de tipos y compilación aislada aprobadas. La CI exacta también incluye compilación y exportación. Las pruebas locales de transporte son simuladas y se distinguen de las consultas y cobros externos anteriores. Peticiones reales sin verificación rechazan cambio de tarjeta y baja; repetir el cargo devuelve confirmation_pending y conserva el único pago. Playwright CLI comprobó ES/EN/PT a 390 y 412 píxeles: sin desbordamiento, enlace privado retirado del fragmento y actualización de estado HTTP 200. Esto no acredita un teléfono físico. El error HTTP 400 al abrir /pay sin enlace en una sesión vacía corresponde al rechazo esperado de esa petición.

Comprobación posterior a la publicación: ES/EN/PT HTTP 200, www 308, privado no-store, cron anónimo 401 y pagador inválido 400. Trece scripts públicos inspeccionados sin coincidencias de las credenciales privadas comprobadas. Vercel principal mantiene PAYMENTS_PROVIDER disabled y las variables específicas ausentes, cuyo valor efectivo es disabled; staging tiene únicamente los dos proveedores Sandbox. La primera comprobación de variables exigía una clave explícita y falló al estar ausente; se verificó el valor predeterminado en el código sin modificar configuración. Seis correos entregados y doce eventos en staging. Lectura de la base principal: conserva seis eventos históricos y no incorpora los cuatro nuevos de este recorrido. A las 00:07 UTC, conciliación sin fallos, sin eventos fallidos pendientes y cero operaciones Square que requieran atención.

Delivered acredita aceptación por el servidor destinatario, no lectura en Gmail. Renovación de tokens, reembolso, disputa, teléfonos físicos y retorno automático normal de Stripe mantienen los límites anteriores; no son fallos nuevos ni se han presentado como ensayados aquí. No hace falta intervención adicional del propietario para esta entrega. Cobros reales siguen desactivados.

Comandos y artefactos sin secretos en PAYMENT_STAGING.md. Los helpers que preparan o reparan fixtures no se ejecutan para comprobar estado.

## Staging: DNS, Irlanda y correo, 18 de octubre de 2026

El acceso normal a staging.gymindex.app quedó comprobado a las 23:25 UTC del 17 de octubre, 01:25 del 18 en Madrid. Los registros de Namecheap ya eran correctos. Los dos resolutores del proveedor de Internet conservaban NXDOMAIN con un SOA anterior; tras caducar esa respuesta, DNS del sistema, HTTPS con validación TLS y navegador habitual funcionaron. Se vació la caché local. No se cambiaron DNS del PC, hosts ni controles de seguridad.

Irlanda: conexión OAuth completada desde el navegador normal, con retorno automático a staging y sin trasladar el callback. Se reutilizó el consentimiento existente del mismo vendedor Sandbox. Credenciales cifradas, local irlandés y EUR comprobados por API. Sede vinculada y preferencia Square guardadas en el panel. Una mensualidad ficticia de 12 EUR se cobró mediante el nonce público Sandbox, no introduciendo otra tarjeta en el navegador. El ciclo automático de las 23:32 UTC recibió y procesó los avisos, registró una factura pagada y un pago, y activó la cobertura. Preparar dos veces reutilizó la operación; repetir el cargo fue rechazado con confirmation_pending. Una nueva consulta confirmó que seguía habiendo un solo pago. El pagador muestra acceso autorizado en el navegador normal.

Correo: con autorización expresa se crearon una clave Resend de envío limitada al dominio gymindex.app y un webhook independiente de staging con siete eventos. Credenciales solo en archivos ignorados y Vercel gymindex-staging; envíos limitados a las dos direcciones autorizadas del titular. El programador alojado envía correo elegible cada cinco minutos y no hace peticiones en vacío. A las 23:20 UTC envió la invitación y el justificante de baja sin errores ni invocación manual del worker. Un código de verificación anterior también fue entregado. Resend y los avisos firmados confirman tres mensajes entregados, cada uno con un intento. Esto acredita aceptación por el servidor destinatario, no lectura en Gmail.

Recorridos: código obtenido del mensaje real en Resend, verificación del pagador y comunicación de baja; invitación obtenida del correo real, aceptación y acceso como instructor limitado a la sede asignada. Las consultas con ese usuario normal devolvieron solo su sede y ningún contrato financiero. Su identidad de prueba se preparó en la base aislada porque las altas públicas están cerradas; no es una prueba nueva del registro público o de Supabase SMTP. La primera prueba de correo en navegador usó la resolución pública aislada anterior al arreglo DNS. La conexión y la cobertura de Irlanda sí se probaron después con DNS normal.

Correcciones: etiquetas de instalación en Resend y filtro tras verificar la firma, para separar entregas y rebotes de pruebas. La comprobación de Vercel encontró APP_ENV=staging en ambos proyectos: se conservan esas restricciones y se deriva el identificador de correo del APP_URL canónico, que sí es distinto. Solo gymindex.app admite mensajes antiguos sin etiqueta. El caso falló primero y quedó cubierto por regresión. Una lectura de la base principal detectó seis avisos anteriores de envío/entrega procedentes de staging, sin rebotes, que se conservan como auditoría; no se borraron datos. Se retiró el botón de los correos de código y justificante, que abría /pay sin el enlace privado necesario; el código indica volver a la página donde se pidió. Logo y ES/EN/PT conservados.

Código final d6713bee9a5738142cd1e212e3ac12b02f96f742, que incluye 8a1dad9. Vercel Ready: staging dpl_ES1QRMWP6EvKP2XntFwhn6YB8YpU; gymindex.app dpl_wPcMLTjJ8TmG4MpEYG6YaDzrL9Zg. Sin migraciones nuevas ni cambios manuales de datos de negocio en producción. Pagos reales y proveedores de cobro de gymindex.app siguen desactivados.

Verificaciones: npm test, 43 aprobadas; seis pruebas PostgreSQL dirigidas de correo/invitaciones aprobadas; tipos, lint y compilación aprobados. CI 39079841792 aprobada sobre el commit exacto d6713be, incluida la suite completa de base de datos, generación de tipos, compilación y exportación. Se verificaron rechazos HTTP 401 del cron anónimo y 400 del webhook sin firma; un evento sintético firmado de otro entorno fue ignorado y no persistió. No se presenta ese evento artificial como entrega de Resend. Once scripts públicos de staging y trece de producción sin coincidencias de las credenciales privadas inspeccionadas. ES/EN/PT, redirección www y ausencia de caché compartida privada comprobadas en producción.

Pendientes observados, sin ocultarlos: siete avisos Square corresponden a un contrato de la antigua prueba local, identificado en .local/square-fixture.json y ausente en la base de staging. Quedan en square_unmapped_resource; no se asociaron por correo ni se copiaron sus contratos. Además, el contrato sintético usado para probar correo no llegó a cobrar: su dirección autorizada fue rechazada por el requisito Square @example.test antes de crear recursos externos. La baja dejó square_cancellation_requires_review. Por ello la cola global de conciliación aún muestra atención requerida y respuestas 503; esto no invalida el pago irlandés confirmado, pero impide afirmar que toda la cola esté limpia. Falta tratar explícitamente estos residuos de pruebas y repetir cambio de tarjeta y baja con un contrato pagado y correo entregado en el mismo recorrido, sin retirar los controles de destinatarios. R2 de staging continúa desactivado. El retorno automático normal de Stripe y la renovación de tokens, devolución y disputa alojadas no se repitieron en esta sesión.

Comprobación posterior al despliegue final: segundo código entregado a las 23:42 UTC, con logo, instrucciones corregidas y sin botón a /pay. Validado en el navegador normal usando el mensaje recibido en Resend. Total: cuatro correos entregados y ocho eventos de envío/entrega en staging. La base principal mantuvo sus seis eventos históricos, sin incorporar los dos nuevos; una prueba artificial de rebote firmada con etiqueta staging también fue ignorada allí, sin persistencia. CI exacta 39079841792 aprobada y ambos alias verificados Ready.

Comandos de comprobación de solo lectura y capturas sin secretos en PAYMENT_STAGING.md. No se necesita una credencial adicional del propietario para los pendientes técnicos indicados. No hubo cobros reales ni cambios en Aimos.

## Staging de pagos, 18 de octubre de 2026

Autorización expresa para staging.gymindex.app y proyectos separados gymindex-staging. Supabase Free Frankfurt, 54 migraciones sobre una base nueva, tres organizaciones sintéticas y altas públicas desactivadas. Vercel separado, variables Sandbox protegidas y barreras de proyecto, dominio, base e identidades de proveedor. No se copiaron datos de producción ni se activaron planes, facturación nueva, biometría o cobros reales. Aimos no se modificó.

DNS y certificado configurados. El error inicial al guardar el webhook de Square desapareció al reintentar después de disponer de HTTPS. Webhook Enabled, 15 eventos, firma instalada solo en staging. OAuth conserva el callback alojado. Stripe tiene un webhook independiente. La conciliación está programada en Supabase cada cinco minutos; se observaron ejecuciones de pg_cron, respuestas HTTP 200 de pg_net y actualización real del estado económico, sin ejecutar el worker desde el PC.

Verificado externamente en staging:

- Stripe mensual 49 EUR y anual 490 EUR: Checkout alojado, tarjetas ficticias, sesiones complete/paid, una suscripción activa por cliente, ocho eventos recibidos automáticamente y procesados. Paneles mensual y anual muestran Suscripción activa y una sede contratada.
- Square España: OAuth del vendedor Sandbox existente, credenciales cifradas persistidas y asignación de sede guardada mediante el panel. Formulario real de tarjeta, tokenización y desafío 3DS Sandbox completados para una mensualidad. Segunda mensualidad del mismo correo de pagador y mes suelto cobrados usando el nonce público de pruebas de Square por la API alojada. Esto último es una prueba de integración externa, no una segunda prueba de introducción de tarjeta en navegador.
- Tres contratos con un pago cada uno, dos suscripciones distintas y un pago único sin suscripción. Avisos externos recibidos con firma y procesados por el programador alojado. La repetición de preparar conserva la operación; repetir el cargo devuelve confirmation_pending sin crear otro cobro. No se han inyectado eventos falsos como prueba de entrega.
- Pagador a 390 por 844: cobertura activa visible, ancho sin desbordamiento y enlace secreto retirado del fragmento. El simulador 3DS de Square emite un TypeError propio; el desafío y el cobro concluyeron. No equivale a probar un teléfono físico.

Límite de navegador: el DNS predeterminado del PC y el navegador de esta conversación no resuelven staging.gymindex.app. El usuario confirmó finalmente que tampoco le carga. DNS públicos y servicios externos sí resuelven, certificado válido y HTTPS 200. QA usó el registro público de Vercel solo en su navegador aislado, manteniendo validación TLS. La vuelta OAuth de España se abrió en la sesión original de QA, conservando comprobación de cookie/state; no se omitieron controles. El retorno automático completo en un navegador normal sigue pendiente. Irlanda no quedó conectada en staging por este bloqueo. No se cambiaron DNS del sistema, hosts ni protecciones del navegador.

Baja al final del período comprobada con el usuario normal de la academia ficticia. El ciclo automático de las 22:57 UTC la sincronizó con Square. La API del proveedor confirma cancelación programada; gymindex muestra renews false y cancellation_sync_pending false, con el pago conservado. Consulta de la regla de asistencia: 17 de noviembre cubierto, 18 de noviembre finalizado. Se comprobaron esas fechas mediante p_at, sin cambiar el reloj ni esperar un mes.

Código cc5685fbac0d367a081a5f37a1e1347ae4e57989 publicado Ready: staging dpl_qYtS7k4KYwcPGZDphaqjATKQTycL y gymindex.app dpl_G4kWB8J5FswBWNm5WvHofXE75WGG. Los proveedores de la web principal siguen desactivados. Smoke posterior: ES/EN/PT 200, www 308, privado no-store, cron anónimo 401, pagador inválido 400 y trece scripts públicos sin coincidencias de las credenciales privadas inspeccionadas. En staging, webhook Square sin firma devuelve 400.

Verificaciones de código: 40 pruebas unitarias, 52 PostgreSQL/PGlite con TZ=UTC, tipos, lint y compilación aislada aprobados. CI real 39075190406 aprobada sobre 83c8c62. Antes fallaron tres fixtures que confundían la fecha UTC con la de Madrid; se reprodujeron y corrigieron manteniendo sesión SQL UTC y aserciones. cc5685f solo ajustó el script de provisión y documentación: ruta SQL absoluta, diagnóstico privado redactado, lint y ejecución real del script correctos. No se presenta la CI anterior como CI de ese commit posterior.

Reproducción, archivos de evidencia y pendientes concretos en PAYMENT_STAGING.md. Correo y R2 están desactivados en este entorno: no se verificó entrega de correos ni autoservicio que exige código por correo. Renovación de credenciales, reembolso y disputas siguen con evidencia local previa; no repetidos en staging. No confundir pruebas Sandbox con autorización comercial.

## V5 B, primera entrega de importación

Continuación autorizada por el propietario tras V5 A. Migración compatible 54 y recorrido Alumnos, Importar CSV. Máximo 250 filas y 128 KB, revisión en páginas de 25, errores por fila y confirmación antes de persistir. IDs ligados a organización, sede y origen; reserva de la sede para concurrencia y capacidad. El CSV no se almacena. Se conservan cambios manuales y se señalan conflictos sin sobrescribir. No se crean contratos ni importes y no se envían invitaciones. El proceso de incidencias existente puede generar el resumen habitual al responsable.

La revisión encontró y corrigió la etiqueta de paginación, la posición de la casilla y la lectura de errores en móvil. Las pruebas detectaron un resumen económico generado por el worker existente; se ajustó la comprobación al requisito de no enviar invitaciones, manteniendo el resumen y sin ocultar envíos de otro tipo. Se corrigió además una espera de navegación de la prueba WebKit que confundía la tabla anterior con la pantalla de destino.

Verificación automática real en GitHub de la base V5 A: https://github.com/luucabg/gymindex/actions/runs/39068371887, éxito. No usa secretos. Resultados nuevos de B: 38 pruebas unitarias, 52 pruebas PostgreSQL/PGlite, tipos, lint y compilación aprobados. Navegador con Auth local en escritorio Chrome, iPhone WebKit y Android Chrome: tres recorridos completos aprobados. Incluyen revisión sin escritura, filas inválidas, nombres coincidentes, caída de red, repetición, corrección, idiomas y dos confirmaciones concurrentes que crean un solo registro. Datos sintéticos y proveedores desactivados. Capturas en .local/v5b/screenshots. Publicados fd79ad1 y el ajuste final 25a35781ce37862a5705c91e3ecefe99607b769e. Este ajuste conserva sede y nombre de lista al corregir el archivo; se repitieron los tres recorridos, tipos y lint, y Vercel compiló la versión exacta. CI del importador fd79ad1 aprobada: https://github.com/luucabg/gymindex/actions/runs/39069929363. No se presenta como ejecución de CI del ajuste posterior.

Publicación de 25a3578 comprobada en GitHub/Vercel, Production, despliegue dpl_22dxT65ZPxPp45XA2Be6dNnBrpEY. Copia previa de esquema, datos y roles en .local/v5b/publish. Migración 54 aplicada sin cambiar filas de negocio; trece tablas conservan recuentos y huellas. La ruta privada de importación exige sesión y no permite caché compartida. ES/EN/PT, redirección www, cron sin secreto y enlace de pagador inválido comprobados por HTTP; trece scripts públicos inspeccionados sin coincidencias de credenciales privadas. El recorrido autenticado con escrituras se probó en Supabase local, no sobre datos alojados.

El lote máximo de 250 filas creó 250 alumnos sintéticos en Supabase local; repetirlo creó cero y reconoció los 250 existentes. Primera operación: 759 ms en ese PC, sin extrapolar rendimiento alojado. El caso de volumen y el rechazo de 251 filas quedan también en tests/db/student-import.test.ts.

Estado histórico de esta entrega B: staging aún no estaba autorizado. La autorización y los recursos posteriores figuran en la sección inicial.

Backlog posterior: importación de saldos y cobertura con procedencia; contactos/tutores y recepción. Biometría y cobros reales siguen desactivados.

## Entrega anterior V5 A

V5 etapa A, 17 de octubre de 2026. Matriz vigente en PROJECT_STATUS.md. Historial previo en STATUS_HISTORY.md y Git. Esta entrega conserva Stripe, Square, interfaz, idiomas, precios y PWA.

## Implementado

Migraciones compatibles 52 y 53. Incidencias paginadas con total, filtros y RLS. La lectura ya no carga todos los nombres ni recalcula toda la academia. Actualización por alumno afectado y ciclo temporal existente. Contacto auditado separado del pago y del cierre económico.

Limpieza con lotes continuados, reserva por objeto, límite temporal y de volumen, timeout y reintentos. Un fallo no impide borrar otros objetos. Métricas de correo, conciliación y archivos en el panel de plataforma con MFA. Correo y conciliación con mayor capacidad acotada; fallos de correo dejan de devolver éxito HTTP.

Aviso SaaS explícito sin inventar gracia. Validación de configuración para staging sin activar proveedores. Exportador existente ampliado, CI reproducible, ensayo aislado de restauración y plan B sin implementación.

## Comprobaciones nuevas ejecutadas

- Node v24.19.0.
- npm test: 36 aprobadas.
- npm run test:db: 50 aprobadas. Incluye deuda anterior tras pago reciente, cobertura, bajas, permisos, deduplicación y recuperación por conciliación con datos/dobles locales.
- Pruebas dirigidas operations-v5 y saas-lifecycle: seis aprobadas tras la revisión final. 45 incidencias entre sedes; alumno/contacto/estado/fecha; instructor y otra organización sin información financiera; auditoría sin resolver causa.
- Limpieza: 205 archivos caducados más uno vigente, bytes locales reales y un fallo de almacenamiento inyectado. Primera ejecución, 200 procesados y 199 borrados; segunda, cinco borrados; tercera, recuperación del pendiente. Reservas concurrentes, finalización con reserva falsa y vigencia comprobadas. No es una prueba de fallo de R2.
- npm run db:types, npm run typecheck, npm run lint, npm run build y git diff --check: correctos.
- Playwright operations-v5: escritorio Chrome, iPhone WebKit y Android Chrome aprobados. Recorrido con Auth y base Supabase locales, navegación, filtros, contacto, ES/EN/PT, sin desbordamiento y cron sin secreto rechazado. Son emulaciones, no teléfonos físicos.
- Playwright platform: MFA real de Auth local, tres filas operativas, invitación piloto y navegación, aprobado. Ajustado el selector del listado de academias porque ahora existe también una tabla de procesos; no se ha rebajado el resultado esperado.
- node scripts/restore-rehearsal.mjs: dump/restore PostgreSQL en dos bases nuevas, permisos y cuarentena de correo aprobados; cero llamadas externas. Auth mínimo de prueba, no una recuperación integral de Supabase.
- node scripts/export-review.mjs: ZIP generado y listado verificado, incluye vercel.json, CI y documentos V5; sin rutas excluidas ni patrones de credenciales reconocidos. El archivo está en .local/review y no se sube a Git.

Durante la revisión se corrigió un error UTF-8 del nuevo aviso y se ajustaron selectores ambiguos de las pruebas. No se silenció ninguna comprobación. Capturas sintéticas: .local/v5/screenshots/inbox-desktop.png, inbox-iphone.png, inbox-android.png y operations-platform.png.

## Límites de aceptación

A01 a A05, A10, A11, A12 y A14 tienen comprobaciones locales nuevas pertinentes. A06 demuestra borrado físico local y preservación de archivos vigentes; la política HTTP de caducidad existente no se modifica, y no se ha ensayado pérdida/recuperación completa de R2 en V5. A08 pasa en pruebas locales de eventos y conciliación, sin repetir pagos externos. A07 solo puede confirmarse para ejecutores ya alojados; los pagos alojados siguen desactivados y no se ha hecho una prueba apagando físicamente el PC. A09 tiene evidencia posterior al despliegue de invocación programada de conciliación, resultado HTTP y métrica persistida, además del rechazo de los tres endpoints sin secreto. A13 queda parcial: esquema/datos/RLS sintéticos restaurados, no Auth completo, Vault ni almacenamiento externo.

## Publicación

Comprobada antes de publicar la identidad del repositorio privado luucabg/gymindex y el proyecto Vercel gymindex en lucabenidze10-6756. La API usada para inspección de Vercel devolvió 403 por credencial antigua; se verifica mediante la sesión web existente, sin ampliar accesos.

Código db7b5fe88fdeb3f3b2dd5f04661536e2d65cd904 publicado por GitHub main. Vercel dpl_CtqUpq5K4Jd2bmuuFCnSVgPWBx76, Ready y dominio gymindex.app asignado, comprobados en la sesión web correcta y en el estado de commit de GitHub.

Copia previa de esquema, datos y roles en .local/v5/publish. Migraciones 52 y 53 aplicadas; trece tablas de negocio conservan sus recuentos y huellas, descontando solo las nuevas columnas de mantenimiento. No se cambió ninguna variable alojada ni se instalaron credenciales Sandbox.

Actualizado el programador existente de archivos a `3-59/5 * * * *`, con comprobación de trabajo elegible antes de hacer HTTP. POST de limpieza publicado: 200, cero pendientes, cero fallos, métricas persistidas. No se atribuye a esta llamada un borrado físico de R2: no había objetos caducados. El cron diario de Vercel sigue como respaldo.

Comprobación HTTP nueva: ES/EN/PT 200, redirección www 308, acceso anónimo privado remitido a login con no-store, cron sin secreto 401. Trece archivos JavaScript públicos inspeccionados sin coincidencias con credenciales privadas configuradas. Esto no sustituye una auditoría integral de seguridad.

Observación posterior al despliegue, 17 de octubre, horas UTC: correo despachado a las 20:20, conciliación a las 20:22 y archivos a las 20:23. La conciliación terminó sin error a las 20:22:01 y dejó su métrica con cero avisos procesados y cero fallos. Correo y archivos no hicieron una nueva petición HTTP porque no había trabajo elegible; su despacho no se presenta como entrega de mensajes ni borrado externo. Las doce respuestas de pg_net disponibles de la última hora eran 200. Los POST sin secreto a files, mail y billing dieron 401; un enlace de pagador inválido dio 400. Evidencias locales en .local/v5/hosted-after.json, cron-unauthorized.json y .local/qa/v3-publish-check.json. No se han repetido pagos Sandbox externos ni activado cobros alojados.

## Arranque y siguientes pasos

Comandos y recuperación en OPERATIONS_V5.md. Usar el runner con --payments-disabled para estas pruebas locales. No conectar trabajadores a una base restaurada sin cuarentena y conciliación.

No hace falta una nueva credencial para el trabajo local de A. Quedan decisiones humanas para un staging de pagos separado y la política comercial de gracia. No habilitar live ni instalar las claves locales en Vercel. Etapa B, solo plan en STAGE_B_PLAN.md.
