# Etapa B: importación y modelo de alumnos

Primera entrega implementada: importación CSV de fichas de alumnos, revisión paginada, validación por fila y confirmación antes de guardar. Acceso desde Alumnos, Importar CSV. Reutiliza los permisos y el alta existentes. No envía invitaciones ni crea contratos, cuotas o pagos. Los avisos económicos habituales del responsable siguen activos.

Formato definido y probado con CSV sintético: ID externo, nombre y disciplina; grado y activo opcionales. Plantillas ES/EN/PT, UTF-8, coma o punto y coma, hasta 250 filas y 128 KB. Nombre de lista y sede definen la procedencia. La migración 54 conserva el ID externo, huella y lote sin guardar el CSV. Repetir una fila idéntica no modifica la ficha, incluso si luego se editó manualmente; un cambio de contenido con el mismo ID requiere revisar la ficha. Los nombres coincidentes exigen confirmación expresa y nunca se fusionan. Las filas incorrectas pueden corregirse sin repetir las ya aceptadas.

Siguiente entrega pendiente: saldo anterior y cobertura pagada, con fecha, período, moneda y procedencia separados. El importador actual rechaza columnas de dinero para evitar descartar esos datos silenciosamente. No convertir saldo importado en cobro de tarjeta. Antes de esa ampliación, validar un ejemplo sintético del sistema que realmente se vaya a sustituir.

El modelo actual contiene un alumno por sede y disciplina. Antes de permitir varias, separar persona de inscripciones mediante una migración compatible y mapa de identificadores. Revisar todos los ámbitos RLS, asistencia, graduación, contratos, consentimientos y archivos. No fusionar automáticamente alumnos parecidos ni ampliar acceso por compartir pagador.

Los contactos y tutores reutilizables deben conservar relación y autoridad por alumno. Un padre puede pagar dos contratos independientes; usar el mismo correo no puede enlazar automáticamente identidades ni dar acceso administrativo. La ficha de recepción debe señalar el caso concreto y ofrecer revisión o excepción auditada, conservando la deuda.

Criterios de salida: B01 a B06 de ACEPTACION_PILOTO_V5, comparación antes/después, repetición idempotente y un único sistema de renovación por contrato durante cualquier migración de proveedor. Esta primera entrega de B cubre fichas e idempotencia de B01. B02 a B06 y los contactos/tutores reutilizables siguen pendientes; no se cambia la cardinalidad del alumno.
