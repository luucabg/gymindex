# Estado de implementación V2

La aplicación privada utiliza Next.js, Supabase Auth SSR y PostgreSQL con RLS. El código operativo está en `src/modules`, `src/components/private`, `src/lib` y once migraciones de `supabase/migrations`. `PRIVATE_APP_DECISIONS.md` describe el aislamiento, los trabajos, el almacenamiento, Connect v1 y los límites actuales. `HANDOFF_LATEST.md` distingue lo ejecutado de las integraciones pendientes.

Los adaptadores de R2, Resend y Stripe están escritos, pero no se han verificado contra sus servicios. Auth alojado tampoco se ha conectado a la aplicación. No hay motor facial real ni despliegue. La arquitectura inicial se conserva a continuación como contexto; no acredita implementación de sus propuestas.

# Arquitectura inicial propuesta

Esta es una propuesta de implementación, no infraestructura ya existente.
Los requisitos funcionales se encuentran en PRODUCT_SPEC.md. Referencias: SOURCES.md.

## 1. Stack y alcance

- Next.js y TypeScript estricto para interfaz web y backend de aplicación.
- PostgreSQL y Supabase Auth; Supabase local o un proyecto de desarrollo autorizado.
- Cloudflare R2 para objetos privados en fases con integración real.
- Stripe como candidato de pagos, primero en sandbox/test.
- Amazon Rekognition como candidato facial, tras prueba de viabilidad y revisión.
- Trabajos persistentes para procesamiento de fotos y reintentos.

No fijar números de versión por memoria: verificar versiones estables compatibles,
instalarlas y registrar las elegidas en PROJECT_STATUS.md y el lockfile. Propuesta
inicial: npm como único gestor, Tailwind CSS para estilos y librería accesible de
componentes solo si aporta utilidad. No instalar dos frameworks para el mismo trabajo.

## 2. Local primero; despliegue después

No se necesita una VPS ni Vercel para arrancar en localhost. Next.js puede ejecutarse
con Node.js o Docker [S3]. Supabase local necesita su entorno de CLI y Docker [S4].
Comprobar requisitos y permisos antes de instalar o iniciar esos componentes.

Primera fase: demo aislada con fixtures sintéticos. Segunda: persistencia y permisos
reales en desarrollo. Ningún fallback debe convertir un fallo del backend en un
éxito ficticio. Los mocks se seleccionan explícitamente y no acceden a producción.

Vercel es una opción posterior, no una obligación. Hobby no debe asumirse apto para
este SaaS comercial, ni solo por estar en desarrollo [S5]. No contratar ahora.
Mantener despliegue estándar Node.js y preparar Docker antes del piloto operativo.
No adoptar servicios exclusivos del hosting para tareas de negocio sin justificación.

## 3. Estructura propuesta al añadir código

```text
src/
  app/                       # Rutas, layouts y endpoints de Next.js
  components/                # Componentes compartidos
  modules/
    organizations/
    members/
    classes/
    attendance/
    billing/
    inventory/
    recognition/
  lib/
    auth/                    # Identidad y autorización
    db/                      # Acceso a datos
    storage/                 # Adaptadores local/R2
    payments/                # Adaptadores test/Stripe
    recognition/             # Contrato del proveedor facial
    jobs/                    # Trabajos, reintentos y estados
    validation/
  locales/                   # es-ES e inglés
supabase/
  migrations/
  seed.sql                   # Solo datos sintéticos
tests/                       # Pruebas por tipo y módulo
```

La estructura es orientativa: adaptarla a las rutas realmente implementadas.
No generar carpetas vacías o abstracciones para decenas de futuros proveedores.

## 4. Identidad, autorización y límites de datos

- Identidad de usuario autenticado mediante Supabase Auth, sin passwords propios.
- `organization_memberships`: acceso de un usuario a una organización y rol.
- Alcance de sede en asignaciones separadas o un modelo explícito equivalente.
- Cada tabla de negocio incluye `organization_id`; añadir `location_id` cuando aplica.
- Toda relación debe impedir combinar filas de organizaciones distintas, por ejemplo
  con claves foráneas compuestas sobre `(organization_id, id)` y restricciones únicas.
- Autorizar cada acción en servidor, no solo renderizar u ocultar un botón.
- Habilitar RLS y probar acceso con identidades reales de diferentes organizaciones.
  Las credenciales privilegiadas pueden eludir RLS: solo en tareas administrativas
  acotadas, nunca como sustituto de autorización [S6].
- Las políticas RLS de Postgres no protegen R2 ni las llamadas al proveedor facial.
  Cada servicio, job, URL firmada y exportación aplica el mismo límite de organización.
- No reutilizar automáticamente una referencia biométrica entre clientes independientes.

Los miembros/alumnos son registros de negocio distintos de los usuarios de acceso.
No exigir que todos los alumnos tengan email individual ni cuenta de Auth.

## 5. Modelo conceptual mínimo

No implementar todas las tablas en fase 0. Diseñar el mapa completo y crear cada
migración cuando corresponda a la fase, preservando las relaciones necesarias.

| Área | Entidades propuestas |
| --- | --- |
| Tenancy | organizations, locations, organization_memberships, staff_location_scopes |
| Personas | members, payers, member_payers; tutores cuando proceda |
| Clases | disciplines, class_templates, class_sessions, attendance_records |
| Cuotas | membership_plans, member_subscriptions, dues o invoices, payment_allocations |
| Dinero | payments, refunds, provider_connections, payment_events |
| Inventario | products, product_variants, stock_movements, sales, sale_items |
| Biometría | consent_records, face_references, recognition_jobs, recognition_candidates |
| Operación | stored_objects, audit_events; background_jobs cuando sea necesario |

Restricciones críticas:
- Asistencia única por `(organization_id, class_session_id, member_id)`.
- Deduplificación de eventos por proveedor, cuenta conectada y event ID.
- Pagos referenciados al titular del cobro y moneda correctos.
- SKU/variante y movimientos de stock consistentes por sede.
- Búsquedas e índices por organización, sede, estado y fecha según consultas reales.

## 6. Dinero, fechas y concurrencia

Para importes EUR, usar unidades menores enteras (céntimos), moneda ISO y validación
de límites. Usar decimal de precisión fija para tasas/cálculos que lo requieran;
definir redondeo. No usar float binario para cálculos monetarios de negocio.

Guardar instantes en `timestamptz`; las clases recurrentes necesitan además hora
local, días y zona IANA. Semillas: `Europe/Madrid` para Mislata y `Europe/Dublin` para
Cork. No sustituir esas zonas por offsets fijos ni sumar 24 h a ciegas en recurrencias.

Cambios de stock, pagos manuales y asignaciones necesitan transacciones y controles
de concurrencia. Una comprobación en la interfaz no sustituye una restricción de BD.

## 7. Pagos

Empezar con integración de prueba y formularios del proveedor. El backend obtiene
identidad y pertenencia a organización, calcula el importe autorizado y crea la
operación idempotente. No confiar en el importe ni el tenant enviados por el navegador.

El endpoint de eventos verifica la firma con el cuerpo original, persiste el evento
y lo procesa de forma recuperable. Contemplar duplicados, fallos y distinto orden
[S8]. Devolver éxito al webhook solo tras aceptación durable o procesamiento correcto;
no perder el evento porque terminó una petición HTTP.

El retorno del checkout no demuestra un pago. Consultar/conciliar el estado válido
del proveedor. No marcar pagado por un parámetro de URL. Una devolución es una nueva
operación con permiso, motivo y trazabilidad.

Antes de cobros reales: decidir cuentas y titularidad por entidad. Stripe Connect
se evalúa para varios gimnasios; no asumir un único Stripe para todos los clientes.

## 8. Fotos, objetos privados y trabajos

El servidor autoriza una carga y reserva una clave de objeto aleatoria, con contexto
de organización y uso. Puede emitir una URL firmada breve de R2 [S7]. No guardar
URLs firmadas como identificadores persistentes ni exponer buckets públicos.

Validar formato real, tamaño, dimensiones y contenido tras la carga. No confiar
solo en extensión o MIME del navegador. Limitar recursos de decodificación y cuota
de cargas. Un objeto no validado no entra al reconocimiento; limpiar huérfanos.

El navegador consulta el estado del trabajo. El proceso facial no depende de un
`setTimeout` ni de una promesa sin esperar dentro de una función que puede terminar.
Definir estados `queued`, `processing`, `needs_review`, `completed`, `failed`,
`cancelled`, reclamación atómica, intentos máximos y registro de fallos recuperables.
En local se puede ejecutar un worker manual. El mecanismo alojado se elige después.

Revalidar autorización y consentimiento al ejecutar el job, no solo al crearlo.
Si se revoca mientras está en cola, no procesarlo y retirar referencias según política.

## 9. Adaptador facial

Separar inscripción de referencias, detección, búsqueda y eliminación. Guardar
identificadores de proveedor vinculados a alumno y organización, sin nombres en
identificadores externos cuando no sea necesario.

`SearchFacesByImage` utiliza la cara más grande de la imagen; una foto grupal requiere
un flujo para detectar y buscar cada rostro [S9]. R2 no es un bucket de Amazon S3:
el adaptador debe enviar bytes aceptados por la API o usar una transferencia explícita
al almacenamiento admitido, respetando sus límites. No pasar una URL R2 arbitraria
como si fuese un objeto S3 de AWS.

Primero fixture de desarrollo claramente simulado; después experimento real separado
con muestras autorizadas. No llamar «reconocimiento» a detección de rostros sin matching.
Comparar con una lista de referencia independiente y documentar falsos positivos.

## 10. Operación y evolución

Cada entorno tiene credenciales y datos distintos. Secretos solo en servidor,
configuración tipada y fallo explícito cuando falta una integración habilitada.
Variables `NEXT_PUBLIC_*` solo para valores intencionalmente públicos.

Antes del piloto: backups fuera del entorno principal, restauración ensayada,
registro de errores sin secretos, alertas, recuperación de jobs y exportación.
Definir objetivos de recuperación y coste con el propietario; no inventar un SLA.

Una futura migración puede mover solo Next.js o el worker. Mover Supabase completo
incluye autenticación, claves y servicios, no solo las tablas de PostgreSQL.
Portabilidad es una propiedad a comprobar, no una promesa de migración instantánea.
