# Asistencia por foto V2

## 28/12/2026 · Captura presencial

La cámara de referencia se abre en la ficha y la del grupo en la clase. Solo se muestra al supervisor asignado y con todas las autorizaciones activas. La [guía del operador](RECOGNITION_PRODUCTION_PREPARATION.md) recoge los requisitos y el orden de revisión. La interfaz en español, inglés y portugués separa guardar la imagen, solicitar el análisis y confirmar la asistencia. La demo pública sigue siendo una simulación.

## Auditoría previa

Base local revisada en `2098ec4`. La entrega V2 es local y se apoya en la arquitectura existente de Next.js, Supabase, almacenamiento privado y Stripe. La evidencia histórica de staging y producción se consulta en `RELEASE_READINESS.md`. Los resultados históricos no acreditan esta versión.

| Recorrido | Estado previo | Evidencia y hallazgo |
| --- | --- | --- |
| Academias, sedes, sesiones y permisos | Implementado y probado anteriormente | RLS y funciones con ámbito de academia y sede. Las escrituras pasan por comprobaciones de rol y de acceso al SaaS. Hay suites PGlite y Auth local. |
| Asistencia manual | Implementada y probada anteriormente | `record_attendance` hace un upsert por sesión y alumno. La tabla densa, las peticiones por fila y el estado «Ausente» sin registro dificultan la revisión móvil. Faltan conflictos explícitos entre dos listas editadas a la vez. |
| Demo pública | Implementada, simulada | Estado React y resultados fijos. La revisión presenta cuotas junto a caras y empieza con todas las coincidencias seleccionadas. No hay un recorrido separado de corrección y casos desconocidos. |
| Fotos ordinarias | Implementadas y probadas anteriormente | Reserva y finalización privadas, validación de imagen, caducidad y borrado. Las fotos de clase y de perfil tienen fines distintos. |
| Consentimientos y reconocimiento | Implementados parcialmente, sujetos a validación | Consentimiento versionado, permisos, AWS Rekognition, cola con leases, revisión y cancelación. El alta biométrica usa una foto de perfil y el lote puede enviar la foto entera al proveedor después de una declaración. El filtro de candidatos actúa después de transmitirla. |
| Activación del piloto | Bloqueada | Producción tiene una puerta cerrada en código. Las autorizaciones y ensayos históricos de staging no demuestran que se pueda garantizar la exclusión de terceros de un nuevo lote. |
| Cuotas e importación | Implementadas y probadas anteriormente | CSV con previsualización, validación por fila, duplicados y saldos de apertura optativos. Revisión económica, pagos manuales e incidencias ya disponibles por rol. Square real permanece sujeto a habilitación. |
| Precios y contratos | Implementados y probados anteriormente con un acoplamiento | Stripe conserva los precios de una suscripción, pero la aplicación valida las renovaciones y ampliaciones contra los identificadores de la oferta actual. La petición de Checkout tampoco guarda sus precios al primer intento. |
| Onboarding y resumen | Implementados | Alta de equipo y sede con acceso a alumnos, clases y cuotas. El resumen muestra próximas clases e incidencias. Falta distinguir las clases que necesitan cerrar la lista. |
| Medición | Parcial | Hay auditoría operativa, estado de trabajos y consumo de operaciones. Faltan mediciones comparables del recorrido completo y coste real observado. |

La primera comprobación dirigida ejecutó 30 pruebas unitarias de facturación, importación y reconocimiento sobre la base anterior al cambio. Ninguna llamada a AWS, Stripe ni Square forma parte de esa comprobación.

## Recorridos y decisiones

- **Hoy.** Muestra las clases en curso, las próximas y las listas sin cerrar de los últimos siete días. La primera acción abre la lista de la clase en curso o una lista pendiente. Se pueden posponer las listas pendientes y el recordatorio de cuotas vencidas en el dispositivo, por usuario, academia y vista de sede. La preferencia caduca al cambiar el día de la academia. Las cuotas, incidencias y clases siguen consultables en sus pantallas.
- **Primera utilidad.** Se conserva el alta de equipo y sede, con horario opcional. El resumen enlaza con el CSV y la primera lista. Importar utiliza la validación, previsualización y deduplicación que ya existen. Las cuotas distinguen lo esperado, lo registrado y lo que necesita revisión. Un pago externo sin vincular requiere comprobación del responsable. No se genera un saldo desde una foto.
- **Lista.** Buscar por nombre, marcar, desmarcar y confirmar en una transacción. Las personas sin marcar conservan su estado. El borrador conserva identificadores y marcas de esta clase en la misma pestaña, con alcance de usuario y academia. Al volver o recargar se compara con el registro confirmado. Si la versión cambió, el profesor revisa sus marcas antes de confirmar. Los reintentos de la misma confirmación son idempotentes. El guardado queda identificado con actor y fecha.
- **Portada.** Mensaje y prueba sin tarjeta en ES, EN y PT. El bloque «Asistencia por foto» identifica la demostración simulada y ofrece consultar disponibilidad por correo. Usa una foto de grupo ficticia y una lista en memoria. Permite corregir una propuesta, decidir qué hacer con un resultado desconocido, añadir presencia manual y confirmar un ejemplo.
- **Precio y contrato.** `publicSaasOffer` controla los precios nuevos que se muestran. La primera petición de un Checkout nuevo guarda una instantánea de versión, precios Stripe, importes, moneda, periodicidad, impuestos, sedes y límites antes de crear la sesión en Stripe. El registro de operación aporta la fecha de solicitud. La confirmación del contrato y las renovaciones siguen en Stripe. Reconciliación y ampliaciones leen la instantánea. Los Checkout anteriores conservan la referencia original de su periodicidad con `STRIPE_PRICE_MONTH_BASE`, `STRIPE_PRICE_MONTH_EXTRA`, `STRIPE_PRICE_YEAR_BASE` y `STRIPE_PRICE_YEAR_EXTRA`. Esos identificadores deben seguir apuntando a los precios originales aunque se archiven para nuevas compras. Una sesión antigua pendiente con respuesta perdida requiere reconciliación antes de cambiar de oferta.
- **Experimentos.** La oferta vigente sigue en 49 € al mes o 490 € al año por la primera sede y 29 € al mes o 290 € al año por sede adicional. Los precios base de 79 € y 109 € se mantienen como propuestas. Cada oferta nueva requiere importes aprobados para todas sus combinaciones y nuevos identificadores Stripe por versión. La oferta para cinco fundadores y la protección de 24 meses quedan pendientes de una oferta y aceptación expresa. `protectedUntil` queda vacío en esta versión. Stripe sigue reservado a la suscripción de GymIndex y Square conserva el recorrido de cuotas de alumnos.

## Puertas del piloto y datos

El interruptor global de base de datos empieza apagado. Cada sede requiere revisión de privacidad, ensayo técnico, protocolo de captura aprobado y fecha de fin. Cada archivo de entrada requiere una comprobación del operador con el resumen SHA-256 de los bytes exactos y los consentimientos vigentes de las personas que aparecen. Las tablas de aprobación son privadas. El personal de academia puede revisar y confirmar sus propios resultados una vez autorizado, con los permisos de asistencia vigentes.

1. Antes de probar con personas, documentar la revisión profesional aplicable, incluida la finalidad, necesidad, alternativas, base jurídica, garantías y evaluación de impacto cuando corresponda. Acordar quién puede atestiguar la captura y cómo se verifica la participación voluntaria. [RGPD, artículos 7, 9 y 35](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679) y [AEPD, guía de control de presencia mediante sistemas biométricos](https://www.aepd.es/guias/guia-control-presencia-biometrico.pdf).
2. Preparar un grupo cerrado con adultos que hayan autorizado este uso y cuya edad e identidad se hayan comprobado. Excluir menores, invitados, empleados fichando su jornada y cualquier otra persona que pueda salir en el encuadre. Si hay dudas sobre el encuadre, usar la lista manual. Con la sede habilitada y un permiso para esa toma, el supervisor puede revisar el grupo y guardar la imagen en el almacenamiento privado desde la cámara del panel. Falta validar el recorrido alojado en una sede autorizada. La subida ordinaria de clase y la foto de perfil no habilitan este tratamiento.
3. Validar la cuenta, región, aislamiento de credenciales y colecciones por sede, exclusión de uso de datos y cupo de operaciones. Probar primero en un entorno aislado autorizado. El trabajador comprueba el resumen del archivo y revalida participantes antes de las llamadas de análisis. Una discrepancia en el número detectado detiene la búsqueda. Esa detección ocurre en el proveedor después de autorizar el archivo. El número detectado no prueba quién sale en la imagen. [AWS, colecciones de rostros](https://docs.aws.amazon.com/rekognition/latest/dg/managing-face-collections.html) y [AWS, IndexFaces](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_IndexFaces.html).
4. El profesor toma una decisión para cada propuesta. «Sin coincidencia» puede significar que un adulto autorizado carece de referencia o que la imagen no permite proponerla. Solo puede asignarse a alguien del grupo verificado. Las demás presencias se registran desde la lista manual. Se bloquea reintroducir automáticamente a alguien cuya presencia ya fue retirada manualmente.
5. Al retirar un permiso, cerrar la autorización de una sede o apagar el piloto, se bloquean la entrada, la búsqueda y la revisión afectadas. La limpieza cancela trabajos, elimina candidatos y caduca los archivos. El borrado de las referencias externas se confirma mediante la cola de eliminación. Conservar el acceso de borrado hasta vaciar esa cola. Una llamada externa que ya estuviera en vuelo puede finalizar; su resultado se vuelve a validar antes de guardarlo. Las asistencias que un profesor ya confirmó conservan su historial ordinario.

El archivo de referencia se marca para caducar al terminar la indexación o al retirarse. La foto de análisis caduca al cerrar la revisión, fallar, quedar fuera de autorización o terminar su plazo. El acceso se corta al caducar. El ejecutor elimina los bytes tras el margen de un minuto desde la caducidad y diez desde la creación, que protege frente a subidas en curso. Las fotos ordinarias siguen su política de 72 horas. Las descargas del piloto comprueban permisos en cada petición y se sirven sin enlaces al almacenamiento. Los resultados intermedios incluyen propuestas y cajas de recorte dentro de la sede hasta su confirmación o limpieza. Los logs operativos solo reciben estados y códigos acotados. Verificar la redacción de los logs alojados y el borrado en R2 y Rekognition, incluidos reintentos y copias, en un ensayo externo autorizado.

Para repetir las pruebas, usar Node 24 y las dependencias fijadas, Supabase CLI local, URL local comprobada por `scripts/local-v3.mjs`, `--payments-disabled`, correo y archivos locales. Los dobles de Stripe y AWS interceptan el SDK. Para una prueba externa posterior se requiere un proyecto aislado, las credenciales y el cupo correspondientes, y ejecutar los controles anteriores. La configuración de producción del reconocimiento continúa cerrada en código.

## Medición interna

Separar en el registro interno oportunidades, precio ofrecido, canal, compra verificada y motivo de rechazo cuando se conozca. Contar las consultas del piloto como interés. Usar contratos, facturas y bajas verificados para adquisición y retención. Medir soporte con el tiempo real dedicado, sin copiar conversaciones ni datos personales al registro de métricas.

Para activación, la primera importación o lista guardada se identifica mediante `students.imported`, `students.opening_imported`, `attendance.confirmed` y `recognition.faces_reviewed` en `audit_events`. Comparar su fecha con `organizations.created_at` y usar la primera acción completada. Las consultas de cuotas son lecturas y quedan fuera de este indicador. Registrar el tiempo desde que se abre Hoy hasta que se guarda la primera lista en las sesiones observadas.

Para comparar los dos métodos, usar la misma clase y un grupo comparable. Contar desde que el profesor busca la clase hasta que guarda, incluida preparación y recuperación. Registrar número de alumnos, método, segundos, correcciones, casos pendientes, fallos y minutos de soporte. `class_sessions` registra la última confirmación, su método y un tiempo parcial. `recognition_jobs` registra propuestas corregidas o ignoradas, fallos, intentos y operaciones reservadas. Agrupar por método y repetir varias sesiones por academia. Contrastar operaciones y almacenamiento con el coste real del proveedor en el periodo. Mantener los resultados de ensayos sintéticos en una tabla de evidencia separada de las mediciones del piloto. Quedan pendientes medidas reales de tiempo, coste, precisión, uso y conversión.

## Criterios de aceptación

| Nº | Criterio | Evidencia y alcance |
| --- | --- | --- |
| 1 | El precio público futuro respeta contratos anteriores | `saas-offer`, `saas-trial` y `saas-change` conservan precio, intervalo e idempotencia con dobles de Stripe. La base prueba que la instantánea es inmutable. |
| 2 | La demo rechaza fotos reales | Playwright completa la demo sin selector de archivo, peticiones al proveedor ni escrituras. |
| 3 | Procesamiento bloqueado por defecto | Configuración de producción cerrada y Supabase local con interruptor apagado y cero aprobaciones. PostgreSQL rechaza al usuario de academia que intenta habilitarlo. |
| 4 | La foto de perfil no crea referencias | `face-preparation` guarda la foto ordinaria y comprueba que el alta requiere una captura individual distinta. |
| 5 | Elegibilidad individual | PostgreSQL rechaza el permiso de un menor y la captura con una persona sin consentimiento vigente. La comprobación física de elegibilidad queda pendiente. |
| 6 | Exclusión de personas ajenas al grupo | La captura ordinaria se bloquea. La entrada del trabajador exige el archivo exacto y el grupo verificado. El adaptador simulado detiene la búsqueda si la detección discrepa. Falta validar la captura física supervisada. |
| 7 | Aislamiento | PostgreSQL impide leer archivos y listas de revisión ajenos. Playwright comprueba aislamiento de archivos con Auth local. Las colecciones externas quedan pendientes de ensayo para esta versión. |
| 8 | Sin asignación arbitraria | El adaptador deja pendientes resultados ambiguos y fuera del grupo. Playwright obliga a elegir o descartar una cara sintética. |
| 9 | Revisión humana | `face-preparation` verifica que procesar no crea asistencias. `face-review` confirma y comprueba el registro resultante con Auth local. |
| 10 | Sin ausencias automáticas | La prueba de la lista manual conserva «Sin marcar» y distingue una ausencia corregida. La revisión de dos fotos guarda solo presencias elegidas. |
| 11 | Sin duplicados | PostgreSQL prueba mismo archivo, dos capturas distintas de una clase y reintento. Playwright comprueba una respuesta de confirmación perdida. |
| 12 | Dos profesores | PostgreSQL y Playwright rechazan el guardado con una revisión antigua y conservan el borrador en el navegador. |
| 13 | Retirada y caducidad | `biometric-consent` y `face-preparation` bloquean entrada, revisión y propuestas afectadas. Se verifica la retirada antes de la limpieza. |
| 14 | Borrado | `operations-v5` verifica bytes locales borrados tras caducar una captura, margen de escritura y reintentos. Los candidatos caducan en PostgreSQL. La eliminación externa de objetos y referencias queda pendiente. |
| 15 | Alternativa manual | El fallo de análisis, la indisponibilidad del piloto y un error de red dejan disponible la lista. Se verifican recuperación y guardado manual en el navegador. |
| 16 | Logs sin imágenes ni biometría | Se revisaron los errores acotados y la exclusión de rutas privadas de los logs de Next. Falta comprobar la configuración de logs alojados. |
| 17 | Participación voluntaria | La lista se guarda con alumnado sin permiso facial. La cobertura de cuotas conserva sus reglas y el acceso del profesor sigue separado de finanzas. |
| 18 | Publicidad fiel | Playwright comprueba la distinción entre demostración simulada, funciones incluidas en el precio y registro, en ES, EN y PT. |
| 19 | Tarifas protegidas | Se prueban renovaciones simuladas y ampliación con los identificadores originales, duplicación de eventos y rechazo de un precio distinto. La prueba externa de Stripe queda pendiente. |
| 20 | Ensayos separados de resultados reales | Las pruebas se ejecutan en local con identidades, archivos y propuestas sintéticos. El plan de medición reserva el coste, uso y tiempos observados para un ensayo posterior. |

## Regresión observada en fichas

La tanda privada inicial encontró tiempos de espera en la consulta del historial de niveles. La consulta ahora usa las disciplinas que la ficha ya ha cargado y aprovecha el índice de historial por disciplina. En una comprobación con Auth local y una fila ficticia, la consulta anterior tardó 3.666 ms y la acotada, 12 ms. Ambas devolvieron el mismo registro. Los permisos y el límite de 30 cambios se conservan. Es una medición puntual del entorno local.

## Verificación local y reproducción

| Comprobación | Resultado |
| --- | --- |
| `npm test` | 147 pruebas aprobadas. Los ensayos de AWS y Stripe usan dobles de los SDK. |
| `node --experimental-strip-types --test --test-concurrency=3 tests/db/*.test.ts` | 137 pruebas aprobadas con PGlite, incluidas las regresiones de asistencia, permisos, borrado y precios. |
| `npm run db:types`, `npm run typecheck`, `npm run lint` | Tipos generados a partir de migraciones, verificación de TypeScript y lint completadas. |
| `node_modules/.bin/supabase.cmd migration up --local` | Migraciones 108, 109 y 110 aplicadas únicamente en el contenedor local. Después se actualizaron las definiciones revisadas de la migración 110 y se comprobó el esquema final. Interruptor facial apagado, cero sedes aprobadas y cero capturas autorizadas en el contenedor de prueba. |
| `node scripts/local-v3.mjs build --payments-disabled` | Compilación optimizada aprobada. |
| `playwright.public.config.ts` con `GYMINDEX_PUBLIC_BASE_URL=http://127.0.0.1:3001` | 56 pruebas públicas aprobadas en Chrome de escritorio, Chrome móvil emulado y WebKit. |
| Playwright privado con Auth local y perfiles de `playwright.release.config.ts` | 49 de 52 en la primera tanda de la compilación, con tres tiempos de espera en fichas en Chrome. Tras acotar el historial, la repetición dirigida aprobó 14 de 14 en Chrome y WebKit a 320 px. Incluye los tres fallos previos, asistencia con dos profesores y seis casos de gestión de alumnos en ES, EN y PT. |

Para reproducir el recorrido privado contra Auth y archivos locales, usar `node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config=playwright.release.config.ts` con una compilación local y el puerto 3001 libre. Para las comprobaciones públicas, arrancar `node scripts/local-v3.mjs start --payments-disabled`, establecer `GYMINDEX_PUBLIC_BASE_URL` al origen local y ejecutar `node node_modules/@playwright/test/cli.js test --config=playwright.public.config.ts`. WebKit se instaló con la versión fijada de Playwright.

Las capturas y salidas se conservan en `.local/asistencia-v2`. Se revisaron visualmente la portada, la demo y la lista a 320 px. La revisión estática de Impeccable no marcó fallos principales. Se mantiene el tamaño de 16 px para la entrada táctil, pese al aviso sobre la escala tipográfica. La primera tanda de navegador se ejecutó con un servidor de desarrollo que agotó el tiempo durante la compilación. Las comprobaciones de cierre usan la compilación optimizada y un ejecutor por suite. Las pruebas de preparación usan datos ficticios y dobles de los proveedores.

## Publicación del 10/11/2026

El commit `382419670ba17286f5901452dc1e9702b263512a` superó la verificación previa y la de `main`. Cada despliegue ejecutó su propia comprobación del mismo commit. Los alias de producción y staging quedaron asignados, respectivamente, a `dpl_F9JTya4JErPeDkBcsAoPqGLQscXz` y `dpl_3jYAqA1AphhvaLxecTQw9uMMKZHw`. [CI previa](https://github.com/luucabg/gymindex/actions/runs/42736627121) y [CI de main](https://github.com/luucabg/gymindex/actions/runs/42738060431).

Las migraciones 108 a 110 se aplicaron primero en staging y después en producción, con copia de las definiciones afectadas y comprobación transaccional del contenido previo de 21 tablas. Se verificaron el esquema 110, cinco funciones coincidentes entre ambos entornos y la conservación de las suscripciones de Stripe. El interruptor del piloto está apagado y Square real está desautorizado en ambas bases.

Pasaron 13 comprobaciones HTTP en los dos dominios y nueve recorridos públicos en gymindex.app, con Chrome y WebKit. En staging, WebKit a 320 px abrió una clase desde Hoy y guardó una presencia ficticia. El segundo alumno quedó sin registro. La comprobación en producción fue de lectura y el recorrido privado se probó con datos ficticios en staging. Evidencia en `.local/asistencia-v2/publish-smoke.local.json`, `publish-production-browser.log` y `publish-staging-browser.local.json`.
