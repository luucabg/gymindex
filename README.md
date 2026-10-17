# gymindex

**Estado:** web pública conservada y aplicación privada conectada a Supabase de desarrollo. Acceso, onboarding, alumnos, clases, asistencia y cobros manuales comprobados con sesiones reales. Invitaciones y correo de acceso operativos en gymindex.app. Stripe y reconocimiento real pendientes.
**Fecha:** 17 de octubre de 2026.
**Marca:** gymindex. **Dominio:** https://gymindex.app.

Consulta [HANDOFF_LATEST](docs/HANDOFF_LATEST.md) para el arranque privado, pruebas, recursos comprobados y bloqueos. El encargo vigente amplía expresamente el alcance a la aplicación real.

La versión `b3cb3e5` está publicada en gymindex.app, con las migraciones 1 a 44. Añade controles de caducidad, reintentos y retirada de autorizaciones a la cola facial, que sigue sin motor habilitado. Logos de equipo y sede, selector y navegación comprobados en el dominio público. El código Square V4 está publicado, pero sus cobros siguen habilitados únicamente en Sandbox local de España e Irlanda. Stripe se conserva para el SaaS y contratos existentes. Arranque, resultados y límites en [HANDOFF_LATEST](docs/HANDOFF_LATEST.md) y [SQUARE_V4_STATUS](docs/SQUARE_V4_STATUS.md).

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
| `npm run test:db` | Migraciones, permisos y transacciones en PostgreSQL/PGlite. |
| `npm run test:private` | Pruebas privadas en Supabase dev, en escritorio y móvil. Requiere `E2E_PRIVATE_ENABLED=1` y CLI autenticada para el fixture de administración. |
| `npm run test:e2e` | Recorridos de escritorio y móvil con Playwright. |

Las pruebas de navegador usan Google Chrome instalado. La configuración puede adaptarse al Chromium de Playwright en CI. El servidor de pruebas se inicia automáticamente si no existe uno local.

La página pública incluye ES/EN/PT, demos de alumnos y clases, revisión fotográfica simulada, calculadora de precios y preguntas frecuentes. Los cambios de las demos se pierden al recargar. El área privada utiliza Supabase y una prueba de siete días autorizada en servidor. No hay reconocimiento facial real habilitado.

Supabase dev tiene 44 migraciones y tablas públicas protegidas por RLS. Vercel sirve gymindex.app y R2 guarda archivos privados. Resend envía invitaciones y correos de acceso con logo en ES/EN/PT. La publicación y R2 fueron autorizados después del encargo inicial. El entorno sigue siendo staging con datos sintéticos y noindex. Stripe y el reconocimiento real continúan desactivados.

Diseño: `DESIGN.md`. Referencias: `docs/PUBLIC_SITE_DESIGN.md`. Evidencia y límites: `docs/PUBLIC_SITE_QA.md`. Activos: `docs/ASSETS.md`.

## Desarrollo sin contratar infraestructura

El punto de partida es local. Next.js puede ejecutarse en un servidor Node.js y
Supabase documenta desarrollo local con CLI y Docker [S3, S4]. El agente debe comprobar
si esas herramientas están instaladas antes de utilizarlas; no asumirlo.

Si no hay Docker, se podrá avanzar con una demo visual local explícita y dejar
la integración pendiente, o configurar un proyecto de desarrollo autorizado.
No instalar Docker ni crear cuentas externas silenciosamente.

Las opciones gratuitas no constituyen una autorización de uso comercial ni una
garantía de coste cero. Vercel Hobby se limita a uso personal no comercial, incluso
si un despliegue aún no cobra a clientes: su política contempla la finalidad de lucro
[S5]. No se desplegará este proyecto allí por defecto. Evaluar un plan permitido
cuando se decida publicar. En local no hace falta contratar Vercel.

## Convenciones

- Los requisitos declarados por el propietario aparecen como **confirmados**.
- Las elecciones añadidas en estos documentos son **propuestas iniciales**.
- Los servicios no configurados se muestran como **no configurados**.
- Los datos de demostración se identifican como **DEMO** y son sintéticos.
- Ninguna declaración de cumplimiento normativo se considera validada por estos textos.
- Fuentes y códigos `[S…]`: ver `docs/SOURCES.md`.
