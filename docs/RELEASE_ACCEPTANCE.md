# Aceptación del piloto

## 18/11/2026. Aceptación física de la primera clase y Square

Comparadas las capturas del iPhone con el registro de asistencia y los estados del contrato, la factura, la tarjeta y la baja. La lectura de esta prueba ficticia se puede repetir desde la raíz con `node --experimental-strip-types .local/iphone-acceptance-20261118/payment-status.mjs`. El registro local está en `.local/iphone-acceptance-20261118/latest-payment-status.local.json`. [Resultados y límites](RELEASE_READINESS.md).

El titular confirmó la apertura desde el icono instalado.

La regresión de la segunda factura de Dublín está en `tests/square-evidence.test.ts`. `tests/db/square-ledger.test.ts` comprueba acceso en revisión sin pago, confirmación posterior y registro único en la base. En staging se usó una suscripción ficticia anterior con una renovación ya cobrada en Sandbox, avisos firmados generados para la prueba y un contrato ficticio aparte para el rechazo de tarjeta. La comprobación posterior de ese contrato es de lectura. [Alcance y resultados](RELEASE_READINESS.md).

## 08/11/2026. Entrada pública y contratación sin tarjeta

Pruebas versionadas: tests/e2e/public-entry.spec.ts, public-header.spec.ts y public-site.spec.ts. La nueva configuración pública se ejecuta con node node_modules/@playwright/test/cli.js test --config playwright.public.config.ts. Arranca su servidor local con proveedores desactivados. Para usar la compilación ya arrancada, definir GYMINDEX_PUBLIC_BASE_URL=http://127.0.0.1:3001. También acepta únicamente los dos dominios autorizados; los casos son de lectura y demos locales, sin enviar formularios de cuenta o pago. No representa una nueva prueba de alta real con correo.

Se ejecutaron 56 casos sobre compilación final con Chrome escritorio/móvil y WebKit táctil. El caso original de tabulación se conserva en Chrome; WebKit omite esa premisa porque Tab no recorre enlaces con su configuración predeterminada, también en la versión anterior publicada. Escape, idiomas y retorno al foco sí se prueban allí. Los metadatos se contrastan por host: principal indexable, staging y acceso noindex.

PWA pública: nodo local con --payments-disabled, configuración PWA existente y filtro de las pruebas forms wait for hydration y localized installation, valid icons. Seis casos aprobados con Chrome, Android y WebKit: manifiestos, iconos, instrucciones y caché limitada a icono/fallback sin datos privados. Requiere la configuración local aislada existente; no se ha ejecutado la parte privada con fixtures de alumnos.

Guion de recepción en iPhone: abrir /es y localizar Probar 7 días gratis, condiciones y precio; abrir Soy alumno y comprobar que no se ofrece crear equipo como destino; volver a la demo y tocar Alumnos/Clases/Cobros; calcular dos sedes y anual; abrir y cerrar menú tocando fuera. La prueba física y comprensión con un entrenador siguen pendientes. No se solicita contratar ni hacer cargos. Publicado y comprobado en producción y staging, con CI, puertas propias y alias del mismo commit aprobados; cierre exacto en RELEASE_READINESS.

Cierre: 4888e214b22276fddb83cf5451efdb2539fba4b7 publicado; catorce recorridos públicos nuevos aprobados por dominio y prueba táctil WebKit en producción. Sin envíos de formularios ni cobros. Versión, despliegues, evidencia y límites en RELEASE_READINESS.


## 08/11/2026. Mensualidad individual

Automatización versionada: tests/student-price.test.ts y tests/db/student-prices.test.ts, diez casos dirigidos. La suite de interfaz local es tests/integration/student-price.spec.ts; se incluye en el proyecto WebKit. Su variante con Supabase local queda pendiente porque Docker no arranca. El equivalente completo se ha ejecutado contra Auth/base aislados de staging, con tres navegadores/tamaños y datos ficticios. Puerta completa: 142 unitarias, 134 DB, tipos, lint y build aprobados.

Guion para el profesor en un equipo de prueba, sin cobro automático real:

1. Crear dos alumnos del mismo pagador y un plan mensual de 75 EUR.
2. En la ficha del primero, Cuota y acceso, pulsar Cambiar precio para este alumno. Indicar 50 y elegir duración.
3. Revisar fecha de próxima renovación, último período proporcional si corresponde y vuelta al precio general. Sin marcar el acuerdo no se guarda.
4. Perder conexión antes de revisar y recuperarla: el importe y la fecha deben conservarse. Cerrar y abrir el diálogo también conserva el borrador.
5. Confirmar y comprobar que el período corriente sigue a 75, el siguiente indica 50 y el otro alumno conserva 75. El plan no cambia.
6. Abrir el enlace del pagador y comprobar el próximo importe. Anular el cambio con su confirmación: vuelve al importe previamente confirmado.

Square externo: usar solo vendedores Sandbox ES/IE y tarjeta ficticia. Verificar la acción SWAP_PLAN única y su fecha exacta, sin nueva suscripción ni cambio de ancla. Simular una respuesta perdida después de que el proveedor acepte: el reintento debe recuperar esa acción, no crear otra. Retirar la acción propia y comunicar baja; cerrar las suscripciones ficticias. La factura inicial de 75 EUR se conserva. La factura futura y la vuelta automática siguen pendientes de transcurrir, aunque sus fases se verifiquen en catálogo y su cálculo se pruebe en DB.

Cierre de publicación: ceed77c61f008cf5412dd0923c1cb7291a195ebb, CI 42508389175 aprobada. Producción dpl_3yzmt3i13WP1GsGmubW4UtoQE7sE y staging dpl_CCwRvHg9vWPnC6FppVrmmePZ5euR, ambos READY, puerta propia del mismo commit aprobada y alias comprobados. Once controles HTTP y esquema 106 verificados; cinco funciones de precios/pagador coinciden entre bases. Producción sin atención operativa y sin cambios de precio pendientes de revisión. Square real y biometría siguen cerrados.

Prueba adicional en staging publicado: WebKit móvil completó desde la web el cambio de 75 a 50 EUR, consulta del pagador y anulación a 75 EUR en 21,2 segundos. Lectura independiente de Square confirma la misma suscripción, ancla original y retirada de su acción. Quinta suscripción sintética de aceptación cerrada. Dos repeticiones adicionales de la interfaz local en WebKit aprobadas. El servidor local de QA se ha detenido. La renovación futura no ha transcurrido; los límites de iPhone físico y Auth local se conservan.

## 08/11/2026. Avisos de conservación entre lotes

Automatización: tests/db/operation-alerts.test.ts. Crear 51 academias ficticias con política habilitada; una tiene registros que impiden el borrado y las restantes siguen dentro de conservación. Procesar al menos dos lotes distintos y comprobar que el segundo no anuncia recuperación. Seis ciclos deben conservar un solo aviso abierto. Confirmar la suscripción ficticia y procesar esa cuenta: se emite una sola recuperación, con asunto Conservación de datos. No se elimina ninguna academia para resolver la alerta.

Ejecutado en PostgreSQL/PGlite: regresión roja y verde; cuatro casos de alertas y trece casos dirigidos aprobados. La puerta completa aprueba 134 unitarias, 132 DB, tipos, lint y build. El envío corregido del monitor de staging se ha encontrado en Gmail. La comprobación alojada observa ciclos naturales y registros de entrega, sin invocar cobros ni crear fallos artificiales. Alcance publicado y evidencias en RELEASE_READINESS.

## 04/11/2026. Incorporación con cuota anterior

Con datos ficticios y roles de Supabase local:

1. Crear alumno y tarifa de 75 EUR mensuales con matrícula de 30 EUR.
2. Abrir Ya ha pagado fuera de gymindex, indicar procedencia y período hasta fin de mes. Sin confirmar el cese no debe guardar.
3. Confirmar y probar sin conexión. Recuperarla y guardar: conserva campos y muestra cobertura, sin nuevo ingreso.
4. Asignar cuota: inicio al día siguiente. Elegir matrícula pagada fuera; primer importe 75 EUR.
5. Abrir el enlace en otra sesión: fecha, importe, cobertura previa y ausencia de petición de pago inmediato.
6. Repetir registro concurrentemente y desde otro equipo: una sola situación inicial y rechazo al ajeno. No restaurar cobertura revocada mediante reintento.

Automatización versionada: tests/db/previous-paid-period.test.ts y tests/integration/previous-paid-period.spec.ts, incluido en release. Regresiones de CSV, bajas y permisos. Ensayo externo Square Sandbox ES/IE, sin cobros reales. Evidencia y estado en RELEASE_READINESS.

## 01/11/2026. Preparación de activación y sesión Vercel

Pruebas dirigidas de herramientas:

```powershell
node --experimental-strip-types --test tests/vercel-access.test.ts tests/recognition-readiness.test.ts tests/square-readiness.test.ts tests/square-production.test.ts
node scripts/local-v3.mjs verify --payments-disabled
```

El primer comando tiene quince casos aprobados. La puerta completa aprueba
133 unitarias, 128 DB, tipos, lint y build. Treinta y dos recorridos de navegador
aprobados sobre compilación, Chrome y WebKit a 320 px. Configuración acotada del
ensayo en .local/activation-preparation-20261101/playwright.config.mjs. Usa los
casos existentes face-review, consent-usability y square-card. Square y resultados
faciales están simulados; Auth y base son locales. No equivale a Safari físico.
Los dobles de sesión Vercel y Square solo prueban el transporte y el cierre,
sin crear permisos ni pagos. La recuperación real de Vercel se comprueba con
la CLI oficial y las peticiones REST posteriores a los dos proyectos. Las
lecturas externas de AWS, Supabase y Square se describen separadamente de los
casos simulados en .local/activation-preparation-20261101.

Publicación 8f9c3a0: CI 41321145590 y puertas propias aprobadas, ambos dominios
READY y alias comprobados. Seis recorridos públicos de producción y seis de
staging aprobados. En staging se usa public-functional.mjs del directorio del
bloque, con contextos independientes y cambio de idioma por enlaces reales.
El guion de sustitución completa de documentos y su diagnóstico instrumentado
fallaron por aviso de WebKit durante una precarga interrumpida; se conservan
ambos fallos. No se declara corregido ese aviso ni aprobada esa prueba de estrés.
La inferencia y el diagnóstico controlado están en RELEASE_READINESS.

## Comandos vigentes para la simplificación de móvil del 01/11/2026

6a0b43d publicado en ambos dominios, CI 41285846511 aprobada. Treinta casos
finales y 32 PWA aprobados. La pasada general y sus repeticiones, incluidos los
fallos del arnés, constan en RELEASE_READINESS. Doce controles públicos
posteriores aprobados.

La selección de aceptación incluye ahora veinte archivos de integración.
Mantener el puerto 3001 libre y Supabase local iniciado. Los datos son ficticios
y el lanzador rechaza bases alojadas y desactiva las pasarelas externas.

```powershell
npm run test:release
```

Para PWA, utilizar la misma compilación local con este servidor en una terminal:

```powershell
node scripts/local-v3.mjs start --payments-disabled
```

En otra terminal:

```powershell
$env:PWA_BASE_URL='http://127.0.0.1:3001'
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config playwright.pwa.config.ts
Remove-Item Env:PWA_BASE_URL
```

La prueba de respuesta de foto perdida exige que la interceptación ocurra y
bloquea el service worker solo en ese arnés. La suite PWA utiliza el worker real
para comprobar conexión y caché privada; sus avisos de actualización se inyectan
de forma controlada. Un caso de teclado táctil no se ejecuta en el proyecto de
escritorio. Resultados finales y versión publicada en RELEASE_READINESS.

Validación breve con el entrenador en iPhone: abrir la app instalada, comprobar
el equipo y la sede, entrar desde un aviso en su foto, elegir una imagen ficticia,
guardarla y revisar la lista. Repetir sin conexión y comprobar el aviso y el
reintento. En Menú, abrir Mi cuenta y volver; si usa Safari sin instalar, abrir
Instalar gymindex y verificar el regreso a la misma tarea. No usar fotos de
alumnos ni activar análisis para esta comprobación de interfaz.

## 01/11/2026. Regresión operativa reproducible

457d4c2 publicado en ambos dominios. Resultado final: 60 casos de esta suite,
26 SaaS y cuatro de configuración de cuotas aprobados. CI 41279511458 y puertas
de ambos despliegues aprobadas. Los doce controles públicos posteriores y el
bloqueo facial autenticado de producción están registrados en RELEASE_READINESS.

Con Supabase local iniciado y su estado en .local/supabase.env:

```powershell
npm run test:release
```

La pasada anterior ejecutó sesenta casos en doce módulos, con Chrome y WebKit
de 320 px. La selección vigente está indicada arriba. El lanzador desactiva las
pasarelas, rechaza proyectos alojados, compila y arranca su propio servidor
de producción local, sin recargas de desarrollo. Incluye
alumnos, dos academias, clases, cobros manuales, inventario, fotos, firma remota
y disponibilidad de cobros. No realiza análisis AWS ni peticiones a pasarelas.

Para los recorridos separados de pagos, detener ese servidor y arrancar:

```powershell
node scripts/local-v3.mjs start
```

En otro terminal, con las configuraciones propias .env.stripe.local y
.env.square.local de Sandbox ya preparadas:

```powershell
node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.saas.config.ts
node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.tuition.config.ts
```

La primera configuración combina retorno y reintentos con Stripe simulado y
ampliaciones de sedes contra Stripe Sandbox externo. La segunda utiliza
metadatos ficticios de conexión Square y Auth local, sin peticiones a Square.
No confundir estos tres niveles de evidencia. Las variables de precios
simuladas se restauran tras cada caso, y una configuración incorrecta se
rechaza antes de crear clientes de prueba. Nunca sustituir las claves por
credenciales reales para conseguir que pasen las pruebas.

El informe de pagos utiliza la fecha efectiva del ensayo en Madrid, también
después de cambiar de mes. No se altera el rango del informe de producción.
El estado Square distingue una sede asignada con cobros deshabilitados de
una sede que realmente falta por asignar. Prueba roja previa conservada;
resultados y versión de la repetición en RELEASE_READINESS.

## 01/11/2026. Firmas posteriores y apertura independiente

El código se puede publicar antes de recoger las firmas reales. Criterios de
regresión con datos ficticios:

1. La academia guarda un documento base revisado mientras el motor sigue apagado.
2. La firma se conserva tras una pérdida de conexión y se guarda una sola vez.
   No se crea ninguna referencia facial por el mero hecho de firmar.
3. La copia web conserva las dimensiones de la firma PNG y el PDF su evidencia
   inmutable. La retirada impide el uso posterior sin borrar antes el justificante.
4. El auditor de producción no activa el motor ni cambia permisos o presupuestos.
   Rechaza otro proyecto, otra cuenta, otra sede, permisos retirados y fotos caducadas.

Pruebas en tests/integration/biometric-consent.spec.ts,
tests/integration/consent-usability.spec.ts y tests/recognition-readiness.test.ts.
Ejecutarlas contra Supabase local mediante scripts/local-v3.mjs con
--payments-disabled. El piloto privado anterior está cerrado y no se reutiliza
para esta regresión. RELEASE_READINESS registra resultados y entorno efectivos.

## 29/10/2026. Foto obligatoria y revisión móvil

Regresiones reproducibles en `tests/integration/face-review.spec.ts`. Ejecutar
con Supabase local y el servidor de prueba:

```text
node scripts/local-v3.mjs start --payments-disabled
node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts face-review.spec.ts
```

La configuración existente cubre escritorio, Android y WebKit. Los resultados
efectivamente ejecutados en esta entrega, incluyendo la matriz móvil ampliada,
se detallan en RELEASE_READINESS; no dar por ejecutado un comando solo por estar
documentado. Criterios:

1. Sin imagen cargada no se puede confirmar, aunque todas las caras tengan una
   decisión. Reintentar la descarga conserva las decisiones y permite continuar.
2. Una cara desconocida exige alumno autorizado o No registrar. Dos caras no
   pueden asignarse al mismo alumno. Retirar un permiso antes de confirmar
   impide guardar y no elimina los datos introducidos.
3. Perder la respuesta después de guardar y reintentar deja una sola asistencia
   por alumno. Una academia ajena no recibe la imagen, formulario ni nombres.
4. Las vistas cercanas no descargan una copia por cara ni almacenan recortes.
   El historial con 1.202 candidatos permite consultar las dos páginas completas.
5. A 320 px se puede leer, buscar, seleccionar y confirmar sin desbordamiento;
   el botón sigue accesible por encima de la navegación inferior al desplazarse.

Prueba física pendiente, solo en staging:

1. Entrar con la cuenta del propietario en el equipo Piloto privado de gymindex.
   Revisar la ficha de cada participante y completar únicamente sus datos reales.
2. Abrir el permiso facial, leer el documento de prueba y completar la firma
   presencial por la propia persona. Comprobar su identidad, guardar y descargar
   la copia. No crear firmas de prueba en estas nueve fichas.
3. Avisar cuando los permisos estén registrados. No subir todavía el lote para
   analizar: falta contrastar los permisos y abrir el cupo limitado de staging.
4. Durante el lote autorizado, revisar las caras conocidas, las desconocidas y
   las dudosas; comprobar que no hay asistencias hasta confirmar. Recargar y
   contrastar la lista. No interpretar esta prueba como activación de producción.

Acceso del propietario: https://staging.gymindex.app/es/app/o/07ed6319b0658b39/students.
Este enlace exige su sesión y no concede acceso público a fichas ni documentos.

## 28/10/2026. Verificación del pagador entre operaciones

- `node --experimental-strip-types --test tests/db/square-ledger.test.ts`:
  tras completar una tarjeta, preparar otra operación informa `completed=true`;
  repetir el resultado anterior es seguro. Otro código válido crea una operación
  independiente. Una verificación caducada y un enlace ajeno no tienen acceso.
- `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test
  --config playwright.private.config.ts --payments-disabled billing-v3.spec.ts
  --project private-mobile`: Auth y correo locales, caducidad entre verificación
  y baja, nuevo código, un justificante y cobertura intacta. Seguir el enlace
  «Revisar avisos» para comprobar deuda y baja, no la antigua posición del listado.
- `tests/e2e/payer-verification.spec.ts`, `square-card.spec.ts` y
  `payer-cancellation.spec.ts`: 22 casos en Chrome/WebKit con la configuración
  privada del bloque; SDK y API simulados. No acreditar con ellos cobros externos.
- `node scripts/local-v3.mjs verify --payments-disabled`: puerta completa antes
  de publicar. Comprobar además la CI y las puertas del mismo commit alojado.

Para reproducir la instalación, ejecutar `npm ci`, `npm ls eslint --all` y
`npm audit`. El complemento React instalado admite ESLint 9.39.5; se conserva
el conjunto de reglas. Su fin de mantenimiento queda registrado como riesgo
en RELEASE_READINESS y no se considera resuelto por la ausencia de alertas del
auditor de dependencias. Repetir la puerta completa tras cambiar el lockfile.

La ampliación de administración se reproduce con `admin-clarity.spec.ts`,
`operations-ux.spec.ts`, `remote-consent.spec.ts`, `tuition-settings.spec.ts`,
`report-export.spec.ts` y `biometric-consent.spec.ts` en private-mobile,
excluyendo `camera captures`, que requiere su configuración específica de
cámara sintética. El caso de selección de Square requiere iniciar antes el
servidor local con `node scripts/local-v3.mjs start` y las credenciales Sandbox
locales existentes. Usa metadata de conexión ficticia, no hace pagos y no
funciona si el servidor tiene Square desactivado. Los demás casos pueden
ejecutarse con `--payments-disabled`. Nunca modificar permisos para crear los
usuarios de prueba: usar el helper local `maintenance` como las otras fixtures.

Aceptación manual pendiente en iPhone, solo con una cuota ficticia de staging:

1. Abrir su enlace privado y pulsar «Gestionar mi cuota».
2. Pulsar «Enviar código», abrir el último correo e introducir el código en
   «Código del correo». Pulsar «Verificar».
3. Pulsar «Actualizar tarjeta» y usar una tarjeta de pruebas de Square. Guardar
   y comprobar que la suscripción de Sandbox muestra la nueva tarjeta.
4. Volver a pulsar «Actualizar tarjeta». Debe pedir un código nuevo, sin mostrar
   el éxito anterior como si hubiese realizado un segundo cambio.
5. Tramitar la baja y comprobar el justificante, la fecha pagada y la ausencia
   de una nueva renovación. Registrar fecha, navegador y resultado; no copiar
   códigos de correo ni enlaces privados en el repositorio.

Las tarjetas son ficticias de Square; no activar cobros reales.
La prueba facial se realiza después de completar los permisos individuales.

Ejecución alojada del bloque: 1d35127 y CI 40689638213 aprobados. Las puertas
propias de Vercel y doce controles públicos de ambos dominios también aprobados.
Los pasos manuales anteriores siguen pendientes; no se marcan como hechos.

## 25/10/2026. Reintentos y períodos de solo consulta

Reproducir en Supabase local, con Docker y `.local/supabase.env`; nunca cargar
credenciales alojadas en las fixtures privadas.

- `node --experimental-strip-types --test tests/local-environment.test.ts`.
- `node --experimental-strip-types --test tests/db/operation-alerts.test.ts`.
- `node --experimental-strip-types --test --test-concurrency=1 tests/db/file-finalization.test.ts tests/db/enrolment-readonly.test.ts`.
- `node scripts/local-v3.mjs script --experimental-strip-types --test --test-concurrency=1 tests/integration/recognition-concurrency.test.ts tests/integration/consent-concurrency.test.ts --payments-disabled`.
- `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.private.config.ts file-recovery files student-photos location-photos face-review inventory isolation student-import recovery timetable --payments-disabled`.
- `node scripts/local-v3.mjs verify --payments-disabled`.

La ejecución de esta revisión amplió el navegador a WebKit con iPhone 13 emulado
y usó cámara sintética Chromium en un proyecto separado. No acredita el hardware
de un iPhone. Comprobar que un reintento conserva una sola foto o asistencia, que
un intento caducado no cambia el resultado nuevo y que la ficha permanece legible
con la suscripción en solo consulta. La retirada de foto sigue disponible.
El monitor debe conservar el HTTP confirmado aunque desaparezca la respuesta
temporal de pg_net. Reproducir también HTTP 500, fallo de transporte y una nueva
petición sin respuesta; todos deben conservar su aviso correspondiente.

Registro detallado y distinción entre simulación, servicio externo y publicación
en RELEASE_READINESS. Logs iniciales y corregidos en la carpeta privada de la revisión.

## 25/10/2026. Recuperación alojada comprobada

Publicado b52a68d en gymindex.app y staging, con CI 40144145960 y las puertas propias de ambos despliegues aprobadas. 109 pruebas unitarias, 110 de base de datos, tipos, lint y compilación aprobados. Sin migración en las bases existentes ni activación de pagos deportivos reales o biometría de producción. La app temporal de recuperación se comprobó con 06d826a; el ajuste posterior de casillas añade seis pruebas de navegador con API y SDK simulados.

- node --experimental-strip-types scripts/verify-release.mjs: 109 unitarias,
  110 DB, generación de tipos, rutas, TypeScript, ESLint y build aprobados.
  CI 40144145960 sobre b52a68d y puertas propias de los tres despliegues aprobadas.
  Recuperación en 06d826a; ajuste de casillas posterior en b52a68d.
- Restauración alojada real de dos academias ficticias del staging. 23 tablas,
  91 migraciones, usuarios, contraseñas y TOTP originales, RLS, claves foráneas,
  auditoría posterior sin colisión, Vault y cero sesiones copiadas. Segundo intento
  rechazado. Claves de firma independientes y JWT vigente rechazado en destino.
- R2 real, copia cifrada descargada y autenticada. Archivo activo restaurado por
  hash y vencido ausente. Nueva prueba impide recuperar bytes caducados tras la copia.
- App temporal alojada, Chrome y WebKit, 390 por 844: login, listado, ficha,
  archivo privado por hash, otro propietario denegado, anónimo 401, vencido 400
  sin redirección ni caché. Cero errores de ejecución y capturas revisadas.
- Colas retenidas antes de abrir acceso; claim_email, claim_next_billing_event
  y claim_expired_files devuelven listas vacías. Sin cron ni monitor restaurado,
  correo, Stripe, Square y biometría desactivados. Sin llamadas financieras o faciales.
- Dos academias y usuarios Auth retirados en origen y destino, tres objetos R2
  ausentes, Vault y eventos ficticios retirados. Aplicación temporal retirada.
  Supabase Free conserva el esquema, sin usuarios ni academias y con controles cerrados.
- Seis comprobaciones públicas móviles por dominio, tres idiomas y PWA, rutas
  privadas y origen ajeno. Monitores alojados de ambos entornos comprobados.
  No sesión administrativa en producción ni Safari físico.
- Fallos registrados: Supabase 400 al aplicar plantillas Auth sin SMTP en Free;
  no se contrata un plan. Primer build aislado falló por git.deploymentEnabled
  modificado en la copia; corregido conservando el original, sin tocar pruebas.
  Rechazo SQL de repetición deliberado, no fallo de la restauración inicial.
  El guion de vista previa esperaba solo offer; el contrato real empieza por open.
  Se corrigió el guion para admitir apertura y consulta, manteniendo prohibidas
  las acciones de contratación, tarjeta y baja. No se cambió la aplicación por ese fallo.
- Square sin nueva respuesta. Relectura autenticada de la prueba anterior: una
  suscripción, un recibo y un pago, tarjeta cambiada, baja conciliada. No acredita
  otra renovación, corrección del simulador, cobro real ni iPhone físico.

Evidencias privadas en .local/hosted-recovery/managed-20261025: result.json, jwt-isolation.json, mobile-result.json, deployments.json, ci-result.json, cleanup.json y retired-app.json. Copia cifrada y clave separada en managed-source-20261025. No versionar estos archivos.


## 24/10/2026. Copia del staging y reproducción de Square

Publicado f4fd270 en gymindex.app y staging. CI 40123536918 y puertas propias del mismo checkout aprobadas: 108 unitarias, 110 DB, tipos, lint y build. Doce controles públicos móviles y PWA aprobados; dominios verificados por alias. Sin migraciones, cobros deportivos reales ni biometría de producción.
Evidencia: .local/cloud-recovery/final-verification.json. La CI de main se inició después sobre el mismo SHA; su ejecución es independiente del aprobado manual y de las puertas de despliegue.

- Recuperación de 23 tablas con datos de dos academias creadas para este ensayo,
  esquema real alojado y Auth real en destino local nuevo. Prueba de contraseña,
  identidad, MFA, JWT ajeno, claves foráneas, aislamiento, Vault, R2, retención de
  colas y rechazo de segunda restauración. native-0454f38bd04f/result.json.
- Dos navegadores móviles, Chrome y WebKit, 390 por 844: listado, ficha,
  archivos, aislamiento y denegación anónima. Cero errores de ejecución y
  capturas reales revisadas. mobile-result.json y cuatro capturas en el ensayo.
- Limpieza real: dos organizaciones y dos usuarios Auth ficticios del staging,
  cuatro objetos R2, Vault ficticio, evento retenido y destino local eliminados.
  Evidencia cifrada local ignorada conservada. v2/cleanup.json.
- node --experimental-strip-types --test tests/recovery.test.ts: dos aprobadas.
  tests/db/square-ledger.test.ts: aprobada con rechazo de fecha pasada sin
  checkout, aceptación de términos ni cambio del vínculo provisional.
  tests/db/schedules.test.ts: dos aprobadas después de aislar la prioridad en
  otra sede ficticia. No se altera la función de ordenación de la aplicación.
- npm test: 108 aprobadas; npm run test:db: 110 aprobadas después de corregir
  la dependencia horaria de la prueba. Tipos, lint y build aprobados.
- Fallos conservados: primera importación rechazó identidades GENERATED ALWAYS;
  corregida con OVERRIDING SYSTEM VALUE y actualización de secuencias. El guion
  móvil esperaba 403/404 en vez del 400 documentado de apiError y adelantaba una
  navegación a la redirección del acceso. Se corrige el guion, no los permisos.
- Square: lecturas reales de ambos casos originales, sin escrituras. La prueba
  estricta del simulador ACS sigue fallando en tres variantes: token OK y
  TypeError del proveedor, cero peticiones financieras. Se conserva el fallo.
  Evidencias y captura del seguimiento público en .local/cloud-recovery.
- Límite: no hay destino alojado restaurado. Supabase rechaza crear un tercero
  gratuito; pendiente recurso autorizado. Tampoco hay respuesta de Square,
  renovación futura observada ni prueba bancaria real. No se activan cobros.

## 24/10/2026. Recuperación, avisos externos y drenaje de colas

- Fuente a39ce3e: npm test aprueba 107, npm run test:db aprueba 110;
  tipos, lint y compilación local de producción aprobados. Los dobles de
  pg_net, cron y respuestas de correo en PGlite están declarados en la prueba.
- Recuperación: node --experimental-strip-types scripts/restore-rehearsal-full.mjs
  --synthetic-only. Ensayo ad81d2174ece con dos Supabase locales nuevos y Auth
  real, copia cifrada remota en R2 de staging, archivos por hash, Vault nuevo,
  aislamiento y acceso móvil. Colas de correo y pagos retenidas, cero llamadas
  biométricas o cargos. Tres objetos temporales retirados, cero fallos de limpieza.
  Ejecutado sobre el árbol antes del commit; sus 256 archivos de aplicación y 91 migraciones coinciden con a39ce3e, normalizando finales de línea. No es restauración de un proyecto cloud.
- Carga SQL: 340 avisos entre 22 cuentas y 160 correos entre dos academias.
  Primer turno justo, continuación, vencimiento de reserva y rechazo del
  trabajador antiguo. No llamadas a Stripe/Square ni correos de esa carga.
- Staging nativo: señal artificial synthetic_alert_probe, un aviso de apertura
  y uno de recuperación reales. Firma del webhook registra delivered; Gmail
  contiene uno de cada asunto. Repetición tras pérdida de confirmación devuelve
  el mismo ID de Resend. No se ha provocado una caída real del proveedor.
- Carga alojada R2: 221 archivos ficticios, 138 y 83 retirados en dos ciclos;
  cierre 17:33:22 UTC. Primer ciclo 69 por academia; último archivo a 555 s
  desde encolar y 675 s desde caducar. Verificados 221 errores 404 de lectura;
  metadatos, organizaciones y usuarios creados por esta prueba eliminados.
- Navegador: node scripts/local-v3.mjs script --payments-disabled
  node_modules/@playwright/test/cli.js test platform.spec.ts
  --config playwright.operations.config.ts --project desktop --project iphone
  --project android. Tres aprobados, con MFA real, invitación, primera sede,
  navegación, ES/EN/PT y estados nuevos del monitor. Capturas inspeccionadas.
- Fallos conservados: nombres de columna y propietario de tablas Auth en los
  dos primeros ensayos, corregidos antes del éxito; recargas del servidor dev,
  selector relativo y resumen anidado del guion. Prueba final con compilación
  de producción, sin rebajar permisos ni las aserciones. Los logs fallidos
  permanecen en .local/operations-release, sin publicarse ni contenerse en Git.
- Publicado a39ce3e en gymindex.app y staging, con CI 40116786714 y puertas propias del mismo checkout aprobadas. Migración 91, monitor nativo activo y comprobaciones públicas móviles aprobadas en ambos dominios. Las entregas reales de avisos se han probado en staging; en producción se ha verificado configuración y ejecución del monitor, sin introducir un fallo artificial.

## 24/10/2026. Despliegues Git y avisos

- Reproducción alojada: Preview de codex/square-v4 falla configuración;
  main utiliza el entorno autorizado. No se rebaja esa comprobación.
- node --experimental-strip-types --test tests/release-gate.test.ts:
  una regresión falla antes del cambio. Después, cuatro controles dirigidos
  de despliegue y puerta pasan; npm test aprueba 106 y npm run lint termina
  sin errores. Evidencia en .local/deployment-audit.
- La primera regla no cubría ramas con separadores. branch-red.log reproduce
  el fallo con codex/square-v4; branch-green.log aprueba la regla corregida y
  ramas anidadas. Los tres despliegues sustituidos se cancelaron manualmente.
- Publicado 2984c75. CI 40095106709 y puertas propias de ambos despliegues
  aprueban 106 unitarias, 106 DB, tipos, lint y build. READY en los dos dominios,
  un despliegue desde main por proyecto y ningún Preview de ese commit.
  Estados Vercel de GitHub aprobados. Evidencia en final-verification.json.
- Doce controles públicos móviles Chrome/WebKit ES/EN/PT: acceso, PWA,
  rutas privadas anónimas al acceso y origen ajeno 403. Capturas revisadas sin
  desbordamiento. Una captura inicial WebKit precedía la hidratación; el guion
  ahora espera controles habilitados y fuentes antes de capturar. No se cambia
  código del producto. No verifica iPhone físico ni sesión privada de producción.
- Square mantiene 503 en producción y rechaza firma ausente con 400 en staging.
  Sin migración ni nuevas llamadas financieras o biométricas. Conserva los
  bloqueos del piloto. Comandos y artefactos en HANDOFF_LATEST.


## 24/10/2026. Preparación Square real publicada sin activación

- f5bc3f7, CI 40091018699 y puertas de ambos despliegues aprobadas sobre
  ese checkout: 106 unitarias, 106 DB, tipos, lint y build.
- Código cerrado aunque las variables propongan live. API/OAuth explícitos,
  capacidad de tarjeta, cifrado por aplicación y entorno, fuentes de prueba.
- Política privada sin permiso de activación para usuarios o service_role.
  No convierte conexiones. Dos hijos, matrícula, repetición, devolución y rechazo
  de otro entorno comprobados en PostgreSQL aislado, sin banco real.
- Migración 90 y copia de 15 tablas previas intactas por base. Auditoría Sandbox
  externa aprobada. Cero claves reales instaladas.
- Quince casos de navegador con SDK/API simulados, capturas revisadas. Seis
  accesos públicos móviles con PWA y cuatro cargas del SDK Sandbox real en
  ambos dominios, con ofertas simuladas y sin introducir tarjeta ni tokenizar.
- Un evento de prueba de la cuota automatizada ya cancelada concilia por el
  ejecutor alojado en un intento y conserva exactamente una cuota y un pago.
  No es una entrega externa de webhook ni valida cargo o devolución bancaria.
- Las dos incidencias externas siguen abiertas. Consulta pública autorizada
  28325 sin identificadores; paquete privado pendiente de canal de Square.
- No valida vendedor Production, claves reales, webhook real, desafío sin
  error, renovación futura o Safari físico. Ver SQUARE_PRODUCTION_PREPARATION.

## 24/10/2026. Avisos externos de varias localizaciones

- Reconciliación: suscripción, factura y pago de otra localización verificada
  del mismo vendedor pueden archivarse como externos solo si el cliente conserva
  una referencia exacta a un contrato ausente y la RPC acepta su auditoría.
- Rechazados: otro vendedor, referencia incompleta y referencia a contrato local.
  Bajas y cambio de tarjeta fuera de la sede siguen bloqueados, sin escrituras.
- La regresión reproduce `square_subscription_scope` antes del cambio. Después:
  101 unitarias y 19 Square/DB aprobadas; tipos y lint. CI 40045399303 de 8a7d20d
  aprueba también las 104 DB y compilación. Publicado en ambos dominios con
  puertas propias aprobadas. Ocho avisos ficticios recuperados por el ejecutor
  alojado tras reanudación auditada, sin reiniciar contadores. Cero registros
  financieros de esos recursos y checkpoint external_contract. Ciclo sano
  24/10 01:02 UTC. Producción: seis comprobaciones móviles, PWA, protección de
  rutas y origen ajeno; Square real 503. Staging rechaza firma ausente con 400.
- Error STORE: tres pruebas aisladas devuelven OK con el mismo error externo
  de Square. El ensayo estricto sigue fallando; no se oculta como prueba aprobada.
  Dos cuotas nuevas PAID coinciden en fecha, pero las anteriores no. Otra baja
  ocurrió antes de factura y otro intento falló INVALID_DATE en cruce de fechas.
  No acreditan renovación futura ni Square real.

## 24/10/2026. Baja, tarjeta y fecha pagada

- DB: cancelación externa un día antes, cobertura hasta el último minuto,
  vencimiento en límite exacto Madrid/Dublín, matrícula única y pago idempotente.
- UI: rechazo conserva estado; aceptación seguida de pérdida de red elimina
  próxima renovación y oferta de nuevo pago. Seis Chrome y tres WebKit ES/EN/PT
  aprobados. Son respuestas simuladas, no prueba del proveedor.
- Sandbox externo: SDK, factura de 105 EUR PAID, pago COMPLETED, cambio de
  tarjeta y baja WebKit móvil, sin duplicación. Código de gestión ficticio
  leído de la cola. Llegada a Gmail comprobada por separado, sin extraer el OTP.
- Guía iPhone enviada: cuota 12 EUR sin consumir, inicio 24/10. Probar pago,
  código recibido, cambio de tarjeta, baja y justificante. Sin tarjeta real.
- SQUARE_SANDBOX_INCIDENTS.md conserva dos limitaciones externas abiertas,
  pruebas fallidas, diagnóstico y fuentes. Sin activación de cobros reales.
- Publicación `8feb1c5`: CI 40039980738 y puertas de ambos despliegues aprobadas,
  100 unitarias y 104 DB, tipos, lint y build. Tres casos WebKit alojados por
  dominio con respuestas simuladas. Seis accesos públicos móviles en producción
  con PWA activa; ruta privada anónima redirige al acceso, origen ajeno 403.
  No acredita sesión administrativa real ni Safari físico. La primera simulación
  alojada falló por la interceptación del Service Worker; guion aislado y PWA
  comprobada aparte. Capturas y logs en .local/square-fixes. Sin migración nueva.

## 24/10/2026. Mensualidad y matrícula inicial

Aceptación ejecutada sobre b5bce56, migración 202610240089:
- Nueva tarifa 75 EUR al mes y matrícula 30 EUR: primer recibo 105 EUR; siguientes períodos 75 EUR.
- Alumno anterior o matrícula pagada fuera de gymindex: primer recibo 75 EUR y excepción registrada. Cuotas existentes intactas.
- Un mismo pagador con dos alumnos: una suscripción y pago por contrato, sin mezclar identidades. Reintentos sin duplicados.
- Una matrícula pendiente o pagada impide otra. Baja conserva la deuda y el período pagado. Cuatro bajas registradas por cron y acción CANCEL confirmada en Square Sandbox. La igualdad de fecha de baja externa con fin pagado falla: 23/11 frente a 24/11; se mantiene abierta antes de activar cobro real.
- Alta el 31 de enero: fin de período 28 de febrero y siguiente 31 de marzo. Madrid y Dublín. No ciclos fijos de 30 días.
- Tarifa, asignación y pagador móvil: Chrome y WebKit; ES/EN/PT, 320/390 px según recorrido. Producción pública, mismo commit que staging y puertas propias aprobadas.

Pruebas: initial-enrolment.test.ts, square-evidence.test.ts,
square-journey.test.ts y initial-enrolment.spec.ts. CI 40034326572: 100 unitarias,
103 DB, tipos, lint y compilación. Simulaciones locales separadas de cuatro pagos
ficticios externos de Square. Dos recorridos SDK/3DS completaron la contratación,
pero fallaron la expectativa de cero errores por el TypeError del simulador de
Square, conservado en .local/enrolment/diagnostic-errors.local.json. Las lecturas
anticipadas de baja pendiente y el fallo inicial de compatibilidad se documentan
en HANDOFF_LATEST. No se ha esperado la renovación del mes siguiente.

Guion breve de revisión humana, todavía pendiente, con datos ficticios en staging:
1. En Cuotas y cobros, Tarifas, Añadir tarifa: elegir mensual desde el alta, poner 75 EUR y matrícula inicial 30 EUR. Comprobar primer pago 105 EUR y después 75 EUR.
2. En la ficha, Cuota y acceso, Asignar una cuota: escoger nueva alta y revisar inicio, renovación y total antes de guardar.
3. Repetir con otro alumno y elegir Sin matrícula por alta anterior. Debe mostrar 75 EUR desde el primer pago.
4. Abrir el enlace del pagador en iPhone, leer el desglose y las condiciones. Usar exclusivamente la tarjeta Sandbox del guion privado, nunca una tarjeta real.
5. Tras confirmarse el pago, pedir baja. Debe detener la renovación conservando el acceso hasta finalizar el período pagado. No volver a cobrar matrícula al reasignar una ficha que ya la tiene registrada.

## Guion vigente para iPhone, 23/10/2026

Accesos del equipo privado entregados al titular, sin secretos en este documento.
Entrar en Safari con su cuenta de staging, abrir el piloto privado y probar:

1. Resumen: localizar Foto de clase, Pasar lista y Añadir alumno. Abrir y cerrar el alta sin guardar una ficha vacía.
2. Alumnos: buscar una de las nueve fichas y regresar a la lista. Confirmar lectura y uso con el teclado sin botones ocultos.
3. Fotos y Configuración: abrir desde el menú móvil; comprobar que el pie no tapa controles y que Mi cuenta abre su apartado. Los análisis siguen cerrados.
4. Añadir a la pantalla de inicio desde Compartir, abrir el icono y volver a entrar si iOS lo solicita. Comprobar texto y botones; no equivale a la emulación WebKit.
5. Sin guardar ni firmar, activar modo avión brevemente, comprobar aviso de conexión, restablecer red y confirmar recuperación.

Firma presencial: abrir cada ficha, completar nombre y apellidos antes de generar
la firma. Cada adulto lee el documento, llega al final, continúa y escribe los
cuatro últimos caracteres de su documento, incluida la letra cuando corresponda.
El titular comprueba el original y figura como responsable presente. El participante
marca su decisión y firma con su dedo; guardar y descargar copia, verificando nombre,
condiciones, firma y fecha. Repetir para los nueve; no inventar permisos ni firmas.

Square: abrir el botón del correo más reciente gymindex: prueba Square en iPhone,
enviado el 23/10. Cuota ficticia de 12 EUR, sin tarjeta real ni cuenta administrativa.
Aceptar las autorizaciones, continuar y usar Visa Sandbox 4310 0000 0020 1019,
12/30, CVV 111, código postal 46920; desafío Square 123456. Actualizar estado hasta
acceso autorizado. Si está pendiente, no repetir el pago.
Después abrir Gestionar mi cuota y solicitar el código que llegará al Gmail.
Actualizar tarjeta con Mastercard Sandbox 5500 0000 0020 1016 y los mismos datos.
Comprobar Tarjeta actualizada. Elegir No renovar al terminar el período y confirmar;
esperar Baja recibida y justificante por correo, conservando el período ya pagado.

Si el inicio ha caducado otro día, detenerse y preparar la fixture vigente sin
omitir el control. Registrar paso, mensaje y modelo de iPhone; no enviar documentos,
firmas, códigos del correo ni enlaces personales al informar de un problema.
Los pasos del 22/10 siguientes quedan como histórico, sustituidos por este guion.

## Panel administrativo, 23/10/2026

Pruebas de datos ficticios en Chrome y WebKit: accesos diarios, selección de sede,
avisos reales del fixture, ajustes plegados, borrador de correo conservado,
enlaces de equipo/cuenta/suscripción/exportación, teclado y permisos de personal.
La descarga CSV funciona también después de caducar la prueba del fixture.
Publicado d43cc8c tras CI 39875718148. Comprobación alojada a 390 px en Chrome y
WebKit: foto, lista, apertura y cierre del alta, cambio de sede, cuenta y equipo,
sin errores de página ni desbordamiento. Producción: acceso público ES/EN/PT con
respuesta 200. Las pruebas de interfaz no realizan cobros ni envían fotos.

Guion breve para el entrenador en móvil, sin cobros ni fotos reales:

1. Abrir Resumen y localizar Foto de clase, Pasar lista y Añadir alumno.
2. Entrar en Pasar lista y comprobar que muestra las clases para registrar asistencia.
3. Abrir Fotos, cambiar de sede y comprobar que permanece en Fotos.
4. Abrir un aviso del resumen y localizar al alumno y el motivo.
5. Abrir Menú, Configuración y Mi cuenta. Plegar y volver a abrir un borrador.
6. Volver al resumen y localizar sus cifras. Anotar cualquier paso que requiera ayuda.

No se afirma validación de comprensión por una persona con bajo perfil técnico.
La recogida de firmas y la prueba Square en iPhone siguen siendo tareas separadas.

## Square en iPhone, 22/10/2026

Ensayo automatizado independiente comprobado: pago, tarjeta distinta y baja en
Square Sandbox, un contrato, una suscripción, factura y pago. La baja se ejecutó
automáticamente a las 20:42 UTC tras corregir con migración 88 la colisión con
una revisión horaria ya completada. Período pagado hasta el 22/11 conservado.
98 unitarias, 101 DB, lint, tipos, build y publicación de c6bd064 aprobados.
WebKit posterior aprobado; iPhone físico y firmas auténticas siguen pendientes.

Guía y enlace personal enviados al correo autorizado del titular. Nueva cuota
ficticia de 12 EUR mensuales, separada de la comprobación automatizada y todavía
sin pagar. Abrirla en Safari; no entrar en la cuenta Square ni usar tarjeta real.

1. Abrir el correo «gymindex: prueba Square en iPhone» y tocar el botón de la cuota.
2. Aceptar las tres autorizaciones y continuar al pago seguro.
3. Usar Visa de Sandbox 4310 0000 0020 1019, caducidad 12/30, CVV 111 y código postal 46920. Confirmar; el desafío Square usa 123456.
4. Actualizar estado hasta ver acceso autorizado. No repetir el pago si está pendiente; registrar cualquier demora superior a seis minutos.
5. Abrir Gestionar mi cuota, enviar el código y volver a la misma pestaña. El código de Gmail es distinto del código fijo del simulador Square.
6. Actualizar tarjeta con Mastercard de Sandbox 5500 0000 0020 1016 y los demás datos anteriores. Autorizar, guardar y completar el desafío; esperar Tarjeta actualizada.
7. Elegir No renovar al terminar el período y confirmar comunicación. Esperar Baja recibida y justificante por correo. Comprobar después en Square que no renueva y que conserva el período ya pagado.
8. Comunicar resultado y errores sin enviar números de tarjeta real, códigos del correo, enlaces personales, documentos o firmas por el chat.

Tarjetas contrastadas con la documentación oficial de Square Sandbox. Prueba
preparada para el 22/10; si la fecha de inicio ha pasado, actualizar la fixture
sin saltarse su control antes de pagar. El enlace personal no requiere contraseña.
La nueva apertura se comprobó en Chromium y WebKit emulados. El recorrido externo
automatizado es otra cuota, no la comprobación física del titular. Su diagnóstico
conserva el TypeError del simulador 3DS y los fallos del guion descritos en HANDOFF.

Para las firmas, usar el correo «gymindex: firmas del piloto privado» o la lista
del equipo privado de staging. Se conserva el guion presencial siguiente. No
borrar la cuenta del titular al terminar: delimitar los datos de prueba y respetar
el mes de archivo de justificantes antes de su eliminación definitiva.

## Firma presencial del lote privado en iPhone, 21/10/2026

Documento versión 1 guardado tras aprobación explícita del titular. Nueve fichas
comprobadas, PDF real descargado y comparado, lector y formulario a 390 px sin
desbordamiento. No se ha firmado por las personas ni probado Safari físico.

Guion pendiente con participantes presentes:

1. Abrir staging.gymindex.app en Safari y entrar con la cuenta del titular del piloto privado.
2. Elegir Piloto privado de gymindex y Prueba privada, España; abrir Alumnos.
3. En cada ficha completar nombre y apellidos reales en Datos personales y guardar antes de leer el documento. No introducir el DNI completo para esta prueba.
4. En Permiso de reconocimiento facial abrir Leer documento, dejar leer todas las páginas y pulsar Continuar a la firma. Texto ampliado facilita la lectura.
5. Elegir el alumno mayor de edad, comprobar el documento original y escribir sus últimos cuatro caracteres, incluida la letra si corresponde. El nombre del responsable es el de quien comprueba presencialmente, no el de un entrenador ausente.
6. El responsable marca su comprobación solo cuando la ha realizado. El participante decide si consiente, marca su propia autorización y dibuja su firma con el dedo. Guardar con Firmar y guardar permiso.
7. Esperar Firmado y descargar la copia. En Safari, Compartir y Guardar en Archivos permite conservarla y entregarla al firmante.
8. Repetir con las nueve personas, incluidas las previstas como desconocidas. Si una no autoriza, no analizar una foto que la incluya. Avisar al terminar sin compartir firmas o documentos por el chat.

Al validar el lote, cerrar permisos, referencias, fotos y registros técnicos de
prueba conforme al documento; comprobar borrado y conservar el informe sin datos
personales. No interpretar la firma como habilitación automática del motor.

## Firma por correo, 20/10/2026

Criterios: el alumno o representante lee el PDF completo sin entrar en el panel;
la firma queda pendiente; solo personal autorizado verifica identidad y tutela;
no hay permiso por recibir correo o coincidir direcciones; dos hijos conservan
documentos independientes; caducidad, cancelación, nueva versión y cambio de datos
bloquean enlaces antiguos; no se pierden campos al fallar la red; no se duplican
firmas; retirar un permiso antiguo de nuevo no altera uno posterior.

Pruebas en tests/db/remote-consent.test.ts, tests/consent-signature.test.ts y
tests/integration/remote-consent.spec.ts. Suite general local de 98 DB y 98 unitarias
aprobada, seguida de 19 casos del módulo con la corrección de retirada. Navegador:
18 aprobadas y una cámara omitida en WebKit. Seis comprobaciones posteriores del
flujo remoto y dos hijos aprobadas. Todos los firmantes son ficticios.

Código 9cfde44 publicado en ambos dominios, CI 39499619464 y puertas del mismo
commit aprobadas, 98 unitarias y 100 DB. Staging: tres recorridos alojados en
escritorio y emulación de iPhone y Android con enlaces obtenidos de los mensajes
recibidos en Gmail. Los tres tienen evento delivered. Firma pendiente sin permiso,
comprobación posterior, documento aceptado y retirada aprobados, sin errores de
página ni desbordamiento. PDF y correo móvil revisados visualmente. Limpieza
alojada de una solicitud caducada ficticia aprobada mediante invocación controlada.
No se presenta como espera de un nuevo ciclo automático.

Guion físico pendiente: desde la ficha ficticia enviar al representante; abrir
en el iPhone sin sesión administrativa; leer todo el documento; firmar con el
dedo; comprobar que sigue pendiente en la ficha; verificar identidad y tutela
por una vía real y documentada antes de aceptar; descargar la copia y retirar.
No enviar a un tercero real ni generar firmas o comprobaciones por él. No
incluir en una foto analizada a quien no tenga permiso previo. La prueba técnica
no certifica identidad, representación o adecuación jurídica de un caso real.

## Vigencia hasta retirada, 20/10/2026

Criterios: un permiso nuevo no caduca por meses; retirada, condiciones nuevas y
baja del alumno lo detienen; reactivarlo exige nueva firma; el justificante se
puede consultar durante el plazo de archivo; las copias firmadas y permisos
anteriores mantienen sus datos. DB/PGlite: 94 pruebas aprobadas. Unitarias: 95.
Navegador local: 15 aprobadas, una cámara sintética omitida. Incluye Chrome y
WebKit iPhone con Auth real local. Código 931c92d publicado en ambos dominios,
con CI y puertas aprobadas. Staging real: tres recorridos completos de documento,
firma, PDF y retirada aprobados con datos ficticios en escritorio y emulación
de iPhone/Android. Evidencia, archivo, copia inmutable y cero errores comprobados.
Producción: control anónimo de documentos y acceso ES/EN/PT, solo lectura. No equivale a validación
jurídica ni a un piloto biométrico con personas.

Comprobación física: leer la cláusula hasta retirada en el iPhone, verificar
que el plazo por meses solo describe el archivo del justificante, firmar por
la propia persona y descargar su copia. Retirar el permiso y comprobar que
continúa disponible el registro manual. No habilitar reconocimiento al firmar.

## Documento base, 20/10/2026

Automatizado en Auth local con datos ficticios: guardar una política sin escribir
condiciones técnicas, impedir el guardado sin completar datos y revisión, desmarcar
revisión al cambiar datos, conservar texto al cambiar país y guardar una versión
personalizada. Incluye los recorridos existentes de PDF, firma, copia inmutable,
aislamiento, retirada, foto y asistencia. 15 aprobados; una cámara sintética de
Chromium omitida en WebKit. No se usa una firma sintética como permiso real.

Guion físico pendiente: abrir el documento de prueba privada en iPhone, comprobar
responsable y finalidad, leer todas las páginas, firmar cada persona por sí misma,
guardar y volver a descargar su copia. Retirar un permiso de prueba y comprobar
que ya no permite crear referencias. El permiso para aparecer en fotografías no
sustituye la autorización específica de identificación biométrica.

## Lote vigente con dos grupos y firmas presenciales, 20/10/2026

Equipo privado y nueve fichas preparados en staging. Mapa de personas solo en
.local/facial-pilot-input/signing-preparation.json. El titular estará presente.
No se requiere colaboración de una academia ni importar los permisos externos.

1. Cerrar la revisión del borrador privado antes de guardarlo como documento
   revisado. Confirmar destinatarios, garantías y conservación, incluidos los
   ciclos de recuperación. La propuesta de un mes de justificante no está activa.
2. Cada participante revisa su nombre completo, lee hasta el final y firma por
   sí mismo. El titular comprueba el original de identidad en persona, registra
   solo los cuatro caracteres finales y su propio nombre como testigo. Entregar
   la copia firmada. Sin firmas ficticias para estas personas.
3. Comprobar permisos de las nueve personas de las dos fotos, incluidas U01 a
   U03, antes de cualquier análisis. Preparar referencias de P01 a P06 de la
   primera foto, sin cambiar nombres o resultados para favorecer coincidencias.
4. Solo entonces abrir un lote limitado y con caducidad en staging. Segunda
   foto distinta: ocho caras, cinco conocidas, tres sin referencia y P05 ausente.
   Revisar personas desconocidas sin asignarlas automáticamente. No atribuir
   este resultado al worker alojado hasta ejecutarlo realmente.
5. Guardar la revisión, comprobar reintento sin duplicar y retirar un permiso.
   Los registros pertenecen únicamente a esta prueba, sin historial deportivo
   real. Comprobar el borrado de vectores y archivos, cerrar cupos y habilitación.
6. En el iPhone físico, comprobar lectura y descarga del PDF, firma con el dedo,
   cámara, galería, permisos y recuperación de red. Las emulaciones aprobadas no
   sustituyen este paso.

No repetir el programa del primer ensayo ya ejecutado y borrado. Su estado y
presupuesto se conservan. El siguiente ensayo usa el flujo de la aplicación,
sin saltarse consentimiento ni abrir producción. Contador actual 45/80; no es
una factura ni autorización para ampliar el presupuesto.

## Plan inicial de cinco retratos, sustituido por el lote vigente

Archivos y autorización en FACIAL_PILOT.md. Solo staging, separado de academias.
Preparar P01 a P05 y permisos reales individuales antes de analizar; no sustituirlos
por las firmas sintéticas de las pruebas automatizadas.

1. Incorporar referencias P01 a P04. P05 tiene permiso y ficha, sin referencia.
   Comprobar referencias listas y cero asistencias creadas por subir retratos.
2. Subir grupo A desde el iPhone. Comparar caras y propuestas con el orden aportado.
   P05 debe quedar desconocido. Registrar una propuesta equivocada como fallo,
   aunque después pueda corregirse manualmente.
3. Comprobar cero asistencias antes de confirmar. Asignar P05 o elegir No registrar,
   prevenir asignación duplicada y confirmar. Recargar y cotejar lo guardado.
4. Incorporar referencia P05. Subir la toma independiente grupo B en otra clase.
   Esperar P01, P02, P03 y P05; P04 no debe quedar marcado como presente.
5. Cortar red antes de guardar, recuperarla y reintentar, conservando decisiones
   mientras la página siga abierta. Comprobar una sola asistencia por alumno.
6. Retirar un permiso, verificar borrado externo de referencia conservando asistencia.
   Cerrar cupos, retirar fotos y referencias, comprobar ausencia en R2 y AWS.

Registrar falsos positivos, caras no detectadas, desconocidos, calidad y duración.
Dos grupos verifican este recorrido; no demuestran precisión general para todas
las academias, condiciones de iluminación o poblaciones.

## 20/10/2026. PWA en el iPhone del propietario

Usar el equipo de pruebas y nombres ficticios. Esta prueba no requiere pagos ni
reconocimiento facial. Anotar modelo de iPhone, versión de iOS y paso si falla.

1. En Safari abrir https://gymindex.app/es/install. En Compartir, elegir Añadir
   a pantalla de inicio. Si aparece Abrir como app web, dejarlo activado y añadir.
   Si ya está instalada, guardar los cambios antes de cerrarla y reabrirla.
2. Abrir desde el icono e iniciar sesión. Comprobar ventana independiente y entrar
   en el equipo de pruebas. Recorrer Resumen, Alumnos, Clases, Fotos y Más; cambiar
   de sede si hay dos, comprobando que el nombre y los datos corresponden.
3. Abrir Añadir alumno, escribir Prueba iPhone y elegir sede y deporte. Con el teclado
   abierto, llegar a Guardar y abrir ficha y al cierre. Ambos deben ser accesibles
   sin superponerse. Cerrar sin guardar, pulsar Añadir alumno de nuevo y comprobar
   que queda lo escrito mientras se continúa en esa lista.
4. Mantener el formulario abierto, activar modo avión y desactivar Wi-Fi. Volver a
   Gymindex: debe aparecer Sin conexión. Desplazarse y pulsar guardar. Debe informar
   que no se ha guardado y conservar los datos. No recargar ni cerrar la ventana.
5. Recuperar Wi-Fi o datos móviles y volver a Gymindex. El aviso debe desaparecer
   sin borrar el formulario. Pulsar guardar una vez; abrir la ficha y volver a la
   lista. Debe existir una sola ficha Prueba iPhone.
6. En Fotos abrir una clase ficticia de hoy. Si no existe, crear Prueba iPhone en
   Clases. Probar cámara con un objeto o un dibujo y comprobar la vista previa.
   Probar también una foto de la galería. Con una foto seleccionada, cortar la red
   antes de subir; recuperar conexión y reintentar. Debe aparecer una sola foto
   guardada que siga disponible al recargar con conexión.
7. Con todo guardado, bloquear el teléfono unos 30 segundos y volver a Gymindex.
   Navegar y comprobar que responde, que no queda un indicador de carga fijo y
   que los avisos de fotos pendientes continúan si correspondían a esa clase.
8. Con la red cortada y sin trabajo pendiente, recargar. Debe aparecer No podemos
   conectar. Recuperar conexión y pulsar Volver a intentar. Debe volver a la página
   o solicitar acceso si la sesión ha caducado, sin mostrar información de otra cuenta.

La prueba de teclado y cámara sigue pendiente hasta ejecutarse en el teléfono.
Cambiar de app no garantiza que iOS mantenga un borrador si descarta la página;
guardar antes de cerrar forzosamente. Los pasos de instalación se contrastaron
con [las instrucciones de Apple](https://support.apple.com/es-es/guide/iphone/iphea86e5236/ios).

## 20/10/2026. Staging facial antes de las fotos

Código 6efe884: cuota, caducidad, permisos y reintentos en tests/rekognition.test.ts,
tests/db/facial-budget.test.ts, face-preparation.test.ts y biometric-consent.test.ts.
Puerta de publicación: 93 unitarias, 90 DB, tipos, lint y build. Evidencia
alojada y comandos en HANDOFF_LATEST; SDK interceptado separado de AWS real.

Guion para el iPhone del propietario, pendiente de aportar el lote autorizado:

1. Entrar en staging.gymindex.app y comprobar el nombre de la sede de prueba.
2. Preparar fotos individuales y permisos de cada participante. Utilizar una
   foto de clase diferente para comprobar coincidencias entre fotografías.
3. Desde Fotos de clase, abrir la sesión y probar cámara y galería. Confirmar
   la vista previa antes de subir; verificar fecha de caducidad.
4. Reconocer con el cupo temporal asignado al lote. Revisar cada coincidencia,
   asignar o descartar desconocidos y confirmar una sola vez.
5. Recargar y comprobar asistentes sin duplicados. Retirar un permiso y
   comprobar el borrado externo de su referencia.
6. Cortar la conexión antes de subir una imagen y reintentar después. La
   selección debe conservarse y el guardado no debe duplicarse.

Esta preparación no habilita reconocimiento general ni producción. No se
necesitan credenciales ni intervención de Felipe para la prueba privada.

## 19/10/2026. Horarios y fotos

Con Supabase local y datos ficticios, ejecutar:

node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.pilot.config.ts schedules.spec.ts timetable.spec.ts pilot-readiness.spec.ts --payments-disabled

Guion móvil para el profesor: abrir Clases y asistencias; añadir una clase con
dos horas del lunes; comprobar ambas; añadir otra clase simultánea; cambiar un
horario sin perder asistencia anterior; abrir Sesiones y asistencia y pasar
lista; buscar una foto antigua y volver conservando el filtro. Un segundo
horario idéntico debe mostrar el error sin vaciar lo escrito.

Privacidad: no aparece el aviso de versión anterior ni el NIF/domicilio en su
cabecera. El aviso legal mantiene la identificación y el contacto obligatorios.
No se eliminan documentos asociados a aceptaciones previas.


Estado de ejecución y bloqueos en RELEASE_READINESS.md. Usar exclusivamente
academias, alumnos, compradores e imágenes ficticios en pruebas automáticas.
No cargar tarjetas reales ni ejecutar cargos positivos.

## Recorridos críticos

| Escenario | Prueba que debe acreditarlo | Resultado en esta entrega |
| --- | --- | --- |
| Dos academias, propietario, manager, profesor y anónimo | Aislamiento SQL y navegación con Auth local | Aprobado local; MFA de plataforma y permisos de comprador incluidos |
| Reserva con alumno de sede correcta, entrega y devolución | inventory y prueba nueva de comprador | Aprobado local; referencia de tarjeta externa también en RPC alojado sintético |
| Dos compras concurrentes de la última unidad | inventory.spec.ts | Aprobado con dos peticiones concurrentes, solo una reserva |
| Búsqueda de academia fuera de las primeras 200, MFA | pilot-operation-links.test.ts y platform.spec.ts | 225 academias, nueve páginas, búsqueda literal y permisos aprobados |
| Clase puntual, errores, guardado y vuelta con filtros | pilot-readiness.spec.ts | Aprobado en los tres navegadores; cambio de hora de Madrid rechazado sin perder borrador |
| Padre con dos alumnos y contratos distintos | payer-access y Square; sin deducir tutela | SQL y enlaces individuales de navegador aprobados; evidencia Square histórica |
| Importación repetida, conflictos y totales | student-import y student-opening | SQL y navegador local aprobados para fichas, deuda, cobertura, errores y concurrencia; EUR y un período por ficha |
| Pago duplicado/retrasado, baja externa, renovación | Suites V3/V4 y evidencia externa por proveedor | Suites locales aprobadas; no se repitieron transacciones externas |
| Corte de red, recuperación y borrador | Prueba navegador y worker con fallo inyectado | Aprobado local: red interrumpida, respuesta perdida, borrador y reintento sin duplicados |
| Fin de mes, Madrid y Dublín, cambio de hora | coverage.test.ts y schedules.test.ts | Suites SQL aprobadas; no equivale a esperar una renovación real a fin de mes |
| Restauración completa y cuarentena de colas | Ensayo aislado de DB/Auth/archivos/configuración | No acreditado por el ensayo parcial existente |
| Publicar solo el commit que pasó controles | verify-release.mjs y release-gate.test.ts | Bloqueo local y ejecución alojada del propio checkout comprobados en ba51e39; CI 39285088465 aprobada |
| Cortesía SaaS, vencimiento y recuperación | saas-grace.test.ts y pilot-readiness.spec.ts | Aprobado local. No se provocó un impago bancario |
| Retorno SaaS, reintentos y confirmación retrasada | saas-billing.spec.ts | Cinco casos aprobados con Auth local y proveedor simulado, tras corregir configuración y selector |
| Separación de eventos de dos instalaciones Sandbox | Sandbox real y sandbox-origin.test.ts | Checkout local expirado sin pago; aviso firmado entregado a staging y clasificado automáticamente |

## Reproducir este bloque

Con Node 24.19.0, Docker y Supabase local iniciados según OPERATIONS_V5.md:

```powershell
npx supabase migration up --local
node scripts/local-v3.mjs dev --payments-disabled
```

En otro terminal:

```powershell
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config=playwright.pilot.config.ts
node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config=playwright.operations-ux.config.ts navigation.spec.ts
node scripts/local-v3.mjs verify --payments-disabled
```

Para repetir los cinco casos del retorno SaaS, detener primero el servidor local
y arrancarlo con `node scripts/local-v3.mjs dev`, sin `--payments-disabled`.
Requiere la configuración Sandbox propia en `.env.stripe.local`; nunca credenciales
live. En otro terminal ejecutar `node scripts/local-v3.mjs test saas-billing.spec.ts`.
La suite sustituye el transporte de Stripe y no completa un pago externo. El
servidor debe mostrar los controles de contratación para comprobar el retorno.

Las 24 comprobaciones adicionales de fichas e importación se reproducen con
`node scripts/local-v3.mjs script --payments-disabled node_modules/@playwright/test/cli.js test --config=playwright.pilot.config.ts ux-audit.spec.ts student-import.spec.ts`.
Los resultados observados, incluidos los intentos fallidos y las reejecuciones,
figuran en la matriz y en los registros locales.

La puerta ejecuta configuración, unitarias, PostgreSQL, generación de tipos,
comprobación de tipos, lint y compilación. En Vercel se ejecuta sobre su propio
checkout. No incluye el navegador ni convierte las simulaciones de proveedor en
una prueba externa. Los fallos de esta sesión y su corrección figuran en la matriz.

## Guion para Felipe, desde el móvil

1. Recepción: seleccionar la sede ficticia, buscar un alumno, abrir su ficha y
   volver conservando la búsqueda. Crear otro alumno sin perder datos al corregir
   un error. Explicar con sus palabras la diferencia entre activo y cuota pendiente.
2. Clase: crear una clase puntual, comprobar fecha y zona horaria, abrir Fotos de
   clase y seleccionar una imagen sintética. Registrar presencia manual. El
   reconocimiento desactivado debe resultar claro, sin promesas de procesamiento.
3. Impago: encontrar el alumno con saldo pendiente, abrir la cuota, registrar un
   pago ficticio parcial y comprobar que sigue apareciendo solo el resto. No usar
   una tarjeta real. Una baja no debe borrar la deuda ni el período ya pagado.
4. Venta: añadir un producto sin SKU, reservar para un alumno, registrar el pago
   recibido, entregar y devolver material. Diferenciar devolución de material y
   devolución del dinero. Comprobar comprador, unidades y referencia.

Anotar en cada paso si pudo terminar sin ayuda, en qué control se detuvo y qué
esperaba que ocurriera. Un paso sin probar queda pendiente, no aprobado.

## Incorporación con situación inicial

Comandos ejecutados con servicios locales y datos ficticios:

```powershell
node --experimental-strip-types --test --test-concurrency=1 tests/db/student-opening.test.ts tests/student-import.test.ts
node scripts/local-v3.mjs test --config playwright.pilot.config.ts student-opening.spec.ts --payments-disabled
node scripts/local-v3.mjs test --config playwright.pilot.config.ts student-import.spec.ts ux-audit.spec.ts inventory.spec.ts --payments-disabled
node scripts/local-v3.mjs verify --payments-disabled
```

Guion adicional para Felipe, solo con ejemplo ficticio:

1. En Alumnos, Importar CSV, activar deuda y períodos pagados y descargar la plantilla.
2. Preparar dos fichas, una con deuda de 25,50 EUR y cobertura hasta fin de mes.
3. Comparar totales y confirmar fecha de corte y cese de renovación anterior.
4. Repetir el archivo y comprobar que no se duplican fichas ni deuda.
5. Abrir la ficha y comprobar que acceso pagado y deuda permanecen separados.
6. Retirar una cobertura errónea con motivo y comprobar que se conserva la deuda.

Antes de una migración real falta validar el fichero concreto de origen y el
corte de sus renovaciones. No enviar datos personales por el chat.

Verificación alojada de esta importación: 668e33e en principal y staging, con
Android y WebKit iPhone emulados, persistencia, reintento, deuda, cobertura y
retirada. No se crearon pagos, contratos ni operaciones externas. El ensayo
adicional de conservación se ejecutó solo en PostgreSQL aislado.
