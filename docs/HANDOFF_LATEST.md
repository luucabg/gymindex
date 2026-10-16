# Entrega y reanudación

Actualizado: 16 de octubre de 2026.

## Revisión de experiencia

Esta entrega simplifica el acceso y revisa los recorridos persistentes existentes. Conserva la marca gymindex, ES/EN/PT, precios, siete días de prueba y las integraciones autorizadas. La publicación está autorizada en gymindex.app, con GitHub privado luucabg/gymindex y Vercel de la cuenta verificada.

Se han retirado los avisos internos de desarrollo del acceso y los paneles. Esto no cambia el entorno: sigue siendo staging con gymindex-dev, noindex y datos sintéticos. No se han abierto destinatarios de correo, activado Stripe ni reconocimiento real, contratado planes o modificado Aimos.

## Cambios y motivos

- Confirmación de correo como ayuda secundaria: el formulario aparece al desplegar la pregunta. Conserva teclado, autocompletado y destino de invitación.
- Acceso sin requisitos de creación de contraseña. La recuperación explica el siguiente paso y el cambio de contraseña confirma su resultado al volver a entrar.
- Errores de formularios conservan datos y reciben foco. Durante el envío se oculta el resultado anterior y se anuncia el estado ocupado. No se transforma un fallo en éxito.
- Los idiomas conservan el aviso de enlace caducado y traducen el destino interno. URLs de acceso con parámetros repetidos se normalizan; pasos fraccionarios del onboarding se ignoran.
- Invitación incompleta con explicación y regreso al acceso. Si no pertenece a la cuenta, se indica cómo cambiar de cuenta o pedir otro enlace.
- Retorno de confirmación inválida conserva la invitación. Los enlaces de verificación incompletos también vuelven al acceso con explicación localizada; las páginas no disponibles reutilizan la pantalla de recuperación existente. La nueva pantalla de error permite volver a consultar el servidor y recomienda comprobar un cambio antes de repetirlo.
- Stripe desactivado muestra su disponibilidad sin desplegar formularios inoperables. Los contratos existentes siguen visibles y los pagos manuales se conservan. Los avisos de pagos de prueba se mantienen cuando se habilita expresamente sandbox.
- Suscripciones con estados traducidos. Un acceso cancelado muestra modo de consulta, sin llamarlo prueba vencida. Fechas de prueba usan la zona de la academia.
- Onboarding incorpora selector de idioma, países traducidos y explica que las estimaciones no cambian el precio. Cargas de fotos indican formatos y tamaño, sin notas internas.

## Verificación de esta entrega

| Comprobación | Resultado |
| --- | --- |
| npm run lint y npm run typecheck | PASS tras la revisión. |
| npm run build | PASS con Next.js 16.4.2. |
| npm test | PASS, 17 pruebas. |
| npm run test:db | PASS, 12 pruebas: permisos, integridad, dinero, inventario, archivos, correo y trabajos. Sin migraciones nuevas. |
| Playwright local, web pública y acceso | PASS, 24 pruebas en escritorio/móvil. Precios, ES/EN/PT, teclado, movimiento reducido, fotos de ejemplo y formularios. |
| Regresión local final del acceso | PASS, 10 pruebas después de corregir el retorno de enlaces inválidos; otras diez tras detectar en el dominio un 404 genérico para enlaces de verificación incompletos. |
| Integración local con Supabase real | PASS, 26 pruebas en 7,1 minutos. Alta invitada, recuperación normal/PKCE, MFA, reenvío, permisos, onboarding reanudable, asistencia, cuotas manuales, devoluciones, inventario, archivos y aislamiento. |
| Segunda comprobación de prueba vencida/cancelación | PASS, dos pruebas finales en escritorio/móvil; bloqueo de escritura conservado. |
| Revisión visual | Acceso y configuración en escritorio y 390 px. Sin desbordamiento; ayuda accesible por teclado; movimiento reducido desactiva la animación privada. |
| Revisión del diseño | Detector sin hallazgos obligatorios; advertencias sobre valores ya presentes que no figuran en la guía visual histórica. Se conserva el diseño existente. |
| Despliegue y regresión alojada | c34cb29: 24 pruebas públicas/de acceso y 14 privadas correctas en escritorio/móvil. Versión final b26d6c0 publicada y Ready en gymindex.app: diez pruebas de acceso y seis de alta invitada y recuperación normal/PKCE correctas. |
| Runtime publicado | ES/EN/PT, HTTPS, www 308, noindex, cron sin autorización 401 y webhook sin firma 400. Once scripts públicos descargados sin secretos; 24 archivos de la compilación local también comprobados. |

Las pruebas privadas usan identidades sintéticas y Supabase Auth/PostgREST reales. Las pruebas de alta y recuperación generan tokens reales sin enviar correo a example.test. SMTP/API y webhook de Resend ya se comprobaron en la entrega anterior; esta revisión no necesita nuevos correos a personas. La prueba optativa mail-delivery no se ha ejecutado de nuevo. No se ha provocado una caída de Supabase para comprobar el nuevo límite de errores inesperados.

Un fallo inicial de la nueva prueba de idioma se debía a leer la URL antes de terminar la navegación. Se corrigió la espera y la suite pasó. No se han eliminado verificaciones ni reducido permisos.

## Operación y despliegue

- Node.js 24, npm ci y npm run dev. Local: http://127.0.0.1:3000/es. Credenciales en archivos locales ignorados.
- Acceso publicado: https://gymindex.app/es/login. Administración: /es/platform con la cuenta y MFA existentes.
- Versión de aplicación b26d6c0, deployment dpl_J2ppZyckLFGXeqiRDqWDwHqqjSJj. El destino Production de Vercel sirve el dominio; la configuración de la aplicación continúa siendo staging. El cierre documental posterior no cambia esta versión de código.
- Vercel CLI utiliza .local/vercel-auth y el scope autorizado. La sesión global pertenece a otra cuenta y no se utiliza.
- R2 privado europeo, doce migraciones y 37 tablas con RLS. Se mantienen claves solo en Production y previews sin acceso a servicios.
- MAIL_ALLOWED_RECIPIENTS sigue limitando la cola a los dos buzones autorizados. Otras invitaciones quedan pendientes; nunca se afirma que se hayan enviado.
- Resend: logo y ES/EN/PT, webhook firmado, reintentos cada cinco minutos, deduplicación, límites y supresión de destinatarios. Detalles y pruebas anteriores en EMAIL_OPERATIONS.md.
- Reversión: promover el deployment anterior compatible. Esta entrega no cambia esquema, proveedores ni variables de entorno.

Comandos de prueba: npm test; npm run test:db; npx playwright test --workers=1; E2E_PRIVATE_ENABLED=1 con playwright.private.config.ts y los archivos de integración indicados en los logs. Las configuraciones alojadas están en .local/review-hosted.playwright.config.ts y .local/review-public.playwright.config.ts. Evidencias en .local/qa/polish-*.log y capturas auth-polish-* y settings-polish-*.

El cierre alojado está registrado en .local/qa/polish-hosted-access-final.log, .local/qa/polish-hosted-auth-final.log y .local/qa/polish-runtime.json. Estos archivos locales de pruebas no se versionan.

## Pendientes y pasos humanos

Para esta revisión y despliegue no falta ninguna credencial ni aprobación. Los siguientes hitos conservan sus límites:

1. Stripe: crear la cuenta gymindex independiente y su sandbox, y guardar exclusivamente claves de prueba por el canal local seguro. Todavía no se han probado cobros o correos posteriores a pagos contra Stripe. Sin Aimos ni live.
2. Piloto real: acordar destinatarios, separar producción del proyecto dev y activar Vercel Pro según la decisión del propietario. No se solicita ese cambio para terminar esta entrega.
3. Operación: alertas de consumo y cola, ensayo controlado de rebotes, restauración y reconciliación de objetos huérfanos.
4. Reconocimiento facial: proveedor, validación técnica y controles de tratamiento pendientes. Permanece desactivado.

Se conserva el recorrido de cuenta verificada antes de pagar. Nunca se envían contraseñas temporales ni se concede acceso por escribir un correo en Stripe.
