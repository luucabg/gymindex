# Plan de desarrollo

El 16 de octubre de 2026 el propietario priorizó la página pública antes del área privada. La fase 0 queda parcial; las fases siguientes no se han iniciado.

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
- [ ] Decisión del propietario sobre la siguiente entrega.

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
