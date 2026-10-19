# Impago de la suscripción gymindex

El propietario autorizó elegir entre dos y tres días. Se aplican tres días
exactos, 72 horas, para dar tiempo a corregir una tarjeta sin prolongar un impago.
La tarifa y los contratos deportivos no cambian.

## Comportamiento

Desde la migración 79, la primera transición observada a `past_due` de una
suscripción Stripe inicia el plazo. La fecha queda guardada en
`saas_accounts.payment_grace_ends_at`. Los reintentos y las actualizaciones del
mismo estado no la amplían. Recuperar el estado activo la elimina; una nueva
incidencia posterior tiene su propio plazo. Las cuentas que ya estaban en
`past_due` al aplicar la migración no reciben una reactivación retroactiva.

Durante el plazo se mantienen las operaciones habituales y la generación del
horario. Al vencer, la interfaz y las funciones de escritura de la base aplican
modo consulta. Siguen disponibles lectura, exportación, portal de suscripción
y las operaciones ya autorizadas para comunicar bajas deportivas. La restricción
no depende del envío de un correo ni de que el usuario recargue su pestaña.
El servidor vuelve a comprobarla al guardar.

El panel muestra el impago y la fecha límite en la zona horaria de la academia.
Se prepara correo al detectar el impago, durante sus últimas 24 horas y al
vencer. La conciliación alojada prepara los dos últimos avisos; la cola de correo
los entrega con sus controles habituales. Fechas y etapas persistidas evitan
duplicados. Se descartan avisos obsoletos por un pago confirmado, una cancelación
o un episodio posterior. La demora depende del ejecutor y de la cola; no se
promete entrega instantánea.

Esto no programa un borrado. La prueba gratuita tiene su política independiente
en TRIAL_LIFECYCLE.md: siete días sin tarjeta, seguida de conservación según la
política asignada a la academia. Las nuevas altas tienen 30 días; las cohortes
anteriores mantienen su fecha. Un impago de gymindex no cancela cuotas deportivas
ni convierte a sus alumnos en deudores.

## Evidencia y límites

`tests/db/saas-grace.test.ts` comprueba 72 horas, reintentos, cuentas anteriores,
permisos, horario, exportación, avisos y recuperación con PostgreSQL sintético.
`tests/integration/pilot-readiness.spec.ts` contrasta el panel y la escritura con
Supabase Auth local, en escritorio y emulación móvil. `tests/saas-live.test.ts`
revisa los correos ES/EN/PT. La prueba A12 conserva además las bajas deportivas
en modo consulta.

Estas pruebas no provocan un cobro bancario ni acreditan por sí solas la entrega
de un nuevo aviso externo. Resultado por versión y entorno en RELEASE_READINESS.md.
