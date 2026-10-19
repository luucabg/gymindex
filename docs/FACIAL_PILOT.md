# Preparación del piloto facial

Estado: acceso técnico de AWS configurado y comprobado con una colección vacía en Frankfurt. No se han enviado fotografías a Rekognition ni hay una medición de precisión. El procesamiento sigue desactivado. Las pruebas que interceptan el SDK y las coincidencias sintéticas no son una validación del reconocimiento.

## Preparación de AWS, 20/10/2026

Cuenta del titular comprobada en la consola. Frankfurt (`eu-central-1`) es la región
preparada. Creado el usuario `gymindex-rekognition-staging`, sin acceso a consola,
con política limitada y una clave guardada únicamente en `.env.rekognition.local`,
ignorada por Git, y en Vercel `gymindex-staging`. El titular confirma el cambio de
método de pago y la consola confirma un dispositivo MFA. No se creó clave raíz.
Procesamiento en `false`. Confirmación de exclusión de uso de datos en `true`
tras comprobar la política efectiva, no como sustituto de su configuración.

La plantilla `REKOGNITION_STAGING_POLICY.json` requiere sustituir
`__AWS_ACCOUNT_ID__` por la cuenta autorizada. CreateCollection y DetectFaces
requieren recurso `*`; no se presenta esto como aislamiento por ARN. La creación
exige región y etiquetas Project=gymindex y Environment=staging. TagResource y
las operaciones sobre referencias se restringen al prefijo de staging; estas
últimas comprueban también las etiquetas del recurso. DescribeCollection solo
exige prefijo y región: una colección inexistente no tiene etiquetas y exigirlas
impedía comprobar su ausencia antes de crearla. Ese fallo se reprodujo contra AWS
y se corrigió en la versión 2 de la política. No hay permisos para S3, EC2 o IAM.

Comprobación real: STS devuelve el usuario y cuenta esperados; creación etiquetada
de una colección vacía, DescribeCollection y ListFaces aprobados, cero caras y
cero imágenes enviadas. DescribeCollection denegado para otro prefijo y otra
región. No se probaron operaciones de análisis ni de borrado de vectores. Scripts
y resultados privados en `.local/aws-pilot/check-access.mjs` y `access-check.json`.

El adaptador envía las etiquetas al crear la colección. Si otra alta concurrente
la creó primero, vuelve a verificar el ARN antes de enviar una imagen. Las pruebas
de transporte interceptado cubren ambos entornos, creación concurrente, permiso
denegado y ARN ajeno; no equivalen a una prueba contra AWS.

Precio consultado en el catálogo regional oficial el 20/10/2026: 0,0012 USD por
llamada de detección, indexación o búsqueda en el primer tramo, y 0,000012 USD por
vector y mes. Una foto con 20 caras implica 21 llamadas, aproximadamente 0,0252 USD;
crear una referencia implica dos llamadas, aproximadamente 0,0024 USD. Importes
antes de impuestos y sin descontar créditos. Fuente: [catálogo Frankfurt](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRekognition/current/eu-central-1/index.json).

AWS Organizations creado con autorización expresa, incluido el posible cambio de
plan gratuito a pago por uso. No se añadieron otras cuentas. La política
`gymindex-rekognition-no-training`, adjunta únicamente a esta cuenta, establece
`rekognition.opt_out_policy=optOut`. La consola de política efectiva lo confirma
sin errores. No cambia las preferencias de otros servicios. Evidencia sin secretos
en `.local/aws-pilot/rekognition-opt-out-effective.png` y `opt-out-verification.json`.
Esta exclusión no elimina los vectores necesarios para prestar el servicio;
siguen requiriendo el proceso de borrado de Gymindex.

El presupuesto de 5 USD mensuales está creado, con avisos al superar 1 y 5 USD
en el total de la cuenta. El titular confirmó el correo y la consola muestra
Verified para las dos alertas. Evidencia en
`.local/aws-pilot/budget-email-verified.png`. No se provocó gasto para probar la
entrega de una alerta. Es una alerta de gasto, no un
corte automático. Los datos de coste pueden tardar hasta 24 horas. El límite de trabajos
actual tampoco garantiza ese máximo. La primera comprobación debe limitarse a un
lote acordado y al borrado posterior, sin habilitar una cola abierta ni el cron
facial antes de autorizar el consumo. No se ha realizado ninguna llamada de análisis
ni se han enviado fotografías a AWS.

R2 dispone del bucket privado europeo `gymindex-staging-private`, sin dominio ni
URL pública. Clave `gymindex-staging-objects`, autorizada expresamente y limitada
a objetos de ese bucket, guardada solo en `.env.r2-staging.local` ignorado y
Vercel gymindex-staging. No se copió la clave de producción ni sus datos. CORS
permite GET, HEAD y PUT únicamente desde https://staging.gymindex.app, con firma.
Comprobados contra R2: subida y lectura de bytes sintéticos, rechazo de lectura
sin firma, rechazo de un origen no permitido, denegación de acceso al bucket
de producción mediante una clave de objeto inexistente y borrado físico.
Evidencia en `.local/aws-pilot/r2-scope-check.json` y captura
`r2-staging-cors-verified.png`. El primer guardado del editor persistió localhost;
la prueba lo detectó y se corrigió con comprobación posterior del valor guardado.
El script existente `scripts/test-r2-retention.mjs`, apuntando expresamente al
bucket de staging, superó diez comprobaciones y eliminó sus siete objetos
ficticios. Prueba almacenamiento R2 real y funciones de limpieza en PGlite
aislado. Las fechas, la entrega del aviso y un fallo se simulan; la caducidad de
la firma de subida de 120 segundos se espera realmente. La lectura posterior
confirma el borrado y el enlace caducado no puede recrear el archivo. Resultado
en `.local/r2-release/external-retention.json`. No acredita el cron alojado ni
la eliminación de referencias biométricas en AWS.
No se instaló el cron facial, no se habilitaron sedes y no hay credenciales
Rekognition en el proyecto principal.

Recorrido de archivos alojado comprobado tras desplegar e709ca6 y su configuración
final en staging: clase ficticia, subida de imagen lisa sin personas, confirmación
persistente, lectura de la imagen y fecha de caducidad a 72 horas. Borrado desde
la interfaz y recarga comprobados; R2 confirma ausencia del objeto final y temporal
con 404. No se han probado cámara física ni reconocimiento en este recorrido.
Capturas y comprobación en `.local/aws-pilot/staging-photo-uploaded.png`,
`staging-photo-deleted.png` y `r2-ui-check.json`.

El propietario confirma funcionamiento básico en un iPhone físico. No equivale a
una prueba completa de cámara, reintentos, firma o reconocimiento. La prueba propia
no necesita participación de Felipe ni acceso a sus datos. En Square se comprobó
el inicio de sesión, pero el vendedor propio tiene la incorporación pendiente y
el titular indica que no es autónomo ni empresa. No se eligió categoría ni se
aceptaron condiciones. Square debe confirmar la clasificación aplicable; el entorno
Sandbox puede seguir utilizándose. No sustituir una venta por un autocobro web.

## Recorrido

1. La academia añade una foto individual a la ficha. Se convierte a WebP de 256 por 256 píxeles y hasta 64 KiB, se eliminan metadatos y se guarda en almacenamiento privado. La sustitución caduca la foto anterior. Guardar la foto no concede permiso biométrico.
2. Un documento vigente de la sede y la firma explícita preceden a la creación de una referencia. El responsable revisa proveedor, región, finalidad, destinatarios, transferencias, conservación y evaluación de impacto. Un consentimiento firmado no sustituye esas comprobaciones.
3. Solo una sede habilitada para el piloto puede preparar referencias. Cada referencia queda ligada a una foto, alumno y versión de consentimiento. El proveedor recibe un identificador opaco, sin nombre ni DNI. Cada sede tiene una colección distinta.
4. Al procesar una foto de clase se confirma que todas las personas visibles están autorizadas. El adaptador detecta las caras y busca cada recorte en la colección de esa sede. Las coincidencias repetidas y ambiguas quedan sin asignar. El valor de similitud es una puntuación del proveedor, no una probabilidad de identidad.
5. El profesor revisa cada cara, asigna las desconocidas a un alumno autorizado o elige no registrarlas. Solo la confirmación guarda asistencia. Asignar una cara no crea una referencia ni un alumno automáticamente. La asistencia manual sigue disponible.
6. Una retirada, caducidad, cambio de foto o pérdida de acceso impide usar la referencia. El trabajo de borrado permanece hasta recibir confirmación del proveedor. Si se pierde la respuesta de IndexFaces, se busca por el identificador externo antes de dar por concluido el borrado. La purga del equipo no elimina esa cola mientras haya referencias pendientes.

## Para comenzar la prueba con fotografías

La cuenta AWS está autorizada y preparada para staging. El propietario indica que las fotos de prueba corresponden a adultos autorizados; todavía faltan la sede concreta, los archivos y comprobar que la autorización cubre este procesamiento en AWS. No subir fotos reales a Git ni al directorio público.

Antes de llamar al proveedor se necesita autorización de coste, con la tarifa vigente de la región y un límite de prueba. Una foto de grupo implica una detección y búsquedas por cara, además de indexación y almacenamiento de referencias. No asumir que hay cuota gratuita. Consultar [precios oficiales](https://aws.amazon.com/rekognition/pricing/).

Configurar y comprobar la exclusión de uso para mejora de servicios de IA en AWS Organizations antes de procesar fotos. Marcar una variable no configura esa política. Revisar [FAQ de Rekognition](https://aws.amazon.com/rekognition/faqs/) y [políticas de exclusión](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_ai-opt-out.html). No prometer que AWS nunca conserva entradas sin comprobar las condiciones reales de la cuenta y del servicio.

Credencial exclusiva con mínimo acceso a las colecciones `gymindex-staging-*` o `gymindex-local-*` de la cuenta y región aprobadas. Acciones necesarias: CreateCollection, TagResource, DescribeCollection, IndexFaces, SearchFacesByImage, ListFaces, DeleteFaces, DetectFaces y STS GetCallerIdentity. CreateCollection y DetectFaces no admiten limitar el recurso a una colección. Restringir las otras acciones al ARN y aplicar condiciones regionales y de etiquetas. La plantilla preparada solo autoriza staging; no reutilizarla en local cambiando silenciosamente el alcance. El adaptador verifica la cuenta y el ARN; nunca toma credenciales por defecto de otra aplicación. Referencias: [permisos de Rekognition](https://docs.aws.amazon.com/service-authorization/latest/reference/list_rekognition.html), [creación con etiquetas](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_CreateCollection.html).

Variables de servidor: REKOGNITION_ACCOUNT_ID, REKOGNITION_REGION, REKOGNITION_ACCESS_KEY_ID, REKOGNITION_SECRET_ACCESS_KEY, REKOGNITION_DATA_USE_OPT_OUT_CONFIRMED. No versionar valores. La habilitación exige FACIAL_RECOGNITION_ENABLED=true y FACIAL_PROVIDER=rekognition, junto con el entorno local aislado o el proyecto y dominio de staging autorizados. Producción sigue bloqueada en código.

La sede requiere recognition_settings revisado y recognition_locations habilitado, con un umbral explícito. El valor 99 de las pruebas es sintético y no una recomendación. Calibrar con imágenes autorizadas y revisar aciertos, desconocidos, falsas coincidencias, caras no detectadas, iluminación, distancia, gafas y rostros parcialmente ocultos. Comprobar que 256 píxeles de referencia son suficientes para el piloto antes de mantener esa resolución en una activación real.

Después de verificar la configuración, registrar la tarea con scripts/provision-recognition-staging.sql solo en la base qvwxeownfajlfqtkrdtr. No se instala automáticamente. Procesa una unidad por llamada a /api/cron/recognition y utiliza las colas persistentes para recuperarse de una interrupción. Vigilar «Reconocimiento y borrado facial» en operaciones. La activación inicial dispara también una llamada posterior a la respuesta web. No depende de que el profesor mantenga la pantalla abierta.

Límites actuales: una unidad por ejecución, plazo de 40 segundos para llamadas AWS, hasta 50 caras por foto, máximo existente de 100 trabajos diarios por equipo y tres intentos de procesamiento. Los borrados pendientes se reintentan con espera y no se abandonan silenciosamente. Una clase que supere el plazo o falle sigue disponible para registro manual. Antes de retirar credenciales o detener el trabajador, confirmar que no quedan referencias ni borrados pendientes.

## Evidencias necesarias antes de activar producción

- Cuenta, región, permisos, política de uso de datos y precio comprobados con el titular.
- Alta de referencias, foto de grupo con desconocidos, revisión, reintento e identificación de duplicados con AWS real.
- Retirada durante el procesamiento y borrado de vectores confirmado por ListFaces; recuperación de respuesta perdida y permisos insuficientes.
- Asistencias sin duplicados, aislamiento entre sedes y consulta de referencias caducadas denegada.
- Medición de precisión y latencia del piloto, sin extrapolar resultados sintéticos.
- Validación de privacidad de esa academia. Los documentos existentes con texto de prueba deben sustituirse por una nueva versión revisada; las firmas antiguas se conservan tal como se prestaron.
- Prueba física de cámara en iPhone y Android. WebKit emulado y cámara sintética de Chromium no sustituyen esta comprobación.

Referencias técnicas: [colecciones](https://docs.aws.amazon.com/rekognition/latest/dg/managing-face-collections.html), [SearchFacesByImage](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_SearchFacesByImage.html), [DeleteFaces](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_DeleteFaces.html). La imagen del grupo se transforma temporalmente de WebP a JPEG porque la API de imagen acepta JPEG o PNG; no se trata R2 como un bucket S3 de AWS.
