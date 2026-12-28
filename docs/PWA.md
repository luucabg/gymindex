# PWA y experiencia móvil

## Funcionamiento

gymindex es una página web en ordenador y ofrece instalación PWA para iPhone y Android desde `/es/install`, `/en/install` o `/pt/install`. La guía está enlazada en el acceso, Configuración y el menú móvil. En navegadores móviles que ofrecen `beforeinstallprompt`, el botón abre su instalación real. Safari recibe instrucciones para Compartir, Añadir a pantalla de inicio y Abrir como app cuando aparezca esa opción. En ordenador no se ofrece un botón de instalación. No se crean programas de escritorio, extensiones ni aplicaciones para tiendas.

Cada idioma tiene un manifiesto estático con el mismo identificador `/`, alcance `/` y arranque en su ruta `/app`. Los controles de sesión y organización existentes deciden si mostrar acceso, onboarding o academia. El manifiesto nunca incluye usuarios, academias, enlaces de invitación ni tokens. La ventana es independiente y la orientación queda libre.

Los iconos PNG de 192, 512 y 180 píxeles proceden de la marca existente. El icono maskable mantiene el símbolo dentro de la zona segura y el fondo es opaco. Se regeneran con `node scripts/generate-pwa-icons.mjs`.

## Conexión, caché y actualizaciones

- El service worker se registra solo en compilaciones de producción. HTTPS en el dominio y localhost son contextos compatibles.
- Cache Storage guarda únicamente `/offline.html` e `/icons/icon-192.png`. No guarda HTML privado, respuestas de Auth/API, peticiones RSC, fotografías, formularios ni operaciones pendientes. Los recursos estáticos de Next conservan su caché HTTP habitual.
- Las navegaciones sin conexión reciben una pantalla pública localizada, estado HTTP 503 y una acción para reintentar. Los cambios requieren conexión. No hay guardado ni cola offline.
- Un formulario detectado sin conexión conserva sus campos en la página. Una foto fallida permanece seleccionada en memoria mientras no se abandone esa pantalla. No se promete conservar borradores al cerrar la aplicación o si el sistema libera memoria.
- Una versión nueva del worker espera. La aplicación ofrece actualizar con confirmación de recarga; nunca recarga automáticamente un formulario. Para cambios en el contenido precargado, incrementar `gymindex-public-v2` en `public/sw.js`. Solo se eliminan cachés con el prefijo propio. La lectura se limita a la versión activa. Se comprueba de nuevo que puede recargarse cuando cambia el controlador, solo en la pestaña que lo solicitó. Si el primer registro falla, al recuperar la red se reintenta sin reemplazar la página.
- `sw.js` tiene `no-cache, no-store, must-revalidate`, ámbito raíz y política de contenido propia. Una falta de soporte o un fallo de registro no impide usar la web conectada.

## Navegación y fotografías

En móvil, Resumen, Alumnos y Clases quedan al alcance del pulgar. Más abre el resto de las secciones autorizadas en un diálogo nativo con foco, cierre y Escape. Los permisos siguen en servidor y RLS. La barra permanece estable al enfocar campos. Los márgenes respetan las áreas seguras; los formularios usan texto de 16 píxeles y los controles principales tienen al menos 44 píxeles de alto. No se bloquea el zoom.

La cámara usa un selector nativo independiente con `capture="environment"`; la galería no tiene ese atributo. Si el navegador no ofrece cámara, conserva el selector de archivos. El usuario ve la foto y confirma el envío. Cancelar el selector conserva la selección anterior.

Se aceptan archivos de entrada de hasta 30 MB. El navegador comprueba que puede decodificarlos y ajusta, cuando hace falta, el lado mayor a 4096 píxeles y el envío a un máximo de 5 MB. HEIC/HEIF solo se convierte si el navegador puede decodificarlo; en caso contrario se indica usar cámara o JPEG. No hay una dependencia de conversión ni un servicio externo. Una foto normal compatible que ya cumple los límites conserva sus bytes hasta la validación del servidor.

La subida continúa por las reservas, firmas y validación privadas existentes. El servidor decodifica, aplica orientación y elimina metadatos al generar WebP. Si se pierde la respuesta después de confirmar, Reintentar utiliza el mismo identificador, evitando duplicados. No se envía de nuevo automáticamente una operación incierta. Las cargas incompletas conservan el ciclo de limpieza existente.

Si la vista de una foto falla, ofrece una acción para volver a cargarla. Al recuperar conexión reintenta esa lectura una vez. Cada intento vuelve a pasar por la autorización del servidor y obtiene una URL privada nueva; no guarda la foto en caché ni modifica la asistencia.

Guardar una foto no activa reconocimiento facial ni sustituye la revisión de asistencia. La biometría sigue desactivada. Las fotos de clase siguen sujetas a permisos, límites de cuota y caducidad de siete días.

## Verificación reproducible

1. Ejecutar `npm run build`. Con la versión fijada de Playwright, instalar WebKit si falta mediante `npx playwright install webkit`.
2. Ejecutar `npm run test:pwa:public`. Arranca el servidor local de producción en el puerto 3181. No requiere cuentas ni crea registros. Los diálogos del sistema se simulan con eventos. El registro, el cambio del servicio, la caché y el corte de red se prueban en el navegador.
3. Para la suite con escritura, configurar Supabase local en `http://127.0.0.1:54321` y el entorno de pruebas privado, establecer `E2E_PRIVATE_ENABLED=1` y ejecutar `npm run test:pwa` en local. Solo acepta los puertos 3100 y 3001 de 127.0.0.1. No apuntar esta suite a un dominio remoto. Las comprobaciones públicas alojadas se hacen sin crear identidades.
4. `npm run test:private -- tests/integration/files.spec.ts tests/integration/schedules.spec.ts` comprueba aislamiento, archivos privados y horarios. `npm run test:e2e`, `npm test`, `npm run test:db`, lint y tipos cubren regresiones complementarias.

Las pruebas PWA comprueban manifiestos, dimensiones de iconos, metadatos, caché pública acotada, recuperación offline, formularios, selección de cámara, redimensionado, persistencia real y pérdida deliberada de una respuesta de finalización después de guardarse en el servidor. La inyección de ese fallo pertenece exclusivamente al test. Los informes de cada suite tienen un directorio separado.

La revisión visual con Playwright CLI cubre 320, 390, 768 y 1440 píxeles, el menú, el foco y el acceso. El detector no encuentra incumplimientos obligatorios. Sus avisos de paleta y escala se corresponden con los valores ya empleados en los paneles privados; no se rediseña el producto para ajustarlo a un documento histórico de la landing.

## Comprobación física pendiente

La emulación y WebKit en Windows no verifican el sistema operativo de un iPhone. Antes del piloto, probar con un iPhone y un Android reales:

1. Instalar desde la guía, cerrar el navegador y abrir el icono. Comprobar icono, ventana independiente, idioma, áreas seguras y sesión.
2. Abrir una clase sintética, tomar una fotografía de un objeto sin personas y comprobar vista previa, orientación y persistencia tras recargar. Repetir desde la galería y cancelar el selector una vez.
3. Probar foto HEIC del dispositivo, giro horizontal y teclado. Si ese navegador no decodifica HEIC, debe aparecer la alternativa JPEG sin enviar el archivo.
4. Desconectar, intentar guardar, recuperar conexión y reintentar. Cerrar sesión y comprobar que no se recuperan datos privados desde la pantalla offline.

No hacen falta nuevas claves o servicios para esta función. La aplicación alojada sigue usando el entorno dev y sus restricciones. Instalarla no habilita avisos con la aplicación cerrada, Stripe live o biometría real.

## Referencias primarias

- [Next.js: Progressive Web Apps](https://nextjs.org/docs/app/guides/progressive-web-apps).
- [Apple: convertir un sitio en una app](https://support.apple.com/en-lamr/guide/iphone/iphea86e5236/ios).
- [WebKit: aplicaciones en la pantalla de inicio](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).
- [MDN: requisitos de instalación](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable).
- [MDN, diálogo de instalación de un solo uso](https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent/prompt).
- [Ciclo de vida del service worker](https://web.dev/articles/service-worker-lifecycle).
- [MDN: captura desde un selector de archivos](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/capture).
