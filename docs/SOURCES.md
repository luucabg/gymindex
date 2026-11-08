# Referencias y procedencia

## Gestión de alumnos y sedes, 30/10/2026

- [Next.js, Form](https://nextjs.org/docs/app/api-reference/components/form): búsqueda mediante navegación cliente y mejora progresiva. Contraste con los tipos instalados de Next.js 16.4.2. Los filtros de Alumnos conservan el documento, el borrador y el orden.
- Context7, `/vercel/next.js`: `scroll={false}` y `router.push` para conservar la posición al ordenar.
- Context7, `/supabase/supabase`: funciones invocadoras sujetas a RLS, funciones de escritura con comprobación de ámbito, `search_path` vacío y permisos de ejecución explícitos. Contraste con Supabase JS 2.118.0 y las migraciones existentes.

## Firma remota y permiso previo, revisión del 20/10/2026

- [CEPD, directrices 3/2019, apartados 79 y 84 a 85](https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf): también las plantillas transitorias para identificar requieren base y excepción aplicables antes del análisis.
- [DPC, protección de datos de menores](https://www.dataprotection.ie/sites/default/files/uploads/2021-12/Fundamentals%20for%20a%20Child-Oriented%20Approach%20to%20Data%20Processing_FINAL_EN.pdf): comprobación efectiva de edad y autorización parental en su ámbito; no inferir representación de una dirección de correo.
- [Brasil, LGPD, artículos 8, 11 y 14](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) y [Georgia, ley de protección de datos, artículos 3, 7 y 9](https://www.matsne.gov.ge/en/document/view/5827307?publication=8): prueba del permiso y requisitos específicos. La firma simple no acredita por sí sola representación ni legitima cualquier uso biométrico.
- Context7, `/vercel/next.js`: rutas y cookies de servidor, atributos HttpOnly, Secure y SameSite. Contraste con el código local de Next.js 16.4.2.

Aplicación concreta, comprobaciones y límites en REMOTE_BIOMETRIC_CONSENT.md.

## Consentimiento y documento base, revisión del 20/10/2026

- [RGPD, texto oficial del BOE](https://www.boe.es/buscar/doc.php?id=DOUE-L-2016-80807): artículos 5, 7, 9, 13 y 82. El responsable debe demostrar el consentimiento, informar de su finalidad y mantener las demás obligaciones. Una cláusula genérica no elimina responsabilidades legales.
- [Directrices 05/2020 del EDPB](https://www.edpb.europa.eu/documents/guideline/guidelines-052020-on-consent-under-regulation-2016679_en), apartado 94: una declaración oral puede ser explícita, pero acreditar sus condiciones puede resultar difícil. No se afirma que toda autorización biométrica requiera necesariamente firma manuscrita. Gymindex conserva su recorrido de firma como evidencia y no convierte una declaración del administrador en una firma del alumno.
- Apartados 107, 110 y 111 de las mismas directrices: no hay duración única del consentimiento en el RGPD; depende de contexto, alcance y expectativas. Cambios importantes requieren consentimiento nuevo y se recomienda actualizar la información a intervalos adecuados. La prueba debe conservarse mientras dure el tratamiento y, después, solo el tiempo estrictamente necesario para obligaciones o reclamaciones. Vigencia y archivo del justificante son conceptos distintos.
- [Next.js, Link y prefetch](https://nextjs.org/docs/app/api-reference/components/link#prefetch), consultado también mediante Context7: false evita la precarga automática en App Router. Aplicado a los documentos firmados para que se soliciten al abrirlos, conservando navegación y aviso de espera.
- [Incidencia WebKit en Playwright 43120](https://github.com/microsoft/playwright/issues/43120): antecedente del aviso de acceso al cancelar solicitudes durante el reemplazo de un documento. No equivale a una corrección de Safari. Las pruebas mantienen la comprobación de errores sin filtros.

Los detalles predeterminados reutilizan los proveedores y criterios técnicos del código y del acuerdo de tratamiento vigente. No acreditan una revisión jurídica independiente de cada academia ni inventan destinos, ciclos de copias, autoridad alemana o datos del responsable. Los puntos no configurados se identifican como pendientes antes de activar el tratamiento.

Los requisitos específicos proceden de la conversación del propietario. Las opciones
de implementación y controles son propuestas de este paquete, no funciones vistas en
las aplicaciones anteriores. No se ha utilizado su código ni bases de datos.

Referencias técnicas oficiales consultadas el 16 de octubre de 2026. Consultar la
versión aplicable antes de implementar; condiciones y APIs pueden cambiar.

| Código | Fuente | Uso concreto en este paquete |
| --- | --- | --- |
| S1 | [OpenAI: AGENTS.md](https://developers.openai.com/codex/agent-configuration/agents-md) | Instrucciones por proyecto para Codex. |
| S2 | [Claude Code: memoria e importaciones](https://code.claude.com/docs/en/memory) | CLAUDE.md con importación de AGENTS.md. |
| S3 | [Next.js: despliegue](https://nextjs.org/docs/app/getting-started/deploying) | Opciones Node.js y Docker; no depender necesariamente de Vercel. |
| S4 | [Supabase: desarrollo local](https://supabase.com/docs/guides/local-development) | Entorno local mediante CLI y Docker. |
| S5 | [Vercel: Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines) | Hobby personal no comercial; no asumir que una preproducción comercial es válida. |
| S6 | [Supabase: Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) | RLS, roles y precauciones con credenciales privilegiadas. |
| S7 | [Cloudflare R2: presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/) | Acceso temporal firmado a objetos. |
| S8 | [Stripe: webhooks](https://docs.stripe.com/webhooks) | Firmas, duplicados, reintentos y orden de eventos. |
| S9 | [AWS: SearchFacesByImage](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_SearchFacesByImage.html) | Matching, cara más grande e imagen de entrada. |
| S10 | [RGPD: texto oficial en EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) | Referencia normativa general para revisión especializada; no dictamen de viabilidad. |

No hay comprobación de marca, dominio disponible, contratación de proveedor,
revisión de consentimiento, presupuesto de producción ni certificación de seguridad.
No se garantiza coste cero para llamadas reales o servicios por uso.

El bloque de normas de ingeniería adapta las necesidades del proyecto; no impone
como obligatoria la lista completa de requisitos enterprise comentada previamente.

## Referencias de la página pública, 16 de octubre de 2026

- Next.js App Router, instalación manual y rutas: https://nextjs.org/docs/app/getting-started/installation
- Next.js Image: https://nextjs.org/docs/app/api-reference/components/image
- Motion, useScroll y accesibilidad: https://motion.dev/docs/react-use-scroll y https://motion.dev/docs/react-accessibility
- Referencia visual pública de 21st.dev: https://cdn.21st.dev/bundled/1081.html?theme=light
- Aviso pendiente de herramientas de desarrollo: https://github.com/advisories/GHSA-vfj7-8cjw-p6xm


## Implementación privada, 16 de octubre de 2026

Consultas de documentación oficial mediante Context7, contrastadas con los tipos de las versiones instaladas:

- [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/nextjs): cookies y validación de identidad.
- [Supabase Auth](https://supabase.com/docs/guides/auth/debugging/error-codes): códigos de error de envío y protección frente a enumeración de usuarios.
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security): aislamiento y funciones.
- [Supabase CLI](https://supabase.com/docs/reference/cli/supabase-db-push): migraciones, vinculación y ensayo previo.
- [PGlite](https://pglite.dev/docs/): PostgreSQL embebido para pruebas locales; no sustituye Auth.
- [Stripe controller properties](https://docs.stripe.com/connect/migrate-to-controller-properties): Accounts v1, Dashboard y responsabilidades.
- [Stripe Invoice Payments](https://docs.stripe.com/api/invoice-payment/retrieve): pagos asociados a facturas en la API actual.
- [Stripe Node](https://github.com/stripe/stripe-node): SDK 23.0.0, firma y opciones por petición. Los tipos instalados usan `allowed_payment_method_types` en Checkout y `accounts.retrieve(null)`.
- [Resend](https://resend.com/docs/api-reference/emails/send-email): API de envío y clave de idempotencia.
- [Next.js headers](https://nextjs.org/docs/app/api-reference/config/next-config-js/headers): cabeceras de seguridad.
- [Next.js not-found](https://nextjs.org/docs/app/api-reference/file-conventions/not-found): respuesta 200 cuando la transmisión ya ha empezado, pantalla de error y etiqueta noindex. Consultado mediante Context7 el 16 de octubre de 2026.
- [Next.js useParams](https://nextjs.org/docs/app/api-reference/functions/use-params): idioma del segmento activo en la pantalla de acceso no disponible.
- [Supabase TOTP](https://supabase.com/docs/guides/auth/auth-mfa/totp): inscripción, desafío y verificación del segundo factor. Consultado mediante Context7 el 16 de octubre de 2026.

Estas referencias describen APIs. No prueban una conexión realizada ni autorizan costes, datos reales o despliegue.

## 08/11/2026. Precio individual y renovación Square

- https://developer.squareup.com/docs/subscriptions-api/swap-plan-variations . SwapPlan programa la variación para la siguiente renovación.
- https://developer.squareup.com/docs/subscriptions-api/plans-and-variations . Fases STATIC finitas y fase final indefinida.
- https://developer.squareup.com/reference/square/subscriptions-api/RetrieveSubscription . Lectura de acciones para recuperar una respuesta perdida.
- https://developer.squareup.com/docs/subscriptions-api/actions-events . Acción propia y retirada antes de su efecto.

La documentación y la aceptación de Sandbox no sustituyen observar una factura de la renovación futura. La API del proyecto conserva Square-Version 2026-09-16.

- https://react.dev/learn/manipulating-the-dom-with-refs . Consultado el 08/11/2026 para enfocar un nodo después de que React actualice el DOM.

## Portada y entrada pública, 08/11/2026

NN/g: https://www.nngroup.com/articles/homepage-design-principles/, https://www.nngroup.com/articles/recognition-and-recall/ y https://www.nngroup.com/articles/progressive-disclosure/. Guían claridad y reconocimiento; no acreditan resultados comerciales de Gymindex.

Next.js, documentación oficial consultada: https://nextjs.org/docs/app/api-reference/components/link y https://nextjs.org/docs/app/api-reference/functions/generate-metadata. Context7 no está disponible en esta sesión. Las precargas de cuenta se desactivan y los metadatos de portada se limitan al entorno principal.

Arc: catálogo https://uiarc.dev/r/catalog.json y https://uiarc.dev/components/accordion/markdown, como alternativa pública al MCP no expuesto. Consulta real de 21st y visita de Gymdesk en PUBLIC_SITE_DESIGN. Sin compra ni recuperación de código.
