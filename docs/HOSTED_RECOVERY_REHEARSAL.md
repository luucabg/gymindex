# Ensayo de recuperación con origen alojado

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

## Bloqueo del destino alojado

Supabase mantiene los dos proyectos gratuitos activos, producción y staging,
y deshabilita crear un tercero. No se pausa staging mientras el propietario lo
prueba. Está pendiente elegir un proyecto gratuito separado, autorizar un
recurso temporal con límite de gasto o acordar una ventana sin staging.
No se ha contratado, actualizado un plan ni creado un recurso de pago.

La recuperación alojada debe seguir cerrada hasta comprobar proyecto nuevo,
Auth, MFA, configuración, archivos, aplicación, permisos y colas retenidas.
No liberar colas de una copia antigua sin conciliar antes sus efectos externos.

Referencias: [identidades PostgreSQL 17](https://www.postgresql.org/docs/17/sql-insert.html),
[migración de Supabase](https://supabase.com/docs/guides/platform/migrating-within-supabase),
[límites de proyectos gratuitos](https://supabase.com/docs/guides/platform/billing-on-supabase).
