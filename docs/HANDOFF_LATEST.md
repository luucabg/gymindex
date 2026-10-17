# Entrega y reanudación

## Staging de pagos, 18 de octubre de 2026

Autorización expresa recibida para staging.gymindex.app, proyectos nuevos gymindex-staging y claves Sandbox. Se crearon Supabase Free Frankfurt y Vercel en las cuentas verificadas; no se contrataron planes. La base nueva tiene 54 migraciones y tres organizaciones sintéticas, sin copiar datos de gymindex.app. Configuración, recursos y reproducción en PAYMENT_STAGING.md.

Implementadas barreras compartidas de entorno para compilación y ejecución: proyecto Vercel, destino, origen, base y cuentas exactos. Stripe y Square solo se habilitan dentro de ese contexto y con sus credenciales de prueba. Se mantienen las barreras de live. Aviso visual solo para staging. Script de conciliación programada preparado, pendiente de que el endpoint alojado sea accesible.

Pruebas: 40 unitarias aprobadas, tipos y compilación con configuración aislada correctos. Lint inicialmente inspeccionó la nueva carpeta generada de Next y falló; se añadió esa carpeta a las exclusiones de artefactos, sin excluir fuentes, y la repetición pasó. Auth Supabase alojado de staging: tres fixtures creados, escrituras mediante usuarios normales, escritura entre organizaciones rechazada y registro público desactivado comprobado. Stripe: cuenta Sandbox y cuatro precios consultados por API, webhook nuevo específico creado. Ningún pago nuevo de esta entrega está todavía confirmado.

Despliegues 24d45bc comprobados Ready en ambos proyectos. Web principal: ES/EN/PT HTTP 200, www 308, privado sin caché compartida, cron anónimo 401, enlace de pagador inválido 400 y trece scripts sin coincidencias de credenciales privadas. Namecheap ya tiene el CNAME staging y Vercel lo valida; falta completar la propagación y HTTPS. OAuth Square conserva el callback de staging tras volver a abrir su configuración. Crear el webhook produjo un error de Square; todavía no existe una firma de staging.

CI 39074520337 detectó tres pruebas que usaban current_date UTC para una sede de Madrid. Los tres fallos se reprodujeron; se corrigieron las fechas de los fixtures, conservando la sesión SQL en UTC y las mismas aserciones. Repetición: 3 de 3 dirigidas y 52 de 52 PostgreSQL/PGlite aprobadas con TZ=UTC. No se cambió la lógica de pagos para hacerlas pasar.

Pendiente: webhook Square, OAuth alojado, tarjeta, entrega real de eventos, repetición y conciliación automática. No confundir estos recorridos pendientes con las verificaciones externas locales anteriores.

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
