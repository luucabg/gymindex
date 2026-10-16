# Configuración de proveedores: orden y salvaguardas

Este documento sustituye la anterior instrucción de esperar a que el propietario
cree manualmente cada recurso. La autorización se limita a los recursos dev
concretos de `ACCOUNTS_SETUP.local.md`. Debes comprobar sus condiciones actuales.
No uses herramientas ausentes ni afirmes tener acceso solo porque exista una sesión.

## 0. GitHub primero, antes del resto

1. Revisa mínimamente la carpeta real: `.git`, remotos, cambios, AGENTS, package.json
   y .gitignore. No reinstales el proyecto. No leas otros proyectos del ordenador.
2. Excluye archivos locales de cuentas/recursos, `.env*` con secretos, dumps,
   cachés/builds y capturas de proveedores antes de `git add`. Mantén ejemplos sin
   claves. Comprueba también archivos ya versionados e historial antes de subirlo.
3. Identifica con las herramientas disponibles la sesión de GitHub y la identidad
   de la CLI, que pueden ser distintas. Deben apuntar al propietario autorizado.
   Utiliza navegador o CLI oficial con el flujo autorizado, no cookies exportadas.
4. Si hace falta aprobación de dispositivo/OAuth, solicítala AHORA. No la postergues
   hasta terminar la aplicación. Nunca apruebes en nombre del humano su MFA o
   una ampliación general de acceso a cuentas/organizaciones.
5. Crea `gymindex` PRIVADO bajo el usuario indicado. No añadir licencia pública.
   Si existe, úsalo solo si es inequívocamente este proyecto. No vacíes un repo
   existente, cambies su visibilidad ni sobrescribas su historial. Si es otro
   proyecto, registra el conflicto y continúa localmente sin tocarlo.
6. Si no hay Git local, inicialízalo. Si ya hay, conserva historial y cambios del
   propietario. No cambies config global, identidad, SSH o gestor de credenciales.
   Si falta identidad de commit, usa una verificada disponible en esa cuenta a
   nivel del repositorio, no la de otra persona ni un email inventado.
7. Revisa lo staged y un escaneo de secretos con salida REDACTADA. No subas
   archivos de la cuenta local ni grandes caches `.next`/`node_modules` del ZIP.
   Un repositorio privado no hace aceptable guardar claves o fotos de alumnos.
8. Haz commit inicial/checkpoint seguro y push al destino correcto. Verifica
   propietario, visibilidad privada y commit remoto. No uses `--force` ni borres
   commits para eludir una divergencia. Si hay otra historia, reconcilia sin pérdida
   o bloquea el push y conserva el trabajo local.
9. Conecta servicios únicamente a este repo mediante permisos mínimos. Si una
   integración obliga a autorizar todos los repositorios, deja ese paso al humano.

Puedes crear rama de trabajo identificable para cambios grandes y commits por
hito. No dejes el código funcional sin versionar por esperar a una integración.
No configures deploy automático ni acciones que generen gastos. Ejecuta CI con
los minutos incluidos solo si el plan lo permite; en otro caso, pruebas locales.

## 1. Supabase

- Accede con la identidad GitHub autorizada, comprobando el usuario Supabase.
  No cambies el proveedor de login ni crees un proyecto bajo otra identidad.
- Crea una organización dedicada Free si no existe inequívocamente y un proyecto
  `gymindex-dev`. Evita crearlo dentro de una organización Pro ajena: los proyectos
  adicionales pueden tener facturación aunque la cuenta tenga otras cuotas Free.
- Verifica el límite gratuito actual. Si está agotado, no pauses ni borres otros
  proyectos y no crees cuentas para eludir cuotas. Continúa con Supabase local
  si Docker está disponible, dejando el despliegue alojado como pendiente.
- Elige una región concreta UE, preferentemente Frankfurt o Irlanda, según
  disponibilidad y proximidad al futuro backend. Documenta la elección real.
- Crea/genera la contraseña de BD mediante vía segura solo para este recurso.
  Guarda secretos sin mostrarlos en el chat ni outputs. Si no hay vía segura, pide
  la configuración al humano y continúa con migraciones/pruebas locales.
- Un proyecto por entorno, NO por academia. Crear esquema mediante migraciones
  versionadas, no únicamente haciendo clic en tablas del dashboard.
- Usa RLS, roles mínimos, índices y validación de relaciones de organización/sede.
  Las operaciones de usuario emplean su sesión; la clave secret/service_role no
  es una forma de evitar diseñar políticas. Auth no sustituye autorización.
- Configura callbacks locales precisos y el origen real que usa la app. No
  wildcards generales, URLs ajenas ni localhost de producción. No desactives la
  verificación de correo para fingir que el alta está terminada.
- No resetees una BD alojada existente. Para migraciones destructivas, exige
  copia/plan y aprobación. La app debe poder ejecutar lo ordinario sin secret key
  en cliente y sin acceso directo de academias al dashboard de Supabase.

## 2. Cloudflare R2

- Verifica la cuenta exacta en el archivo local. No cambies account settings ni
  proyectos/dominios externos, en especial cualquier recurso de Aimos.
- Si R2 ya está activado y hay capacidad gratuita disponible, crea un bucket
  dedicado Standard, privado, con jurisdicción UE. Obtén el endpoint de ESA
  jurisdicción. Una sugerencia de ubicación no sustituye la restricción de UE.
- Si aparece checkout/alta de suscripción, se solicita tarjeta o hay compromiso
  de gasto, NO lo aceptes automáticamente. Describe la pantalla y sigue con la app.
- El nivel gratuito se comparte a nivel aplicable de cuenta, no por bucket. Si
  no puedes asegurar margen, no hagas cargas externas; no asumas saldo cero.
  Las alertas no son topes garantizados. Usa solo pruebas pequeñas y limitadas.
- Crea credenciales mínimas del nuevo bucket, cuando la herramienta permita
  guardarlas sin exposición. No uses la Global API Key ni rotes credenciales ajenas.
- No activar `r2.dev` público, dominio público ni listado abierto. CORS con orígenes
  dev explícitos; autorización de lectura/escritura en el servidor.
- Fotos fuera de PostgreSQL: la BD contiene key/metadatos, no base64. Validación,
  cuarentena/finalización, cuotas y expiración según IMPLEMENTATION_SPEC_V2.
- Solo archivos sintéticos no biométricos para probar almacenamiento. No copies
  fotos de clases reales ni recursos privados de otras aplicaciones.

## 3. Resend y correo de acceso

- Usa la sesión indicada y una configuración/clave dev separada de gymindex.
  No reutilices un dominio/clave de otra empresa por estar ya verificado.
- No conocemos un dominio nuevo confirmado para gymindex. No compres ninguno ni
  asumas propiedad de gymindex.com. Prepara los registros DNS sin aplicarlos a un
  dominio no autorizado. No alteres MX, SPF, DKIM, DMARC o nameservers existentes.
- Sin dominio autorizado, usa modo local de correo o el modo de prueba permitido:
  `resend.dev` solo puede enviar al email de la propia cuenta de Resend. Limita
  envíos reales de prueba a esa dirección, con bajo volumen, sin datos sensibles.
- Integra Supabase Auth + SMTP Resend para tokens de verificación/recuperación y
  usa API Resend para mensajes operativos. No crees un segundo almacén de contraseñas.
  No des por probado el flujo alojado hasta completar entrega y consumo del enlace.
- Un invite nuevo usa enlace de activación de un solo uso/caducidad; uno existente
  entra con su cuenta y acepta la invitación sin resetearle la contraseña.
- Configura límites, no tracking de enlaces de Auth, plantillas ES/EN/PT, errores
  útiles y outbox para notificaciones operativas. Evita duplicados y envíos masivos.
- Nunca envíes contraseñas temporales ni enlaces activos a logs/analytics.

## 4. Stripe: cuenta gymindex totalmente separada de Aimos

AIMOS ES FUERA DE ALCANCE. No cambiar, renombrar, migrar, leer clientes, abrir
claves, añadir webhooks, crear sandbox o probar cobros dentro de Aimos. Solo
utiliza el selector general para crear/seleccionar el contexto independiente.

1. En la sesión ya abierta, inicia la creación de una cuenta de negocio NUEVA
   llamada gymindex. No basta un producto llamado gymindex dentro de Aimos.
2. Verifica y registra el ID/contexto nuevo. Si el flujo solo permite crear bajo
   Aimos o copiar sus ajustes, no continúes por esa vía. Nunca copies banco,
   identidad fiscal, datos comerciales, customers, prices o claves.
3. Crear esa cuenta no constituye una empresa jurídica ni valida su titularidad.
   No inventes razón social, NIF, registro mercantil, actividad legal o banco.
   Si pide verificación/contrato/datos personales no aportados, deja el bloqueo.
4. Dentro de gymindex, crea un sandbox dedicado `gymindex-dev`. No trabajes con
   claves live. No presupongas que una etiqueta TEST garantiza entorno correcto:
   confirma account/contexto y modo de los objetos/eventos mediante código.
5. Prepara Connect: cuentas de academias ficticias, cobros directos, onboarding
   alojado y contexto de cuenta correcto. Mantén separado el cobro SaaS de la
   academia y el cobro del alumno. Cada negocio tiene su cuenta conectada.
6. Elige APIs estables coherentes (v1 o v2 donde corresponda) según documentación
   actual. No mezcles eventos/estados ni adoptes previews sin justificación.
   No amplíes responsabilidades de la plataforma por copiar ejemplos Custom.
7. Crea precios SOLO de prueba coherentes con la landing, sin comisión propia por
   transacción. No cambies precios comerciales a iniciativa propia.
8. Usa Stripe CLI/forwarding local autorizado para webhooks, firmas y pruebas.
   Un endpoint localhost no es accesible directamente desde Stripe. No abras un
   túnel público general, desactives firma o publiques para evitar este límite.
9. Deduplicación por cuenta/entorno/evento, procesamiento durable y conciliación.
   Retorno de Checkout no significa pagado; retorno de Connect no significa
   charges/payouts habilitados. Comprueba estados en su contexto real de prueba.
10. No activar live, suscribir clientes reales, asociar bancos ni completar onboarding
    de Felipe. Pendientes de país/titularidad/responsabilidades se documentan.

Si Stripe bloquea alta, programa el adaptador y tests con fixtures declaradas,
pero no llames «Stripe conectado» al modo simulado.

## 5. Vercel: al final, no requisito para desarrollar

- Verifica la cuenta indicada. No conectes la cuenta de otro email por comodidad.
- Prepara Next.js para ese destino, variables server/client separadas, región UE
  adecuada, callbacks y estrategia de entornos. No crees otro proyecto de código.
- Puedes crear el recurso dedicado sin deployment solo cuando la interfaz/plan
  lo permita sin cargos ni activación. Si importar dispara un deploy público,
  detén ese paso y entrega configuración y comandos pendientes.
- No activar Pro/trial/upgrade ni extras facturables automáticamente. Hobby no
  autoriza uso comercial, incluso sin clientes de pago todavía. No llames
  «demo personal» a este SaaS comercial para eludir condiciones.
- No desplegar públicamente por este encargo. Tampoco asumas que previews son
  privadas porque GitHub lo sea. `noindex` no es autenticación.
- Si hay un plan apropiado ya contratado, documentarlo no sustituye la aprobación
  de publicar; deja el recurso listo y el siguiente paso bien descrito.

## 6. Secretos, activos ajenos y evidencias

No instales extensiones, control remoto persistente o automatizaciones que sigan
operando sobre el escritorio fuera de la sesión. No desactives las protecciones.

Guarda un registro local de identidades y recursos verificados sin secretos. Para
cada servicio distingue: recurso creado, configuración guardada, conectividad
probada y flujo completo probado. No son la misma cosa.

Si la intervención humana bloquea un servicio, anota el menor paso necesario y
retoma trabajo independiente. No te quedes esperando indefinidamente ni finjas
que un panel externo se ha configurado cuando solo has escrito sus variables.
