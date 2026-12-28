# gymindex

La preparación de [Stripe Connect para academias](docs/STRIPE_CONNECT.md) añade cobros directos en euros con autorización independiente. La integración externa está pendiente de completar el alta de Connect en Sandbox. Las cuotas reales siguen desactivadas.

Web pública y aplicación privada publicadas en gymindex.app, con ES/EN/PT y PWA. La entrega V5 incluye operación, control e importación inicial de fichas de alumnos. Stripe SaaS y Square deportivo tienen pruebas externas en staging.gymindex.app, separado de la web principal. España e Irlanda, conciliación automática y correo transaccional tienen evidencia alojada. La contratación SaaS con Stripe real está habilitada en gymindex.app; el titular ha completado una suscripción bonificada al 100 %, sin tarjeta ni cargo. Esto no acredita un cobro bancario. Las cuotas de alumnos reales y la biometría permanecen desactivadas.

La preparación del piloto por recorrido y entorno está en [RELEASE_READINESS](docs/RELEASE_READINESS.md), su fuente única vigente. [PROJECT_STATUS](docs/PROJECT_STATUS.md) y [HANDOFF_LATEST](docs/HANDOFF_LATEST.md) conservan la cronología. Pruebas y validación humana en [RELEASE_ACCEPTANCE](docs/RELEASE_ACCEPTANCE.md). Procedimientos de operación y recuperación en [OPERATIONS_V5](docs/OPERATIONS_V5.md).

## Producto

Un SaaS de gestión para gimnasios, academias de artes marciales y centros deportivos:
alumnos, cuotas y cobros, clases, asistencias, reconocimiento facial por foto de grupo,
inventario y ventas. Varias empresas independientes podrán usarlo; cada una tendrá
sus datos y permisos. Una organización podrá gestionar varias sedes.

El primer caso de uso son las sedes de Barão en Mislata y Cork, gestionadas por
Felipe según el contexto aportado por el propietario del proyecto. El producto no
será exclusivo de Barão ni de BJJ.

## Qué contiene este paquete

| Archivo | Función |
| --- | --- |
| `AGENTS.md` | Instrucciones breves para el agente y mapa de documentación. |
| `CLAUDE.md` | Importa las mismas instrucciones para Claude Code. |
| `docs/PRODUCT_SPEC.md` | Qué hace la aplicación y qué queda fuera de la primera versión. |
| `docs/ARCHITECTURE.md` | Stack propuesto, aislamiento, datos e integraciones. |
| `docs/ENGINEERING_RULES.md` | Seguridad, pagos, privacidad, pruebas y fiabilidad. |
| `docs/UX_GUIDELINES.md` | Pantallas, navegación y experiencia de uso. |
| `docs/ROADMAP.md` | Desarrollo por fases y condiciones de salida. |
| `docs/ACCEPTANCE_CRITERIA.md` | Escenarios comprobables para aceptar cada módulo. |
| `docs/PROJECT_STATUS.md` | Estado real, decisiones, incertidumbres y siguiente paso. |
| `docs/SOURCES.md` | Referencias técnicas oficiales; no sustituye requisitos. |
| `PROMPT_INICIAL.txt` | Primer mensaje listo para pegar al agente. |
| `.env.example` | Nombres de configuración previstos, sin credenciales. |
| `.gitignore` | Exclusión inicial de secretos y artefactos locales. |

## Arranque local

Requiere Node.js 24 y npm. Versiones fijadas en package-lock.json. La web pública funciona sin cuentas ni variables de entorno. Para el área privada, seguir `docs/HANDOFF_LATEST.md`.

```powershell
npm ci
npm run dev
```

Abrir http://127.0.0.1:3000/es, http://127.0.0.1:3000/en o http://127.0.0.1:3000/pt. La raíz redirige a español.

| Comando | Función |
| --- | --- |
| `npm run dev` | Servidor local de desarrollo. |
| `npm run build` | Compilación de producción. |
| `npm start` | Servidor de la compilación. |
| `npm run lint` | Revisión estática. |
| `npm run typecheck` | Generación de tipos de rutas y comprobación TypeScript. |
| `npm test` | Precios, traducciones, redirecciones, dinero, correo, archivos y firmas. |
| `node scripts/check-stripe-readiness.mjs --sandbox` | Auditoría de solo lectura de la configuración Stripe de staging. No acredita pagos reales. |
| `node scripts/check-mail-domain.mjs cloudflare` | Comprueba DMARC, SPF, selector DKIM y MX de gymindex. No demuestra entrega de correo. |
| `npm run test:db` | Migraciones, permisos y transacciones en PostgreSQL/PGlite. |
| `npm run test:private` | Pruebas privadas en Supabase local, en escritorio y móvil. Requiere Docker, `E2E_PRIVATE_ENABLED=1` y credenciales del entorno local. Rechaza proyectos alojados. |
| `npm run test:release` | Compila y prueba recorridos críticos con Auth local, Chrome y WebKit móvil de 320 px. Sin peticiones a pasarelas externas. |
| `npm run test:e2e` | Recorridos de escritorio y móvil con Playwright. |
| `node node_modules/@playwright/test/cli.js test --config playwright.public.config.ts` | Portada, demo, precios y accesos en Chrome y WebKit. Solo lectura y ejemplos locales, sin enviar formularios. |

Las pruebas de navegador usan Google Chrome instalado. La configuración puede adaptarse al Chromium de Playwright en CI. El servidor de pruebas se inicia automáticamente si no existe uno local.

Para los recorridos críticos privados, arrancar Supabase local y guardar `supabase status -o env` en `.local/supabase.env`. Ejecutar `npm run test:release` con el puerto 3001 libre. El lanzador carga exclusivamente ese Supabase y desactiva pagos externos. Las pruebas de pasarelas necesitan sus configuraciones Sandbox separadas, descritas en RELEASE_ACCEPTANCE. No usar credenciales alojadas para las fixtures.

La página pública incluye ES/EN/PT, demos de alumnos y clases, revisión fotográfica simulada, calculadora de precios y preguntas frecuentes. Los cambios de las demos se pierden al recargar. El área privada utiliza Supabase y una prueba de siete días autorizada en servidor. No hay reconocimiento facial real habilitado.

Las migraciones y la publicación vigente se registran en PROJECT_STATUS.md. Las tablas privadas están protegidas por RLS. Vercel sirve gymindex.app y R2 guarda archivos privados. Resend envía invitaciones y correos de acceso con logo en ES/EN/PT. La publicación y R2 fueron autorizados después del encargo inicial. El entorno separado staging.gymindex.app usa su propia base, datos sintéticos, noindex y altas públicas cerradas. Sus pagos Sandbox y correo limitado están habilitados. La contratación SaaS de gymindex.app está habilitada. Los cobros reales de alumnos y el reconocimiento facial continúan desactivados.

Diseño: `DESIGN.md`. Referencias: `docs/PUBLIC_SITE_DESIGN.md`. Evidencia y límites: `docs/PUBLIC_SITE_QA.md`. Activos: `docs/ASSETS.md`.

## Desarrollo sin contratar infraestructura

El punto de partida es local. Next.js puede ejecutarse en un servidor Node.js y
Supabase documenta desarrollo local con CLI y Docker [S3, S4]. El agente debe comprobar
si esas herramientas están instaladas antes de utilizarlas; no asumirlo.

Sin Docker se pueden ejecutar las pruebas unitarias y de PostgreSQL/PGlite;
eso no sustituye los recorridos con Supabase Auth. No instalar Docker ni crear
cuentas externas silenciosamente. Los recursos alojados existentes y sus límites
están documentados en PROJECT_STATUS.md y OPERATIONS_V5.md. No contratar servicios
ni ampliar costes sin autorización.

## Convenciones

- Los requisitos declarados por el propietario aparecen como **confirmados**.
- Las elecciones añadidas en estos documentos son **propuestas iniciales**.
- Los servicios no configurados se muestran como **no configurados**.
- Los datos de demostración se identifican como **DEMO** y son sintéticos.
- Ninguna declaración de cumplimiento normativo se considera validada por estos textos.
- Fuentes y códigos `[S…]`: ver `docs/SOURCES.md`.
