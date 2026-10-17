# Entrega y reanudación

Actualizado: 17 de octubre de 2026.

## Publicación e icono de Stripe, 17 de octubre de 2026

Publicada la revisión 786ccb28643a88af0bbe93b9ba32956cea08f69b en https://gymindex.app y www.gymindex.app. Despliegue Vercel dpl_C8GiudE1fx8UxiEGq1nnCf6czG2N, READY, con ambas direcciones asignadas al commit verificado. GitHub privado luucabg/gymindex y Vercel lucabenidze10-6756 comprobados antes del push. Publicación automática desde main. No hay migraciones nuevas ni cambios de variables alojadas en esta entrega.

Icono público existente public/icons/icon-512.png configurado en la cuenta gymindex acct_1URcU0L1q22tuLIq y en su Sandbox gymindex-dev acct_1URcU7LTwBWJk28b. Cuenta principal comprobada recargando Imagen de marca; Sandbox confirmado además por API, file_1URd4jLTwBWJk28bELpHe0BL. No se activaron pagos ni transferencias. Aimos no se modificó.

Verificaciones nuevas:

- npm test: 35 aprobadas, ninguna omitida o fallida.
- npm run typecheck y npm run lint: salida 0.
- Revisión de los once archivos del intervalo publicado: sin rutas excluidas ni patrones de credenciales reconocidos. git diff origin/main..HEAD --check correcto antes del push.
- node .local/stripe-publish-vercel.mjs verify: identidad, proyecto, commit, estado READY y dominios correctos.
- node .local/publish-check.mjs y node .local/v3-publish-check.mjs: ES/EN/PT HTTP 200, www 308, caché privada sin almacenamiento, acceso anónimo al panel redirigido, cron no autorizado 401 y enlace de pagador inválido 400. Trece archivos JavaScript públicos revisados sin coincidencias con las credenciales privilegiadas locales comparadas.
- Navegador sobre gymindex.app: Inicio de sesión abre el formulario, Crear mi cuenta abre el registro con el aviso del correo de acceso. No se enviaron formularios ni se modificaron usuarios reales.
- Icono principal persistente tras recarga y Sandbox confirmado por API. Capturas sin secretos en .local/qa/stripe-gymindex-icon.png y .local/qa/stripe-sandbox-icon.png. Informes y registros de publicación bajo .local/stripe-publish-*, excluidos de Git.

Límite: se publica el código corregido, pero la contratación alojada sigue deshabilitada. La integración comprobada de Stripe permanece en Sandbox local; no se trasladaron sus claves a Vercel. Continúan los pasos comerciales indicados abajo para habilitar pagos reales. Reversión de aplicación disponible al despliegue anterior dpl_Gtbbt7eVXanuLYtcs8qLrnDqP6KH; no se ejecutó.

## Stripe independiente conectado y verificado en Sandbox, 17 de octubre de 2026

Esta sección sustituye el bloqueo de apertura descrito en la entrega anterior. El titular creó la cuenta gymindex y autorizó expresamente guardar y usar su clave Sandbox local. Cuenta de negocio española `acct_1URcU0L1q22tuLIq`; Sandbox separado gymindex-dev `acct_1URcU7LTwBWJk28b`. No se copiaron ajustes de Aimos ni se operó sobre su cuenta. No se activaron pagos reales, datos bancarios, configuración de Vercel o base alojada.

### Configuración comprobada

- `.env.stripe.local` contiene exclusivamente configuración de pruebas de gymindex y queda ignorado. Se comprobó por API la identidad antes de operar. No se imprimieron claves ni se incluyeron en capturas.
- `npm run setup:stripe` ejecutado dos veces, reutilizando cuatro precios EUR: 49/29 mensuales y 490/290 anuales. Portal con facturas, actualización del método y baja al final del periodo.
- Stripe CLI 1.54.0 oficial, digest SHA256 comprobado. Escucha local con clave en variable de entorno, registros redactados y forwarding a `http://127.0.0.1:3001/api/stripe/webhook`. Eventos reales firmados, respuesta 200 y persistencia/conciliación local comprobadas. No se creó un endpoint público ni un túnel.
- API Stripe fijada en `2026-09-30.endive`, SDK 23.0.0. Supabase exclusivamente `127.0.0.1:54321`; servidor compilado en puerto 3001. Usar `node scripts/local-v3.mjs start`, que carga `.next-build-v3`; ejecutar `script next start` usaría el directorio antiguo `.next-v3`.

### Recorridos ejecutados contra Stripe Sandbox real

1. Checkout mensual desde Configuración y tarjeta 4242: factura de 49 EUR, una suscripción, activación por webhook. Ampliación desde la interfaz a dos sedes: presupuesto de 29 EUR, factura pagada y misma suscripción a 78 EUR/mes. Portal muestra las dos facturas.
2. Baja desde el portal: `cancel_at` al 17 de noviembre y acceso activo hasta ese periodo. Stripe usa `cancel_at` aunque `cancel_at_period_end` pueda ser falso; no inferir ausencia de baja solo a partir del segundo campo.
3. Tres llamadas concurrentes al código de contratación con Auth y base reales reutilizan un único Checkout anual. Dos sedes cuestan 780 EUR. Tarjeta sin fondos rechazada en el navegador; cambiar a 4242 permite pagar el mismo checkout, con una sola suscripción.
4. Ampliación anual a tres sedes preparada mediante las funciones de aplicación contra la API real. La tarjeta 3220 exige 3D Secure: factura pendiente de 290 EUR, reintento reutiliza esa factura, capacidad permanece en dos. Desafío completado en la página alojada de Stripe; factura pagada y capacidad tres tras conciliación.
5. Otra ampliación a cuatro sedes genera factura pendiente. Se anula esa factura de Sandbox por API para reproducir la recuperación: la operación expira, un nuevo presupuesto es posible y se conservan tres sedes. Esta prueba comprueba anulación, no una espera de 23 horas reales.
6. Suscripción sintética separada creada por API con Test Clock de Stripe. Avance simulado hasta renovación, tarjeta que rechaza después de vincularla, factura abierta y gymindex `past_due`. Pago de esa misma factura con otra tarjeta, estado `active`. Baja al final del periodo y avance de reloj, estado `cancelled` también en gymindex. Son objetos/API/webhooks reales de Sandbox con tiempo simulado; no un mes transcurrido ni una compra real.
7. Reenvío local firmado de un evento auténtico: dos respuestas 200 y una única fila persistida. Firma incorrecta y sobre sintético marcado `livemode` rechazados con 400. La entrega normal sí llegó desde Stripe CLI, sin insertar manualmente los eventos de pago.
8. Tras corregir el retorno de Checkout se repitió un alta mensual nueva desde el navegador. La pantalla llegó a suscripción activa sin recarga manual. Se repitió la ampliación a dos sedes y apareció «Ampliación confirmada» con la capacidad aplicada; API confirma un Checkout, una suscripción y facturas pagadas de 49 y 29 EUR. La contratación sigue requiriendo cuenta previa con correo verificado y contraseña elegida por el usuario; no se envían contraseñas temporales.

### Cambios y verificaciones locales

La URL de éxito abre una espera explícita, consulta el estado del servidor cada cinco segundos solo con la pestaña visible y para a los dos minutos. Si tarda, ofrece comprobación manual e indica que no se repita el pago. Solo el estado de base confirmado habilita las acciones; el marcador de URL se elimina después. La ampliación muestra confirmación cuando la capacidad ya está aplicada, en lugar de pedir una recarga innecesaria. ES/EN/PT conservados.

Comandos ejecutados:

```text
npm run setup:stripe
node --test tests/local-services.test.ts tests/stripe.test.ts tests/saas-change.test.ts
node scripts/local-v3.mjs build
npx tsc --noEmit
npx eslint src/components/private/saas-checkout-return.tsx src/components/private/stripe-controls.tsx src/modules/billing/saas-actions.ts src/lib/payments/saas-checkout.ts tests/integration/saas-billing.spec.ts
node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test tests/integration/saas-billing.spec.ts --config=.local/review.playwright.config.ts --project=review-private
git diff --check
```

Resultados: tres unitarias dirigidas, dos pruebas Playwright aprobadas, compilación, tipos y ESLint sin errores. Las unitarias usan dobles explícitos. La prueba nueva de retorno usa Auth/DB reales y una liquidación sintética en la base para comprobar espera, expiración y actualización; no se cuenta como pago de Stripe. Primer intento falló por instalar el reloj de Playwright después de crear los temporizadores; corregido instalándolo antes de abrir la página y repetido con éxito. Las pruebas reales de proveedor de esta sección se realizaron aparte en navegador y API.

Evidencias y utilidades locales ignoradas: `.local/stripe-results.json`, `.local/stripe-listener.log`, `.local/stripe-build.log`, `.local/stripe-browser.log`, `.local/qa/stripe-sandbox-created.png`, `.local/qa/stripe-cancellation-sandbox.png`, `.local/qa/stripe-declined-sandbox.png`, `.local/qa/stripe-sca-paid.png` y `.local/qa/stripe-return-active.png`. `.local/stripe-check.mjs`, `.local/stripe-clock.mjs`, `.local/stripe-sca.mjs` y `.local/stripe-final-check.mjs` verifican la cuenta y el host local antes de operar. Los fixtures y enlaces privados permanecen en `.local`.

### Pendiente y límites

No falta intervención del titular para el Sandbox. La activación comercial requiere que complete los datos veraces de titular, actividad y banco en gymindex y autorice live. Después hay que preparar la configuración comercial, precios y portal de producción, datos fiscales y webhook HTTPS estable; la aplicación actual rechaza live deliberadamente. No se ha comprobado recepción de dinero real, Apple Pay físico, Stripe Connect de academias ni correos externos de Stripe. Los alumnos siguen usando la integración independiente existente.

El entorno local tenía 70 trabajos sintéticos antiguos de Stripe. Su fecha `available_at` se guardó en `.local/stripe-queue-backup.json` y se aplazó durante la prueba para evitar consultar identificadores ficticios a Stripe. No confundir esos fixtures con incidencias del proveedor real. Al terminar se detuvieron el listener y el servidor temporal y se restauraron y verificaron las 70 fechas originales mediante `.local/restore-stripe-queue.mjs`. Para reanudar, aislar primero los trabajos sintéticos, arrancar `.local/listen-stripe.mjs` y después `node scripts/local-v3.mjs start`. No ejecutar las utilidades de prueba contra una base alojada. Cambios de esta entrega conservados en commits locales, sin push ni despliegue.

## Stripe independiente: preparación y paso humano pendiente, 17 de octubre de 2026

El propietario solicita crear la cuenta independiente gymindex y su Sandbox, sin intervenir en Aimos. En el navegador se verificó la sesión autorizada y se preparó el asistente mediante Crear cuenta, Crear una cuenta separada, nombre gymindex y país España. No se ha confirmado la creación: el titular no veía el botón final y el formulario dejó de estar abierto en comprobaciones posteriores. No declarar cuenta ni Sandbox existentes hasta verificarlos. La autorización está dada; el último clic requiere intervención del titular por la política del navegador sobre apertura de cuentas de pagos. No se modificó Aimos ni se activaron cobros reales.

Preparación local implementada:

- `scripts/local-v3.mjs` descarta todas las variables Stripe heredadas y solo carga la lista permitida de `.env.stripe.local`. Rechaza claves live y conserva Supabase local y Square independiente.
- `scripts/setup-stripe.mjs` lee y escribe únicamente ese archivo separado, verifica identidad antes de operar y valida los cuatro precios y el portal. No usa `.env.local` como alternativa. Conserva 49/29 EUR mensuales y 490/290 EUR anuales.
- `.env.stripe.local` está preparado sin credenciales y excluido de Git. Stripe CLI 1.54.0 descargada del repositorio oficial en `.local/tools/stripe-1.54.0/stripe.exe`, con SHA256 contrastado con el digest publicado. No se inició sesión ni escucha de eventos.

Verificación nueva: `node --test tests/local-services.test.ts tests/stripe.test.ts`, dos pruebas aprobadas; ESLint dirigido, sintaxis de setup y `git diff --check` correctos. La prueba nueva usa valores sintéticos y procesos locales para comprobar aislamiento, carga independiente y rechazo live. No comprueba llamadas a Stripe. El aprovisionamiento de precios no se ha ejecutado, al faltar una cuenta verificada y su clave.

Reanudar: confirmar la cuenta gymindex, crear Sandbox gymindex-dev, verificar ambos identificadores y guardar la clave Sandbox en `.env.stripe.local`. Ejecutar setup, conectar la CLI solo con esa clave, probar webhooks firmados y recorrido completo sobre Supabase local. Pendientes contratación mensual/anual, reintentos, ampliación con autenticación, renovación fallida, recuperación y cancelación. No hay una nueva prueba de pago real de Sandbox ni cambios en la aplicación publicada en esta preparación.


## Correcciones de contratación y acceso, 17 de octubre de 2026

Se implementan los hallazgos de la revisión anterior. Se mantiene el alta con correo verificado antes de contratar: la cuenta y el equipo existen antes del pago y el usuario elige su contraseña. No se envían contraseñas temporales ni se crea una cuenta sin propietario a partir de Checkout. Los precios permanecen en 49/29 EUR mensuales y 490/290 EUR anuales, con siete días de prueba.

- Checkout conserva la operación hasta consultar su estado en Stripe. Cambiar de mensual a anual caduca primero la sesión abierta. Una sesión completada espera conciliación y nunca genera otra contratación. Reintentos simultáneos y el caso de 23 horas y 30 minutos están cubiertos.
- Ampliar sedes presenta un presupuesto de Stripe válido durante 15 minutos, actualiza la suscripción existente y espera el pago antes de conceder capacidad. Conserva el acceso actual durante una autenticación de tarjeta pendiente. Los reintentos reutilizan operación y factura; una factura anulada permite pedir otro presupuesto. Una respuesta desconocida sin factura tras 23 horas exige conciliación antes de reintentar. No se implementan reducciones automáticas ni migraciones de contratos.
- Los códigos del pagador se intentan entregar al solicitarlos, con respuesta veraz si quedan en cola. El presupuesto externo mantiene 80 primeros intentos por 24 horas, con un máximo de 60 para correo no urgente; códigos e invitaciones tienen prioridad. El correo local sintético no consume ese presupuesto. No se amplía la lista de destinatarios permitidos.
- Mi cuenta permite cambiar el correo verificando ambas direcciones. Se conservan identidad, permisos y equipo; el correo de facturación de Stripe es independiente. Las cuentas con MFA deben completar su segundo factor. Comprobado en el panel alojado que Secure email change ya está activado. No se modificó ese ajuste.
- Los botones de precios y cierre llevan al registro. La web ES/EN/PT distingue la asistencia disponible del reconocimiento automático pendiente. Se conserva la demo y el diseño.

### Verificación ejecutada

- npm test: 34 pruebas aprobadas. Stripe es un doble de prueba explícito en los nuevos casos; no hubo llamadas ni cobros en Stripe Sandbox en esta entrega.
- npm run test:db: 46 pruebas PostgreSQL/PGlite aprobadas, incluidas permisos, presupuesto de correo, operaciones persistentes, capacidad y recuperación de una ampliación caducada.
- Suite de revisión en Supabase local y Next compilado: 52 casos, 49 aprobados en la pasada completa y los tres fallos de selectores antiguos corregidos y aprobados en repeticiones dirigidas. La suite comprueba Auth, onboarding, equipos, permisos, cuotas, incidencias, invitaciones y administración con datos sintéticos.
- Última compilación: cuatro recorridos aprobados de cambio de correo, códigos/bajas del pagador, asistencia con permisos y Checkout concurrente. El cambio de correo usa Supabase Auth y los dos mensajes SMTP recibidos en Mailpit; comprueba que una sola confirmación no cambia la cuenta y que la segunda conserva equipo y contraseña.
- PWA: seis casos aprobados en Chrome y WebKit móvil emulado, incluidos cámara alternativa, galería, error de conexión y reintento. Consentimiento y fotos: cinco aprobados y un caso de cámara sintética omitido expresamente en WebKit. No se ha probado cámara física.
- Lint, tipos, compilación y diff sin errores. Revisión visual con Playwright CLI a 390 px: registro desde la tarifa y formulario de cambio de correo. Detector Impeccable sin hallazgos en los componentes revisados.

Comandos reproducibles y evidencias locales excluidas de Git:

```text
node scripts/migrate-local.mjs
npm run db:types
npm test
npm run test:db
npm run lint
node scripts/local-v3.mjs script node_modules/next/dist/bin/next typegen
npx tsc --noEmit
node scripts/local-v3.mjs build
node scripts/local-v3.mjs script node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3001
node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config .local/review.playwright.config.ts
node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config .local/review.pwa.config.ts
```

Logs: .local/fix-unit-final.log, fix-db-final.log, fix-lint-final.log, fix-types-final.log, fix-build-final.log, fix-browser.log, fix-browser-retry.log, fix-browser-final.log, fix-academy-final.log, fix-acceptance-final.log, fix-pwa-final.log y fix-consent.log. Capturas: .local/qa/fix-pricing-mobile.png y fix-account-email-mobile.png. Las configuraciones de revisión son locales; las suites habituales siguen disponibles en package.json.

### Publicación y pendientes

Publicado el commit c454a64 en https://gymindex.app. Vercel dpl_Gtbbt7eVXanuLYtcs8qLrnDqP6KH, estado READY, con el dominio principal y www asociados. Migraciones 46 a 51 aplicadas en la base alojada después de copia; los registros de las trece tablas comparadas permanecen idénticos. Cero organizaciones con reconocimiento habilitado. Comprobados HTTP 200 en ES/EN/PT, redirección www 308, caché privada sin almacenamiento, acceso anónimo redirigido al login, cron sin autorización rechazado y enlace inválido de pagador rechazado. Se revisaron trece archivos JavaScript públicos sin coincidencias con las credenciales privilegiadas configuradas. Playwright CLI comprobó en el dominio publicado el botón de precios hasta el registro y su aviso del correo de acceso a 390 px. No se hizo un pago ni un cambio de correo real en producción.

Copia previa de esquema, datos y roles, registros de migración y verificación en .local/publish-review-fixes, excluida de Git. La copia no constituye un ensayo completo de restauración. Comandos: node .local/publish-review-fixes.mjs preflight, backup, fingerprint before-fingerprint, apply, fingerprint after-fingerprint y verify; node .local/publish-check.mjs; node .local/v3-publish-check.mjs. Se compararon automáticamente filas y huellas de ambas instantáneas. Captura publicada: .local/qa/fix-published-register-mobile.png. GitHub main recibió c454a64 y activó la compilación de Vercel. No se modificaron variables alojadas ni ajustes de autenticación.

Pendientes: validar el nuevo Checkout, cambio de periodo y ampliación con una cuenta Stripe Sandbox dedicada, sus cuatro precios y webhook; después autorizar y configurar por separado cualquier cobro real. La contratación sigue deshabilitada en gymindex.app. Square conserva su validación Sandbox anterior y los límites documentados. El reconocimiento facial sigue sin motor habilitado. Faltan teléfonos físicos y prueba comercial de aceptación del precio. Estos cambios no activan pagos, biometría ni costes y no afectan a Aimos.

## Revisión general más reciente: contratación y recorridos, 17 de octubre de 2026

El propietario pidió revisar el conjunto después de valorar el alta mediante Stripe y el precio de 49 EUR. Esta entrega es una revisión: no cambia código de aplicación, precios, prueba de siete días, proveedores, migraciones ni datos alojados. Se conserva el despliegue de aplicación `0f67724`. Los cambios de esta entrega son documentación; las pruebas y reproducciones usan datos sintéticos locales.

Hallazgos confirmados, pendientes de corrección:

1. **Duplicación posible de contratación SaaS.** `prepare_billing_operation`, migración 9, deja de reutilizar operaciones completadas después de 23 horas. `stripe-actions.ts` crea Checkout sin `expires_at`, cuyo valor predeterminado documentado por Stripe es 24 horas. Reproducción aislada con todas las migraciones: a las 23 horas y 30 minutos se obtiene otro identificador sin caducar ni consultar el checkout anterior. Dos sesiones podrían seguir aceptando pagos. Se ha reproducido la decisión de base de datos, no dos cobros en Stripe. La sustitución debe consultar y cerrar la sesión anterior antes de permitir otra.
2. **Cambio de mensual a anual bloqueado tras abrir Checkout.** La operación existente conserva el intervalo; volver y elegir el otro produce `operation_pending`. La misma reproducción comprueba que un reintento sin cambiar el intervalo sí reutiliza la operación. Falta un recorrido seguro para sustituir una sesión no pagada.
3. **Ampliación de sedes después de contratar incompleta.** `save_location` impide añadir una segunda sede cuando `seat_limit=1`. No existe una operación de ampliación SaaS; el conciliador compara la cantidad con la petición inicial y rechaza cantidades distintas. Se reproduce `location_limit` en PostgreSQL. Hace falta confirmar el nuevo precio, actualizar la suscripción y conceder la capacidad comprobada, sin eliminar el límite ni crear otra suscripción.
4. **Cuota global de correo que impide verificaciones urgentes.** `claim_email` admite 80 primeros intentos en 24 horas y comparte presupuesto y orden FIFO entre resúmenes y códigos del pagador. La base local alcanzó exactamente 80; las pruebas de gestión de cuota se detienen porque el código queda pendiente. El código caduca a los diez minutos. Hay que reservar capacidad o prioridad para mensajes de acceso, indicar el bloqueo y revisar la capacidad contratada antes de abrir el servicio; no quitar los controles para pasar la prueba. No se enviaron correos externos.
5. **Promesa pública y disponibilidad diferentes.** La portada y la tarifa incluyen reconocimiento facial, pero el motor real permanece desactivado. Además, el botón principal de la tarifa vuelve a `#producto` y el cierre de la página a `#asistencia`, aunque hablan de probar el producto. Comprobado en gymindex.app, también a 390 px. Existe un enlace pequeño de siete días al registro en el bloque inicial. Conviene ofrecer el alta desde precios y distinguir la función pendiente de las disponibles.
6. **Alta después del pago y cambio de correo pendientes.** La contratación requiere sesión y organización previas; no crea una cuenta desde el correo de Checkout. Mi cuenta no ofrece cambio de correo. Son recorridos por implementar, no funciones terminadas. Usar enlace de activación con contraseña elegida por el usuario, conservar cuentas existentes y separar correo de acceso de facturación. No se enviarán contraseñas temporales.

Precios comprobados: 49/29 EUR mensuales, 490/290 anuales, descuento 16,7 %, 500 alumnos activos por sede y siete días de prueba coinciden entre interfaz y reglas. Esta coherencia no demuestra aceptación comercial, ahorro de tiempo ni margen con un proveedor biométrico real.

Verificaciones nuevas:

- `npm test`: 32 aprobadas, `.local/review-unit.log`.
- `npm run test:db`: 43 aprobadas, `.local/review-db.log`.
- `npm run lint` y `npm run typecheck`: correctos. `node scripts/local-v3.mjs script node_modules/next/dist/bin/next build`: compilación correcta en directorio separado. Se restauraron únicamente los imports generados de `next-env.d.ts`.
- `npm audit --omit=dev --json`: cero vulnerabilidades conocidas comunicadas para dependencias de ejecución. No equivale a una auditoría completa de seguridad.
- `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config .local/review.playwright.config.ts`: **41 aprobadas y 9 fallidas**. Chrome y WebKit, Auth/PostgreSQL locales, sin proveedores financieros reales. Cubre web pública, acceso, alta, sedes, paneles, inventario, horarios, permisos, cuotas, recuperación e invitaciones. La configuración está protegida contra una base alojada.
- Las nueve fallidas incluyen cuatro expectativas anteriores a cambios de interfaz/reglas (alumno inactivo, alta con paso fraccionario, nombre del selector de equipo y formulario de sede del piloto); una prueba de indicador pendiente que puede no interceptar una navegación precargada; dos pruebas de conciliación que suponen que la cola global devuelve su evento pese a existir trabajo anterior; y dos recorridos del pagador detenidos por el presupuesto de correo. No se han borrado pruebas, cambiado límites ni vaciado colas para conseguir un resultado verde. El recorrido de administración llega al panel con MFA, pero no completa el alta de sede del piloto en esta ejecución.
- `.local/review.pwa.config.ts`: **4 aprobadas y 2 fallidas**. Manifiestos, iconos, hidratación y salida sin conexión pasan. El antiguo recorrido de cámara espera directamente un selector de archivos al pulsar Usar cámara, pero ahora se abre la captura web. Ese test requiere adaptarse y volver a comprobar su parte de recuperación de errores.
- `playwright.consent.config.ts`: **5 aprobadas y 1 omitida expresamente**. Firma, versiones, retirada, aislamiento, galería, caducidad y eliminación pasan. La cámara sintética pasa en Chrome; se omite en WebKit. No sustituye una prueba en teléfono físico.
- `node --experimental-strip-types .local/review-saas-repro.ts`: reproduce las tres decisiones de contratación descritas arriba con PostgreSQL/PGlite, cero llamadas a Stripe.
- Playwright CLI: interacción real con tarifa anual, registro, configuración y navegación de alumnos; sin desbordamiento horizontal en las vistas móviles inspeccionadas. Capturas `.local/qa/review-pricing-mobile.png` y `.local/qa/review-students-mobile.png`.
- `.local/review-readiness.mjs`: páginas ES/EN/PT con HTTP 200; ambos webhooks de pagos responden 503 sin configuración activa. La ruta privada usa no-store y la redirección se verifica en navegador, no se infiere solo del estado HTTP de una respuesta transmitida por partes.

En total, los tres grupos de navegador ejecutan 62 casos: 50 aprobados, 11 fallidos y uno omitido. No presentar esta revisión como una suite completa aprobada. Persisten también los pendientes anteriores de integración financiera real, correo para destinatarios fuera de la lista autorizada, motor biométrico y teléfonos físicos. No se han activado servicios, usado alumnos reales, modificado Aimos ni ejecutado pagos.

Referencia del plazo de Checkout: https://docs.stripe.com/api/checkout/sessions/create, parámetro `expires_at`. La revisión distingue evidencia local de comportamiento no comprobado con el proveedor real.

## Entrega más reciente: fotos de 72 horas y consentimiento por alumno

Publicado `0f67724` en GitHub `main` y en https://gymindex.app. Vercel `dpl_GdEVNYko8LpyWjymttiuZPCToqWP`, Ready, con dominio comprobado contra ese despliegue. Migración `202610170045_photo_retention_consent.sql` aplicada en local y Supabase alojado tras copia previa de esquema, datos y roles. La comparación antes y después conserva exactamente los registros de trece tablas existentes. Cron `gymindex-file-expiry` activo a los siete minutos de cada hora, con comprobación de pendientes antes de invocar el endpoint.

La cámara web prepara la imagen en memoria y espera confirmación para subirla. Alternativas de cámara del dispositivo y galería, retirada de fotos, caducidad de nuevas fotos a las 72 horas y URL firmada limitada por la caducidad. La asistencia se conserva. Las fotos anteriores mantienen su plazo original.

Documento por sede preparado por propietario/administrador, condiciones e idioma versionados, permiso por alumno o representante, identidad comprobada presencialmente con últimos cuatro caracteres, testigo, firma dibujada sin dinámica, fecha del servidor y hash del registro. Copia privada imprimible, retirada incluso sin suscripción activa, conservación acotada y purga. Las nuevas condiciones exigen renovar el permiso. Las firmas por sí solas no activan reconocimiento. Detalles y fuentes en `docs/BIOMETRIC_CONSENT.md`.

Verificación ejecutada:
- `npm test`: 32 aprobadas.
- `npm run test:db`: 41 aprobadas. Después se añadieron dos casos de permisos por sede y caducidad durante la revisión: el archivo `tests/db/biometric-consent.test.ts` pasó sus siete casos completos. En total hay 43 casos de base de datos verificados, no 48 distintos.
- `node scripts/local-v3.mjs script --experimental-strip-types --test tests/integration/recognition-concurrency.test.ts`: una aprobada con Auth y PostgreSQL locales.
- Mismo comando con `tests/integration/consent-concurrency.test.ts`: una aprobada; dos solicitudes concurrentes dejan un solo permiso y el reintento recupera el mismo identificador.
- `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts`: cinco aprobadas y una omitida expresamente. Chrome y WebKit móvil verifican documento, firma, errores, aislamiento, copia, renovación, retirada, galería, subida, metadatos y borrado. La cámara de Chrome es sintética; no se presenta como prueba de un teléfono físico.
- `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.academy-view.config.ts location-photos.spec.ts`: cuatro aprobadas, sin regresión en las fotos de perfil.
- Lint, tipos y compilación local correctos. Inspección interactiva adicional con Playwright CLI; se corrigieron alineación de casillas y tamaño del área de firma táctil.

Verificación sobre el dominio publicado: `.local/test-consent-published.mjs` ejecutó el recorrido de firma, copia, aislamiento, nueva versión y retirada con Supabase Auth real y registros sintéticos. La prueba de galería, subida y borrado en R2 se repitió con `--grep 'gallery upload'` y pasó. La primera comprobación de caducidad falló por 1,8 segundos de diferencia entre el reloj del PC y la base; ahora compara dos fechas del servidor. PostgreSQL comprueba por separado el plazo exacto de 72 horas desde la finalización. Son dos recorridos publicados aprobados, sin reconocimiento real ni personas fotografiadas.

`scripts/provision-file-cron.sql` aplicado. La función protegida de despacho, usando Vault y pg_net, recibió HTTP 200 del endpoint publicado: cinco archivos caducados eliminados, cero justificantes caducados, lote completo sin pendientes. Se comprobó el despacho real, no se esperó a una hora natural del cron. La consulta final muestra migración 45, un cron horario activo, cero organizaciones con reconocimiento habilitado y cero trabajos faciales. Las dos políticas y un justificante creados son del ensayo sintético aislado, no de Team FM. La prueba fallida dejó una foto sintética azul disponible hasta su caducidad normal.

`node .local/photo-publish-check.mjs`: ES/EN/PT 200, www 308, rutas privadas sin caché y redirigidas al login para anónimos, cron sin secreto 401. Trece archivos JavaScript públicos revisados, sin coincidencias con las credenciales privadas locales. Las capturas publicadas incluyen `.local/qa/consent-document-consent-published.png` y `.local/qa/class-photo-consent-published.png`.

Capturas sintéticas en `.local/qa/consent-*` y `.local/qa/class-photo-*`. Copias, huellas de datos y registros de migración en `.local/publish-consent/`, excluidos de Git. El volcado de datos advierte de las claves foráneas circulares ya existentes entre sedes, organizaciones y archivos. No se ha ensayado una restauración completa del backup. No hay fotos ni firmas reales en las pruebas.

Pendiente humano: Felipe o su asesor debe aportar/revisar las condiciones concretas, responsable por sede, plazo de conservación, representación de menores y evaluación del tratamiento biométrico. No se ha comprobado el documento previo comunicado por el propietario. Pendiente técnico: proveedor real, alta y borrado de referencias, procesamiento, costes y piloto. No se ha conectado AWS. Cámara física, instalación PWA y guardado PDF en iPhone/Android requieren prueba en dispositivos. El motor continúa apagado.

## Entrega más reciente: preparación y corrección de la cola facial

Publicado `b3cb3e5` en GitHub `main` y en gymindex.app. Vercel `dpl_H1GNG91oP4yEMaC36ocNLkPJaDh9`, Ready; el dominio resuelve a ese despliegue. Compilación alojada y comprobación HTTP posterior correctas. Las funciones faciales siguen desactivadas. Evidencias en `.local/publish-recognition/`, excluidas de Git.

La migración `202610160044_recognition_lifecycle.sql` está aplicada en Docker local y Supabase `wittvlzhyhxenabconnd`. No activa reconocimiento, no crea recursos AWS y no modifica asistencias existentes. El propietario confirma que no tiene acceso al vendedor Square de Mislata, que podría tener cuenta AWS y que Felipe gestiona documentación firmada de reconocimiento e imagen. La cuenta AWS y el contenido de esa documentación siguen sin verificar. No se han usado imágenes ni datos de alumnos reales.

### Cambios

- Revalidación compartida del acceso del solicitante, configuración habilitada y revisada, proveedor, foto vigente y clase no cancelada al reclamar, entregar y revisar trabajos.
- Rechazo de resultados de un intento vencido, inexistente o sin número de intento. Los tres intentos agotados dejan un estado fallido explícito.
- Rechazo de resultados nulos, estudiantes ajenos, duplicados o sin permiso. Las coincidencias sintéticas no publican una puntuación de precisión.
- Retirada y confirmación ordenadas mediante bloqueo transaccional por organización antes de bloquear las filas. La retirada elimina propuestas pendientes y conserva la asistencia ya confirmada. Autorizar de nuevo no recupera un trabajo cancelado.
- Funciones del proceso reservadas al servidor, sin permisos nuevos para el navegador. Sin cambios en la interfaz ni dependencias nuevas.

### Comprobaciones ejecutadas

| Comando | Resultado |
| --- | --- |
| `node --experimental-strip-types --test tests/db/recognition.test.ts` antes de corregir | Una prueba previa pasa; tres regresiones nuevas fallan. Registro `.local/recognition-before.log`. |
| Mismo comando después de corregir | Cuatro pruebas pasan. Incluyen 21 combinaciones de cambio de contexto y fase. |
| `npm test` | 32 pasan. |
| `npm run test:db` | 36 pasan, incluida conservación del estado financiero durante la actualización. |
| `node scripts/migrate-local.mjs` | Migración 44 aplicada al contenedor local nombrado, sin reiniciar datos. |
| `node scripts/local-v3.mjs script --experimental-strip-types --test tests/integration/recognition-concurrency.test.ts` | Una prueba pasa con Auth local y PostgreSQL 17.11 real. Observa espera por bloqueo y comprueba los dos órdenes de retirada y revisión. Solo metadatos sintéticos; ningún motor facial. |
| `npm run db:types`, `npm run typecheck`, `npm run lint` | Correctos. Sin cambio en el contrato de tipos público. |
| `node scripts/local-v3.mjs build` | Compilación de producción local correcta. |
| `.local/publish-recognition.mjs preflight`, `backup`, `apply`, `fingerprint` | Solo migración 44 pendiente y aplicada. Copias de esquema, datos y roles excluidas de Git. Huellas exactas de trece tablas conservadas, incluidas las cuatro de reconocimiento. |
| Consulta alojada de funciones, permisos y estado | Migración 44; cero organizaciones habilitadas, trabajos y candidatos; usuario público sin permiso para ejecutar el proceso; correcciones presentes. |
| `node .local/photo-publish-check.mjs` | ES/EN/PT 200, www 308, rutas privadas sin caché compartida y redirección del anónimo al acceso, cron sin autorización 401. Trece scripts públicos sin coincidencias con claves privadas locales. |

La primera ejecución de la nueva prueba concurrente falló por un nombre de argumento incorrecto en su preparación. Se corrigió a `p_local_start` y se repitió correctamente. Las pruebas no demuestran reconocimiento de rostros, precisión, consentimiento válido ni eliminación en AWS. No se han ejecutado nuevas pruebas visuales porque no cambia la interfaz. La copia previa presenta la advertencia conocida de dependencias circulares entre sede e imagen; no se ha ensayado su restauración completa.

### Pendientes concretos

1. Square Mislata: Felipe o una persona con permisos debe conectar su vendedor por OAuth. Que el propietario pague una compra piloto no concede acceso al vendedor. El Sandbox local sigue disponible.
2. AWS: comprobar la cuenta del propietario, acordar región europea y presupuesto antes de crear recursos o habilitar gasto. Ninguna credencial nueva solicitada todavía.
3. Documentación: obtener la plantilla sin cumplimentar o anonimizada, sin DNI ni firmas. Felipe y su asesor deben confirmar que cubre este tratamiento, proveedor, conservación y retirada. No marcar esta revisión como resuelta por la existencia de una firma.
4. Motor: implementar alta y borrado de referencias, detección y búsqueda por cada rostro, permisos vigentes antes de enviar imágenes, borrado en proveedor y prueba supervisada. AWS `SearchFacesByImage` busca la cara mayor: requiere recortes separados para una foto de grupo. Fuente: https://docs.aws.amazon.com/rekognition/latest/APIReference/API_SearchFacesByImage.html.
5. Validación: definir el piloto autorizado, medir errores y coste, comprobar retirada y conservación. Mantener revisión del profesor y alternativa manual. La integración real permanece desactivada hasta completar estos controles.

No se ha accedido a Aimos ni se han activado cobros reales. La autorización permanente de publicación permite esta corrección compatible, sin habilitar servicios pendientes.

## Entrega anterior: publicación de los cambios pendientes

El propietario indicó "todo siempre ponlo en produccion". AGENTS.md recoge su autorización permanente para publicar cambios terminados y verificados, push y migraciones compatibles necesarias. No incluye cobros reales, costes nuevos, cambios destructivos, pruebas con datos reales ni Aimos.

### Versión y alcance publicado

`793297df529c9b4da969ece34dc6825052201626`, GitHub privado `luucabg/gymindex`, rama `main`. Vercel `dpl_4CBtZBHVaLvsmiLEFgQFA6M352st`, Ready, asignado a gymindex.app y www.gymindex.app. Compilación Git automática completada el 17 de octubre a las 12:05 UTC, sin una segunda compilación por CLI. Se verificaron las identidades GitHub luucabg, Vercel lucabenidze10-6756 y el proyecto Supabase gymindex-dev enlazado. Vercel usa la autenticación dedicada `.local/vercel-auth`.

Incluye V4, configuración por titular, logos de equipo y sede, selector con Vista general, cierre exterior y navegación persistente. La versión alojada conserva `APP_ENV=staging`, pagos y biometría desactivados, R2 y Resend con su lista permitida. Square continúa restringido al Sandbox local y Stripe conserva sus contratos y código. Los endpoints publicados rechazan activar Square y recibir eventos de pago mientras no exista una configuración validada y autorizada. La nueva comprobación de despliegue bloquea también `SAAS_PAYMENTS_PROVIDER`, `TUITION_PAYMENTS_PROVIDER` y credenciales Square locales.

### Base de datos y seguridad de la publicación

Se aplicaron las migraciones 27 a 43 mediante la CLI autenticada, después de revisar el plan, guardar esquema, datos de aplicación y roles y probar la actualización con registros sintéticos de la versión 26. Las 43 migraciones locales coinciden con las alojadas. La prueba nueva verifica conservación de cuotas, pagos y devoluciones y compatibilidad de los argumentos RPC anteriores.

Antes y después de migrar se compararon recuentos y huellas de cada fila en estudiantes, cuotas, pagos, devoluciones, contratos, conexiones, archivos, clases y asistencias. Coinciden las nueve tablas. Se conservaron 64 cuotas, 60 pagos, 19 devoluciones y cuatro contratos, antes de añadir las pruebas sintéticas del despliegue. No se editaron academias reales ni se ejecutó un reset. Copias privadas excluidas de Git en `.local/publish-current/backup-*.sql`. El volcado de datos advierte de referencias circulares entre sedes y archivos; no se ha ensayado una restauración completa y no se presenta como verificada. La prueba de actualización usa solo datos sintéticos.

Revisados 350 archivos del commit frente a las credenciales locales, sin coincidencias, además del control de secretos en los cinco archivos del commit nuevo. Los cinco documentos V4 aportados por el propietario y todavía no versionados permanecen intactos y fuera del push.

### Verificaciones ejecutadas

| Comando o comprobación | Resultado |
| --- | --- |
| `npm test` | 32 aprobadas. |
| `npm run test:db` | 33 aprobadas, incluida actualización 26 a 43. |
| `npm run lint`, `npm run typecheck`, `git diff --check`, `npm run check:staged` | Correctos. |
| Compilación Git en Vercel, `node scripts/check-deployment.mjs && npm run build` | Configuración, compilación y TypeScript correctos; Ready. |
| `node .local/run-hosted-current.mjs` | Ocho recorridos aprobados sobre gymindex.app, cuatro Chrome y cuatro WebKit con iPhone emulado, 1,3 minutos. |
| `node .local/photo-publish-check.mjs` | ES/EN/PT 200; www 308; rutas privadas sin caché compartida, anónimo dirigido a login; cron sin autorización 401. Trece scripts públicos revisados, cero coincidencias con credenciales privadas. |
| Peticiones sin credenciales a integraciones | Square webhook 503, inicio OAuth Square 400, webhook Stripe 503, cron de cobros 401. |
| Playwright CLI | Selector, Escape, escritorio y móvil inspeccionados; sin desbordamiento horizontal a 390 píxeles. |

Los ocho recorridos usan Auth, PostgreSQL y R2 reales con cuentas e imágenes sintéticas. Verifican los datos por sede, idiomas e historial, cierre exterior, logotipos independientes, subida y sustitución, retirada, reducción a 256 por 256 y 64 KiB como máximo, ausencia de metadatos, caché privada, denegación anónima y permisos del gestor. La respuesta de espera se comprueba con una demora controlada en navegador; no demuestra una reducción porcentual de latencia real. No se enviaron correos de prueba ni se procesaron pagos en esta publicación.

Evidencia local excluida de Git: `.local/publish-current/`, con logs de migraciones, comparaciones, pruebas, compilación y dominio. Capturas `selector-desktop.png` y `dashboard-mobile.png`, revisadas visualmente. Runner y configuración alojados de prueba en `.local/run-hosted-current.mjs` y `.local/academy-hosted.config.ts`; las sesiones y claves locales no se publican.

### Recuperación y pendientes

Despliegue anterior conservado: `dpl_HkFvCjtbphK178it54NaWcJjsuG6`. Si surge una regresión, se puede revertir la aplicación con `vercel rollback` usando la autenticación dedicada y ese identificador. No se ha ejecutado una reversión. Las migraciones mantienen los argumentos anteriores de las consultas; no deben deshacerse eliminando tablas ni datos.

No se necesita intervención para esta publicación. Faltan dispositivos físicos, aceptación del profesor y las validaciones bancarias descritas en SQUARE_V4_STATUS. No se han activado pagos alojados, países adicionales, correo sin restricciones ni facturación nueva. El logo de un equipo real lo elige su propietario desde Configuración; si no lo aporta se usa el emblema por defecto. El arranque local permanece `node scripts/local-v3.mjs` con Docker, sin apuntar las pruebas locales a la base alojada.

## Entrega más reciente: identidad del equipo y navegación por sede

Cambios sobre el commit local `6a7f32d`, en `codex/square-v4`. La versión alojada, sus datos y las cuentas de proveedores no se han modificado. No se ha ejecutado push ni despliegue.

### Resultado y decisiones

- El logo del equipo sustituye su nombre pequeño junto a ES/EN/PT. Sin imagen, aparece un emblema con iniciales. El enlace abre Configuración, donde propietarios y administradores pueden cambiarlo. Se conserva un logo propio por sede. No se ha inventado ni guardado una marca en el equipo real de Felipe.
- El selector lateral ofrece Vista general y las sedes que autoriza RLS, con sus imágenes. Otros equipos quedan en un grupo secundario si el usuario pertenece a varios. El selector cierra con clic exterior, Escape, pérdida de foco de ventana, salida de foco hacia otro control y navegación. Escape devuelve el foco al control.
- La selección usa `?location=UUID`, sin preferencias globales compartidas entre pestañas. Se mantiene al navegar, consultar una ficha y cambiar idioma. Cambiar de sede sale de la ficha anterior y limpia filtros incompatibles. El servidor rechaza sedes ajenas o identificadores inválidos.
- Alumnos, clases, cuotas, planes, incidencias, existencias, ventas, contratos Stripe, informes, CSV y recordatorios respetan la sede. Las consultas filtran antes de limitar o paginar. Vista general reúne las sedes permitidas; se ha eliminado el selector redundante de incidencias. Sedes y personal, catálogo de productos y configuración general conservan su alcance de equipo.
- El contenedor privado pasa a un layout persistente. El contexto se comparte con React `cache` exclusivamente dentro de la petición; no hay caché global de datos privados. Las rutas tienen estado de carga parcial y los enlaces muestran espera. Las pruebas observan el mismo elemento de cabecera antes y después de navegar, y comprueban la respuesta visual con una demora controlada. No es una medición de mejora de latencia frente a la versión anterior.
- Se reutiliza el circuito privado de imágenes, con reducción en navegador, validación en servidor, WebP de 256 por 256 píxeles, hasta 64 KiB y retirada de metadatos. El nuevo propósito `team_logo` usa ámbito de equipo explícito; los demás objetos siguen obligados a tener sede. Solo miembros activos ven el logo vigente, y solo propietario/administrador puede modificarlo. Imágenes sustituidas o retiradas caducan para el limpiador existente. Caché privada de cinco minutos y URL de objeto distinta tras reemplazar.

### Migraciones y verificación ejecutada

`202610160042_team_logos.sql` añade identidad de equipo, controles, permisos y conservación de imágenes. `202610160043_location_views.sql` añade filtro opcional de sede a las consultas agregadas. Sus llamadas anteriores siguen usando todas las sedes permitidas. No modifica movimientos de dinero ni contratos existentes. Ambas se aplicaron a `supabase_db_gymindex-local` sin reiniciar ni borrar datos.

| Comando | Resultado |
| --- | --- |
| `node scripts/migrate-local.mjs` | Migraciones 42 y 43 aplicadas solo a Docker. |
| `npm run db:types` | Tipos generados desde las 43 migraciones. |
| `npm test` | 32 aprobadas. Incluye conservación y limpieza explícita del contexto en enlaces. |
| `npm run test:db` | 32 aprobadas. Incluye límites de imágenes, permisos, reemplazo, miembros revocados, filtros antes de paginar, informes, CSV, recordatorios y aislamiento de sedes. |
| `node scripts/local-v3.mjs build` | Compilación de producción local correcta. |
| `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.academy-view.config.ts --project academy-desktop` | 9 aprobadas en 35,5 s. |
| Mismo comando con `--project academy-mobile` | 9 aprobadas en 47,5 s, WebKit con iPhone emulado. |
| `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.tuition.config.ts` | 4 regresiones aprobadas. Conexiones de proveedor sintéticas, sin cargos ni llamadas bancarias nuevas. |
| `npm run lint`, `npm run typecheck`, `git diff --check` | Correctos tras los cambios. |

Los recorridos de paneles usan Auth, PostgreSQL y almacenamiento local reales con usuarios e imágenes sintéticos. Se comprueban persistencia tras recargar, independencia entre logo y foto de sede, tamaño y metadatos, falta de acceso anónimo, docente/gestor restringido, tres idiomas, historial, cierre del selector, navegación y pantallas de 320 a 1280 píxeles. Se mantienen las pruebas previas de imágenes, menús y permisos. Los primeros fallos de la suite nueva fueron un nombre de argumento incorrecto en su fixture, comparación de URL relativa con absoluta y un clic de prueba tapado por el desplegable móvil; corregidos antes de las ejecuciones completas indicadas. La latencia forzada es exclusivamente una prueba de interfaz.

También se interactuó mediante Playwright CLI y se revisaron las capturas de escritorio y móvil. Evidencia ignorada por Git: `.local/academy-unit.log`, `academy-db.log`, `academy-build.log`, `academy-types.log`, `academy-lint.log`, `academy-desktop.log`, `academy-mobile.log`, `academy-tuition-regression.log`; imágenes en `.local/evidence/selector-final-desktop.png`, `selector-final-mobile.png`, `academy-selector-academy-*.png` y `team-logo-academy-*.png`. La invocación del detector de Impeccable no emitió un informe; no se presenta como una auditoría automática aprobada.

### Arranque y límites

Con Docker activo, ejecutar `node scripts/local-v3.mjs` y abrir `http://127.0.0.1:3001`. Este ejecutor fuerza Auth y archivos locales y no carga las credenciales de almacenamiento alojado. Para comprobar el compilado local, ejecutar primero `node scripts/local-v3.mjs build` y después `node scripts/local-v3.mjs start`, con el puerto 3001 libre. Se deja este último servidor accesible para revisión.

Faltan pruebas físicas en iPhone y Android y aceptación de Felipe. No se ha ensayado esta entrega nueva con R2 remoto ni se ha medido rendimiento de producción. La cadena Square V4 y las migraciones 41, 42 y 43 continúan sin alojar; publicar requiere autorización específica, revisión de esa cadena y configuración correspondiente. Se conservan los bloqueos de Stripe, países, monedas, correo y procesos de conciliación descritos en las entregas anteriores. No hace falta aportar credenciales para revisar estos cambios locales.

## Entrega más reciente: elección de proveedor de cuotas

Implementado en local, sobre `78c03d9`, sin push, despliegue ni cambios en la base alojada. La migración 41 se ha aplicado únicamente a `supabase_db_gymindex-local`. Stripe sigue gestionando la suscripción SaaS y sus contratos anteriores. Esta entrega no activa cobros reales ni amplía Square fuera del Sandbox local ES/IE.

### Decisión e implementación

La academia configura el proveedor por titular de los cobros, la persona o empresa que recibe el dinero, y ve sus sedes asociadas. El pagador no tiene que elegir entre Stripe y Square. La preferencia solo rellena formularios de nuevas cuotas; no cambia tarjetas, suscripciones, contratos ni períodos ya registrados.

`Cuotas y cobros`, `Configurar cobros` abre una vista propia, sin recorrer el historial. Incluye selector de titular, estado de Stripe y Square, asignación de locales Square, opción de efectivo/transferencia, alta inicial del titular y separación de la suscripción a gymindex. Una sede nueva puede reutilizar el titular existente cuando cobra la misma persona o empresa, sin duplicar cuentas. El retorno de OAuth conserva el titular seleccionado. ES/EN/PT y diseño adaptable a móvil.

Los formularios de alumno filtran por conexión, entorno y tipo de plan. Stripe solo se ofrece para mensualidades en la integración existente; Square admite mensualidad, mes suelto y matrícula. Si la preferencia deja de estar disponible se exige elegir otra, sin convertirla silenciosamente en efectivo. Los permisos se verifican en servidor y PostgreSQL: solo propietario/administrador puede guardar preferencias; personal con acceso a cobros recibe disponibilidad de su sede, sin identificadores externos ni credenciales.

Se reutilizaron acciones, conexiones, formularios y componentes existentes. Referencias de interacción: [21st.dev, Connect Integration Cards](https://21st.dev/@olewandowski1/components/integrations-1) y [configuración de proveedores de Shopify](https://help.shopify.com/en/manual/payments/third-party-providers/configuring-providers). La búsqueda por CLI de 21st devolvió 401; se inspeccionó la referencia pública en navegador. No se instaló código ni se consumieron servicios de pago.

### Verificación de esta entrega

| Comando | Resultado |
| --- | --- |
| `npm run db:types` | Tipos generados con la migración 41. |
| `npm test` | 31 aprobadas. Incluye disponibilidad por plan y ausencia de sustitución silenciosa. |
| `npm run test:db` | 30 aprobadas. Incluye aislamiento por equipo/sede, permisos, proveedor sin conexión y conservación de contratos/cuotas. |
| `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.tuition.config.ts` | 4 aprobadas en 33,6 s, Chrome y WebKit con iPhone emulado. |
| `npm run typecheck` y `npm run lint` | Correctos después de los últimos cambios. |
| `node scripts/local-v3.mjs build` | Compilación local correcta. |

Navegador: entrada desde cobros, alta inicial de titular y reutilización en una segunda sede sin duplicarlo, preferencia persistente tras recargar, aislamiento entre titulares, Brasil sin conexión Square ofrecida, formulario de alumno, contratación manual persistente, idiomas y ausencia de desbordamiento. También se interactuó mediante Playwright CLI con el selector ES/IE en la cuenta sintética V4 y se inspeccionaron escritorio y móvil. No se concedieron nuevos accesos OAuth ni se hicieron cargos en esta entrega.

La suite nueva usa Supabase Auth y PostgreSQL locales reales, con metadatos Square sintéticos y sin credenciales. No demuestra comunicación nueva con Square ni Stripe. Durante las primeras ejecuciones, esos metadatos generaron ocho intentos de consulta de disputas a vendedores inexistentes. Se cerraron únicamente esas conexiones sin credenciales y se retiraron sus eventos de prueba. La suite ahora hace esa limpieza en `finally`. Permanecen las conexiones Sandbox reales ES/IE, sin revocarlas. No quedan conexiones sintéticas activas ni eventos de esos vendedores. Los ocho trabajos Stripe pendientes del entorno se conservan; el proceso informa `provider_not_configured`, por lo que no se declara saludable la cola completa.

Evidencias locales, excluidas de Git: `.local/tuition-e2e-final.log`, `.local/tuition-build-final.log`, `.local/tuition-types-final.log`, `.local/tuition-lint-final.log`; capturas `.local/evidence/tuition-desktop-final.png`, `tuition-mobile-viewport.png` y `tuition-settings-collection-*.png`. El detector de diseño devolvió 117 observaciones consultivas, sin incidencias no consultivas; no constituye una auditoría de accesibilidad completa.

### Arranque y pendientes

Con Docker activo: `node scripts/migrate-local.mjs`, si falta la migración local, y `node scripts/local-v3.mjs`. Abrir `http://127.0.0.1:3001`, entrar en una academia sintética y abrir `Cuotas y cobros`, `Configurar cobros`.

Stripe Connect para alumnos no está habilitado ni validado con cuentas reales de Sandbox en este entorno. Para ofrecerlo operativamente falta configurar la cuenta independiente de gymindex y verificar alta, pago, eventos y baja con vendedores de prueba. No basta con habilitar una variable. Square sigue limitado intencionadamente a ES/IE y EUR; no se promete disponibilidad para Brasil, Georgia ni otras monedas. La elección local no modifica estas limitaciones.

Pendientes también prueba física en iPhone/Android, aceptación con Felipe y los límites de V4 documentados debajo. No hace falta ninguna credencial para revisar esta interfaz local. Cualquier publicación, migración alojada o activación bancaria requiere autorización específica.

## Entrega vigente: Square V4 local, sin publicación

Trabajo en `codex/square-v4`, desde 78b0db4. Implementados OAuth por entidad y sede, credenciales cifradas y renovación, enlace/QR individual, SDK de tarjeta, mensualidad, mes suelto, matrícula, eventos firmados y conciliación sobre la contabilidad V3. Stripe SaaS y contratos existentes conservados. Migraciones 27 a 40 aplicadas únicamente a `supabase_db_gymindex-local`; la base alojada permanece en 26. No se ha hecho push ni despliegue y no se han usado alumnos reales, claves del ZIP o Aimos.

Integración real Square Sandbox verificada en España e Irlanda: cobros mensuales de 75 y 120 EUR, cobros únicos, separación entre dos hijos del mismo pagador, rechazo y recuperación, renovación OAuth, cambio de tarjeta ES, baja desde gymindex ES, baja externa IE, devolución parcial ES y disputas ES/IE. SDK y 3DS comprobados en Chrome móvil emulado, con HTTPS confiable y CSP; sin PAN/CVV en la API de gymindex. Dos pestañas del mismo navegador retienen cada contrato. Respuesta perdida y carreras de cancelación usan simulaciones de transporte identificadas en sus pruebas.

El webhook temporal recibió avisos reales y firmados. Square mostró HTTP 200 para pagos y facturas y 204 para eventos no consumidos. Se comprobó la cola con 100 eventos Square completados, sin pendientes. Después se encoló una notificación local de medición sobre una suscripción real de Sandbox: terminó en 2,29 segundos con seis consultas Square, una a vendedor, localización, suscripción, factura, pedido y pago. No se hizo un cargo en esa medición. No representa carga sostenida.

Se reprodujo y corrigió un fallo de período en la factura irlandesa emitida después de medianoche UTC. La prueba nueva falló antes del cambio y pasó después. Los avisos originales se recuperaron con su backoff normal, sin reenviar tarjeta ni repetir el cobro. También se corrigieron la recuperación después de rechazo de un pago único, la cobertura confundida entre contratos de un mismo alumno y el contexto de pagador compartido entre pestañas.

Verificaciones finales ejecutadas:

| Comando | Resultado |
| --- | --- |
| `npm run lint` | Sin errores. |
| `npm run typecheck` | Generación de rutas y TypeScript correctos. |
| `npm test` | 30 aprobadas. |
| `npm run test:db` | 29 aprobadas, migraciones y RLS PostgreSQL/PGlite. |
| `node scripts/local-v3.mjs build` | Build local correcto. |
| `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config .local/public-v4.config.ts` | 34 aprobadas, web pública y acceso, escritorio y móvil Chrome. Configuración temporal con base local 3001 y sin servidor adicional. |
| `node scripts/local-v3.mjs test` | 4 aprobadas; 2 fallidas al esperar el correo por agotamiento del presupuesto local de 80 primeros envíos/24 h. No se reinició ni elevó el límite. |
| `node scripts/test-square-browser.mjs --execute-sandbox`, también `--ireland` | Recorridos ES/IE comprobados, incluida cobertura y separación entre hermanos en pestañas. La repetición consulta el pago existente. |
| Scripts `test-square-sandbox`, `test-square-management`, `test-square-adjustments` y `test-square-recovery` | Operaciones de Sandbox y persistencia comprobadas; comandos y alcance exactos en SQUARE_V4_STATUS. |
| `node --experimental-strip-types --test tests/review-export.test.ts` | Exportador por inclusión y detección de rutas/secretos aprobados. |

La gestión del pagador en las pruebas Square utiliza el código de su propia cola sintética con `--queue-code` cuando el correo local está bloqueado. Esto comprueba verificación, permisos y baja, pero no demuestra entrega a un buzón. La regresión V3 original se conserva fallida por esa dependencia, sin sustituir su prueba de envío. No se ha enviado correo nuevo al propietario ni a alumnos en esta entrega.

### Arranque y cierre del túnel

Mantener Docker y Supabase local activos. Ejecutar `node scripts/migrate-local.mjs` solo si quedan migraciones locales; después `node scripts/local-v3.mjs` para HTTP 3001/OAuth y `node scripts/local-v3.mjs https` para tarjeta en HTTPS localhost 3002. Claves locales ya preparadas en `.env.square.local`; no copiarlas al entorno alojado. Certificado confiable en `.local/tls`. Preparación sintética y enlaces en `.local/square-fixture.json`, excluido de Git.

La suscripción `gymindex local V4 temporary` quedó Disabled en Square Sandbox, y se detuvieron el relay 3003 y cloudflared al terminar. No queda la aplicación expuesta por ese túnel. Reabrir otra prueba requiere una URL vigente y ajustar la URL de firma; no usar la URL antigua como servicio permanente. Las conexiones OAuth ES/IE se conservan, no se revocaron ni rotaron por iniciativa propia.

Capturas seleccionadas sin secretos en `.local/evidence`: `square-browser-ES.png`, `square-browser-IE.png`, `square-academy-ledger.png`, `square-webhook-delivery.png` y `square-webhook-disabled.png`. Se inspeccionaron pagador móvil, panel de incidencias y estado Disabled. Logs finales en `.local/v4-*-final.log`. Logs y capturas intermedias no se versionan ni exportan.

`node scripts/export-review.mjs` generó y comprobó un ZIP de 281 archivos en `.local/review`, con manifiesto de hashes. Excluye entornos, sesiones, capacidades, claves, volcados y logs. El escáner rechazó un literal sintético del test; se cambió la construcción del dato, sin debilitar el patrón. `node scripts/check-staged.mjs` revisó 71 rutas preparadas sin archivos excluidos ni patrones de credenciales. La comparación adicional con los valores locales de credenciales y capacidades no encontró coincidencias en esos 71 archivos ni en los 281 exportados. Se revisó el diff y `git diff --cached --check` no encontró errores de espacio. Esto no equivale a una auditoría externa de seguridad.

### Pendiente y siguiente acción humana

No falta una credencial para continuar en local. Falta repetir las dos regresiones al vencer el límite de envío y probar entrega externa de códigos/justificantes a un buzón autorizado. También quedan revocación OAuth real y reconexión, carga prolongada, Safari/iPhone y Android físicos, y aceptación de Felipe. El SDK usa inglés en sus campos cuando la interfaz de gymindex está en portugués, por los idiomas disponibles del proveedor.

Para un entorno alojado hace falta autorización específica, datos separados y plan de respaldo/restauración, correo y ejecución periódica. El código rechaza intencionadamente Square desde Vercel y bases alojadas en esta entrega: no basta con cambiar una variable. Live, banco, migración de suscripciones y biometría real siguen fuera de este cierre. La publicación V3 de abajo es histórica y no autoriza publicar V4.

Detalle, matriz de evidencias y fuentes en [SQUARE_V4_STATUS.md](SQUARE_V4_STATUS.md). Inventario sin valores y plan del propietario en [SECURITY_CREDENTIALS_REVIEW.md](SECURITY_CREDENTIALS_REVIEW.md).

## Publicación autorizada de V3 y portada

El propietario autorizó publicar todos los cambios. El commit 2305fe504f38fa7b037f082eb77d878521b47c90 está publicado en https://gymindex.app y subido a main del repositorio privado luucabg/gymindex. Vercel confirmó Ready y los dominios gymindex.app y www.gymindex.app asociados al despliegue dpl_HkFvCjtbphK178it54NaWcJjsuG6, con funciones en Frankfurt. Primero se comprobó y promovió dpl_5cGVeooFR3tUiN2uuhg1SY4bh18G; el commit final conserva idéntico código de aplicación y añade la corrección SQL, su prueba, el programador y documentación. Se aplicaron las migraciones 18 a 26 al proyecto wittvlzhyhxenabconnd. Copias locales de esquema y datos previas a la migración, excluidas de Git. Las 56 cuotas y los 56 pagos previos se conservaron antes de crear nuevas pruebas sintéticas. No se ensayó restaurar esa copia; el volcado de datos advierte relaciones circulares entre sedes y objetos, que requieren restaurar con el orden o las restricciones adecuados.

Comprobaciones ejecutadas: lint y tipos, 20 pruebas unitarias, 26 pruebas PostgreSQL, compilación en Vercel, 34 pruebas públicas y cuatro recorridos privados alojados, Chrome y WebKit móvil. Cuotas por período, pago manual, deuda previa, QR, baja y justificante en cola, permisos del instructor y asistencia persistente comprobados con datos sintéticos. La verificación del pagador usa el código de su propia cola sintética; no demuestra entrega de estos correos por Resend. No se han realizado pagos bancarios ni enviado correos a alumnos reales.

La primera preparación del instructor encontró el límite diario de invitaciones. Para verificar asistencia se reutilizó la preparación de roles sintéticos de la suite de navegación, sin alterar permisos ni contadores del producto. Además se reprodujo y corrigió una interferencia real: los avisos de cobros consumían el contador de creación de invitaciones. La migración 26 separa esa categoría, conservando 80 invitaciones por día, 10 por equipo y hora y el límite global de 80 primeros intentos de envío por 24 horas. La regresión falló antes del cambio y pasó después junto con los otros dos ensayos de correo. La capacidad diaria de invitaciones ya agotada por las pruebas anteriores no se ha borrado ni aumentado; se recupera al vencer su ventana de 24 horas.

Programador alojado configurado con scripts/provision-billing-cron.sql cada cinco minutos, reutilizando el secreto existente en Vault, sin crearlo ni rotarlo. Invocación manual y ciclo automático de las 21:47 UTC respondieron HTTP 200 y actualizaron last_succeeded_at, sin error. Mantiene los bloqueos, lotes y presupuestos de tiempo del proceso, y elimina solo su historial técnico de más de siete días. El segundo ciclo automático de las 21:52 UTC también terminó correctamente y actualizó la salud. No sustituye una prueba de carga prolongada.

Inspección en el dominio: márgenes de 88 px en escritorio amplio y 44 px en móvil, sin desbordamiento. ES/EN/PT devuelven 200 desde caché; www redirige con 308; páginas privadas conservan no-store y exigen sesión. El cron rechaza peticiones sin autorización con 401 y los enlaces inválidos del pagador con 400. Trece archivos JavaScript publicados examinados sin coincidencias con los secretos privilegiados del entorno desplegado.

Se conserva APP_ENV=staging, la lista de destinatarios autorizados, PAYMENTS_PROVIDER=disabled y FACIAL_RECOGNITION_ENABLED=false. Sigue pendiente separar la base de producción de gymindex-dev, activar Vercel Pro antes del uso comercial, validar Stripe y Square con cuentas sandbox dedicadas, comprobar la entrega externa de los nuevos correos, realizar una restauración ensayada y probar dispositivos físicos. No se han contratado servicios, activado cobros live, usado claves del ZIP ni modificado Aimos.

Evidencias locales excluidas de Git: .local/publish-v3-*.log, .local/publish-v3-cron-*.json y .local/qa/v3-publish-check.json. Los archivos de entorno descargados, copias y estados de sesión permanecen únicamente en .local.

## Antecedente: verificación de V3 antes de publicar

Rama `codex/modular-navigation`. Esta entrega no se ha subido ni publicado. El dominio y la base alojada conservan la versión anterior. No se han leído claves del ZIP, activado pagos reales, enviado correos externos ni modificado Aimos.

### Implementado

- Migraciones 18 a 25: cobertura por período, bajas y términos, incidencias, excepciones, capacidades del pagador, conciliación, mes suelto/matrícula, avances del proceso, fecha local de pagos y cierre de checkout tras baja.
- `student-billing.tsx`, paneles de academia y acciones de cobros: deuda y cobertura separadas, bandeja prioritaria, avisos sin importes al instructor, presencia incluso sin cobertura y resolución auditada.
- `payer-link.tsx`, `payer-page.tsx`, acciones y `/api/payer`: QR individual revocable, contratación preparada, código, baja sin acceso administrativo y justificante. ES/EN/PT.
- `reconcile.ts`, `worker.ts`, `/api/cron/billing` y plantillas de correo: facturas anteriores, devoluciones/disputas, reintentos y salud. Square preparado en `square-sandbox.ts`, sin activación ni conexión OAuth de usuarios.
- Lanzador aislado `scripts/local-v3.mjs`, programador local y suites V3. Se preservan fotos por sede, navegación, web pública, PWA y precios.

### Qué está comprobado

`npm run lint`, `npm run typecheck`, `npm test` (20 aprobadas), `npm run test:db` (25 aprobadas) y `node scripts/local-v3.mjs build` aprobados. `npm audit --omit=dev` informa cero vulnerabilidades conocidas en dependencias de ejecución. La revisión del árbol de desarrollo detecta cinco avisos en la cadena de herramientas de lint: `@next/eslint-plugin-next`, `eslint-config-next`, `fast-glob`, `micromatch` y `braces`. Pendiente actualización compatible; no se ha aplicado una actualización forzada ni rebajado Next.

La suite `node scripts/local-v3.mjs test` terminó con seis pruebas aprobadas en 52,4 segundos: cuatro recorridos de navegador, Chrome y WebKit con iPhone emulado, y dos pruebas de conciliación con PostgreSQL real y respuestas Stripe sintéticas. Comprueba registro de pago desde UI, atrasos conservados, QR, verificación por correo local, baja y su justificante único, permisos de instructor, asistencia de inactivos y aislamiento entre equipos. También cubre cancelación con checkout abierto, duplicados, eventos antiguos, disputas, recuperación del estado del proveedor y reanudación por límite de tiempo sin consumir un intento fallido. Se corrigió la espera del test móvil para completar la redirección de entrada antes de iniciar otra navegación; no se relajaron las comprobaciones funcionales.

Regresión económica: ocho contratos sintéticos por cuatro períodos de 120 EUR suman 3840 EUR. Probados parciales, devoluciones, fechas, disciplinas, becas, gracia explícita, falta de plan, suspensión del SaaS y reanudación de eventos más allá de cinco tramos. No demuestra deuda real ni prueba bancaria.

Programador local PostgreSQL comprobado con invocaciones automáticas HTTP 200 y fecha de éxito persistente. Cobros y correo trabajan en paralelo con bloqueos independientes para no sumar dos presupuestos de cuarenta segundos. El proceso de cobros limita cada petición Stripe a cinco segundos y deja los reintentos a la cola. A las 21:27 UTC se observó un HTTP 500 durante la iteración local, sin causa identificada; el siguiente ciclo automático y tres comprobaciones directas posteriores devolvieron 200, sin errores. Falta ensayo sostenido antes de alojar el programador. Las cuentas Stripe sintéticas de los tests no están conectadas: si generan trabajo posterior, el proceso avisa `provider_not_configured` y no simula una sincronización correcta.

Inspeccionadas las capturas reales de ficha, incidencias y pagador en escritorio/móvil; corregidos controles pequeños, separación de botones y mensajes tras la baja. Detector Impeccable sin incidencias en los tres componentes nuevos. Falta dispositivo físico y prueba con Felipe.

Logs locales excluidos de Git: `.local/v3-static-final.log`, `.local/v3-final-checks.log`, `.local/v3-db-final.log`, `.local/v3-e2e-final.log`, `.local/v3-build-final.log` y capturas en `.local/qa`. No publicar estos archivos: contienen datos de prueba, enlaces y estado de sesión local.

### Arranque y continuidad

Con Docker y Supabase local activos, ejecutar `node scripts/local-v3.mjs` y abrir `http://127.0.0.1:3001`. El puerto 3000 no es el entorno de esta entrega. El lanzador carga exclusivamente el estado de Supabase local guardado en `.local/supabase.env`. Reproducción completa, programador y comandos de verificación en [BILLING_V3.md](BILLING_V3.md).

No hace falta otra acción humana para continuar las pruebas locales. Para verificar cobros externos se necesitan aplicación y vendedores sandbox exclusivos de gymindex; Square sigue pendiente según el propietario. No compartir claves por chat. Faltan ensayos reales de contratación, tarjeta, fallo, devolución, cancelación externa, webhook y OAuth. Para Square, completar además callback y custodia/renovación de tokens después de validar el flujo.

Antes de cualquier publicación: autorización nueva, copia, migraciones ensayadas y programador alojado verificado. El recorrido de tarjeta sigue cerrado fuera de sandbox. No marcar V3 completo en producción ni usar datos reales. Se conservan a continuación las entregas históricas.

## Entrega anterior: fotografía pública, demo y perfil por sede

Publicado el commit `b987c7726cdbb94b4bb450508a198742441b09e4` en gymindex.app y www.gymindex.app. Vercel confirma el despliegue `dpl_3LmqYGdaxNjo25KeAxUkbvnFpgqy` como Ready, con destino production y funciones en Frankfurt. Repositorio privado luucabg/gymindex y proyecto gymindex de lucabenidze10-6756 verificados antes de publicar.

Verificación ejecutada sobre https://gymindex.app después de la publicación:

- 34 pruebas públicas y de acceso aprobadas en Chrome de escritorio y móvil emulado. Incluyen idiomas, demo, estabilidad al cambiar pestañas, precios y rutas protegidas. `.local/photo-public-hosted.log`.
- Seis pruebas de fotos de perfil aprobadas en Chrome de escritorio, móvil emulado y WebKit. Subida real a R2, persistencia, sustitución, retirada, rechazo de otro equipo y origen no autorizado, formato, tamaño y alternativa JPEG cuando el navegador no codifica WebP. Solo usuarios, sedes e imágenes sintéticos; sin correos. `.local/photo-hosted.log`.
- ES/EN/PT responden 200 desde caché. www redirige con 308. Acceso privado sin sesión redirige al login con private, no-store. Cron sin autorización responde 401. Los trece archivos JavaScript públicos examinados no contienen las credenciales privilegiadas locales comprobadas. `.local/qa/photo-publish-check.json`.
- Ambas imágenes públicas responden 200 con 16374 y 56724 bytes y Cache-Control público anual immutable. Inspección con Playwright CLI en el dominio: portada, sedes y clases de la demo, sin desbordamiento móvil ni errores de ejecución. Capturas `.local/qa/photo-published-desktop.png`, `photo-published-demo-desktop.png` y `photo-published-demo-mobile.png`. Persiste el aviso previo de precarga de CSS sin uso inmediato; no bloquea la navegación.

La portada muestra la foto aportada por el propietario, en WebP estático de 480 y 960 píxeles. Tamaños de 16374 y 56724 bytes frente a los 3385150 del original. Metadatos eliminados; sin transformaciones de Vercel durante las visitas. Los nombres con versión admiten caché pública anual y deben cambiar si se sustituye el contenido. Procedencia en ASSETS.md.

La demo usa las etiquetas, iconos y grupos de navegación del panel mediante `academyNavigation`. Incluye fichas de alumno, grados, historial, asistencia manual con alumnos activos, horario semanal, saldos de cuotas y dos sedes. Eliminados aforos, nombres de profesores por clase y la columna de renovación que no correspondían al panel actual. Conserva marco fijo, teclado, móvil y ES/EN/PT. Sus ejemplos permanecen en memoria y no consultan ni modifican academias reales. La simulación facial independiente no se convierte en un motor real.

Foto por sede, confirmada por el propietario: Sedes y personal, Editar, Foto de perfil. La imagen es opcional; se puede guardar, reemplazar o quitar sin cambiar otras sedes. Mantiene el logo completo mediante ajuste proporcional sobre fondo transparente. El navegador reduce la imagen a 256 por 256 antes de enviar, con alternativa JPEG si no puede codificar WebP. Servidor decodifica, elimina metadatos y fija salida WebP de hasta 64 KiB. SVG y contenido inválido rechazados. Sin dependencias nuevas.

Reutiliza reservas, URLs de subida firmadas, R2 privado europeo y limpieza existente. El servidor comprueba permisos con RLS antes de validar. Solo propietarios y administradores modifican; el personal solo lee las sedes autorizadas. Reemplazar o quitar marca el objeto anterior como vencido para su eliminación física por el cron; no se borran archivos ajenos durante pruebas. Caché privada de cinco minutos y enlaces firmados de diez minutos. Una copia ya descargada puede permanecer en el navegador hasta caducar; no se guarda en Cache Storage de la PWA. Las fotos de clases siguen con no-store y su retención anterior.

Migración `202610160017_location_photos.sql` aplicada a gymindex-dev, wittvlzhyhxenabconnd. Plan previo y aplicación en `.local/photo-migration-plan.log` y `.local/photo-migration-apply.log`. Es aditiva y compatible con el despliegue anterior; no revertirla eliminando datos. Para retirar temporalmente la interfaz basta restaurar el despliegue anterior, conservando archivos y migración.

Verificaciones ejecutadas durante la implementación:

- 18 pruebas unitarias, 16 de base de datos y prueba adicional de aislamiento entre dos sedes aprobadas. Registros `.local/photo-unit-all.log`, `.local/photo-db.log`, `.local/photo-db-scope.log`.
- Cuatro recorridos de archivos de clase y perfil aprobados en Chrome y móvil con Supabase Auth y R2 reales. Comprueban persistencia, tamaño, formato, metadatos, sustitución, retirada, origen y otra academia. `.local/photo-r2-integration.log`.
- 34 pruebas públicas y de acceso aprobadas. `.local/photo-public-final.log`.
- Navegación privada: diez pruebas aprobadas y una interrumpida por reinicio local de Next al editar su configuración. El diagnóstico fue ERR_CONNECTION_REFUSED; la prueba móvil afectada pasó después sin cambiar sus requisitos. `.local/photo-private-final.log` y `.local/photo-navigation-retry.log`.
- Dos pruebas WebKit de perfil aprobadas, incluido el caso de navegador sin codificador WebP. Repetidas sobre la compilación con npm start: ambas aprobadas. `.local/photo-webkit-final.log` y `.local/photo-webkit-production.log`. El primer intento en desarrollo quedó esperando la preparación; las pruebas aisladas de decodificación y selección no lo reprodujeron, y el recorrido completo sobre la compilación pasó.
- Seis pruebas de demo aprobadas sobre npm start después del ajuste final de caché y etiquetas móviles. `.local/photo-public-production.log`. Petición HEAD a la imagen de 480 píxeles: HTTP 200, Content-Length 16374 y Cache-Control público anual immutable.
- Lint, tipos y compilación correctos. `.local/photo-lint-final.log`, `.local/photo-typecheck.log`, `.local/photo-build.log`. Inspección con Playwright CLI de portada y demo en escritorio y móvil de 320 píxeles; capturas del editor en `.local/qa/location-photo-private-desktop.png` y `location-photo-private-mobile.png`.

Arranque: `npm run dev`. Verificación de producción local: `npm run build` y `npm start`. Las pruebas privadas requieren `E2E_PRIVATE_ENABLED=1` y APP_ENV=development, apuntando expresamente a gymindex-dev. Para comprobar R2 se cargaron las variables locales ya autorizadas y se cambió OBJECT_STORAGE_PROVIDER solo en el proceso del servidor; no se escribieron secretos ni se modificaron los archivos de entorno. Pendiente la comprobación física en iPhone/Android y que el propietario seleccione los logos de sus sedes. No requiere nuevas credenciales.

Los cuatro documentos V3 no versionados siguen intactos y no forman parte de esta entrega. No se han activado pagos reales, biometría ni servicios de pago nuevos.

## Entrega anterior: acceso visible desde la web pública

Publicado el commit 8cd56252f0f22ad9b3956bd7eea5c24ee9b2782d en gymindex.app y www.gymindex.app. Vercel confirma el despliegue dpl_EjzxqKrUxKFDiBiP6JgtCtYzam7T como Ready, con destino production y funciones en Frankfurt. Esta entrega incluye la cabecera pública y la navegación privada por módulos.

Verificación de la publicación:

- 32 pruebas públicas y de acceso aprobadas contra https://gymindex.app. Registro: .local/publish-public-hosted.log.
- Nueve pruebas de navegación privada aprobadas en Chrome de escritorio, móvil emulado y WebKit. Incluyen todos los destinos, fichas, idiomas, permisos de instructor y encargado, teclado, foco y cierre del menú. Usuarios y academias sintéticos, sin envíos de correo. Registro: .local/publish-navigation-hosted.log. La misma suite pasó antes sobre la compilación local, en .local/navigation-predeploy-final.log.
- ESLint y tipos correctos y 17 pruebas unitarias aprobadas en la revisión previa. 14 archivos de la entrega revisados por el control de exclusiones y secretos; 24 archivos JavaScript de la compilación local examinados sin coincidencias con credenciales privilegiadas.
- ES/EN/PT responden 200; www redirige con 308 al dominio principal. Rutas privadas con private, no-store y redirección al login sin sesión. Programador sin autorización rechazado con 401. Doce archivos JavaScript publicados examinados sin valores privilegiados. Registro: .local/qa/navigation-publish-check.json.
- Inspección adicional con Playwright CLI del acceso público, panel, menú móvil, Configuración y cierre de sesión en el dominio. Consola sin errores ni avisos. Capturas .local/qa/published-header-mobile.png, published-navigation-desktop.png y published-navigation-mobile.png.

Repositorio privado luucabg/gymindex y proyecto Vercel gymindex de lucabenidze10-6756 verificados. Sin migraciones, cambios de variables, contratación, activación de cobros ni reconocimiento real. Los proveedores mantienen la configuración anterior. No se han repetido operaciones financieras, envío de correos o fotografías. Sigue pendiente probar un dispositivo físico y el nuevo acceso con el profesor; no hace falta intervención del propietario para completar esta publicación.

Retirado el botón «Explorar gymindex» de la cabecera. El acceso es ahora un único botón azul, «Iniciar sesión», «Sign in» o «Iniciar sessão», visible sin abrir el menú y también al desplazarse por la página. En móvil, el idioma queda dentro del menú. Se conserva el resto de llamadas a la acción y los precios. No se modifica la autenticación.

Decisión: priorizar un nombre reconocible y un destino directo al formulario existente. La cabecera anterior ocultaba el acceso en móvil y daba más peso visual a explorar el producto. Se reutilizan estilos, enlaces y controles del proyecto, sin dependencias nuevas. Referencias consultadas: [Centered Nav Header en 21st.dev](https://21st.dev/@olewandowski1/components/centered-nav-header) y [navegación pública de Notion](https://www.notion.com/). La CLI de 21st devolvió HTTP 401; se consultaron sus páginas públicas, sin recuperar componentes ni consumir acciones de pago.

Comprobaciones ejecutadas:

- Ocho pruebas de cabecera en Chrome de escritorio y móvil emulado: acceso visible, teclado, pulsación táctil, formulario real en los tres idiomas, menú y cierre con Escape. Registro: .local/header-tests.log.
- Las 24 pruebas existentes de web pública y acceso sin sesión aprobadas. Incluyen cambio de idioma conservando posición, precios, demostración pública, enlaces caducados y rechazo de API privadas sin sesión. Registro: .local/header-regressions.log.
- Inspección visual con Playwright CLI y 21 combinaciones de idioma y anchura, entre 320 y 1440 píxeles: sin desbordamiento, acceso íntegro, altura mínima de 44 píxeles y contraste medido de 7,31:1. Menú desplazable comprobado a 640 por 320. Registro: .local/header-layouts.log. Capturas en .local/qa/header-after-desktop.png, header-after-320.png y header-pt-mobile.png.
- WebKit con iPhone 13 emulado: acceso a los formularios ES/PT y apertura/cierre del menú y de idiomas. No sustituye una prueba en un iPhone físico.
- npm run lint, npm run typecheck y npm run build correctos. Registros .local/header-lint.log, header-typecheck.log y header-build.log. Diff sin errores de espacios. No se han repetido las suites de base de datos o de operaciones privadas, que no han cambiado en esta entrega.
- Comprobación final con npm start sobre la compilación: botón móvil abre /es/login y muestra el formulario; consola sin errores ni avisos en ese recorrido.

Para revisar: npm start después de npm run build, en http://127.0.0.1:3000/es. Durante la inspección hubo un aviso de precarga de CSS privado sin uso inmediato, también presente antes del cambio; no hubo errores de ejecución. No se ha medido la facilidad de descubrimiento con usuarios reales: falta que el profesor pruebe el nuevo acceso.

El propietario autorizó publicar todos los cambios pendientes en gymindex.app y se ha completado la entrega conjunta. No se requieren claves ni cambios de cuenta para esta mejora.

La revisión previa al despliegue se ejecuta sobre npm start, además del modo de desarrollo utilizado antes. Se ajusta la suite de navegación para usar la URL configurada y recorrer enlaces reales de fichas e idiomas. Next.js conserva en producción un contenedor oculto al mostrar un 404: la prueba comprueba ahora que siga oculto y no contenga tablas ni formularios del módulo denegado. Los guardas de servidor se ejecutan antes de consultar esos datos y no se han modificado. El cambio evita exigir una estructura interna específica del modo de desarrollo.

Un ensayo aislado en WebKit registró cero errores al navegar por enlaces y un error al forzar una recarga que canceló peticiones del documento anterior. La navegación real conserva la comprobación de errores sin filtros. Evidencia en .local/prefetch-probe.log y antecedente en [Playwright, cancelación durante sustitución del documento](https://github.com/microsoft/playwright/issues/43120). No se han cambiado cabeceras CORS, CSP ni permisos para adaptar las pruebas.

## Entrega conjunta: navegación por módulos

Implementada en la rama codex/modular-navigation y publicada desde main en 8cd5625, junto con la cabecera pública. GitHub despliega automáticamente al recibir cambios de aplicación en main.

En la entrega anterior, el control automático rechazó un comando combinado de documentación y commit con «blocked by policy», sin motivo más concreto. El trabajo quedó guardado sin publicar. La autorización posterior permite continuar con la entrega, conservando los controles de exclusiones y credenciales.

- Resumen permanece arriba. Academia reúne Alumnos y Clases y asistencias. Gestión reúne Cuotas y cobros, Material y ventas e Informes. Equipo reúne Sedes y personal y Configuración.
- Se conservan las rutas y recorridos reales. Cuotas y planes comparten Cobros; productos, existencias y pedidos comparten Material. Grados e historial de asistencia se consultan en la ficha de alumno. No se añaden clases particulares, cuentas a pagar ni portal de alumnos sin implementación.
- El reconocimiento facial sigue desactivado. Su estado y revisiones se abren desde Configuración; las clases conservan su enlace. Configuración queda marcada como módulo de origen al entrar allí.
- La navegación se filtra en servidor con los mismos permisos que antes. Los instructores no ven Gestión ni Sedes y personal; los encargados no ven Sedes y personal. No quedan grupos vacíos. Las páginas mantienen su control de acceso independiente del menú.
- El menú móvil presenta los mismos módulos y conserva Resumen, Alumnos, Clases y Más como accesos inferiores. Se cierra al navegar, pulsar fuera, cerrar, usar Escape o pasar a escritorio; restaura el desplazamiento y el foco. La barra lateral se desplaza sin ocultar el cierre de sesión en ventanas bajas.
- Corregido un desbordamiento previo: las tablas del resumen podían ensanchar las columnas y desplazar la zona pulsable del menú móvil. Las columnas permiten ahora reducir su ancho y la tabla conserva su propio desplazamiento.
- Se enfoca el botón de apertura antes de mostrar el diálogo para que el cierre devuelva el foco también en WebKit. Motivo contrastado con [MDN, comportamiento del foco al pulsar botones](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#clicking_and_focus).

Sin migraciones, cambios de precios, nuevas dependencias, envíos de correo ni modificaciones de la cuenta del propietario. Se mantienen los bloqueos anteriores de Stripe, reconocimiento real y comprobación física de la PWA.

### Comprobaciones de navegación

- ESLint, TypeScript y compilación de producción correctos. 17 pruebas unitarias aprobadas. Registros locales: navigation-lint.log, navigation-typecheck.log, navigation-build.log y navigation-unit.log dentro de .local/.
- Nueve escenarios distintos de navegación comprobados con Supabase Auth real: tres en Chrome de escritorio, tres en móvil emulado y tres en WebKit. Cubren todos los destinos, detalles de alumno y clase, ES/EN/PT, permisos de instructor y encargado, foco, Escape, pulsación fuera, cambio de tamaño, sección activa y desplazamiento.
- La ejecución conjunta final aprobó ocho pruebas y detectó una carrera en la prueba de interacción de WebKit: se volvía a abrir el menú antes de terminar la navegación. Se añadieron comprobaciones de URL y título y se fijó el tamaño inicial antes de entrar. El escenario corregido pasó por separado y en tres repeticiones consecutivas, conservando todos los controles de interacción. Registros: .local/navigation-verified.log, .local/navigation-webkit-interaction.log y .local/navigation-webkit-repeat.log.
- Cuatro recorridos de regresión del alta aprobados en escritorio y móvil: equipo con dos sedes, guardado, reanudación, edición, idiomas, logo y compatibilidad con el progreso anterior. Evidencia individual en .local/navigation-tests.log; esa ejecución inicial también contiene fallos de navegación corregidos después.
- La primera revisión descubrió y corrigió dos problemas del producto: el desbordamiento de la tabla del resumen en portugués y el retorno del foco al cerrar el menú en WebKit. Las pruebas iniciales también se corrigieron para aceptar que el propio diálogo nativo recibe foco y para localizar la respuesta 404 real sin asumir una única etiqueta robots.
- Inspección adicional de la compilación ejecutada con npm start y Playwright CLI: resumen, clases, menú móvil, configuración y cierre de sesión correctos; consola sin errores ni avisos. La vista local queda disponible en http://127.0.0.1:3000/es/app.
- No se repitieron pruebas de cobros, correo o base de datos: no se modifican sus operaciones, políticas ni esquemas. Las pruebas usan identidades y academias sintéticas, sin enviar invitaciones. El proyecto WebKit añadido a la configuración privada ejecuta exclusivamente navigation.spec.ts.

Para arrancar: npm ci y npm run dev con los archivos locales de entorno configurados. Para repetir la navegación en Chrome de escritorio, móvil emulado y WebKit: en PowerShell, establecer $env:E2E_PRIVATE_ENABLED='1' y ejecutar npm run test:private -- tests/integration/navigation.spec.ts. La regresión del alta usa tests/integration/onboarding.spec.ts.

La revisión visual se realiza con Playwright CLI a 320, 390 y 1280 píxeles y con ventanas de 600 píxeles de alto. Evidencias locales excluidas de Git: .local/qa/navigation-desktop.png, navigation-mobile.png, navigation-320.png, navigation-mobile-scrolled.png y navigation-pt-mobile.png. La emulación y WebKit no sustituyen comprobar un iPhone físico ni una sesión de uso con Felipe.

## Entrega anterior: alta de equipos y sedes

El alta distingue ahora tres pasos: Tu equipo, Tus sedes y Horarios. Muestra un ejemplo de equipo con dos academias, permite añadir y editar sedes numeradas, y elimina la encuesta de tamaño que no hacía falta para empezar. Cada sede conserva su zona horaria; el selector muestra países y ciudades reconocibles.

Se pueden corregir el nombre del equipo desde Configuración y las sedes desde Sedes y personal. El nombre del equipo no cambia su identificador, URL, suscripción ni relaciones. La migración 16 añade la fecha de creación de las sedes para mantener su orden y una operación de cambio de nombre con permisos y auditoría. Aplicada exclusivamente a gymindex-dev, sin reiniciar los datos existentes.

Los avances del alta anterior se adaptan a los tres pasos sin borrar el progreso. Las altas ya completadas siguen entrando al panel. Los logos privados enlazan al resumen del equipo o al inicio del administrador, según el contexto. Corregido el solapamiento entre logo y selector de equipo a 320 píxeles.

Publicado d6238aee04efacb557e7273814b0b11c2b13b8a5 en gymindex.app. Vercel confirma READY para dpl_2aSJXnPnPp8PDVNxb12NmJgeRmnz y los dominios gymindex.app y www.gymindex.app.

Ocho recorridos alojados aprobados con Supabase real: alta y horarios en escritorio y móvil emulado. Inspección adicional con Playwright CLI del menú y las sedes en el dominio, sin desbordamiento ni errores de consola. Cabeceras ES/EN/PT, 11 archivos JavaScript públicos sin secretos, redirección www 308, cron sin sesión 401 y webhook sin firma 400 comprobados. Registro local: .local/onboarding-hosted.log; captura: .local/qa/locations-hosted-mobile.png.

### Verificación de esta entrega

- Lint, TypeScript y compilación de producción correctos. 17 pruebas unitarias y 15 de base de datos aprobadas. Escaneo de 24 archivos JavaScript públicos sin valores privilegiados.
- Cuatro pruebas nuevas del alta aprobadas con Supabase Auth real en escritorio y móvil: dos sedes, horas de Cork y Mislata, guardar y salir, reanudación, edición, idiomas, logo, menú móvil y compatibilidad con los pasos anteriores.
- Cuatro pruebas de horarios y asistencia aprobadas, con recurrencia, excepciones, recordatorio y lista manual persistentes.
- Las 24 pruebas públicas y de acceso anónimo aprobadas. No se han repetido los envíos de correo de invitación o recuperación en esta entrega.
- Inspección con Playwright CLI a 1280, 390 y 320 píxeles. Capturas locales en .local/qa/onboarding-*.png y dashboard-small-fixed.png. La revisión visual detectó y corrigió el solapamiento del logo en pantallas pequeñas. No sustituye una prueba de uso con principiantes ni un dispositivo físico.
- La migración 16 está aplicada; el ensayo posterior indica que la base remota está al día. Datos de prueba sintéticos, sin modificar la cuenta que está usando el propietario.

Para arrancar: npm ci y npm run dev con los archivos locales de entorno ya configurados. Para repetir el recorrido: E2E_PRIVATE_ENABLED=1 y npm run test:private -- tests/integration/onboarding.spec.ts tests/integration/schedules.spec.ts. No enviar credenciales al repositorio.

Si el alta ya está terminada, cambiar el equipo en Configuración, apartado Cambiar el nombre del equipo. Añadir o corregir sus sedes en Sedes y personal. No hace falta volver a registrar la cuenta.

## Provisión anterior de una cuenta

Por solicitud expresa del propietario se creó una cuenta de academia sin enviar correo, mediante la API administrativa de Auth. No se modificó la confirmación obligatoria del registro público. La propiedad del buzón no se ha verificado y queda indicada en los metadatos administrativos. No se asignaron permisos de plataforma ni acceso a academias existentes.

Comprobados el acceso por contraseña en gymindex.app, la llegada al primer paso del onboarding, el formulario autenticado de cambio de contraseña y el cierre de la sesión de comprobación. Sin confirmación enviada ni mensajes en la cola para esa dirección. El propietario elige la nueva contraseña desde /es/set-password después de entrar; la prueba no la cambia. Identificador y evidencia en .local/barao-account-provisioning.json, ignorado por Git, sin contraseña. No hay cambios de código ni despliegue adicional en esta operación.

## Entrega anterior: PWA y móvil

gymindex funciona como página web en ordenador y ofrece instalación PWA para iPhone y Android. Dispone de guía en ES/EN/PT, manifiestos con identidad común, iconos personalizados y arranque directo en la academia. El acceso está en login, Configuración y el menú móvil. Safari tiene instrucciones específicas; los navegadores móviles compatibles ofrecen el diálogo real de instalación. No se ofrecen instalaciones de escritorio, extensiones ni aplicaciones para tiendas.

La navegación móvil tiene accesos inferiores a Resumen, Alumnos, Clases y Más. El menú adicional utiliza un diálogo nativo con foco y Escape. Se respetan áreas seguras, zoom y formularios de 16 píxeles. Los campos esperan a que esté lista su interacción y conservan lo escrito cuando el dispositivo indica que está sin conexión.

Cámara y galería usan selectores separados. Hay vista previa y confirmación antes del envío, preparación local de imágenes grandes y alternativa explícita para HEIC no decodificable. Las fotos continúan por R2 privado y la validación de servidor. Una respuesta de confirmación perdida se reintenta con el mismo objeto, sin duplicarlo. No se almacena una foto en caché offline.

La primera revisión alojada pasó siete de nueve pruebas y detectó dos vistas de foto rotas al cortar la conexión durante su carga en Chrome. Se confirmó ERR_INTERNET_DISCONNECTED. La vista ahora ofrece reintento manual y vuelve a pedir la foto al recuperar conexión, pasando de nuevo por autorización. La prueba fuerza ese fallo y comprueba que la imagen vuelve a mostrarse.

El service worker solo guarda una pantalla pública sin conexión y un icono. No guarda respuestas privadas, Auth, API, formularios o fotografías. Las actualizaciones requieren confirmación antes de recargar. Arquitectura, límites, fuentes y lista de comprobación física en PWA.md.

## Verificación local ejecutada

| Comprobación | Resultado |
| --- | --- |
| npm run lint y npm run typecheck | Correctos. |
| npm run build | Compilación de producción correcta. Instalación y manifiestos estáticos ES/EN/PT. |
| npm test | 17 pruebas correctas. Incluye orientación de fotos y eliminación de EXIF. |
| npm run test:db | 14 pruebas correctas con las quince migraciones. Sin cambios de esquema. |
| npm run test:pwa | Nueve pruebas correctas. Chrome, Pixel 7 emulado y WebKit con pantalla de iPhone 13. |
| Repetición en gymindex.app | Nueve pruebas correctas en los tres navegadores. Incluye lectura de fotos recuperada tras un fallo de red real. |
| Web pública y acceso | 24 pruebas correctas en la ronda final, escritorio y móvil. |
| Archivos privados y horarios | Dos pruebas de archivos y dos de avisos/lista manual correctas. Los dos recorridos de onboarding/horario pasan tras corregir la interacción móvil y proteger la carga inicial de los formularios. |
| Inspección visual | Playwright CLI en 320, 390, 768 y 1440 píxeles. Menú, foco, cierre por Escape, instalación y panel. Sin desbordamiento global tras corregir el encabezado de instalación en 320 px. |
| Instalabilidad | Chrome con perfil propio no privado informa cero errores en los requisitos de instalación. El botón de instalación se restringe a dispositivos móviles. No se ha instalado en un teléfono físico. |
| Revisión adicional | Detector: cero hallazgos obligatorios, diez avisos sobre valores ya empleados en la interfaz privada. 24 scripts de cliente sin valores privilegiados. |

Las pruebas PWA verifican selectores de cámara/galería, reducción de una foto sintética de 4600 a 4096 píxeles, guardado real, respuesta perdida después del guardado y reintento sin duplicados, persistencia tras recargar, errores HEIC, formularios sin conexión, caché pública acotada y recuperación de una ruta privada sin servir datos offline. La emulación de dispositivo y WebKit en Windows no equivalen a pruebas físicas de iOS.

Una ejecución inicial de suites concurrentes colisionó en sus archivos de informe. Cada suite tiene ahora un directorio separado. La web pública pasó completa al repetirla. La barra móvil dejó de ocultarse al enfocar controles, evitando cambios de superficie durante la edición. Se añadió una prueba con JavaScript retenido para comprobar que no se aceptan cambios antes de activar el formulario.

Evidencias locales ignoradas: .local/qa/pwa-cli-install-mobile.png, pwa-cli-menu-mobile.png, pwa-cli-desktop.png, pwa-pwa-chrome.png, pwa-pwa-android.png y pwa-pwa-webkit.png. Los estados de navegador contienen solo identidades sintéticas y no se versionan. La sesión de revisión visual se cerró al terminar.

## Publicación

Código 38dbfe449076d426699b1e711b7cf8e78433bb07 desplegado en gymindex.app. Vercel confirma READY y el dominio asignado al deployment dpl_6FacvvGRDQT8hwa7yUvPeewk6WVi. Las nueve pruebas PWA alojadas pasan en la ronda final, en 49,5 segundos.

La revisión HTTP alojada confirma ES/EN/PT, cabeceras de protección, noindex, redirección www 308, cron sin autorización 401 y webhook sin firma 400. Once scripts públicos del acceso revisados sin valores privilegiados. La guía alojada se inspeccionó en Playwright CLI: solo iPhone/iPad y Android, sin botón de instalación de escritorio ni desbordamiento. Las vistas de error de fotos se inspeccionaron también en escritorio y móvil.

## Cómo arrancar y retomar

- Node.js 24. npm ci y npm run dev. Desarrollo en http://127.0.0.1:3000/es.
- Credenciales en archivos locales ignorados. Para PWA: npm run build, E2E_PRIVATE_ENABLED=1 y npm run test:pwa. La configuración crea su servidor de prueba de producción en 3100. PWA_BASE_URL=https://gymindex.app selecciona exclusivamente el dominio autorizado.
- GitHub privado luucabg/gymindex. Identidad verificada antes de publicar. Vercel CLI con .local/vercel-auth en lucabenidze10-6756; no usar la sesión global de otra cuenta.
- Supabase gymindex-dev, dieciséis migraciones y 38 tablas públicas con RLS. R2 privado europeo y correo configurados. No hay nuevas dependencias, planes, claves o servicios.
- Se conserva el horario por sede, la generación horaria de 35 días de sesiones, los avisos internos, la foto recibida/sin foto y la asistencia manual. Detalle en SCHEDULES.md.
- Para revertir esta entrega, conservar la base de datos. No basta con borrar sw.js para retirar un worker instalado: publicar un worker de retirada que elimine solo gymindex-public-* y cancele su registro. Las versiones nuevas de offline.html o del icono precargado deben incrementar la versión del caché.

## Pendientes y participación del propietario

No hacen falta nuevas credenciales para PWA. Falta la comprobación en iPhone y Android reales descrita en PWA.md: instalación desde el sistema, apertura independiente, teclado, orientación, cancelación del selector y una fotografía de un objeto sin personas. No utilizar datos o fotos reales de alumnos.

Continúan los límites anteriores:

1. Reconocimiento facial real desactivado. Subir una foto no identifica personas ni registra su presencia automáticamente. Falta proveedor y validación de controles.
2. Stripe requiere cuenta independiente y sandbox. No se ha accedido a Aimos ni activado live o cobros reales.
3. gymindex.app sigue en staging, conectado a Supabase dev, con noindex y correo limitado a las dos direcciones autorizadas. Antes de uso comercial: separar producción, acordar el piloto y activar Vercel Pro por el propietario.
4. Faltan alertas operativas, ensayo de restauración y rebotes controlados. El correo anterior permanece operativo con logo, ES/EN/PT, reintentos y webhook firmado.
5. No hay notificaciones con la aplicación cerrada. Los avisos de clase se recuperan al abrirla.
6. La entrega anterior alcanzó el límite de 80 entradas de correo en 24 horas. Esta revisión no ejecuta invitaciones ni altera límites o registros para eludirlo. La prueba de administración que usa invitaciones se ha adaptado al menú móvil, pero no se ha repetido en esta entrega por esa limitación.

Se conservan gymindex, los tres idiomas, precios y siete días de prueba.
