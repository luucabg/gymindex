# Entrega y reanudación

Actualizado: 16 de octubre de 2026.

## Resultado

gymindex.app tiene invitaciones reales mediante Resend, confirmación y recuperación de cuenta con correos ES/EN/PT y logo. Cada academia muestra el estado del correo y permite reenviar. Administración permite revisar y reenviar la invitación de un propietario sin crear otra academia.

Repositorio privado luucabg/gymindex, rama main. Código de correo en 2f25b27 y correcciones en 1faeac4, enviados a GitHub. Vercel confirmó Ready para 1faeac4. Las plantillas y el programador se aplicaron también a Supabase.

La publicación está autorizada. El entorno sigue siendo staging con gymindex-dev, noindex y datos sintéticos. Se conservan marca, idiomas, siete días de prueba y precios. Stripe live, biometría y datos reales de alumnos siguen fuera de alcance. Aimos no se ha utilizado.

## Recorridos

- Invitado nuevo: abre su invitación, crea una cuenta con ese correo, elige contraseña, confirma el correo y acepta entrar. Conserva el enlace entre pantallas y no crea otra academia.
- Invitado con cuenta: inicia sesión y acepta. Una cuenta con otro correo no puede aceptar.
- Reenvío: espera mínima de un minuto, enlace anterior revocado y academia conservada. Permisos y sede se comprueban en servidor y RLS.
- Confirmación y recuperación: abrir o previsualizar el enlace no consume el token. Se verifica al pulsar Confirmar y continuar. Se admiten hashes normales y prefijados con pkce_.
- Recuperación: la persona elige su contraseña y se cierran las sesiones anteriores. Las pruebas cambian solo contraseñas sintéticas. La contraseña y MFA del propietario humano se conservan.

## Integraciones

| Servicio | Evidencia |
| --- | --- |
| GitHub y Vercel | Repositorio privado, despliegue desde main, HTTPS y www 308. Frankfurt. Variables cifradas solo en Production, sin claves en previews. |
| Supabase | Free, Frankfurt, doce migraciones y 37 tablas públicas con RLS comprobadas. Auth y MFA reales. |
| Resend API | Invitación desde la interfaz aceptada y entregada. Otra quedó en cola y salió automáticamente a las 12:10 UTC. Delivered confirmado en ambos casos, solo a direcciones autorizadas. |
| Resend SMTP | Recuperación solicitada desde gymindex.app con asunto localizado y logo. Delivered confirmado y evento firmado persistido. El enlace humano no se consumió. |
| Webhook | Siete eventos configurados. Firma y antigüedad verificadas con Standard Webhooks. Eventos reales sent y delivered respondieron 200 y persistieron. Un evento repetido desde Resend obtuvo 200 en su segundo intento y conservó un solo registro. |
| Programador | pg_cron cada cinco minutos. Ejecución real con respuesta 200, processed=1, accepted=1, failed=0. Trabajo enviado con un intento y payload vacío. No hace HTTP cuando no hay trabajo. |
| R2 | Conservado: bucket privado europeo, firmas, validación WebP y limpieza diaria. Pruebas reales de la entrega anterior, no repetidas en esta revisión. |
| Stripe | Desactivado. Cuenta independiente, sandbox y claves de prueba pendientes. Ningún pago ni correo posterior al pago verificado contra Stripe. |
| Reconocimiento | Desactivado, sin motor facial validado ni fotos reales procesadas. |

Identidades y secretos permanecen en archivos locales excluidos y proveedores. Vercel CLI debe usar .local/vercel-auth y el scope autorizado. La sesión global pertenece a otra cuenta.

## Pruebas ejecutadas

| Comprobación | Resultado |
| --- | --- |
| npm run lint | PASS, sin errores. |
| npm run typecheck | PASS. |
| npm run build | PASS. |
| npm test | PASS, 17 pruebas, incluidas firmas, destinatarios, idempotencia, escape HTML y configuración cerrada ante errores. |
| npm run test:db | PASS, 12 pruebas en esta entrega: aislamiento, trabajos concurrentes, caducidad, reintentos, estados fuera de orden, duplicados, supresión y borrado de tokens. |
| Plataforma local con Supabase real | PASS, dos pruebas, escritorio y móvil: MFA sintético, piloto, límite de reenvío, invalidación del enlace anterior, aceptación y primera sede. |
| Alta y recuperación local con Supabase real | PASS, tres pruebas finales: alta invitada y recuperación normal/PKCE, revocación de sesiones y reutilización rechazada. |
| Invitación alojada con Resend | PASS, una prueba con destinatario explícitamente autorizado. API y payload borrado comprobados; Delivered confirmado después en el proveedor. |
| Regresión final en gymindex.app | PASS, diez pruebas en 3 minutos sobre 1faeac4, escritorio y móvil: alta invitada, recuperación normal/PKCE, MFA, piloto, reenvío, cambio de cuenta y permisos. |
| Correo programado visible en el panel | PASS, una prueba alojada: Entregado en Sedes y equipo, un solo intento y token borrado. |
| Endpoints y secretos | PASS: cron sin autorización 401, webhook sin firma 400, cola vacía 200 sin reenvíos, 21 archivos JS públicos sin valores de credenciales privadas. |
| Revisión visual | Correo con logo a 390 px sin desbordamiento. Invitación de propietario revisada en escritorio y móvil, con el estilo existente. |
| npm audit --omit=dev | PASS, cero vulnerabilidades en dependencias de ejecución. |
| Git | Diff y análisis de credenciales correctos. El analizador incluye ahora HTML. |

Fallos corregidos: contexto de URL ambiguo en las plantillas Go, límite inicial de dos correos por hora, rechazo del prefijo pkce_ y falta de reenvío de pilotos. El fixture PKCE actualiza conjuntamente auth.users y auth.one_time_tokens de una identidad sintética, sin cambiar controles de Auth.

Las pruebas automáticas de alta y contraseña usan tokens reales sin enviar correos a dominios sintéticos. El SMTP se comprueba por separado con la dirección autorizada del propietario. No equivale a que el propietario haya completado otra recuperación. Rebotes y quejas están comprobados en firma y base, pero no se provocaron contra buzones reales.

## Arranque y operación

1. Node.js 24, npm ci y npm run dev. Local: http://127.0.0.1:3000/es. Configuración privada en .env.local, nunca en Git.
2. Acceso: https://gymindex.app/es/login. Administración: https://gymindex.app/es/platform con la cuenta existente y MFA.
3. MAIL_ALLOWED_RECIPIENTS limita la cola a las dos direcciones autorizadas. Otras invitaciones quedan pendientes. No ampliar destinatarios sin acordar el piloto.
4. Auth usa SMTP Resend con diez correos por hora y mínimo de un minuto por usuario. La cola permite 80 nuevos intentos por 24 horas, tres trabajos por ejecución y cinco intentos máximos. Ambas vías comparten cuota; estos límites no son una reserva global conjunta ni una garantía de coste cero.
5. El programador guarda su credencial en Vault. No invoca Vercel con la cola vacía y conserva siete días de historial. Los envíos inciertos dejan de reintentarse a las 22 horas, dentro de la ventana de idempotencia de Resend.
6. Plantillas: node scripts/build-email-templates.mjs. Aplicar mediante Supabase CLI la configuración revisada de .local/hosted-config. supabase/templates/config.snippet.toml contiene referencias, sin secretos.
7. Programador: node scripts/provision-mail-cron.mjs https://gymindex.app. Solo proyecto dev autorizado; lee .env.services.local y elimina el SQL temporal.
8. Pruebas privadas: E2E_PRIVATE_ENABLED=1. Configuración alojada: .local/mail-hosted.playwright.config.ts. mail-delivery requiere además E2E_MAIL_RECIPIENT y envía correo real; no ejecutarlo en bucle.
9. Reversión: promover un deployment compatible y desactivar el job gymindex-mail-retry y MAIL_PROVIDER si es necesario detener la cola. No hacer db reset ni retirar migraciones. No restaurar la plantilla anterior con el error de compilación.

Detalles: [EMAIL_OPERATIONS.md](EMAIL_OPERATIONS.md). Evidencias excluidas en .local/qa y .local/mail-cron-proof.json. La guía visual histórica y su archivo auxiliar están desactualizados respecto al área privada; esta revisión conserva el diseño y no los regenera.

## Stripe y pasos humanos

Se mantiene cuenta verificada, prueba de siete días y Checkout asociado a la academia. Escribir un correo en Stripe no demuestra el control del buzón. Un pago no concede acceso por coincidencia de email ni cambia contraseñas. No se envían contraseñas temporales.

Para los correos actuales no falta ninguna clave. Para probar pagos, el propietario debe crear gymindex independiente y su sandbox y guardar exclusivamente sus claves de prueba. Aimos y live quedan excluidos. Un futuro pago antes del registro requeriría una compra pendiente y un enlace personal de activación, con el pago confirmado por webhook antes de conceder acceso.

Antes de un piloto real quedan: destinatarios acordados, producción separada de dev, Vercel Pro según la decisión del propietario, alertas de consumo y cola, ensayo controlado de rebotes, restauración y reconciliación de objetos huérfanos. No se declaran cerrados los hitos A a D ni el lanzamiento comercial.
