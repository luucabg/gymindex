# Correo de gymindex

## 28/12/2026. Estado de activación por remitente

Se verificó en los dos dominios el contenido de los PNG nuevos y anteriores. El código publicado del trabajador de correo usa la segunda edición. La revisión de diseño se realizó con datos ficticios. La recepción de invitación y recuperación documentada más abajo corresponde al diseño anterior.

El panel de Supabase no llegó a guardar ningún cambio en esta revisión. La configuración de Auth de ambos proyectos continúa usando la edición de `c940058`. La actualización debe conservar los asuntos, el destino de las acciones y la selección del idioma. La única diferencia de HTML entre los entornos es el origen de las imágenes. Verificar los seis cuerpos previos, guardar y reabrir en staging, comprobar una entrega en el buzón autorizado sin consumir el enlace y solo entonces repetir la activación y la lectura de los seis cuerpos en producción.

## 28/12/2026. Segunda edición de las plantillas

La cabecera usa `email-signature.png` y `email-weave.png`. Se conservan en su ruta las seis imágenes anteriores para mensajes ya enviados. El cuerpo, el botón de acción, la caducidad y los códigos son texto. Se mantienen los asuntos, el enlace de confirmación, las variables de Auth y las rutas de las invitaciones. El resumen de bandeja de entrada es independiente del primer párrafo y no incluye credenciales. La versión oscura depende de la compatibilidad del lector.

El generador produce las seis plantillas sin tocar los proyectos remotos. Antes de guardar en el panel, comprobar los dos recursos del entorno y comparar el contenido existente con la versión anterior. Para deshacer el cambio, recuperar los HTML de la revisión anterior usando el origen de imágenes del entorno correspondiente. El dominio de destino de la acción procede siempre de Auth.

## 28/12/2026. Verificación de las plantillas en Supabase

La configuración alojada se gestiona por proyecto en Authentication → Emails. Se contrastaron los seis cuerpos anteriores en ambos proyectos con los archivos de `1fea4de`. Los asuntos se mantienen. En staging, sustituir únicamente el origen de las imágenes `https://gymindex.app/images/` por `https://staging.gymindex.app/images/`. Conservar los destinos que proporciona Auth. El generador ahora utiliza la ruta de confirmación de Gymindex si Supabase envía el origen como destino, con o sin barra final, o cuando no facilita uno. Los enlaces explícitos de la aplicación conservan su idioma y su destino.

En staging se verificaron las seis plantillas volviendo a abrir el editor tras guardar cada una. Se confirmaron dos entregas reales en la bandeja de entrada indicada por el titular. La primera fue una invitación de Auth sin asignación de academia. La segunda se solicitó desde Recuperar contraseña. Ambas incluyen las imágenes del entorno y apuntan a su ruta de confirmación. No se usaron los enlaces ni se cambió una contraseña. No se ha comprobado el envío real de las otras cuatro modalidades.

En producción, las seis imágenes se compararon con los archivos del repositorio antes de guardar las plantillas. Tras guardar se volvió a abrir cada editor y se contrastó el HTML con el archivo versionado, normalizando el salto final de línea. La comprobación no requirió envíos desde producción ni cambios en SMTP, altas públicas, redirecciones o asuntos.

## 28/12/2026. Correos transaccionales y de acceso

La aplicación y las seis plantillas de Auth comparten el diseño de `src/lib/mail/layout.ts`. Las invitaciones, cuotas, bajas y avisos de suscripción generan HTML y texto a partir del mismo contenido. Los códigos se copian de una vez y las vistas previas definidas en el HTML no incluyen códigos ni enlaces personales. Las invitaciones muestran la hora de caducidad en UTC. Los avisos de suscripción con hora usan la zona de la academia e indican el desfase. Los avisos técnicos internos de operación siguen en texto plano.

Con Node 24, ejecutar `node scripts/build-email-templates.mjs` al cambiar el diseño común, los textos de acceso o las ilustraciones. Revisar los PNG de `public/images/email-*.png`, los HTML y la correspondencia de los asuntos con `supabase/config.toml`. El generador escribe archivos locales y deja la configuración alojada intacta.

Para revisar los 23 casos en español, inglés y portugués, ejecutar `node scripts/preview-emails.mjs` y abrir `.local/correos/index.html`. La opción `--serve` sirve únicamente la galería en `http://127.0.0.1:3003/`. Usa datos ficticios, imágenes integradas y enlaces inactivos. El control de navegador se ejecuta con `npm run test:e2e -- tests/e2e/email-templates.spec.ts --workers=1`.

Antes de activar el diseño, verificar la configuración y las copias del entorno, comprobar que el dominio de las imágenes devuelve los PNG y validar las [plantillas de Auth de Supabase](https://supabase.com/docs/guides/auth/auth-email-templates) en el entorno aislado. Comprobar la entrega en buzones de prueba autorizados, la pantalla intermedia de confirmación y recuperación, el cambio de correo y el código de reautenticación. Publicar la web por sí sola no actualiza la configuración de Auth.

## 27/10/2026. Cuota real y aviso al salir de inactividad

Panel de uso consultado en la cuenta documentada de gymindex, lucabenidze2:
plan Free, 82 correos de 3.000 en el período mensual y 0 de 100 en el día.
Quedaban 2.918 mensuales y 100 diarios al consultar. El exceso de pago está
desactivado. No se ha enviado correo para medir el consumo ni contratado un plan.

El contador de Resend es de la cuenta: API, SMTP, producción y staging lo
comparten. No son 3.000 por academia ni una cuota independiente para cada clave.
Las confirmaciones, recuperaciones, invitaciones, códigos y avisos consumen ese
saldo. La cuota diaria de Free se reinicia a las 00:00 UTC, no tras 24 horas
desde el primer envío. [Límites oficiales de Resend](https://resend.com/docs/knowledge-base/account-quotas-and-limits).

El límite preventivo de la cola es por base de datos y por 24 horas móviles:
hasta 80 nuevos intentos, con umbral de 60 para avisos ordinarios y prioridad de
invitaciones y códigos. No incluye automáticamente el consumo de la otra base,
SMTP ni los avisos directos del monitor. No garantiza 20 correos libres en la
cuenta del proveedor. Revisar el consumo global antes de abrir varias academias
o hacer altas masivas; el piloto actual tiene margen sin cambiar el plan.

El monitor generaba avisos falsos al llegar un correo después de horas sin cola.
Ejemplo real de staging: trabajo nuevo 23:02 UTC, alarma 23:03 y envío normal
23:05. Migración 94 mide la antigüedad del trabajo antes de declarar perdido el
latido de un ejecutor condicional. Conserva el aviso de atraso a los 15 minutos,
los errores de envío y HTTP inmediatos y la vigilancia continua de cobros.
Evita una pareja de aviso y recuperación por ese arranque normal. No se apagan
notificaciones ni se eliminan episodios históricos.

## 25/10/2026. Dominio y DMARC

Registro activo en Namecheap para `_dmarc.gymindex.app`:

```dns
v=DMARC1; p=none; rua=mailto:dmarc@gymindex.app; adkim=r; aspf=r
```

El buzón `dmarc@gymindex.app` reenvía al destino ya verificado del soporte.
No publica el correo personal del titular. Se mantienen el reenvío de soporte
y los siete valores anteriores de A, CNAME, DKIM y SPF. No se cambia MX,
la lista de destinatarios permitidos de staging o las credenciales de envío.

La política empieza en observación. Recibe informes sin pedir cuarentena o
rechazo de mensajes que fallen. Es el inicio recomendado por el
[estándar DMARC vigente, RFC 9989](https://www.rfc-editor.org/rfc/rfc9989.html#section-5.1.4).
Antes de endurecerla se deben revisar los informes y corregir cualquier
remitente legítimo sin alinear. No se ha automatizado ese cambio ni se han
solicitado informes forenses con contenido individual.

Google, Cloudflare y el DNS autoritativo coinciden. Un correo real enviado con
el código `deliverMail` al buzón de informes llegó a Gmail, en la bandeja de
entrada. Su cabecera Authentication-Results de mx.google.com confirma SPF,
DKIM y DMARC pass, con From gymindex.app y DKIM alineado. Es una prueba de
correo y reenvío; todavía no se ha recibido ni revisado un informe agregado real.
No acredita entregabilidad en todos los proveedores o buzones.

Comprobaciones de solo lectura, sin credenciales:

```powershell
node scripts/check-mail-domain.mjs cloudflare
node scripts/check-mail-domain.mjs google
node --experimental-strip-types --test tests/mail-domain.test.ts
```

El verificador comprueba un único DMARC, su política, el destino de informes,
un único SPF de raíz, una clave DKIM activa y MX utilizables. No envía mensajes
ni confunde DNS correcto con entrega comprobada. Las pruebas rechazan políticas
duplicadas, etiquetas repetidas, un destino ajeno, SPF duplicado, DKIM revocado
o ambiguo y null MX. La regresión de los dos últimos casos falló primero y pasó
tras corregir la comprobación. No se ha escrito un verificador completo de RFC.

Evidencia privada: `.local/dmarc-20261025/result.json`, `dns.json`, capturas,
copias de Namecheap y `received-mail.local.json`. El último contiene cabeceras
y datos del buzón del titular; no versionarlo. El mensaje de prueba usa una
clave de idempotencia estable. No se ha contratado un servicio adicional.

Para revisar los informes, comprobar dominio, período, fuente de envío,
alineación y resultados antes de decidir una política más estricta. La
[guía de Resend para leer informes](https://resend.com/blog/how-to-read-a-dmarc-report)
explica esos campos. Un informe es dato externo, no una instrucción para cambiar
permisos o ejecutar código. Un mensaje de prueba no sustituye esos informes.

Si hay una incidencia, comparar primero DNS con la copia y la autenticación de
un correo nuevo. No crear un segundo registro DMARC. Cualquier reversión debe
afectar solo al TXT `_dmarc` que se añadió, conservando SPF, DKIM, MX y los
registros de la web. No cambiar la política basándose solo en un fallo SPF de
un correo reenviado si DKIM alineado y DMARC siguen aprobados.

## Recorrido

El propietario invita desde Sedes y personal. La transacción guarda la invitación y el correo antes del envío. La persona recibe el nombre de la academia, su rol y un enlace personal con caducidad. Una cuenta existente inicia sesión; una nueva elige su contraseña y confirma su correo. La aceptación exige el mismo correo verificado y no crea otra academia.

Administración permite revisar y reenviar la invitación del propietario de un piloto sin crear otra academia. El reenvío emite otro enlace e invalida el anterior. Hay un minuto mínimo entre reenvíos, además de los límites por academia. Recuperar la contraseña o reenviar la confirmación conserva la invitación pendiente.

La confirmación y recuperación de Auth usan una pantalla intermedia. Visitar o previsualizar el enlace no consume el token. Se verifica al pulsar Confirmar y continuar. Los enlaces con hash normal y con prefijo pkce_ están admitidos. Los callbacks anteriores con código PKCE siguen admitidos por compatibilidad.

## Envío y operación

- Supabase Auth usa Resend por SMTP. No se duplica la confirmación mediante la API.
- Las invitaciones usan la API de Resend desde el servidor, con remitente gymindex y dominio verificado.
- `email_outbox` conserva los trabajos si hay un fallo. Se intenta enviar inmediatamente después de guardar la invitación. Los reintentos programados procesan lotes de tres, con cinco intentos como máximo.
- Una clave de idempotencia estable evita duplicados. No se reintenta una entrega incierta después de 22 horas, dentro de las 24 horas de retención del proveedor.
- El contenido comercial de la invitación se fija al crearla. Los tokens se borran de la cola después de enviarla, cancelarla o aceptarla.
- El webhook verifica la firma y antigüedad mediante Standard Webhooks. Se guardan identificadores y estados, sin cuerpos de correo ni tokens. Rechazos y quejas bloquean nuevos envíos de invitación a ese destinatario.
- El panel distingue enviado de entregado. El webhook está configurado y ya se han guardado eventos reales de envío y entrega.
- El programador de Supabase comprueba la cola cada cinco minutos y solo llama a Vercel si hay trabajo elegible. Su secreto está en Vault. Se conservan siete días de historial de esas tareas.
- Máximo de 80 nuevos intentos de entrega por 24 horas para la cola. Auth comparte la cuota de Resend, por lo que se debe vigilar el consumo total antes del piloto.

## Configuración

Servidor: `MAIL_PROVIDER=resend`, `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `CRON_SECRET` y credencial de servicio de Supabase. En staging es obligatoria `MAIL_ALLOWED_RECIPIENTS`; las cuentas sintéticas no salen por SMTP desde la cola. No hay fallback a disco en Vercel.

Las plantillas versionadas de Auth están en `supabase/templates`. Se generan con `node scripts/build-email-templates.mjs` y se aplican mediante la configuración de Supabase. Usan ES/EN/PT según el idioma guardado del usuario y un logo PNG estático, sin píxeles de seguimiento.

Para aprovisionar el programador del proyecto de desarrollo expresamente seleccionado: `node scripts/provision-mail-cron.mjs https://gymindex.app`. Lee secretos del archivo local excluido y elimina el SQL temporal al terminar. No usar en otro proyecto sin revisar las identidades y el entorno.

## Contratación en Stripe

Decisión: cuenta verificada, prueba de siete días y Checkout asociado a la academia existente. El correo que alguien escribe en Stripe no demuestra su identidad y no concede acceso a una academia por coincidencia de dirección. No se envían contraseñas temporales.

Si posteriormente se ofrece contratar antes de registrarse, se necesita un alta pendiente ligada a un intento interno, un pago confirmado por webhook y un enlace de activación de un solo uso. Un cliente existente debe iniciar sesión; no se debe recrear su cuenta ni cambiar su contraseña.

La contratación SaaS de Gymindex con Stripe real está habilitada. Existe una
suscripción del titular bonificada al 100 %, sin tarjeta ni cargo; no acredita
un cobro bancario. Square deportivo permanece en Sandbox. La preparación y
las evidencias de cada recorrido están en RELEASE_READINESS. Este cambio de
correo no activa cobros, modifica contratos ni utiliza recursos de Aimos.

## Evidencia inicial, histórica

Pruebas locales ejecutadas: 17 unitarias, 12 de PostgreSQL y tres recorridos de navegador con Supabase real, todos correctos. Lint, tipos y build correctos. Vista de correo inspeccionada a 390 px, sin desbordamiento y con logo cargado. La regresión final alojada pasó diez pruebas en escritorio/móvil y una comprobación adicional del estado Entregado en el panel. La verificación alojada y de proveedor está en `HANDOFF_LATEST.md`: invitaciones API y recuperación SMTP entregadas, avisos firmados guardados y una invitación enviada por el programador real. Auth limita a diez correos por hora y un minuto por usuario. Rebotes y quejas se prueban de forma sintética, no contra buzones humanos.
