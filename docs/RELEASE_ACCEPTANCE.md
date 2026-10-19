# Aceptación del piloto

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
| Importación repetida, conflictos y totales | student-import; financiera aún incompleta | SQL y navegador aprobados para fichas, errores por fila y concurrencia; financiera pendiente |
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
