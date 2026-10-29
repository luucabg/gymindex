# Permisos faciales por correo

## Verificación del 29/10/2026

Correo real recibido y recorrido con firma ficticia completado en d63db9e:
PDF, pérdida de red, revisión y retirada. Último ajuste del aviso en fadd978.
Migración 98 aplicada en ambos proyectos; nueve firmas del piloto conservadas.
Versiones, capturas, errores del arnés y límites en RELEASE_READINESS.

## Anexo a un documento presencial existente

Para añadir únicamente la modalidad de correo, el propietario o administrador
lee y confirma el anexo en «Prepara los permisos de tus alumnos». Esta operación
mantiene la política activa y sus firmas. No sirve para cambiar finalidades,
proveedores biométricos, personas autorizadas, vigencia o retención. Para esos
cambios se conserva la publicación de nueva versión y la renovación del permiso.

El anexo se incorpora exclusivamente a documentos remotos futuros y queda
congelado en cada solicitud. No se inserta en originales firmados. Describe el
enlace de siete días, la comprobación posterior, retirada y el servicio de correo.
Resend recibe dirección, nombre del equipo y enlace privado, no fotos ni la firma.
Su [información de seguridad](https://resend.com/security) indica almacenamiento
en Estados Unidos y 30 días para correo y registros de los planes actuales.
Su [acuerdo de tratamiento](https://resend.com/legal/dpa) recoge las cláusulas
contractuales tipo; no se presenta una región de envío europea como almacenamiento
exclusivo europeo ni esas cláusulas como sustituto de requisitos de otros países.

Las [directrices 5/2020 del CEPD](https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf),
apartados 94 y 105 a 114, contemplan medios electrónicos y exigen conservar prueba,
información aceptada y retirada sencilla. La decisión técnica es añadir un canal
para futuras firmas manteniendo las evidencias anteriores, no certificar validez
jurídica ni convertir una firma de tutor en permiso para este piloto solo adulto.

## Alcance de esta entrega

Una academia puede enviar el documento de su sede a un alumno adulto o a quien
deba representarle. No se crea una cuenta administrativa ni se concede acceso
a otros alumnos. Una dirección facilitada por un menor no acredita representación.
La firma recibida queda pendiente hasta que personal autorizado compruebe identidad
y, cuando corresponda, la representación legal mediante documentación verificada
o una comprobación documentada a distancia. El correo por sí solo no basta.

El permiso precede al análisis. Buscar una identidad ya implica procesamiento
biométrico aunque no se conserve una plantilla. La foto que se analice debe
excluir a personas sin permiso. Asignar una cara desconocida a un alumno no crea
automáticamente una referencia ni sustituye su autorización. Las coincidencias
son propuestas que el profesor confirma; no se reduce el umbral del motor.

## Recorrido

1. La sede revisa su documento una vez y permite expresamente firma por correo.
2. El personal completa la fecha de nacimiento del alumno y elige destinatario
   adulto o representante. Una fecha de nacimiento desconocida impide este envío.
3. Se envía un enlace personal de siete días. El destinatario lee el PDF exacto,
   descarga su copia y dibuja su firma sin abrir una cuenta.
4. La ficha muestra firma recibida y su fecha límite. La academia comprueba
   los cuatro últimos caracteres del documento, incluido cualquier carácter
   alfabético, y registra cómo ha comprobado identidad y representación.
5. Solo esa comprobación crea el permiso, con la fecha de firma original y la
   comprobación posterior separadas. Activar un motor facial es un control distinto.
6. El destinatario puede rechazar o retirar desde el enlace vigente y utilizar
   el contacto de privacidad después. La asistencia manual no requiere este permiso.

Una solicitud pendiente caduca a los siete días de su creación, incluida su
comprobación. La ficha muestra ese límite. La limpieza alojada elimina las
solicitudes caducadas y sus credenciales de correo en lotes reintentables. Una
copia ya aceptada sigue su propia política de archivo. Los permisos y textos
anteriores permanecen intactos; no habilitan firma a distancia automáticamente.

## Controles técnicos

- Operaciones de personal con su sesión y permisos por organización y sede.
- Token aleatorio de 256 bits, huella en la solicitud y secreto solo en el
  correo privado de salida y una cookie HttpOnly con SameSite Strict. Secure
  en HTTPS. El fragmento del enlace se retira de la barra de direcciones.
- Referencias de sesión independientes para dos hijos en el mismo navegador.
- API pública limitada por esa credencial, sin identificadores de alumno
  aportados por el firmante para cambiar el alcance. Solo funciones específicas
  del servidor pueden utilizarla; no abre lectura administrativa.
- Límites de cuerpo, píxeles, firma y envíos; aislamiento, bloqueo transaccional,
  reintentos idempotentes y auditoría. Sin guardar presión ni trayectoria.
- Nuevas condiciones, corrección de identidad, baja, cancelación o caducidad
  impiden aceptar solicitudes antiguas. No se conceden permisos por correo coincidente.
- Firma pendiente identificada como tal en el PDF. Firma y comprobación no se
  describen como presenciales cuando se realizaron a distancia.
- Sin caché ni indexación. Rechazo de orígenes externos en las operaciones y
  descargas; protección de encuadre y política de referencia restrictiva.

## Fundamento y límites

La revisión usa las [directrices 3/2019 del CEPD, apartados 79 y 84 a 85](https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf),
que exigen autorización previa también cuando se comparan plantillas transitorias.
La [DPC irlandesa](https://www.dataprotection.ie/sites/default/files/uploads/2021-12/Fundamentals%20for%20a%20Child-Oriented%20Approach%20to%20Data%20Processing_FINAL_EN.pdf)
trata la comprobación efectiva de autorización parental. No se extrapola su
umbral de servicios digitales a todas las actividades deportivas.

La [LGPD brasileña, artículos 8, 11 y 14](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
exige demostrar el permiso, especificidad para datos sensibles y esfuerzos
razonables para verificar la autorización del responsable de un niño. La
[ley georgiana, artículos 3, 7 y 9](https://www.matsne.gov.ge/en/document/view/5827307?publication=8)
contempla expresión escrita electrónica y condiciones específicas para datos de
menores y biometría. Una firma electrónica simple no prueba por sí sola identidad,
representación, necesidad o proporcionalidad ni garantiza validez en todo país.
Se conserva la revisión del responsable de cada sede y la evaluación aplicable.

## Evidencia y verificaciones pendientes

Código 9cfde44 publicado en ambos dominios; CI 39499619464 y ambas puertas del
mismo commit aprobadas, con 98 unitarias y 100 DB. Tres recorridos alojados en
staging con enlaces obtenidos del correo real, firmas ficticias, revisión y
retirada aprobados en escritorio, WebKit iPhone y Chrome Android emulados.
Los tres mensajes llegaron a INBOX y tienen evento delivered. PDF pendiente y
aceptado y correo móvil revisados visualmente. Caducidad y borrado de token
verificados mediante la ruta de limpieza alojada, con otra ficha ficticia.
No se atribuye esa invocación a un nuevo ciclo automático observado.

Los resultados por entorno se registran en RELEASE_READINESS.md. El navegador
WebKit distribuido en Windows informa SameSite None e incluso envía esa cookie
entre sitios en dos reproducciones mínimas ajenas a gymindex, HTTP y HTTPS.
Evidencias ignoradas: .local/remote-consent-release/cookie-probe*.json. La aplicación
mantiene la cabecera Strict, HttpOnly y Secure en HTTPS. Sus controles de origen
se prueban con la credencial presente; no se depende solo de SameSite.
No se presenta esa emulación como comprobación de Safari en un iPhone físico.

El motor facial de producción sigue cerrado. No se utilizan fotos o firmas
reales para estas pruebas ni se abren cupos de análisis. La firma auténtica de
los participantes, el lote integrado de reconocimiento en staging y la prueba
física de iPhone siguen siendo comprobaciones distintas.
