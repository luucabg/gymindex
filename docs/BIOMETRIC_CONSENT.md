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

1. El propietario o administrador abre Configuración, Reconocimiento facial. La pantalla explica los tres pasos: configurar sede, abrir la ficha y firmar. Se piden responsable legal, dirección, contacto e idioma.
2. gymindex genera un borrador a partir del proveedor real, países o regiones y criterio de eliminación de referencias faciales indicados por la academia. Es editable y requiere revisión del responsable. No inventa proveedores ni se presenta como documento jurídicamente aprobado. Los datos de cada alumno se completan automáticamente al abrirlo.
3. La ficha muestra Leer documento y Descargar PDF. El lector web presenta el mismo contenido y la declaración, con un paso de continuación al llegar al final. Desplazarse no acredita comprensión ni sustituye la aceptación explícita. Se puede cerrar sin firmar. No se exige instalar un lector de PDF.
4. Puede firmar el alumno mayor de edad o su representante. El personal comprueba presencialmente identidad y representación. El justificante guarda solo los últimos cuatro caracteres del documento comprobado, sin copia. La identificación completa opcional de matrícula se guarda por separado, con los permisos de student_profiles. Si la fecha de nacimiento registrada indica menos de 18 años, esta implementación exige representante y el servidor lo comprueba; no pretende resolver la capacidad legal de cada jurisdicción. Las condiciones deben revisarse para cada sede.
5. Se exigen lectura completada en la interfaz, aceptación explícita sin premarcar, identidad comprobada y firma dibujada con ratón o puntero táctil. El servidor conserva fecha, actor, testigo, versión, texto, nombres, nacimiento conocido y píxeles. El identificador permite reintentos sin duplicar. No se guarda presión, velocidad ni trayectoria. Corregir el nacimiento revoca un permiso vigente y exige una nueva firma.
6. El PDF real se genera en servidor a partir del documento vigente o del snapshot firmado, con numeración, fecha, firma y huella SHA-256. Se descarga desde una ruta autenticada, con RLS y no-store. No se vuelve a guardar en R2. Usa pdf-lib y fuentes Noto con licencia abierta, incluidas letras georgianas. La impresión web se conserva como alternativa. No se envía correo automático; el personal debe entregar la copia cuando corresponda.

7. Retirar el permiso conserva el justificante hasta el plazo indicado, revoca el uso facial y cancela las revisiones pendientes. Sigue permitido con la suscripción en modo de consulta. La alternativa manual permanece disponible.
8. Una nueva versión exige renovar el consentimiento. El documento anterior conserva exactamente el texto aceptado. Al caducar un justificante deja de ser accesible y de servir como permiso, incluso antes de la limpieza física.

## Límites y controles

La firma dibujada es evidencia electrónica ordinaria, no una firma cualificada, verificación remota de identidad ni sello de tiempo certificado. El hash SHA-256 facilita detectar cambios en el registro; no impide que un administrador de base de datos con privilegios lo altere y recalcule. El testigo declara una comprobación presencial; la aplicación no comprueba el DNI con una autoridad pública.

Las firmas se conservan como PNG acotado en la base privada, con RLS por organización, sede y permiso de gestión de alumnos. No requieren objetos públicos ni un proveedor externo de firma. La biblioteca de PDF se ejecuta únicamente en servidor. La aplicación normaliza y limita la imagen antes del RPC. Los instructores sin permiso de gestión no pueden consultar documentos ni firmas. Los clientes no pueden modificar tablas directamente. Los datos de consentimiento no se guardan en la caché PWA.

Las funciones de permiso real, finalización y revisión vuelven a comprobar la evidencia vigente. Los escenarios `fixture` se mantienen únicamente para pruebas sintéticas. La migración no habilita ninguna configuración facial ni añade fotografías de referencia.

La caducidad del justificante se calcula desde la firma con el número de meses elegido por el responsable. No se ha impuesto un plazo legal universal. Las copias impresas, exportadas o conservadas en respaldos requieren su propia política. Las condiciones de menores y la representación deben revisarse antes de recoger esos consentimientos.

## Operación

- Migraciones: `202610170045_photo_retention_consent.sql` y `202610180063_student_progress.sql`.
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

- [AEPD, bases para categorías especiales](https://www.aepd.es/preguntas-frecuentes/2-tus-obligaciones-como-responsable-del-tratamiento/5-bases-legitimadoras-del-tratamiento/FAQ-0215-cuales-son-las-bases-de-legitimacion-para-el-tratamiento-de-las-categorias-especiales-de-datos), consultada de nuevo el 18/10/2026.

Estas fuentes informan el diseño. No constituyen una validación jurídica de la situación concreta de las academias.

## Revisión ampliada del 18/10/2026

El generador añade destinatarios, transferencias, conservación de asistencias, copias de seguridad y delegado si existe. Las nuevas evidencias identifican expresamente alumno, equipo, sede, política y caducidad. Cambiar el nombre, como ya ocurría con el nacimiento, exige renovar el permiso. Las evidencias históricas no se reescriben. La firma se coordina con las ediciones de ficha para evitar una copia de identidad obsoleta.

El análisis, sus fuentes oficiales y los controles pendientes están en CONSENT_REVIEW_2026_10_18.md. La firma dibujada y el documento generado no certifican cumplimiento ni sustituyen la revisión jurídica del tratamiento concreto. Se mantiene desactivado el procesamiento facial real.

## País de cada sede

El documento selecciona explícitamente España, Irlanda, Alemania u otro país. El idioma es independiente y admite también alemán para lectura, firma y PDF. Cambiar estos datos exige una nueva revisión; no reescribe copias firmadas. Las bases y los límites jurídicos están documentados en [CONSENT_JURISDICTIONS.md](CONSENT_JURISDICTIONS.md).
