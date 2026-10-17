# Credenciales: revisión y actuación del propietario

17 de octubre de 2026. No se usaron secretos del ZIP, no se rotaron claves existentes ni se modificó Aimos. La integración utiliza credenciales nuevas de la aplicación Square autorizada, suministradas por el propietario en un archivo local excluido. La renovación OAuth normal mantiene los mismos permisos y vendedores.

## Inventario por finalidad, sin valores

| Elemento | Custodia actual | Actuación pendiente |
| --- | --- | --- |
| Secretos Supabase, Stripe, Resend y R2 anteriores | Archivos `.env.local` y `.env.services.local`, fuera de Git. No se importan a los procesos V4 locales. | El propietario debe identificar cuáles salieron en archivos compartidos; no se presupone una filtración confirmada ni se usan sus valores para comprobar acceso. |
| Aplicación y secreto Square Sandbox | `.env.square.local`, generado en la aplicación propia gymindex. | Guardar en gestor del propietario. Nunca publicar el secreto en navegador, ZIP, captura ni informe. |
| Cifrado de credenciales Square | Clave de servidor independiente en `.env.square.local`. | Copia segura separada de la base. Rotarla exige recifrar credenciales de forma controlada o reconectar; no sustituirla sin plan. |
| Tokens OAuth de cada entidad | Cifrados en esquema privado de PostgreSQL. Acceso mediante RPC de servidor y comprobación de entidad. | Renovación automática comprobada. Revocación real y reconexión pendientes de ensayo autorizado. |
| Firma de webhook temporal | `.env.square.local`. | Conservar privada. Al reabrir una prueba debe coincidir con la suscripción y la URL exactas. |
| Capacidades de pagador y sesiones de pruebas | Solo `.local`, cookies HttpOnly y estado temporal de navegador. Base con hashes de enlaces. | No exportar ni copiar trazas completas. Revocar un enlace desde el producto si se comparte por error. |
| Certificado HTTPS de desarrollo | `.local/tls` y autoridad de desarrollo confiable en Windows. | Solo localhost. La clave privada no se versiona ni se distribuye. El propietario puede retirar la confianza cuando deje de necesitar este entorno. |

## Si se confirma que se compartió una credencial

El propietario identifica proveedor, clave, destino y entorno afectados sin pegar valores en el chat. Primero se autoriza una ventana y se identifica a los consumidores. Después se crea una sustituta con el mismo alcance mínimo, se actualizan solo esos consumidores, se comprueba el funcionamiento y se revoca la anterior. Para cifrado de datos hay que ensayar antes recifrado y recuperación. Conservar registro de fechas y resultados, nunca del valor. No ejecutar el procedimiento en cuentas ajenas ni en Aimos.

## Exportación

`node scripts/export-review.mjs` crea un ZIP local mediante lista de inclusión, no mediante copia de todo el directorio. Incluye código, pruebas, migraciones, recursos públicos y documentos/configuración seleccionados, con manifiesto SHA-256. Rechaza enlaces simbólicos, rutas privadas y patrones reconocibles de credenciales y enlaces de pagador. Comprueba también los nombres de las entradas del ZIP final.

`node scripts/check-staged.mjs` comprueba los archivos preparados para commit, incluyendo patrones Square y capacidades del pagador. Estos controles no demuestran ausencia absoluta de secretos: se revisan además el diff y los archivos seleccionados. Los logs, `.env*` reales, sesiones, certificados, `.local`, volcados y capturas privadas quedan fuera. La plantilla `.env.example` solo contiene campos vacíos o configuraciones no secretas.
