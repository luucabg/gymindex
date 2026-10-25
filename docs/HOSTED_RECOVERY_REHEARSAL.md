# Ensayo de recuperación con origen alojado

## 25/10/2026. Continuidad del correo, credenciales y permisos

Continuación con el proyecto gestionado Free del ensayo anterior, vacío al
empezar. Un usuario ficticio con la dirección autorizada del propietario y una
academia ficticia. Producción y el staging de uso habitual no se restauran ni
modifican. La matriz vigente está en RELEASE_READINESS.

La prueba de OAuth descubrió un defecto que RLS no había detectado: las
funciones restauradas heredaban permisos adicionales del nuevo proyecto.
El volcado sí contenía sus REVOKE y GRANT, pero no eliminaba los permisos de
anon/authenticated heredados al crear las funciones. Se observaron 231 funciones
con diferencias. La corrección elimina los permisos predeterminados para roles
de aplicación antes de crear tablas, secuencias y funciones. Después el volcado
restablece sus permisos y los predeterminados del origen.

Se comprobó primero el fallo de una regresión que reproduce esos valores
predeterminados y después su aprobación. PostgreSQL alojado ejecutó el mismo
constructor en una transacción de prueba con rollback. Para el destino ya
restaurado se retiraron los permisos sobrantes y se reaplicaron 829 instrucciones
ACL del volcado. La comparación completa de 912 combinaciones de objeto y
privilegio para anon, authenticated y service_role coincide con el origen.
La función de contexto de Square rechaza ahora llamadas normales y anónimas.
No se necesita una migración en producción o staging para este arreglo.

La nota oficial de [Supabase CLI sobre permisos al restaurar](https://github.com/supabase/cli/blob/develop/apps/cli/docs/supabase/db/dump.md)
describe la herencia de permisos predeterminados del destino. Este ensayo
incluye también funciones y secuencias, además de tablas.

Correo: SMTP existente de Gymindex reconfigurado únicamente en el destino y
plantillas reales del repositorio. Mensaje de recuperación recibido en Gmail
con remitente gymindex, SPF y DKIM aprobados y enlace al dominio recuperado.
Chrome abrió el enlace real, la precarga repetida no lo consumió y la
confirmación mostró Guardar contraseña. La clave ficticia se cambió por la API
Auth; la antigua falló y la nueva permitió entrar en Chrome y WebKit móviles.
Ambos rechazaron el enlace usado. No se automatizó la introducción de una clave
nueva en el navegador. Se revisaron capturas sin solapamientos o desbordamiento
en el alcance observado, a 390 por 844. No acredita un iPhone físico.

OAuth: conexión cifrada irlandesa Sandbox del equipo ficticio existente,
restaurada bajo su mismo identificador de entidad. No se copiaron alumnos,
contratos o datos de pagadores. La copia privada de la aplicación mantiene
la identidad original del staging y añade la identidad fijada del destino
solo para Square Sandbox. Stripe permanece cerrado. Cron vacío, correo
ordinario, biometría y archivos desactivados. Una sonda autenticada temporal
llama al código real squareConnection y solo renueva y lee identidad.
Estas excepciones no se publican en gymindex.app.

Ejecución alojada: Square validó vendedor, país IE, localización y permisos.
Revisión 3 a 4 y segundo intento sin otra renovación; origen sin cambio de
revisión, credencial o estado. Los dos tokens de acceso fueron válidos a la vez.
La documentación de [renovación de Square](https://developer.squareup.com/docs/oauth-api/how-it-works)
distingue este flujo con secreto de aplicación del flujo PKCE. Al cerrar se
revocó solo el token nuevo con revoke_only_access_token=true, según la
[revocación individual](https://developer.squareup.com/docs/oauth-api/cookbook/revoke-oauth-tokens),
y se confirmó que el original seguía válido. No se revocó el permiso del vendedor.

Navegador: inicio real, rechazo de origen ajeno, anónimo y entidad inexistente;
nonce seguro y ligado a sesión, estado incorrecto no consumido, retorno desde
otro sitio, cancelación simulada y repetición sin completar. Cookie con
SameSite=lax, Secure y HttpOnly por HTTP en ambos motores. La API de cookies de
WebKit devuelve None aunque la cabecera contiene lax; se guarda la discrepancia
sin atribuir su causa al producto. Se comprobó la navegación real y no se
cambió la cookie. No se obtuvo un code nuevo ni se visitó la autorización del
proveedor. Esta evidencia valida continuidad y renovación de la concesión
recuperada, no una nueva autorización en otro dominio.

Comprobaciones reproducibles sin servicios externos:

```powershell
node --experimental-strip-types --test tests/db/recovery-permissions.test.ts tests/recovery.test.ts
node scripts/verify-release.mjs
```

Publicado aa4b23f en gymindex.app y staging, con CI 40150050921 y las puertas propias de ambos despliegues aprobadas. 109 unitarias, 111 DB, tipos, lint y compilación aprobados. Doce controles públicos móviles Chrome/WebKit en ES/EN/PT, PWA, rutas privadas y origen ajeno aprobados. Sin migración en las bases existentes ni activación de cobros deportivos reales o biometría.

Aplicación
temporal dpl_72A1j8m7wfUPsgokwMmr5FqJatA8 con puerta completa propia aprobada.
El primer despliegue falló por una sustitución incompleta de la identidad de
instalación en la copia privada. Se corrigió conservando la identidad original,
se añadió una prueba del destino y se mantuvieron las pruebas anteriores.
Los guiones de retorno también corrigieron su expectativa 307 a la respuesta
303 documentada por el código. Fallos y límites se conservan en el HANDOFF.

Evidencias privadas: .local/hosted-recovery/services-20261025,
permission-repair.json, managed-defaults-regression.json, smtp-delivery.json,
mail-mobile.json, square-refresh.json, oauth-return.json, token-cleanup.json,
temporary-deployment.json, cleanup.json y capturas PNG. Los manifiestos de
correo incluyen enlaces personales y los de credenciales incluyen secretos;
no deben publicarse ni versionarse. Los guiones de fase no se repiten tras la
limpieza sin preparar datos nuevos.

Limpieza confirmada: token nuevo, usuario, academia y estados OAuth retirados;
SMTP y app Vercel temporal eliminados. Vercel devuelve 404. Cero usuarios,
identidades, sesiones, academias, conexiones, credenciales, estados OAuth,
correo, eventos, monitores, sedes biométricas activas y contratación habilitada
en el destino. Proyecto Free retenido y registro desactivado. Sin reactivar colas.

Límites: no desastre regional, pago o nuevo consentimiento OAuth. Firmas e
iPhone pendientes. Square no ha respondido en 28325. El correo entregado carece
de resultado DMARC y Google/Cloudflare devuelven NXDOMAIN para su TXT; se deja
como mejora pendiente de entregabilidad, sin modificar DNS. Antes de liberar
colas de un destino real siguen siendo necesarias la conciliación de efectos
externos y la revisión de sus direcciones y credenciales.

## 25/10/2026. Recuperación alojada comprobada

Este ensayo sustituye el bloqueo de destino del apartado histórico. Se creó
gymindex-recovery en una cuenta Supabase separada, organización Free y Frankfurt.
No se cambió ningún plan ni se pausaron producción o staging. PAT de 24 h limitado
a esa organización, sin acceso a las bases originales y sin desplegarlo en Vercel.

Origen nuevo: managed-source-20261025. Solo dos academias ficticias creadas para
la prueba, con sus propias identidades, un TOTP verificado, 23 tablas y 91
migraciones del esquema real alojado. Copia AES-256-GCM descargada y autenticada
desde R2 de staging. No se exportan otros clientes, sus secretos o sus fotos.

Destino gestionado nuevo: misma identidad y contraseña, TOTP original, claves
foráneas y RLS comprobados contra Auth y REST reales. Sesiones y refresh tokens
no importados. Un JWT vigente y válido en origen devuelve bad_jwt en destino;
también se verifica su firma con la clave pública del origen y su rechazo con
las claves públicas nuevas. Se conserva la auditoría y su siguiente identificador.
El secreto Vault ficticio se cifra con la clave del destino, sin copiar la del origen.

Correo, eventos y limpieza se retienen en la transacción de restauración.
Las tres funciones de reserva devuelven cero trabajos. No se importan cron,
monitor, SMTP, OAuth o credenciales financieras. Contratación y biometría cerradas.
El registro y las redirecciones Auth quedan limitados a la app aislada.
Las plantillas HTML se conservan en la copia; Supabase Free rechazó aplicarlas
sin SMTP propio con 400. No se habilitó correo para esquivar ese límite.

Archivo activo restaurado y leído por hash. Archivo vencido ausente. Se añade
hostedRecoveryFiles para revalidar también los archivos caducados desde la copia,
su propietario, clave, tamaño y contenido antes de subir bytes.

Vercel temporal sin repositorio conectado, fuente 06d826a y cron vacío. Misma
puerta completa de pruebas. Primer build rechazado por el ajuste Git cambiado
en la copia; se conservó el original, se comprobó su prueba y el segundo build
pasó. App alojada comprobada en Chrome y WebKit móviles: login, listado, ficha,
archivo privado, vencimiento y aislamiento; cero errores y capturas revisadas.
La aplicación temporal se retiró después de la prueba.

Limpieza: dos academias y dos usuarios Auth en cada base del ensayo, tres claves
R2 y los eventos y secretos ficticios eliminados. Supabase Free se conserva con
su esquema, sin academias ni usuarios, con políticas cerradas. Copia cifrada y
evidencias locales conservadas fuera de Git. Datos preexistentes, piloto y datos
de producción intactos.

Comandos privados reproducibles con los archivos locales autorizados:

```powershell
node --experimental-strip-types scripts/prepare-hosted-recovery.mjs --synthetic-only --output .local/hosted-recovery/managed-source-20261025
node --experimental-strip-types .local/hosted-recovery/restore-managed.mjs
node --experimental-strip-types .local/hosted-recovery/verify-managed.mjs
node --experimental-strip-types .local/hosted-recovery/mobile-managed.mjs
node --experimental-strip-types .local/hosted-recovery/cleanup-managed.mjs
node --experimental-strip-types .local/hosted-recovery/retire-app.mjs
```

Esta secuencia documenta el ensayo ejecutado, no autoriza repetir creación o borrado.
El export es inmutable y el destino debe ser nuevo y vacío. Los guiones privados
conservan la identidad exacta del ensayo; no son un restaurador genérico de producción.
No reactivar funciones de despacho copiadas antes de reconfigurar destinos y
credenciales y conciliar efectos externos. Sin garantía de RTO/RPO, volumen real,
SMTP, OAuth o recuperación regional. Las dos bases están en Frankfurt.

Evidencias privadas en .local/hosted-recovery/managed-20261025: result.json, jwt-isolation.json, mobile-result.json, deployments.json, ci-result.json, cleanup.json y retired-app.json. Copia cifrada y clave separada en managed-source-20261025. No versionar estos archivos.


## Alcance comprobado el 24/10/2026

Origen: staging autorizado, proyecto qvwxeownfajlfqtkrdtr. Se crean y exportan
solo dos academias ficticias nuevas. No se copian las otras academias, los
participantes del piloto, sus fotos, los usuarios existentes ni sus secretos.
El destino comprobado es una instalación Supabase local nueva, no un proyecto
gestionado por Supabase.

La copia contiene el esquema real alojado, 91 migraciones y 23 tablas con filas
seleccionadas de esas dos academias. Incluye dos identidades Auth, hashes de
contraseña, un segundo factor TOTP verificado, clases, alumnos, auditoría,
recibos y pagos manuales ficticios. Las tablas de sesiones y tokens de renovación
no se exportan. Se conserva un token de acceso sintético del origen solo para
probar su rechazo en el destino; no se importa como sesión.
Se añade un secreto ficticio de Vault para comprobar su cifrado con la clave del
destino. Las credenciales reales de pasarelas y de correo quedan fuera.

Se cifra el conjunto con AES-256-GCM, se sube a R2 de staging, se vuelve a
descargar y se autentica antes de restaurar. El objeto activo se recupera por
hash después de retirar sus bytes. El vencido no se incorpora a la copia.
La clave del archivo y las evidencias permanecen en archivos locales ignorados.

## Resultado y límites

- Restauración del esquema y los datos en una transacción. Destino existente
  rechazado. Columnas generadas de Auth excluidas y columnas de identidad
  conservadas con sus secuencias actualizadas.
- Mismos usuarios, contraseñas y segundo factor, verificados contra Auth real.
  Contraseña incorrecta y JWT del proyecto de origen rechazados en el destino.
- Dos academias aisladas por RLS, claves foráneas comprobadas y registros
  económicos ficticios conservados. Una escritura posterior genera auditoría
  sin colisión de identificadores.
- Correo, eventos y limpieza retenidos antes de abrir la aplicación. Las tres
  funciones de reserva no encuentran trabajos disponibles. Sin configuración
  del monitor ni ejecutores restaurados. Contratación y biometría desactivadas.
- Aplicación copiada a una carpeta aislada. Acceso, listado, ficha y archivos
  comprobados con Chrome y WebKit a 390 por 844. Archivo privado denegado a otra
  academia y al usuario anónimo; archivo vencido denegado. Capturas revisadas y
  cero errores de ejecución en ambos motores. No es un iPhone físico.
- Retiradas las dos academias, sus dos usuarios Auth, cuatro objetos R2, el
  secreto ficticio y el evento retenido del origen. Eliminado el destino local.
  La copia cifrada y las evidencias locales se conservan fuera de Git.

No se ha restaurado el plano de control alojado, probado su Auth, configurado
un nuevo servidor Vercel ni acreditado una recuperación regional. Los ajustes
de correo, OAuth, dominios y claves de un proyecto nuevo necesitan verificación
independiente. Las funciones de despacho conservadas en el esquema requieren
reaprovisionar su destino antes de reactivar cualquier ejecutor.

## Reproducción y evidencias

Preparación explícita en el staging autorizado:

```powershell
node --experimental-strip-types scripts/prepare-hosted-recovery.mjs --synthetic-only --output .local/hosted-recovery/new-run
node --experimental-strip-types --test tests/recovery.test.ts tests/db/square-ledger.test.ts tests/db/schedules.test.ts
```

El archivo preparado es inmutable. La herramienta necesita los archivos locales
autorizados de Supabase y R2. No ejecutar sobre producción ni reutilizar una
academia existente. El constructor hostedRecoverySql valida el contenido, el
hash del esquema, el destino vacío y la retención de trabajos antes de importar.
assertHostedRecoveryTarget rechaza producción, staging, identidad, región u
origen incorrectos; no aprovisiona recursos ni autoriza un gasto.

Ensayo concreto: .local/hosted-recovery/v2/native-0454f38bd04f, result.json,
mobile-result.json y cuatro capturas. Guiones privados verify-native.mjs,
mobile-native.mjs y cleanup.mjs en .local/hosted-recovery. Su ejecución requiere
la copia privada; no son una prueba alojada ni una parte desplegada de la web.
Limpieza: .local/hosted-recovery/v2/cleanup.json.

Se conserva el primer fallo de importación de identidades, corregido con
OVERRIDING SYSTEM VALUE y actualización de secuencias. Los fallos del guion móvil
eran una expectativa HTTP distinta del contrato de apiError y una navegación
iniciada antes de acabar la redirección de acceso. Se corrigió el guion sin
cambiar permisos ni la aplicación. Los diagnósticos permanecen ignorados.

## Antecedente. Límite de la cuenta original

Supabase mantiene los dos proyectos gratuitos activos, producción y staging,
y deshabilita crear un tercero. No se pausa staging mientras el propietario lo
prueba. En aquel ensayo estaba pendiente elegir un proyecto gratuito separado, autorizar un
recurso temporal con límite de gasto o acordar una ventana sin staging.
No se ha contratado, actualizado un plan ni creado un recurso de pago.

La recuperación alojada debe seguir cerrada hasta comprobar proyecto nuevo,
Auth, MFA, configuración, archivos, aplicación, permisos y colas retenidas.
No liberar colas de una copia antigua sin conciliar antes sus efectos externos.

Referencias: [identidades PostgreSQL 17](https://www.postgresql.org/docs/17/sql-insert.html),
[migración de Supabase](https://supabase.com/docs/guides/platform/migrating-within-supabase),
[límites de proyectos gratuitos](https://supabase.com/docs/guides/platform/billing-on-supabase).
