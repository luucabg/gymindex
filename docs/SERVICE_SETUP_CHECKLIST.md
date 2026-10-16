# Cuentas y configuración para la siguiente fase

Fecha de referencia: 16 de octubre de 2026. Son instrucciones, no recursos ya creados. Comprobar interfaces y planes en la documentación oficial enlazada en INTEGRATION_REFERENCES.md.

## 1. Qué pertenece a quién

Las cuentas de infraestructura pertenecen al propietario de gymindex o a su empresa: Supabase, Cloudflare, Resend, repositorio y hosting. No usar la cuenta de Felipe como infraestructura de todo el SaaS. Cada academia recibe usuarios de gymindex, no credenciales de esos proveedores.

La cuenta Stripe de plataforma también pertenece al operador de gymindex. Las cuentas Stripe conectadas que cobran alumnos pertenecen a los negocios correspondientes, que completan su verificación y banco.

No hace falta un email distinto ni un registro nuevo en cada proveedor si ya tienes una cuenta propia adecuada. Crear un proyecto/espacio específico y separar entornos suele bastar. No crear cuentas duplicadas para eludir límites gratuitos.

Activa MFA, conserva códigos de recuperación de forma segura y no dependas de una identidad temporal del agente. Las contraseñas de acceso al proveedor no son las API keys de la aplicación.

## 2. Supabase: primero

En tu cuenta, crea una organización de desarrollo de gymindex y un proyecto `gymindex-dev`. No crear uno por gimnasio. Elegir Free para esta fase y una región específica UE, preferiblemente Frankfurt (`eu-central-1`) o Irlanda (`eu-west-1`), no una selección genérica que pueda acabar fuera de la UE.

Conserva la contraseña de la base de datos en tu gestor de contraseñas. En el panel de conexión/API del proyecto, identifica:

- URL del proyecto → `NEXT_PUBLIC_SUPABASE_URL`.
- Publishable key → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Secret key de backend → `SUPABASE_SECRET_KEY`, solo cuando se necesite para administración/invitaciones.
- Referencia del proyecto para CLI y migraciones. La conexión `DATABASE_URL` es opcional según el procedimiento elegido; no entregarla al frontend.

La publishable key no es un secreto. La secret key tiene acceso privilegiado y puede saltarse RLS; nunca debe ir en variables `NEXT_PUBLIC_*`, capturas, chat, repositorio o respuestas HTTP. El backend ordinario de usuarios usará su sesión y permisos, no la clave administrativa como atajo.

El origen local del proyecto actual es `http://127.0.0.1:3000`. Alinear `APP_URL`, Supabase Site URL, redirects y enlaces con un solo origen. No alternar `localhost` y `127.0.0.1` sin configurarlo. Autorizar solo las rutas de confirmación y recuperación realmente implementadas; en producción usar orígenes HTTPS explícitos, no comodines abiertos.

Mantener confirmación de email. Configurar SMTP con Resend en cuanto se prueben correos externos. El SMTP predeterminado de Supabase no es una solución de correo de producción y restringe destinatarios/envíos.

Codex crea migraciones y RLS versionadas, las verifica localmente y las aplica únicamente al proyecto de desarrollo identificado. No diseñar la base haciendo cambios manuales imposibles de reproducir.

Para producción, crear un entorno separado y decidir su plan antes de utilizar alumnos/pagos reales. La cuota Free observada distingue 500 MB de base de datos y 1 GB de almacenamiento de archivos. Free no incluye backups automáticos y puede pausarse por inactividad; planificar recuperación fuera del entorno.

## 3. Cloudflare: R2 para archivos, no otra base de datos

En una cuenta bajo tu control, ir a R2 Object Storage. Activar R2 requiere pasar su proceso de suscripción/facturación por uso, aunque tenga franquicia gratuita. Lo debe aceptar el propietario. No confundir plan gratuito de Cloudflare con almacenamiento R2 sin límites.

Crear inicialmente `gymindex-dev-private`:

- Clase Standard.
- Restricción de jurisdicción: Unión Europea (`eu`), no solo una sugerencia geográfica.
- Sin acceso público y sin habilitar URL pública `r2.dev`.
- Token R2 con Object Read & Write limitado a ese bucket, no Global API Key ni permisos de toda la cuenta.
- CORS limitado al origen local y, después, al origen aprobado de la aplicación.

Guardar de forma privada `Access Key ID` y `Secret Access Key`. La secret puede mostrarse solo al crearla. Configuración:

```dotenv
OBJECT_STORAGE_PROVIDER=r2
R2_ENDPOINT=https://TU_ACCOUNT_ID.eu.r2.cloudflarestorage.com
R2_BUCKET_NAME=gymindex-dev-private
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
```

Los valores vacíos los rellena el propietario localmente; nunca compartirlos en chat. Codex puede preparar la configuración y comprobar presencia/conexión sin imprimir secretos.

En producción: otro bucket y otras credenciales. Inicialmente no se necesita un bucket por academia; el servidor limita cada objeto por organización, sede y propósito. Un prefijo de carpeta no es una política de seguridad por sí solo.

R2 Standard incluye 10 GB-mes y cuotas de operaciones gratuitas a fecha de revisión. Son cuotas compartidas por la cuenta, no 10 GB gratis por gimnasio. Los excesos son facturables: aplicar cuotas internas, limpieza y control de consumo.

## 4. Resend y el dominio de correo

Crear cuenta/espacio de gymindex en Resend. Para enviar a usuarios reales hace falta verificar un dominio que controles; no puedes utilizar `@gmail.com` como si fuera propio. No asumir que `gymindex.com` es tuyo o está disponible.

Sin dominio: se puede desarrollar con la bandeja local de Supabase o probar Resend desde `resend.dev` hacia la dirección permitida del titular. No desactivar la verificación de email para aparentar que el correo funciona.

Con dominio: registrar, por ejemplo, `notify.TU_DOMINIO`, añadir exactamente los DNS que muestre Resend, verificar SPF/DKIM y configurar DMARC de manera coherente. Usar un remitente como `gymindex <accounts@notify.TU_DOMINIO>`. No cambiar nameservers ni borrar registros existentes sin permiso. El dominio se paga aparte de las franquicias gratuitas.

Usar una clave de envío de Resend para la API de correos transaccionales. Para mensajes Auth, configurar el SMTP personalizado en Supabase. Valores publicados por Resend:

```text
Host: smtp.resend.com
Puerto: 465, con TLS
Usuario: resend
Contraseña: API key de Resend
Sender: dirección del dominio verificado
```

No pegar la API key en documentación ni conversación. El puerto/configuración debe corresponder al transporte SSL/TLS elegido. Configurar límites de Supabase Auth compatibles con el límite de Resend; no pensar que SMTP elimina todos los límites.

Auth genera los tokens de confirmación/invitación/recuperación; Resend transporta esos emails. La app usa la API de Resend para avisos de pagos, invitaciones de organización cuando corresponda y mensajes operativos. Prevenir duplicados entre ambas vías.

El plan gratuito observado permite 3.000 correos/mes y 100/día. Ambos límites cuentan: una remesa de 300 recibos en un día necesita otra política/plan. No prometer entrega asegurada ni plan gratuito perpetuo.

Separar destinatarios de pruebas. Desactivar seguimiento de enlaces en autenticación. Comprobar expiración, idioma, enlaces y accesibilidad de plantillas antes de enviar a clientes.

## 5. Stripe: tu plataforma y los negocios conectados

Crear una cuenta del operador de gymindex o usar una propia dedicada al mismo negocio. Activar/configurar Connect para un SaaS. Empezar en sandbox de desarrollo aislado; no activar live ni completar datos de Felipe como si fueras su representante.

Elegir una integración de cobros directos con alta alojada y dashboard completo del negocio, con Stripe-owned pricing cuando sea compatible. El responsable humano debe revisar la configuración de comisiones, responsabilidad por saldos y condiciones. No copiar por defecto ejemplos Express/Custom que trasladan esas obligaciones a gymindex.

Para esta fase:

- Crear sandbox `gymindex-dev` y obtener clave de prueba para el servidor.
- No recopilar claves privadas de cada academia.
- Codex crea cuentas conectadas ficticias en ese sandbox y simula su onboarding.
- Codex prepara productos/precios de gymindex exclusivamente en sandbox y permite cambiar los IDs por configuración.
- Probar eventos de plataforma y cuentas conectadas con Stripe CLI. La secret que proporciona el listener local es la que se usa para ese listener; no confundirla con una secret de otro endpoint/entorno.
- Para webhooks desplegados en el futuro, registrar endpoints HTTPS y sus secrets separadas. `localhost` no es alcanzable desde Stripe sin un mecanismo de forwarding.

La integración deberá comprobar modo de prueba, cuenta/contexto y firmas, y rechazar conexiones de producción accidentales durante desarrollo. No basta con una etiqueta visual «TEST».

Para una academia real, el botón «Activar cobros» genera un alta guiada en Stripe. Su propietario aporta identificación, datos legales y cuenta bancaria allí. La vuelta al panel no garantiza que Stripe haya habilitado pagos/payouts: la app consulta el estado.

No confundir: un usuario que paga el SaaS a gymindex puede gestionar su academia sin haber activado aún Stripe para sus alumnos. Crear una cuenta Stripe conectada tampoco significa haber pagado la suscripción de gymindex.

Antes de configurar Mislata/Cork reales: confirmar titulares jurídicos y si cobran en la misma entidad/cuenta. Un panel conjunto no autoriza mezclar titulares o saldos. Cuando ya tengan Stripe, revisar el mecanismo de conexión compatible, no prometer que cualquier cuenta se reutiliza sin más.

## 6. Repositorio, hosting y reconocimiento

Git: usar repositorio privado del propietario/producto. No es imprescindible crear otra identidad de GitHub. Codex debe revisar los archivos antes del primer commit; `.gitignore` no borra secretos ya versionados. No concederle acceso a repositorios ajenos para este encargo.

Vercel: no es necesario contratarlo ni desplegar en esta fase. Mantener Next.js local. Hobby está restringido a uso personal no comercial: no usarlo como autorización implícita para lanzar gymindex. Preparar región UE, variables y callbacks correctos al elegir hosting y presupuesto.

Reconocimiento: AWS u otro proveedor se configura para el experimento facial temprano, después de identidad/tenancy/archivos mínimos y antes de invertir en todo el inventario. R2 no sustituye al motor facial. Si se elige AWS, cuenta del operador de gymindex, región adecuada, credenciales temporales/rol o permisos mínimos; nunca claves root. Un proveedor y sus costes/autorización no se consideran habilitados solo por existir el bucket.

## 7. Variables previstas y cómo comunicarlas

No reemplazar `.env.example` o `.env.local` completos. Codex debe reconciliar los nombres existentes y documentar los nuevos, validando solo los servicios habilitados.

```dotenv
# Ejemplo de nombres; no es configuración ya implementada.
APP_URL=http://127.0.0.1:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=

OBJECT_STORAGE_PROVIDER=r2
R2_ENDPOINT=
R2_BUCKET_NAME=gymindex-dev-private
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=

EMAIL_PROVIDER=resend
RESEND_API_KEY=
EMAIL_FROM=

# Se activa al implementar pagos de prueba, no antes.
PAYMENTS_PROVIDER=disabled
STRIPE_SECRET_KEY=
STRIPE_PLATFORM_WEBHOOK_SECRET=
STRIPE_CONNECT_WEBHOOK_SECRET=
STRIPE_PRICE_BASE_MONTHLY=
STRIPE_PRICE_EXTRA_LOCATION_MONTHLY=
STRIPE_PRICE_BASE_YEARLY=
STRIPE_PRICE_EXTRA_LOCATION_YEARLY=

FACIAL_RECOGNITION_ENABLED=false
FACIAL_PROVIDER=disabled
```

Los IDs de las cuentas conectadas se guardan por entidad en la base de datos, no en una única variable global. Configuración SMTP de Auth vive en Supabase; no duplicar su contraseña innecesariamente en la app.

Mensaje al agente una vez hayas creado recursos:

```text
He preparado estos recursos de desarrollo: [nombres/IDs públicos del proyecto,
bucket, sandbox y dominio verificado, únicamente los que existan].
Las credenciales están en mi configuración local/gestor de secretos, no en este chat.
Puedes trabajar únicamente sobre esos recursos. Comprueba que son dev/test.
No muestres claves. No toques otros proyectos ni actives live o servicios de pago.
Si necesitas un valor, indícame su nombre y dónde debo introducirlo yo.
```

No dar al agente una sesión de navegador con administración de producción sin límites. El propietario introduce contraseñas, MFA, datos de facturación y acepta condiciones; Codex configura solo lo autorizado. Si una clave ha aparecido en un chat, screenshot o commit, tratarla como expuesta y rotarla.
