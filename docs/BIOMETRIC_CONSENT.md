# Fotos de clase y consentimiento

Decisión del 17 de octubre de 2026. La firma se recoge por alumno y por sede. No activa un motor facial. El reconocimiento real continúa desactivado.

## Fotos

- Las nuevas fotos finalizadas caducan a las 72 horas. Las anteriores conservan su fecha ya asignada. La asistencia es un registro independiente y no caduca con la foto.
- La cámara integrada usa `getUserMedia`, vídeo y un lienzo en memoria. No ejecuta descargas ni escrituras en la galería. Detiene las pistas al cerrar, capturar, ocultar la pestaña o abandonar el componente. La foto solo se envía cuando se confirma.
- Si falta permiso o compatibilidad, ofrece la cámara del dispositivo mediante `input capture`. La galería sigue disponible; su original no se elimina del móvil. No se ha comprobado el comportamiento de cámaras físicas de iPhone o Android.
- Se reutilizan compresión, validación de formato, eliminación de metadatos y almacenamiento privado. Los reintentos conservan la reserva finalizada, sin duplicar archivos.
- El botón Eliminar foto caduca el acceso y cancela el procesamiento pendiente. Intenta borrar los bytes inmediatamente. Si R2 falla, deja el borrado en la cola de caducados. No elimina asistencias.
- Las URL firmadas de fotos duran como máximo 60 segundos y se acortan al aproximarse la caducidad. Una copia descargada o una captura externa no puede retirarse a distancia.
- El servicio de limpieza procesa lotes de 50, con límite de tiempo. El nuevo cron comprueba cada hora si existen archivos o justificantes caducados; solo entonces llama al endpoint. Mantiene el cron diario existente como respaldo. El acceso termina a las 72 horas; el borrado físico puede esperar a la siguiente ejecución y depende de la disponibilidad del servicio. No se promete eliminación física instantánea ni borrado de todas las copias de seguridad.

## Recorrido

1. El propietario o administrador abre Configuración, Reconocimiento facial, y prepara el documento de cada sede. Indica idioma, responsable legal, dirección, contacto, condiciones revisadas y plazo justificado de conservación del justificante.
2. En la ficha del alumno aparece el permiso. Sin política preparada no se recogen firmas. Las condiciones son texto aportado y revisado por el responsable, sin inventar proveedor, base jurídica ni garantías legales.
3. Se muestra el documento completo. Puede firmar el alumno mayor de edad o su representante legal. El personal con permiso de gestión comprueba presencialmente la identidad y la representación, cuando proceda.
4. Se guardan los últimos cuatro caracteres del documento, sin copia del DNI ni número completo. Se exige aceptación explícita, separada y sin premarcar. La firma admite ratón y puntero táctil. No se guardan velocidad, presión ni trayectoria de la firma.
5. El servidor guarda fecha, actor, nombre del testigo, versión, texto aceptado, nombres de alumno/sede/equipo y píxeles de firma. El identificador permite reintentar la misma operación; dos solicitudes concurrentes no crean dos permisos vigentes.
6. La copia autenticada se puede imprimir o guardar como PDF desde el navegador. No se envía correo automáticamente. El personal debe entregar la copia al interesado cuando corresponda.
7. Retirar el permiso conserva el justificante hasta el plazo indicado, revoca el uso facial y cancela las revisiones pendientes. Sigue permitido con la suscripción en modo de consulta. La alternativa manual permanece disponible.
8. Una nueva versión exige renovar el consentimiento. El documento anterior conserva exactamente el texto aceptado. Al caducar un justificante deja de ser accesible y de servir como permiso, incluso antes de la limpieza física.

## Límites y controles

La firma dibujada es evidencia electrónica ordinaria, no una firma cualificada, verificación remota de identidad ni sello de tiempo certificado. El hash SHA-256 facilita detectar cambios en el registro; no impide que un administrador de base de datos con privilegios lo altere y recalcule. El testigo declara una comprobación presencial; la aplicación no comprueba el DNI con una autoridad pública.

Las firmas se conservan como PNG acotado en la base privada, con RLS por organización, sede y permiso de gestión de alumnos. No requieren objetos públicos, una nueva dependencia de firma ni un proveedor de pago. La aplicación normaliza y limita la imagen antes del RPC. Los instructores sin permiso de gestión no pueden consultar documentos ni firmas. Los clientes no pueden modificar tablas directamente. Los datos de consentimiento no se guardan en la caché PWA.

Las funciones de permiso real, finalización y revisión vuelven a comprobar la evidencia vigente. Los escenarios `fixture` se mantienen únicamente para pruebas sintéticas. La migración no habilita ninguna configuración facial ni añade fotografías de referencia.

La caducidad del justificante se calcula desde la firma con el número de meses elegido por el responsable. No se ha impuesto un plazo legal universal. Las copias impresas, exportadas o conservadas en respaldos requieren su propia política. Las condiciones de menores y la representación deben revisarse antes de recoger esos consentimientos.

## Operación

- Migración: `supabase/migrations/202610170045_photo_retention_consent.sql`.
- Cron: `scripts/provision-file-cron.sql`, ejecución explícita tras publicar el endpoint. Reutiliza `gymindex_mail_cron` en Vault. No crea ni rota credenciales.
- Endpoint: `/api/cron/files`, GET o POST con secreto existente. Elimina justificantes caducados antes de comprobar R2; la limpieza documental no depende de que el almacén de fotos esté operativo.
- Seguimiento: comprobar `gymindex-file-expiry` en `cron.job_run_details`, respuestas HTTP en `net._http_response`, archivos caducados no borrados y justificantes pendientes. El éxito de `pg_cron` al encolar HTTP no demuestra por sí solo que el endpoint haya respondido correctamente.
- En local: `node scripts/migrate-local.mjs`, `node scripts/local-v3.mjs build`, `node scripts/local-v3.mjs start`.
- Navegador: `node scripts/local-v3.mjs script node_modules/@playwright/test/cli.js test --config playwright.consent.config.ts`.

## Pendiente antes del reconocimiento real

Felipe o su asesor debe revisar la documentación concreta, el responsable de cada sede, el fundamento aplicable, la necesidad y proporcionalidad, la evaluación de impacto, los proveedores, transferencias, conservación, menores y retirada. Borrar la foto después no evita que identificar a una persona mediante su rostro sea tratamiento biométrico. La existencia de una firma no acredita por sí sola el cumplimiento.

También faltan confirmar cuenta y región del proveedor, alta y borrado de referencias faciales, procesamiento real, umbrales y revisión humana, errores de identificación, costes y un piloto autorizado. No se ha comprobado AWS ni se ha contratado ningún servicio en esta entrega.

## Fuentes directas consultadas

- [RGPD, artículos 4, 5, 7, 9, 25, 28 y 35](https://www.boe.es/doue/2016/119/L00001-00088.pdf).
- [AEPD, requisitos del consentimiento](https://www.aepd.es/preguntas-frecuentes/2-tus-obligaciones-como-responsable-del-tratamiento/5-bases-legitimadoras-del-tratamiento/FAQ-0211-segun-el-rgpd-como-debe-solicitarse-el-consentimiento-de-los-interesados-para-tratar-sus-datos-personales).
- [eIDAS, texto consolidado y firma electrónica](https://www.boe.es/buscar/doc.php?id=DOUE-L-2014-81822).
- [W3C, captura de medios HTML](https://www.w3.org/TR/html-media-capture/).
- [MDN, getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).
- [Supabase, ejecución programada con pg_cron, pg_net y Vault](https://supabase.com/docs/guides/functions/schedule-functions).

Estas fuentes informan el diseño. No constituyen una validación jurídica de la situación concreta de las academias.
