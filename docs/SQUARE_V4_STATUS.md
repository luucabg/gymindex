> Evidencia histórica de Square V4. Para publicación y pendientes vigentes, consultar PROJECT_STATUS.md. Las nuevas comprobaciones alojadas de España e Irlanda están en PAYMENT_STAGING.md; el historial de esta página sigue correspondiendo a V4 local.

# Square V4: implementación y evidencias

17 de octubre de 2026. Código publicado en gymindex.app desde `793297d`, junto con las migraciones 27 a 43, bajo la nueva autorización permanente del propietario. Los cobros Square permanecen exclusivamente en Sandbox local. No se han publicado sus credenciales ni se ha activado OAuth o cobro alojado. Sin cargos reales, datos reales de alumnos ni intervención en Aimos. El historial de pruebas V4 descrito debajo corresponde al Sandbox local.

## Resultado

El responsable conecta una entidad cobradora a Square y asigna la localización autorizada a su sede. El plan y contrato existentes generan el enlace o QR de V3. El pagador acepta importe y condiciones, introduce la tarjeta en el componente de Square y confirma. El servidor conserva la misma operación y la misma petición ante reintentos. Solo los pagos comprobados contra el proveedor conceden cobertura; una suscripción ACTIVE no basta.

Square Sandbox queda limitado a `APP_ENV=development`, aplicación y Supabase locales, ausencia de Vercel y pagadores sintéticos `@example.test`. `TUITION_PAYMENTS_PROVIDER=square_sandbox` no cambia la selección de Stripe SaaS. `SAAS_PAYMENTS_PROVIDER` admite la configuración separada, manteniendo compatibilidad con `PAYMENTS_PROVIDER` anterior. No se migran suscripciones ni se colocan IDs Square en columnas Stripe.

## Decisiones e integración

- Se utiliza Web Payments SDK para tokenizar. El servidor crea un cliente distinto por contrato, con referencia propia, y enlaza operación, cliente, tarjeta, variación, suscripción, factura, pedido y pago. Correo y precio nunca identifican un alumno. No se probó reutilizar el checkout alojado: no se presenta como una limitación demostrada de Square, sino como una alternativa no validada que no ofrece aquí la misma gestión explícita de creación de suscripciones.
- Mensualidad usa STORE, consentimiento de tarjeta y recurrencia, y suscripción mensual. Mes suelto y matrícula usan CHARGE, sin almacenar tarjeta ni crear suscripción. La matrícula no concede clases. Las peticiones antiguas conservan su formato original para reintentos seguros.
- OAuth usa estado de un solo uso ligado a sesión y entidad. La finalización vuelve a comprobar al actor. Tokens AES-GCM en esquema privado, contexto autenticado por entidad y finalidad, clave fuera de la base y renovaciones con exclusión mutua. Se renueva antes de siete días o a un día de caducar.
- El enlace de capacidad desaparece del fragmento y se guarda en cookie HttpOnly. Cada pestaña conserva una referencia no secreta y su cookie correspondiente, hasta ocho enlaces por navegador. No hay acceso al panel administrativo ni PAN/CVV en las peticiones de gymindex.
- Bajas, avisos al responsable y justificante reutilizan V3. Cambio de tarjeta requiere código del pagador y no crea otra suscripción ni liquida deuda. Una recuperación posterior a una baja solo busca recursos ya creados; si no puede asociarlos sin ambigüedad exige revisión.
- El webhook verifica firma sobre cuerpo original y URL configurada, limita el cuerpo a 256 KB y persiste antes de responder. La cola separa proveedor, entorno y vendedor. Los eventos sin soporte se ignoran con 204; los aceptados responden 200 tras persistir. El proceso alterna proveedores y cuentas, conserva checkpoints y limita lote y tiempo. Las peticiones Square comparten además el plazo total del ciclo, incluso durante renovación de credenciales.
- La conciliación comprueba suscripción, cliente, localización, variación, fecha, factura, importe EUR, pedido y pagos COMPLETED. Importe pagado, devolución, disputa y cobertura son estados distintos. No se busca entre todas las facturas del vendedor por alumno. Las disputas se consultan en páginas de veinte cada seis horas.
- Las fechas usan el ancla mensual, incluido fin de mes. Square devolvió facturas UTC tanto en el día del ancla como en el anterior para suscripciones europeas. Ambas respuestas reales conservan el mismo período contratado. Una fecha ajena al ancla o al cambio de zona se rechaza. Cambiar externamente el ancla o el importe requiere revisión, sin inventar períodos o prorrateos.
- HTTPS local confiable y CSP con nonce en las rutas del pagador. Square exige HTTPS para el SDK; se comprobó sin ignorar errores TLS. ES y EN usan idioma del proveedor; PT conserva la interfaz portuguesa de gymindex y usa inglés en los campos de Square porque el SDK no ofrece portugués.

## Qué se ha comprobado

| Escenario | Evidencia ejecutada | Límite |
| --- | --- | --- |
| España e Irlanda | Dos vendedores Sandbox autorizados, EUR y localización comprobados. OAuth completo y renovación real de ambos tokens. | No son cuentas reales de Felipe. |
| 75 y 120 EUR mensuales | Suscripciones, facturas, pagos y períodos consultados en API y reflejados en la base local en ambos países. | No demuestra futuras liquidaciones bancarias. |
| Familia con dos hijos | Mismo pagador y 12 EUR por hijo, suscripciones y pagos distintos por contrato. Dos pestañas del mismo navegador conservan cada cuota. | Sin identidades reales. |
| Mes suelto y matrícula | Pagos reales de Sandbox en ES/IE, sin suscripción. Flujo directo sin guardar tarjeta. Matrícula sin cobertura de clases. | Primeras pruebas anteriores usaban tarjeta guardada; los contratos nuevos usan flujo directo. |
| Tarjeta en móvil | Chrome a 390 por 844, SDK real y desafío 3DS completado en ES e IE; pago y cobertura comprobados, sin desbordamiento ni PAN en API propia. | Emulación, no iPhone/Android físicos. El desafío Sandbox emitió un error interno de Square, aunque completó la autenticación. |
| Rechazo y recuperación | Tarjeta de prueba rechazada por Square en ES/IE. Nuevo intento permitido tras rechazo conocido; un solo pago final, sin suscripción ni tarjeta guardada. | La pérdida de respuesta se provoca con transporte sintético. |
| Cambio de tarjeta | API real ES, mismo contrato y suscripción, sin pago adicional; deuda conservada. | Código leído de cola sintética, no de un correo entregado. |
| Baja | ES desde gymindex propagada a Square; IE cancelada directamente en Sandbox y detectada; período pagado conservado. | Baja durante respuesta perdida y eventos tardíos ensayados localmente. |
| Devolución y disputa | Devolución real Sandbox de 3 EUR sobre 12 EUR en ES. Disputas de 88,03 EUR en ES e IE; neto actualizado sin duplicar. | Antes del webhook se encolaron avisos locales sobre recursos reales. No se afirma entrega automática de esos avisos iniciales. |
| Webhook automático | Consola Square muestra HTTP 200 para pagos y facturas; firmas verificadas y cola persistente. 100 eventos Square completados al cierre, sin pendientes en esa comprobación. | El endpoint era temporal; no constituye servicio alojado permanente. |
| Permisos y fallos | PostgreSQL: otras organizaciones, sedes y sesiones, actor revocado durante OAuth, bloqueo de renovación, claims caducados, reintentos y turnos entre proveedores. | Revocación OAuth real no ejecutada. |
| Deuda V3 | Pruebas de períodos, atrasos conservados al pagar el actual, bajas, asistencia e incidencias, sin detalle financiero para instructor. | No se aceleraron cuatro meses del calendario de Square. |
| Correo | Solicitudes, códigos, justificantes y estados persistentes. Dos recorridos V3 bloqueados por límite de 80 primeros envíos locales/24 h. | Sin envío externo nuevo, ni Resend ni buzón Square comprobados en V4. No se elevó ni reinició la cuota. |

## Recursos y arranque

Se conservan la aplicación Square `gymindex`, los vendedores `Default Test Account` de España y `gymindex IE sandbox`, y 24 contratos sintéticos en el Supabase Docker `gymindex-local`. Los identificadores y enlaces de prueba permanecen en `.local/square-fixture.json`, excluido de Git. No compartir ese archivo. Migraciones 27 a 40 aplicadas localmente, sobre las 26 anteriores, sin reset. No se aplicaron al proyecto Supabase alojado.

Las claves nuevas entregadas por el propietario están en `.env.square.local`, fuera de Git: aplicación, secreto, cifrado y firma de webhook. No se reutilizó el ZIP. La clave de cifrado debe conservarse para poder abrir las credenciales ya guardadas. Inventario y plan humano en [SECURITY_CREDENTIALS_REVIEW.md](SECURITY_CREDENTIALS_REVIEW.md).

Con Docker y la pila local disponibles:

```powershell
node scripts/migrate-local.mjs
node scripts/local-v3.mjs
node scripts/local-v3.mjs https
```

El primer servidor usa `http://127.0.0.1:3001`, con el callback OAuth local registrado. El segundo usa `https://localhost:3002` para tarjeta. El lanzador importa `.local/supabase.env` y `.env.square.local`, y vacía las variables alojadas. El certificado confiable está en `.local/tls`; no se desactiva la validación TLS. El programador local invoca el proceso de cobros cada minuto. Los servidores deben estar activos para que avance.

Para abrir un pagador, generar un enlace en la ficha sintética y usar el servidor HTTPS. El fragmento es secreto: no incluirlo en capturas, logs, incidencias o documentación. La interfaz exige la aceptación del pagador y muestra pendiente hasta que el proveedor confirme el pago.

## Comandos ejecutados

```powershell
npm run lint
npm run typecheck
npm test
npm run test:db
node scripts/local-v3.mjs build
node scripts/local-v3.mjs test
node scripts/local-v3.mjs script scripts/test-square-sandbox.mjs --execute-sandbox
node scripts/local-v3.mjs script scripts/test-square-management.mjs --execute-sandbox --queue-code
node scripts/local-v3.mjs script scripts/test-square-management.mjs --execute-sandbox --ireland
node scripts/local-v3.mjs script scripts/test-square-adjustments.mjs --execute-sandbox
node scripts/local-v3.mjs script scripts/test-square-recovery.mjs --execute-sandbox
node scripts/test-square-browser.mjs --execute-sandbox
node scripts/test-square-browser.mjs --execute-sandbox --ireland
```

Lint, tipos, build, 30 unitarias y 29 PostgreSQL aprobadas. También 34 pruebas públicas y de acceso sobre HTTP 3001, usando la configuración temporal `.local/public-v4.config.ts` derivada de `playwright.config.ts`, sin arrancar otro servidor. Regresión V3: 4 aprobadas, 2 fallidas al no recibir el código por el presupuesto local agotado. Los tests no se han debilitado. Los scripts de Sandbox requieren opt-in y conservan la preparación en disco; no ejecutarlos como si fueran tests sin efectos externos. `--only-worker` en `test-square-sandbox.mjs` concilia sin crear nuevos cobros. Las repeticiones verifican los recursos ya creados.

Una medición adicional con aviso local sobre una suscripción real de Sandbox procesó un trabajo en 2,29 segundos y seis consultas al proveedor: vendedor, localización, suscripción, factura, pedido y pago. No creó cargos y no sustituye una prueba de carga.

Al cerrar se desactivó `gymindex local V4 temporary` en Square Sandbox y se detuvieron cloudflared y el relay del puerto 3003. El túnel solo había admitido POST al webhook con firma; raíz y rutas de pagador devolvían 404 y una petición sin firma devolvía 400. No quedó abierto como servicio permanente. Para otra prueba hace falta una URL vigente y la configuración de firma correspondiente.

En Irlanda, la prueba de navegador falló inicialmente al esperar cobertura. Se reprodujo la fecha de factura posterior a medianoche UTC, se añadió una prueba que falló antes de la corrección y pasó después. La cola recuperó los avisos con su backoff normal y el navegador verificó cobertura, sin reenviar tarjeta ni repetir el pago. Una espera anterior de ES fue insuficiente para el lote de eventos; el pago ya creado se comprobó posteriormente.

Evidencias locales sin secretos seleccionadas: `.local/evidence/square-browser-ES.png`, `square-browser-IE.png`, `square-academy-ledger.png` y `square-webhook-delivery.png`. Los logs completos y capturas intermedias son privados y no entran en la exportación. La captura intermedia del desafío contiene datos de tarjeta de prueba y no se entrega.

## Pendientes concretos

1. Repetir las dos regresiones V3 cuando venza la ventana local de envío. Para entrega externa, usar únicamente un buzón ya autorizado y un entorno de pruebas acordado. La cola no demuestra recepción.
2. Ensayar revocación real de OAuth y reconexión con aprobación específica; conservar tokens actuales hasta entonces. Medir carga sostenida, cortes a mitad de una factura compleja y recuperación tras reinicio. Hay límites y checkpoints, pero no se ha ensayado un vendedor con cientos de cuotas activas.
3. Verificar Safari/iPhone y Android físicos, y tres tareas con Felipe: conectar entidad/sede, cobrar un alumno y resolver una incidencia o baja.
4. Una siguiente publicación exige autorización nueva, separación del entorno alojado, copia y restauración ensayada y presupuesto operativo de correo/ejecución. No basta con cambiar una variable: Square V4 rechaza deliberadamente Vercel y bases alojadas.
5. Live requiere validación de titular, banco, condiciones y migración sin doble cobro. Está fuera de esta entrega. Biometría real también sigue pendiente y separada.

Referencias primarias: [Square Web Payments SDK](https://developer.squareup.com/docs/web-payments/overview), [facturación de suscripciones](https://developer.squareup.com/docs/subscriptions-api/subscription-billing), [OAuth](https://developer.squareup.com/docs/oauth-api/best-practices), [webhooks](https://developer.squareup.com/docs/webhooks/overview) y [Sandbox](https://developer.squareup.com/docs/devtools/sandbox/overview). API fijada en `2026-09-16`; contrastada mediante Context7 y respuestas reales de Sandbox.
