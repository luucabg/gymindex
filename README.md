# gymindex

**Estado:** página pública local implementada; aplicación de gestión pendiente.
**Fecha:** 16 de octubre de 2026.
**Nombre:** provisional; dominio y marca no confirmados.

## Qué se va a construir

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

Requiere Node.js 24 y npm. Versiones fijadas en package-lock.json. No hacen falta cuentas ni variables de entorno para esta página.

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
| `npm test` | Pruebas de precios y traducciones. |
| `npm run test:e2e` | Recorridos de escritorio y móvil con Playwright. |

Las pruebas de navegador usan Google Chrome instalado. La configuración puede adaptarse al Chromium de Playwright en CI. El servidor de pruebas se inicia automáticamente si no existe uno local.

La entrega incluye página pública ES/EN/PT, demos de alumnos y clases, revisión fotográfica simulada, calculadora de precios y preguntas frecuentes. Anuncia una prueba de 7 días, pendiente de activar con el registro. Los cambios de las demos se pierden al recargar. No existe contratación, captura de contactos ni reconocimiento facial real.

El siguiente paso es revisar esta página con el propietario antes de construir el área privada. Vercel, Supabase y Cloudflare R2 siguen siendo el destino previsto, sin servicios conectados. La página está en `noindex` durante la revisión; antes de publicación habrá que confirmar dominio, marca, condiciones, metadatos e indexación.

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
