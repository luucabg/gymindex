# Cobros V3: implementación y verificación

Antecedente de Square V4. Desde el 17 de octubre, [SQUARE_V4_STATUS.md](SQUARE_V4_STATUS.md) describe el cobro de alumnos en Sandbox local. Reutiliza los contratos, QR, períodos, deuda, incidencias y bajas de este documento. Stripe SaaS y los contratos Stripe existentes se conservan. Las menciones históricas a Square pendiente de credenciales no describen el entorno local actual. La aplicación alojada mantiene V3, sin esta activación Square.

Fecha: 16 de octubre de 2026. Publicación autorizada en gymindex.app, con migraciones 18 a 26 y programador alojado cada cinco minutos. Cuatro recorridos privados y 34 públicos aprobados sobre el dominio. Se conservan controles de staging y proveedores de tarjeta desactivados. La nueva migración separa el contador de invitaciones de los avisos de cobros y conserva el presupuesto global de envío. Resultados y límites de publicación en HANDOFF_LATEST.md; el resto documenta también los ensayos locales previos.

## Pausa de una mensualidad manual

En la ficha del alumno, «Cuota y acceso» muestra la fecha de pausa al propietario o administrador. En «Cuotas y cobros», el nombre del alumno abre esa sección. La pausa empieza en la primera mensualidad aún sin emitir después de las cuotas existentes. Conserva deuda, pagos, acceso pagado y condiciones pactadas.

La pausa dura hasta que se reanuda desde la ficha. Antes de que empiece se puede anular. Tras empezar, se reanuda en la próxima fecha mensual del acuerdo. Los períodos omitidos siguen sin cuota al volver. Las correcciones manuales de períodos también respetan la pausa. El enlace del pagador muestra su estado y la fecha aplicable.

La migración 111 conserva las ventanas de pausa en la exportación de la academia y comprueba permisos y fecha al confirmar. Las cuotas automáticas se gestionan en su pasarela. La antigua opción de pausa se retiró de los formularios de baja y los avisos históricos se conservan. [Pausas de Stripe](https://docs.stripe.com/billing/subscriptions/pause) y [pausas de Square](https://developer.squareup.com/docs/subscriptions-api/pause-resume-cancel-subscriptions).

La prueba `tests/db/student-pauses.test.ts` cubre permisos, deuda, acceso, reintentos, exportación y los meses omitidos por el ejecutor. El recorrido `tests/integration/student-pause.spec.ts` usa Auth local y datos ficticios. La evidencia de publicación se registra en [Preparación del piloto](RELEASE_READINESS.md).

## Resultado por hallazgo

| Hallazgo | Implementación | Evidencia y límite |
| --- | --- | --- |
| R1. Actividad y cobertura confundidas | Estado económico por alumno, períodos de servicio, avisos operativos en lista y clase. Asistencia real independiente del permiso. | PostgreSQL y recorridos con Supabase Auth local. El instructor ve el aviso sin importes ni acceso a contratos. |
| R2. Baja futura ausente | Aviso persistente con recepción, fecha efectiva, condiciones y origen. No renovación, justificante y conservación de períodos pagados. | Baja desde panel y enlace verificado. También funciona con el SaaS suspendido. Propagación a Stripe comprobada solo con respuestas sintéticas. |
| R3. Última factura oculta deuda | Obligaciones por período, suma de atrasos, parciales, devoluciones, disputas y conciliación de facturas anteriores. | Ocho contratos sintéticos con cuatro mensualidades de 120 EUR conservan 3840 EUR. Pagar el mes actual no borra atrasos. No demuestra la deuda real de Cork. |
| R4. Falta bandeja operativa | Incidencias en Resumen y Cuotas, ficha económica, contacto registrado y resolución de incidencias de asistencia con motivo. | Navegación y persistencia verificadas en Chrome y WebKit móvil. Reconocer una incidencia no la da por resuelta. |
| R5. Recorrido del pagador | QR/enlace revocable, condiciones, consentimiento recurrente, checkout y actualización de tarjeta alojados en Stripe sandbox. Código de correo para comunicar baja. Adaptador Square preparado. | Enlace, correo local, verificación y baja probados. Pago bancario, portal y Square OAuth completos pendientes de cuentas sandbox. |
| R6. Ejecutor operativo | Cola duradera, bloqueo temporal, reintentos, continuación por factura, conciliación periódica, resumen diario y salud del proceso. | Programador real de PostgreSQL local invoca HTTP. Recuperación de estado del proveedor probada con respuestas sintéticas, no con sus servidores. |

## Decisiones de datos y permisos

- Los importes son céntimos enteros. El período incluye su primer día y excluye el siguiente al último día cubierto. La interfaz presenta el último día incluido.
- La fecha de un pago no cambia el período que cubre. Un pago registrado hoy usa la hora actual; una fecha histórica se interpreta en la zona de la sede. Se rechazan fechas futuras.
- Las mensualidades manuales se generan solo para contratos con condiciones aceptadas. Mes suelto crea un período; matrícula crea una obligación sin conceder acceso y puede coexistir con la mensualidad.
- La gracia inicial es cero días. El responsable puede acordar y configurar entre cero y treinta días por sede. Pruebas, becas y excepciones tienen fechas y motivo; nunca escriben pagos ni eliminan deuda.
- Una baja detiene obligaciones futuras desde su fecha efectiva. No elimina historial, deuda previa ni servicio pagado. Desistimientos y ajustes requieren la valoración del responsable; el sistema no decide automáticamente su procedencia jurídica.
- Los cobros en disputa se muestran para revisión. Devoluciones y disputas reducen el pago aplicable, con un límite igual al importe original, evitando importes pendientes superiores a la obligación original.
- El permiso se calcula para la clase, su disciplina y fecha local. Una asistencia sin cobertura sigue registrada y abre una incidencia. Una ausencia posterior resuelve esa incidencia sin inventar un pago.
- Todas las operaciones del personal usan sesión y permisos de organización/sede en servidor y PostgreSQL. El cliente privilegiado queda limitado a eventos verificados, proceso programado y RPC específicas de capacidades públicas. No permite CRUD administrativo desde el pagador.

## Enlace y correo

El enlace individual lleva un secreto aleatorio de 256 bits en el fragmento. Se retira de la URL al abrirlo y se cambia por una cookie HttpOnly. La base almacena solo su hash; dura siete días y emitir otro revoca el anterior. No muestra nombre, correo ni ficha del alumno. El precio y la cuenta cobradora proceden del contrato en servidor.

La contratación exige aceptación explícita de condiciones y recurrencia. Solo se mantiene un intento de checkout vigente por contrato. Reintentos reutilizan la misma operación; un resultado incierto no habilita un segundo cobro. Al cancelar con checkout abierto se solicita su caducidad y se mantiene el aviso pendiente hasta confirmar el resultado. Si aún no se había iniciado checkout, la baja se cierra localmente.

Cambiar tarjeta o comunicar baja exige verificar el correo del pagador. El código caduca en diez minutos, admite cinco intentos, limita envíos y da quince minutos de gestión. La acción comprueba también la versión del contrato para evitar que dos pestañas gestionen contratos cruzados. Las respuestas no se almacenan en caché y se rechazan peticiones de otro origen.

Se reutilizan la cola de correo, el logo y las plantillas ES/EN/PT. Hay código, justificante de baja y resumen diario para responsables. Las pruebas escriben exclusivamente correos sintéticos en `.local-data/mail`; no verifican entrega por Resend o recepción externa.

## Conciliación y límites operativos

`POST /api/cron/billing` exige un secreto de servidor. Procesa un lote de cien contratos y cien alumnos, con cursores persistentes, y hasta cinco eventos en cuarenta segundos. Correo y cobros se ejecutan en paralelo con bloqueos independientes. Cada petición Stripe del proceso tiene cinco segundos de límite, sin reintento interno del SDK; la cola conserva avances por factura y distingue interrupciones por tiempo de errores. Tras cinco errores reales se requiere revisión; un trabajador antiguo no puede confirmar una operación que ya no posee.

El proceso solicita el estado actual del proveedor. No aplica ciegamente el contenido antiguo de un webhook. Revisa suscripciones desactualizadas y bajas pendientes, facturas anteriores, pagos, devoluciones y disputas. Datos del proveedor de más de veinticuatro horas producen revisión, incluso si existía un pago confirmado. La salud avisa ante quince minutos sin éxito, errores o eventos pendientes antiguos.

Límites deliberados: hasta 200 facturas por conciliación Stripe y generación manual hasta 120 meses desde el inicio. Un historial mayor requiere ampliar la paginación antes de importarlo. No hay importación automática de alumnos o contratos existentes. Un checkout cuya creación quedó incierta más de 23 horas requiere conciliación y no vuelve a crearse sin resolverlo. Estos límites no deben interpretarse como cobertura confirmada.

Solo las mensualidades tienen contratación online preparada. El mes suelto y la matrícula funcionan por registro manual. Square permanece desconectado: el adaptador solo acepta sandbox y comprueba vendedor, sede, país y moneda; no hay una conexión OAuth de usuario activa ni almacenamiento de tokens desplegado.

## Reproducción local

Requisitos: Node 24, dependencias del lockfile, Docker Desktop y Supabase CLI del proyecto. No cargar archivos de secretos alojados ni usar `--linked`.

```powershell
npx supabase start -x realtime,storage-api,imgproxy,studio,postgres-meta,edge-runtime,logflare,vector,supavisor
npx supabase migration up --local
npx supabase status -o env | Set-Content -Encoding utf8 .local/supabase.env
node scripts/setup-local-billing-cron.mjs
node scripts/local-v3.mjs
```

El lanzador comprueba la API local `http://127.0.0.1:54321`, usa únicamente las credenciales generadas por esa instancia y abre la app en `http://127.0.0.1:3001`. Vacía en el proceso hijo las variables definidas en los archivos de entorno alojados. La instancia del puerto 3000 no forma parte de estas pruebas. Reiniciar el lanzador si el programador se configura después de arrancarlo.

El programador local se ejecuta cada minuto y solo llama al puerto 3001. Para desactivarlo sin borrar datos:

```powershell
docker exec supabase_db_gymindex-local psql -U postgres -d postgres -c "select cron.unschedule('gymindex-local-billing');"
```

Verificaciones:

```powershell
npm run lint
npm run typecheck
npm test
npm run test:db
node scripts/local-v3.mjs test
node scripts/local-v3.mjs build
npm audit --omit=dev
git diff --check
```

Los tests privados crean usuarios `example.test` y datos locales. Las pruebas de base usan PostgreSQL/PGlite con contexto de autenticación controlado. Los recorridos de navegador usan Supabase Auth real local. Los ensayos del proveedor inyectan respuestas sintéticas y no llaman a Stripe ni Square. No equivalen a un pago real ni a validación de Felipe.

## Pendientes para la siguiente entrega

1. Crear una aplicación y vendedores sandbox exclusivos de gymindex, inicialmente ES e IE. El propietario ha confirmado que Square todavía no está preparado. Stripe sandbox tampoco está conectado en este entorno.
2. Probar contratación alojada, fallo, devolución, disputa, tarjeta, baja externa y pérdida de webhook contra el proveedor elegido. Para Square faltan callback OAuth, custodia/renovación de tokens y conexión de eventos a la cola, después de validar capacidades reales. No retirar Stripe ni trasladar suscripciones activas automáticamente.
3. Contrastar condiciones, plazos de baja, gracia y situaciones de desistimiento con el responsable. Felipe debe completar el recorrido en móvil; no se ha observado todavía.
4. Antes de publicar: autorización expresa, copia y ensayo de migraciones 18 a 25, proyecto de producción separado, credenciales de sandbox verificadas, programador alojado y alertas probadas. Ninguna migración ni publicación V3 se ha ejecutado fuera de Docker.
5. Ensayo físico en iPhone/Android, recepción externa de estos correos, carga sostenida y contratos con historiales superiores a los límites. La revisión automática de dependencias de ejecución no sustituye estos controles.

## Fuentes directas consultadas

- [Square, checkout de suscripciones](https://developer.squareup.com/docs/checkout-api/subscription-plan-checkout): variación de plan y restricciones del checkout alojado.
- [Square, validación de webhooks](https://developer.squareup.com/docs/webhooks/step3validate): firma de URL de notificación más cuerpo original.
- [Square, OAuth](https://developer.squareup.com/docs/oauth-api/overview): autorización, renovación y revocación de acceso.
- [Stripe, facturas](https://docs.stripe.com/api/invoices): pagos y períodos de líneas de factura.
- [Stripe, disputas](https://docs.stripe.com/api/disputes) y [disputa tras devolución parcial](https://support.stripe.com/questions/dispute-for-full-charge-amount-after-a-partial-refund-was-issued): estados y límites de saldo.
- [Supabase CLI](https://supabase.com/docs/reference/cli/introduction): aislamiento y migraciones locales.
- [node-qrcode](https://github.com/soldair/node-qrcode): generación de QR en servidor, dependencia fijada en el lockfile.
