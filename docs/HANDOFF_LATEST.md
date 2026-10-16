# Entrega y reanudación

Actualizado: 16 de octubre de 2026.

## Despliegue autorizado

La aplicación está publicada en https://gymindex.app. `www.gymindex.app` redirige al dominio principal con HTTP 308. ES, EN y PT responden por HTTPS con certificado válido. El propietario autorizó expresamente la publicación después del encargo V2 y decidió mantener Vercel, indicando que activará Pro más adelante.

El entorno sigue siendo APP_ENV=staging, conectado a Supabase gymindex-dev. Solo se permiten datos sintéticos. Se mantiene noindex hasta preparar el lanzamiento comercial. La publicación no autoriza Stripe live, datos reales ni biometría. El agente no ha contratado planes; el propietario activó R2 y creó las credenciales.

Repositorio privado: luucabg/gymindex, rama main, conectado a Vercel. Commits de aplicación de esta entrega: 746e629, a9707d2 y abdd2a2. El cierre documental se consulta con `git log`.

## Integraciones comprobadas

| Servicio | Resultado |
| --- | --- |
| GitHub | Identidad luucabg verificada. Repositorio privado, exclusiones y secretos revisados antes de cada push. |
| Vercel | Proyecto gymindex en la cuenta autorizada, Node.js 24, funciones en Frankfurt, variables cifradas solo en Production. Previews protegidas y sin claves de servicios. La CLI usa .local/vercel-auth; la sesión global pertenece a otra cuenta y no debe utilizarse. |
| Namecheap | DNS propios de Vercel aplicados. Nameservers, privacidad, MX y reenvío de correo anteriores conservados. Propagación verificada también desde el DNS normal del PC. |
| Supabase | Free en Frankfurt, once migraciones y 35 tablas con RLS. Site URL https://gymindex.app y callbacks precisos ES/EN/PT, conservando los locales. Sin migraciones nuevas en esta entrega. |
| R2 | Bucket privado gymindex-dev-private, Standard, jurisdicción UE. Sin dominio público ni r2.dev. Credencial limitada a objetos de ese bucket. CORS del dominio principal y origen local. Subida y lectura reales verificadas. |
| Resend y SMTP | gymindex.app verificado mediante DKIM y dos CNAME, región Irlanda, TLS obligatorio. Clave solo de envío para ese dominio. Supabase usa smtp.resend.com:465, remitente no-reply@gymindex.app y nombre gymindex. Recuperación solicitada desde la web publicada; Resend confirma Delivered al destinatario autorizado. No se abrió el enlace ni cambió su contraseña. |
| Stripe | Desactivado. Cuenta independiente gymindex y sandbox pendientes. Aimos no se ha utilizado ni modificado. |
| Reconocimiento | Desactivado. Permisos, cola y revisión preparados; no hay motor facial validado. La demo pública es ilustrativa. |

Identidades y referencias están en docs/RESOURCE_MAP.local.md, excluido de Git. Los secretos permanecen en archivos locales ignorados y almacenes cifrados de los proveedores. No se subieron archivos locales de cuentas, contraseñas de DB, tokens CLI ni carpetas de autenticación.

## Optimización y controles

- Landing ES/EN/PT estática y servida por CDN, con HIT observado. Paneles privados sin caché compartida, sesiones verificadas en servidor y RLS. El proxy de autenticación no se ejecuta en la landing.
- Vercel y Supabase en Frankfurt. Cambios limitados a documentación y pruebas no requieren otra compilación de aplicación.
- Build de Vercel valida HTTPS, configuración y servicios desactivados. Rechaza almacenamiento local, contraseñas de DB y tokens CLI. No existe fallback a un disco temporal.
- Archivos directos a R2 con URL de 120 segundos, tipo y tamaño exactos firmados. Máximo 5 MiB, 100 MiB reservados por organización y 20 reservas por hora. El servidor valida bytes y píxeles y crea una copia WebP sin metadatos.
- Lectura autorizada mediante URL de 60 segundos. La respuesta de R2 también incluye private, no-store.
- Limpieza diaria entre las 03:00 y 04:00 UTC en Hobby, protegida por CRON_SECRET. Programación Enabled verificada en Vercel. Máximo 50 archivos por ejecución y 45 segundos de trabajo. Solo marca eliminado tras borrar los objetos. Fotos de clase con caducidad de siete días; las asistencias se conservan.
- Si batchFull es true, revisar y drenar la cola de forma controlada. La limpieza diaria puede retrasar el borrado físico hasta la siguiente ejecución. Objetos huérfanos por interrupción entre escritura y registro necesitan reconciliación adicional antes de un piloto real.

Las franquicias no garantizan coste cero. R2 factura excesos al estar activado. Vercel Hobby no admite el uso comercial previsto; el propietario ha decidido activar Pro después. Supabase Free puede pausar proyectos inactivos. Referencias: [Vercel](https://vercel.com/docs/limits/fair-use-guidelines), [Supabase](https://supabase.com/pricing), [R2](https://developers.cloudflare.com/r2/pricing/).

## Pruebas ejecutadas en esta entrega

| Comprobación | Resultado |
| --- | --- |
| npm run lint | PASS. |
| npm run typecheck | PASS. |
| npm test | PASS. 15 pruebas, incluidas firma de tamaño y configuración de hosting. |
| npm run build | PASS. Landing estática y rutas privadas dinámicas. |
| Suite files local | PASS. Dos pruebas con Supabase real, escritorio y móvil. |
| Suite academy en gymindex.app | PASS. Dos pruebas en 1,2 minutos: login, onboarding reanudable, alumno, clase, asistencia, cobro manual, devolución, CSV, idiomas, paneles y revocación de permisos. |
| Suite files en gymindex.app | PASS. Dos pruebas con R2 real repetidas tras desplegar abdd2a2, 30 segundos: subida, recarga, WebP, caché privada, aislamiento, sustitución y contenido inválido. |
| .local/r2-smoke.mjs | PASS. Tamaño incorrecto rechazado con 403; tamaño correcto aceptado; lectura firmada y acceso sin firma rechazado. Objetos de prueba eliminados. |
| .local/r2-maintenance-check.mjs | PASS. R2 y Supabase reales: fallo recuperable, borrado solo de caducados, conservación de reserva vigente y reintento. |
| .local/hosted-check.mjs | PASS. HTTPS ES/EN/PT, www 308, acceso privado enviado a login, cron sin autorización 401 y autorizado 200. Veintiún archivos JS públicos locales sin valores de credenciales privadas. |
| Supabase config diff | Cero cambios pendientes declarados. Siete propiedades remotas no declaradas conservadas. |
| Correo de recuperación alojado | Aceptado por Supabase y Delivered en Resend. Sin abrir el enlace del propietario. |
| Playwright CLI | Landing desplegada y PT a 390 px sin desbordamiento. /es/app sin sesión termina en /es/login. |

Evidencias en .local/qa, excluidas de Git: gymindex-hosted-desktop.png, gymindex-hosted-mobile.png, hosted-check.json y paneles sintéticos. No se capturaron QR ni secretos.

La entrega anterior pasó 10 pruebas DB, 20 públicas y 22 privadas completas. No se atribuye aquella ejecución a esta revisión de hosting. La auditoría anterior encontró cero vulnerabilidades de ejecución y cinco avisos altos en herramientas de desarrollo sin arreglo compatible; no se ha repetido aquí.

## Arranque y operación

1. Node.js 24, `npm ci`, `npm run dev`. Local: http://127.0.0.1:3000/es.
2. `npm run setup:env` copia claves conocidas de .env.services.local a .env.local sin mostrarlas. No copiar esos archivos completos a Vercel. .env.hosted.example contiene nombres sin secretos.
3. Entrada alojada: https://gymindex.app/es/login. Administración: https://gymindex.app/es/platform con la cuenta ya autorizada y su autenticador. Sus factores no cambiaron. Las altas TOTP nuevas usan gymindex; las etiquetas antiguas se renombran en el teléfono.
4. Pruebas privadas locales: `$env:E2E_PRIVATE_ENABLED='1'` y `npm run test:private`. Para las suites alojadas se conserva .local/hosted.playwright.config.ts, sin servidor local ni trazas de credenciales. Los usuarios sintéticos quedan en dev para inspección; no se restablece la base.
5. No ejecutar db reset contra el proyecto alojado. Revisar identidad, referencia y dry-run antes de una migración.
6. Vercel despliega desde GitHub. Para revertir, promover un deployment anterior compatible con la base. No restaurar datos ni revertir migraciones sin revisar el alcance.

## Pendientes y acciones humanas

Para acceso, base de datos, fotos y correo de autenticación ya no falta una credencial del propietario. Puede entrar en el dominio con su cuenta y MFA. El correo de recuperación enviado era una prueba y no exige cambiar la contraseña.

- Activar Vercel Pro antes del uso comercial, según su decisión. No se ha contratado desde el agente.
- Stripe requiere que el propietario cree gymindex independiente y su sandbox y guarde únicamente sus claves de prueba. Nunca Aimos ni claves live.
- Las invitaciones y avisos de negocio todavía requieren operar el outbox. MAIL_PROVIDER sigue disabled en Vercel; SMTP de Supabase funciona de forma independiente. No se presentan esas notificaciones como entregadas.
- Antes de un piloto real: separar producción del proyecto dev, ensayar restauración, configurar alertas de consumo, probar rebotes y carga sostenida, caducar reservas de material y reconciliar objetos huérfanos.
- Motor facial y evaluación técnica pendientes. Tampoco se han probado los circuitos externos de Stripe. No se procesaron datos financieros ni fotografías reales de alumnos.

El despliegue técnico está comprobado. Los hitos completos A a D y el lanzamiento comercial no se declaran terminados.
