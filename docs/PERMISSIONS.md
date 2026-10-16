# Permisos de la aplicación privada

Decisión de desarrollo del 16 de octubre de 2026. Las asignaciones vigentes de la base de datos son la autoridad. Una preferencia de navegador, slug, metadato de usuario o paso de onboarding no concede acceso.

| Acción | owner | admin | manager | instructor | platform_admin |
| --- | --- | --- | --- | --- | --- |
| Consultar alumnos y clases | Todas las sedes | Todas las sedes | Sedes asignadas | Datos operativos de sedes asignadas | Sin acceso global |
| Crear o editar alumnos | Sí | Sí | Sedes asignadas | No | Sin acceso global |
| Clases y asistencia | Sí | Sí | Sedes asignadas | Sedes asignadas | Sin acceso global |
| Cobros, inventario e informes | Sí | Sí | Sedes asignadas | No | Sin acceso global |
| Sedes y configuración | Sí | Sí | No | No | Sin acceso global |
| Invitar y revocar personal | Sí | Roles inferiores | No | No | Solo propietario de piloto |
| Contratación del SaaS | Sí | No | No | No | Estado comercial, sin suplantación |
| Plataforma | No | No | No | No | MFA y asignación administrativa explícita |

No se permite asignar owner mediante una invitación ordinaria. La transferencia de propiedad queda fuera de esta entrega. Un admin no puede modificar owners ni otros admins. Los roles limitados necesitan asignaciones de sede explícitas.

La prueba dura siete días desde la creación atómica de la organización. Solo se concede una creación de prueba por identidad. La expiración conserva lectura, configuración y contratación; bloquea nuevas operaciones de negocio. La habilitación comercial se consulta en base de datos.

Las tablas expuestas tienen RLS y permisos explícitos. Las operaciones que requieren varias escrituras se realizan mediante funciones SQL con identidad verificada, comprobación de rol, alcance y estado comercial, search_path fijo y ejecución restringida. No se utiliza una clave privilegiada para peticiones ordinarias.

Las claves compuestas impiden referencias entre organizaciones. Los registros de auditoría no admiten modificaciones del cliente. Las invitaciones guardan un hash, caducan, comprueban el correo verificado y se consumen de forma atómica.
