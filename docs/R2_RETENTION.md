# Conservación y borrado de archivos

La migración 57 registra la clave final al reservar su procesamiento, antes de escribir en R2. Si la petición se interrumpe, el ejecutor puede localizar tanto el original como la imagen final. Ante una respuesta perdida al confirmar la imagen, la API no borra el archivo: la base conserva una confirmación ya realizada y la limpieza recupera las escrituras fallidas.

Las URL de subida duran 120 segundos desde la creación de la reserva, incluso si la respuesta se retrasa. La caducidad del acceso al archivo no cambia. El borrado físico espera al menos diez minutos desde la reserva y un minuto desde la caducidad. Ese margen cubre la URL todavía utilizable y la finalización del servidor, limitada a treinta segundos, con operaciones de lectura y escritura de R2 limitadas a diez segundos. La eliminación se procesa después en el ciclo de cinco minutos, con reintentos ante fallos. El margen no equivale a una revocación de peticiones externas que ya estén en curso.

Una foto de clase conserva su plazo de 72 horas. Los perfiles activos mantienen su política existente. Retirar una foto impide su lectura desde la aplicación y mantiene sus asistencias. Una URL de lectura ya emitida o una copia en caché privada mantiene su propia caducidad; no se promete borrar copias descargadas en dispositivos.

El ejecutor confirma `deleted` solo cuando R2 acepta la eliminación de las dos claves. Una eliminación parcial conserva los metadatos y reintenta con espera creciente. El borrado de una prueba cerrada espera a que no queden archivos pendientes, además del aviso final y los controles económicos. La política de pruebas está activada en principal desde el 18/10/2026 a las 16:21:34 UTC solo para nuevos equipos; las cuentas anteriores no se inscribieron. El ensayo posterior verificó aviso entregado y eliminación automática de dos objetos y los registros de un equipo ficticio.

## Verificación reproducible

```powershell
$env:TZ='UTC'
node --experimental-strip-types --test tests/storage.test.ts tests/db/file-retention.test.ts tests/db/trial-lifecycle.test.ts tests/db/operations-v5.test.ts
node --experimental-strip-types scripts/test-r2-retention.mjs --env=.env.local --env=.env.services.local --bucket=gymindex-dev-private
```

El segundo comando requiere las credenciales locales autorizadas y comprueba expresamente el bucket. Utiliza PostgreSQL aislado en memoria y objetos pequeños creados para la prueba. No consulta una base alojada ni enumera o borra un bucket. Conserva las claves exactas generadas y retira esos objetos al terminar. El resultado sin secretos queda en `.local/r2-release/external-retention.json`.

Se comprueban el plazo de la foto, la conservación sin aviso final, la interrupción de una finalización, un fallo parcial de almacenamiento, el reintento, la espera antes de eliminar la organización, el aislamiento, el acceso privado y la caducidad real de una URL de subida. Las fechas de conservación, el envío del aviso y un fallo de almacenamiento se simulan deliberadamente. Las escrituras, lecturas, eliminaciones y respuestas HTTP de R2 son reales. No se esperan 21 días naturales.

La prueba publicada usa otra identidad y archivos ficticios, con el proceso automático de gymindex.app. Sus resultados concretos se registran en HANDOFF_LATEST. No se activa la política global de eliminación para ensayar una cuenta. Este ensayo tampoco demuestra una restauración de copias ni la ausencia de archivos históricos que nunca hubieran quedado registrados.

Referencias oficiales consultadas: [consistencia de R2](https://developers.cloudflare.com/r2/reference/consistency/) y [URL firmadas](https://developers.cloudflare.com/r2/api/s3/presigned-urls/). R2 confirma inmediatamente la ausencia del objeto tras una eliminación correcta; una URL firmada autoriza la operación hasta su caducidad.
