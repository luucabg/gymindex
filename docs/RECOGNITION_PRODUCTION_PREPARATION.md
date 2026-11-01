# Preparación del reconocimiento facial en producción

## Alcance del 1 de noviembre de 2026

Actualización operativa: el informe distingue `preparationPassed` y
`pending.preparation`, `pending.authorization` y `pending.participants`.
La comprobación actual del candidato local de Mislata aprueba la preparación
técnica, con colección vacía y sin activar el uso. `configurationPassed` conserva
su significado completo y `activationAllowed` permanece false. La configuración
alojada y los controles de permisos se comprueban por separado.

El documento necesita tres datos de la academia: nombre de la persona o empresa
responsable del tratamiento, dirección y correo para ejercer derechos o retirar
el permiso. El propietario no los tiene todavía. Crear el equipo o aceptar las
condiciones de Gymindex no acredita esos datos ni autoriza a sustituir al titular.
Se conservan pendientes sin bloquear la preparación del código. El documento
base no requiere redactar las cláusulas desde cero. Debe revisarse para esa sede
antes de recoger sus permisos y usar biometría. Una firma por sí sola no acredita
todos los requisitos para ese uso.

Referencia de información al alumno: [AEPD, derecho de información](https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-de-informacion).
Revisión operativa y alcance en RELEASE_READINESS.

f069614 publicado en gymindex.app y staging.gymindex.app. CI 41272382277 y puertas propias del mismo SHA aprobadas.
La publicación del código no habilita el procesamiento de caras.

El propietario elige Barão Jiu-Jitsu Mislata como primera sede. La identificación
exacta se conserva fuera de Git. No se incluyen otras sedes, no se transfieren
firmas del ensayo privado y no se amplía automáticamente el cupo de análisis.

El ensayo de staging ha terminado. Se comprueban seis referencias borradas, cero
vectores en AWS Frankfurt, siete objetos borrados y catorce claves ausentes en
R2. Se retiran sus ocho asistencias de ensayo. Los diez justificantes históricos
conservan huellas y fechas originales. Su archivo tiene el plazo firmado de un
mes desde la retirada, con la fecha anterior conservada para el permiso que ya
estaba retirado. No se borra la cuenta del propietario ni otra academia.

La sede real tiene quince alumnos y no tiene una política facial publicada ni
permisos individuales registrados al hacer la comprobación. El ensayo privado
no acredita esas autorizaciones. No se copian ni analizan fotos de producción.

## Controles preparados

`facialProductionRelease.enabled` permanece cerrado. La configuración candidata
exige la aplicación, proyecto y base de producción concretos, entorno de Vercel
Production, AWS Frankfurt, proveedor explícito, exclusión del uso para mejora,
archivos privados R2, credencial de servidor y secreto del ejecutor.

Las colecciones usan `gymindex-production-UUID_DE_SEDE` y etiquetas Project
gymindex y Environment production. Se corrige la etiqueta heredada que habría
marcado local una colección futura de producción. Las pruebas incluyen los tres
entornos y la creación concurrente. No se crea una colección real por la prueba.

La política REKOGNITION_PRODUCTION_POLICY.json se limita a una sede. Sus marcadores
se han sustituido fuera de Git por la cuenta y sede autorizadas. Se crea el usuario
técnico gymindex-rekognition-production sin acceso a consola y se guarda su clave
solo en .env.rekognition-live.local, ignorado. STS confirma cuenta y principal.
La clave de staging permanece separada. La colección exacta está precreada, vacía
y etiquetada. ListFaces confirma cero vectores. AWS rechaza el acceso tanto a la
colección de staging como a otra sede de producción. El usuario técnico no puede
crear ni etiquetar colecciones adicionales. La exclusión de Rekognition para
mejorar servicios se observa aplicada a la cuenta en AWS Organizations.

La configuración candidata local coincide con los cinco valores R2 ya publicados.
Se corrigió el proveedor local heredado al componer ese archivo, sin cambiar
Vercel. La clave AWS de producción no se ha instalado en Vercel ni se han enviado
fotografías. No hay nuevas operaciones de análisis.

## Preparar documentos y firmar sin activar el motor

El texto base y la recogida de firmas funcionan con el procesamiento desactivado.
La academia completa sus datos de responsable y revisa los hechos que le
corresponden. No necesita redactar desde cero las condiciones. Guardar el
documento o firmarlo no habilita AWS ni crea automáticamente una referencia.
La revisión documental no es una garantía jurídica universal de Gymindex.

El propietario indica que los alumnos de Mislata firmarán más tarde. Esto no
bloquea la preparación o publicación del código. El requisito se comprueba al
solicitar y procesar referencias y fotos, y nuevamente al confirmar asistencia.
No se marcan permisos ficticios ni se reutilizan las firmas del ensayo privado.
La firma remota mantiene su revisión de identidad y representación. La retirada
invalida el uso posterior y conserva el justificante durante su plazo aplicable.

El cupo es un límite técnico de operaciones AWS, con vencimiento, para acotar el
primer uso. No es una cuota comercial ni un permiso del alumno. Permanece en cero
en Mislata hasta autorizar consumo y el primer lote. No se reutiliza la aprobación
de un dólar de la prueba privada ni se abre una cola ilimitada.

## Comprobación reproducible de solo lectura

```powershell
node --experimental-strip-types scripts/check-recognition-readiness.mjs --production --location UUID_DE_SEDE
node --experimental-strip-types scripts/check-recognition-readiness.mjs --staging --location UUID_DE_SEDE
```

Producción lee exclusivamente `.env.rekognition-live.local`. Staging combina sus
tres archivos locales dedicados de pagos, R2 y Rekognition. No se heredan claves
del proceso. El resultado describe esos archivos y las lecturas externas, no la
configuración desplegada completa.

Se comprueban cuenta y usuario AWS mediante STS, sede activa, configuración de la
organización y sede, umbral revisado, cupo finito con vencimiento, documento local,
permiso vigente y foto lista de la misma persona y sede. Rechaza fotos caducadas
y permisos retirados, de otra política o persona. No devuelve nombres, fotos,
firmas, claves ni credenciales. No concede permisos ni modifica el cupo.

`configurationPassed` no demuestra precisión, identidad, representación,
cobertura de todas las personas de una foto, permisos IAM efectivos, exclusión
AWS efectiva, ejecución alojada o borrado físico. `activationAllowed` permanece
false. Las pruebas del transporte STS están simuladas y se distinguen de las
lecturas reales de staging y del cierre físico del ensayo.

## Pasos que faltan para la activación

1. Configurar y revisar el documento de Mislata con su responsable y registrar
   los permisos aplicables de sus participantes. No inventar firmas ni identidad.
2. Acordar un primer cupo pequeño, su vencimiento y el gasto máximo. El permiso
   anterior de un dólar se limitaba a la prueba privada de staging.
3. Revisar la evidencia, publicar la autorización de producción por separado e
   instalar sus credenciales solo en el servidor autorizado.
4. Preparar el ejecutor alojado con la credencial de cron existente, comprobar
   latido, aislamiento, revocación, límites y borrado aun con el cupo agotado.
5. Hacer un lote supervisado autorizado desde el iPhone. Confirmar coincidencias,
   desconocidos y ausentes antes de guardar, sin asistencia automática irrevocable.

Las pruebas previas no autorizan a habilitar el reconocimiento general ni
convertir el nombre de una academia en prueba de su identidad o permisos.

Fuentes oficiales consultadas: ListFaces y DeleteFaces de AWS Rekognition,
GetCallerIdentity del SDK AWS y la referencia de permisos IAM de Rekognition.
La preparación por versión y entorno se registra en RELEASE_READINESS.md.
