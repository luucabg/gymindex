# Preparación del piloto facial

Estado: integración de código para un piloto aislado. AWS no está configurado ni se han enviado fotografías a Rekognition. No hay una medición de precisión. Las pruebas que interceptan el SDK y las coincidencias sintéticas no son una validación del proveedor.

## Recorrido

1. La academia añade una foto individual a la ficha. Se convierte a WebP de 256 por 256 píxeles y hasta 64 KiB, se eliminan metadatos y se guarda en almacenamiento privado. La sustitución caduca la foto anterior. Guardar la foto no concede permiso biométrico.
2. Un documento vigente de la sede y la firma explícita preceden a la creación de una referencia. El responsable revisa proveedor, región, finalidad, destinatarios, transferencias, conservación y evaluación de impacto. Un consentimiento firmado no sustituye esas comprobaciones.
3. Solo una sede habilitada para el piloto puede preparar referencias. Cada referencia queda ligada a una foto, alumno y versión de consentimiento. El proveedor recibe un identificador opaco, sin nombre ni DNI. Cada sede tiene una colección distinta.
4. Al procesar una foto de clase se confirma que todas las personas visibles están autorizadas. El adaptador detecta las caras y busca cada recorte en la colección de esa sede. Las coincidencias repetidas y ambiguas quedan sin asignar. El valor de similitud es una puntuación del proveedor, no una probabilidad de identidad.
5. El profesor revisa cada cara, asigna las desconocidas a un alumno autorizado o elige no registrarlas. Solo la confirmación guarda asistencia. Asignar una cara no crea una referencia ni un alumno automáticamente. La asistencia manual sigue disponible.
6. Una retirada, caducidad, cambio de foto o pérdida de acceso impide usar la referencia. El trabajo de borrado permanece hasta recibir confirmación del proveedor. Si se pierde la respuesta de IndexFaces, se busca por el identificador externo antes de dar por concluido el borrado. La purga del equipo no elimina esa cola mientras haya referencias pendientes.

## Para conectar AWS

Hace falta confirmar una cuenta autorizada para gymindex, la sede piloto y su responsable. El propietario indica que las fotos de prueba corresponden a adultos autorizados; todavía faltan la sede concreta y los archivos. No subir fotos reales a Git ni al directorio público.

Antes de llamar al proveedor se necesita autorización de coste, con la tarifa vigente de la región y un límite de prueba. Una foto de grupo implica una detección y búsquedas por cara, además de indexación y almacenamiento de referencias. No asumir que hay cuota gratuita. Consultar [precios oficiales](https://aws.amazon.com/rekognition/pricing/).

Configurar y comprobar la exclusión de uso para mejora de servicios de IA en AWS Organizations antes de procesar fotos. Marcar una variable no configura esa política. Revisar [FAQ de Rekognition](https://aws.amazon.com/rekognition/faqs/) y [políticas de exclusión](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_ai-opt-out.html). No prometer que AWS nunca conserva entradas sin comprobar las condiciones reales de la cuenta y del servicio.

Credencial exclusiva con mínimo acceso a las colecciones `gymindex-staging-*` o `gymindex-local-*` de la cuenta y región aprobadas. Acciones necesarias: CreateCollection, DescribeCollection, IndexFaces, SearchFacesByImage, ListFaces, DeleteFaces, DetectFaces y STS GetCallerIdentity. DetectFaces no dispone de colección como recurso. Restringir las acciones que admitan recurso al ARN de las colecciones y revisar las condiciones regionales. El adaptador verifica la cuenta y el ARN; nunca toma credenciales por defecto de otra aplicación.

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
