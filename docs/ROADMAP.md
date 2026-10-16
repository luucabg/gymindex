# Roadmap vigente V2

Actualizado: 16 de octubre de 2026. Esta tabla sustituye el alcance anterior limitado a la landing. El desglose inicial se conserva debajo como referencia; sus fases no se consideran completadas por tener pantallas o pruebas aisladas.

| Hito | Estado comprobado | Salida pendiente |
| --- | --- | --- |
| 0. GitHub | Repositorio privado creado, identidad verificada y aplicación subida a main en 93d3a21. Exclusiones y diff revisados. | Sin bloqueo en este paso. Evidencias en HANDOFF. |
| A. Acceso y academia | Supabase conectado y migrado. Registro humano confirmado; onboarding reanudable, alumnos, clases, asistencia y permisos probados con sesiones reales en móvil y escritorio. MFA humano completado. MFA sintético, creación de piloto, invitaciones y recuperación con token real comprobados. Formulario con error recuperable, baja/reactivación, clase cancelada, prueba vencida y paginación verificados. | Probar entrega del correo de recuperación y completar SMTP. |
| B. Archivos y correo | Carga privada local por interfaz, recarga, aislamiento, rechazo de sustitución y contenido inválido comprobados. Adaptador R2 y outbox con reintentos preparados. | R2 requiere facturación no autorizada. Resend, SMTP y entrega pendientes de credencial y comprobación. |
| C. Cobros | Cuota, pago manual, devolución parcial y exportación CSV comprobados mediante la interfaz y Supabase. Código de Stripe sandbox, Connect, checkout, portal y eventos. | Cuenta independiente, claves y dos academias conectadas de prueba. Sin operaciones Stripe ejecutadas. |
| D. Reconocimiento | Cola, permisos, revisión y asistencia probados con coincidencias sintéticas. | Motor real, referencias, consentimiento y evaluación técnica. Desactivado. |
| Inventario e informes | Reserva, pago, entrega, retorno, reembolso, cancelación y traslado comprobados por interfaz y Supabase. Solicitudes concurrentes de última unidad y reembolso acotadas. CSV respeta la sede asignada. Informes y exportación rechazan fechas imposibles y usan el periodo local de la organización. | Caducidad automática de reservas y carga sostenida. |
| Vercel | Cuenta y plan identificados. Compilación local preparada. | Autorización de publicación y plan adecuado. Sin despliegue. |
| Revisión final | Lint, tipos, compilación, 12 pruebas unitarias, 10 de base de datos, 20 públicas y 22 privadas. Aislamiento y sesión revocada comprobados en Supabase. | Proveedores restantes, entrega de recuperación por correo y copias. |

No se marcan A, B, C o D como terminados. Los bloqueos, pasos concretos y resultados están en `HANDOFF_LATEST.md` y `PROJECT_STATUS.md`.

El alta del autenticador ya fija el emisor `gymindex`. La corrección conserva los factores existentes y evita que las nuevas entradas usen la dirección de desarrollo como nombre.

## Desglose inicial conservado

# Plan de desarrollo

La planificación inicial priorizaba la página pública. Su estado histórico se conserva aquí; la tabla V2 anterior describe el alcance y avance actuales.

## Entrega previa: página pública

- [x] Página pública ES/EN/PT con diseño y animaciones, inspirada en las referencias aportadas.
- [x] Explorar referencias públicas de 21st.dev sin operaciones de pago.
- [x] Demos sintéticas, explicación por disciplinas y calculadora de precios. La propuesta comercial pendiente se documenta internamente.
- [x] Navegación móvil, teclado, movimiento reducido y comprobación de contraste.
- [x] Ejecutar lint, tipos, pruebas de cálculo y recorridos, build e inspección con Playwright.
- [x] Documentar diseño, activos, resultados y limitaciones.
- [x] Aplicar la revisión del propietario: asistencia facial destacada, grados, cuotas y renovaciones, más disciplinas, un solo panel estable y animaciones de titular y precios.
- [x] Incorporar fotografía aportada, animación de captura y escaneo, cuotas de ejemplo y ahorro anual destacado; retirar el control del titular.
- [x] Recortar texto redundante, anunciar 7 días gratis, ajustar titular y velocidad de precios, traducir a portugués y corregir el salto al cambiar idioma. Marca en minúsculas.
- [x] El propietario amplía el alcance a la aplicación privada mediante los documentos V2.

## Fase 0 · base del proyecto y demo local

Objetivo: arrancar una aplicación navegable que represente este producto, conservando
la documentación y sin activar servicios reales.

- [x] Inspeccionar carpeta, herramientas, versiones y permisos disponibles.
- [x] Elegir versiones estables compatibles y anotarlas con lockfile.
- [x] Crear Next.js/TypeScript; package name `gymindex-app`.
- [x] No borrar documentos ni renombrar la carpeta del usuario. Si el generador
      necesita un directorio vacío, usar uno temporal y trasladar solo lo necesario.
- [ ] Separar componentes, módulos, datos de demo y adaptadores.
- [ ] Crear shell, selector de sede, resumen, alumnos y clases con datos sintéticos.
- [ ] Datos DEMO de Barão Mislata/Cork y otra organización independiente ficticia.
- [x] Preparar estructura de traducciones es-ES/en y revisar móvil.
- [ ] Diseñar esquema inicial: organización, sede, acceso de personal, alumno,
      disciplina, sesión y asistencia. Crear primeras migraciones/RLS.
- [ ] Ejecutar migraciones localmente si hay entorno; si no, indicar no verificadas.
- [x] Preparar y ejecutar lint, typecheck, tests básicos y build según entorno.
- [x] Documentar arranque, resultados, bloqueos y siguiente paso.

Salida: demo local identificada y base técnica verificable, no autenticación ni
cobros reales fingidos. No afirmar aislamiento real de BD solo por filtrar fixtures.
Si faltan requisitos del entorno, marcar fase parcialmente completada.

## Fase 1 · usuarios, organizaciones y persistencia

- [ ] Supabase local o proyecto de desarrollo autorizado, migraciones y semillas.
- [ ] Login, logout, recuperación y autorización mínima real.
- [ ] CRUD de alumnos, sedes y disciplinas, clases/sesiones y asistencia manual.
- [ ] Tests RLS y servidor con dos organizaciones y roles de distinta sede.
- [ ] Validar persistencia tras recargar, paginación y restricciones de integridad.

Salida: circuito real crear alumno → clase → asistencia, sin fugas entre organizaciones.

## Fase 2 · prueba facial temprana

Empezar cuando exista el mínimo de alumno/sesión/organización; no esperar a terminar
facturación e inventario para descubrir que las fotografías no sirven.

- [ ] Diseñar interfaz de proveedor y un mock explícito para desarrollo.
- [ ] Flujo foto → job → candidatos → revisión → asistencia sin duplicados.
- [ ] Preparar experimento reproducible con etiquetas de referencia, sin fotos reales
      en repositorio. Separar imágenes de alta de las usadas para evaluar.
- [ ] Verificar límites de la API y formato de fotos, costes y métricas que se medirán.
- [ ] Solo con autorización de tratamiento y servicio: ejecutar prueba real.
- [ ] Documentar falsos positivos, desconocidos, fallos, latencia y coste observado.
- [ ] Decidir con el propietario calidad aceptable y condiciones de uso.

Salida: evidencia real si el experimento ha sido autorizado. Sin ella, módulo y
plan de prueba preparados, pero viabilidad operativa no validada. El resto del
producto puede continuar sin activar la biometría.

## Fase 3 · cuotas y cobros

- [ ] Planes simples, contrataciones, obligaciones, pagos y asignaciones.
- [ ] Efectivo/transferencia auditados.
- [ ] Stripe test, checkout, firma de webhooks, deduplicación y conciliación.
- [ ] Pagos fallidos, parciales y devoluciones, con pruebas.
- [ ] Confirmar titularidad Mislata/Cork y modelo de cuentas antes de modo real.
- [ ] Separar facturación del gimnasio y suscripción del SaaS.

Salida: circuito financiero probado con dinero simulado. No activación comercial automática.

## Fase 4 · material, ventas e informes

- [ ] Productos, tallas/variantes, stock por sede y movimientos.
- [ ] Ventas, reservas/entregas, pagos y devoluciones coherentes.
- [ ] Tests de concurrencia y traslados sin pérdida de unidades.
- [ ] Dashboard calculado, filtros y exportación CSV segura.

Salida: inventario e importes conciliables con operaciones registradas.

## Fase 5 · piloto operativo controlado

- [ ] Revisar aplicaciones anteriores y exportaciones con permisos, sin cambios reales.
- [ ] Ensayar importación con validación de conteos, saldos y duplicados.
- [ ] Definir hosting permitido, presupuesto, regiones, proveedores y secretos.
- [ ] Revisar contratos, tratamiento de datos, roles y requisitos fiscales aplicables.
- [ ] Restaurar una copia en entorno aislado y comprobar datos/objetos.
- [ ] Ejecutar pruebas críticas, revisión de seguridad, accesibilidad y carga razonable.
- [ ] Activar alertas y documentar incidencias, responsable y reversión.
- [ ] Con autorización, activar cobros reales por entidad y alcance acordado.
- [ ] Activar biometría solo donde sus condiciones y prueba sean satisfactorias.

Salida: piloto acordado con Felipe. No sustituir el sistema anterior sin conciliación
y plan de regreso. No declarar «listo para producción» por completar solo la interfaz.

## Fase 6 · segundo cliente y comercialización

Validar configuración sin cambiar código específico de cada academia. Añadir alta
segura de organizaciones, facturación del SaaS y operaciones de soporte mínimas.
QR, portal del alumno y funciones comerciales se priorizarán con uso real.
No prometer miles de clientes o SLA sin medir recursos y operaciones.
