# Etapa B: importación y modelo de alumnos

Actualización 04/11/2026: también hay registro individual de situación inicial desde la ficha, antes de asignar cuota. Procedencia, período pagado y confirmación de cese de renovación. Sin pagos o ingresos nuevos. Reutiliza cobertura y auditoría; no sobrescribe fichas con contrato, deuda o excepción. Nueva cuota posterior al período cubierto y matrícula elegida por el profesor. Estado y evidencia en RELEASE_READINESS.

Primera entrega implementada: importación CSV de fichas de alumnos, revisión paginada, validación por fila y confirmación antes de guardar. Acceso desde Alumnos, Importar CSV. Reutiliza los permisos y el alta existentes. No envía invitaciones ni crea contratos, cuotas o pagos. Los avisos económicos habituales del responsable siguen activos.

Formato definido y probado con CSV sintético: ID externo, nombre y disciplina; grado y activo opcionales. Plantillas ES/EN/PT, UTF-8, coma o punto y coma, hasta 250 filas y 128 KB. Nombre de lista y sede definen la procedencia. La migración 54 conserva el ID externo, huella y lote sin guardar el CSV. Repetir una fila idéntica no modifica la ficha, incluso si luego se editó manualmente; un cambio de contenido con el mismo ID requiere revisar la ficha. Los nombres coincidentes exigen confirmación expresa y nunca se fusionan. Las filas incorrectas pueden corregirse sin repetir las ya aceptadas.

Segunda entrega implementada: modo optativo de situación inicial con deuda vencida en EUR, plan anterior informativo, fecha de corte y un período pagado inclusivo por ficha. Sin crear pagos ni contratos. Revisión de totales, validación atómica e idempotencia comprobadas. La importación ordinaria sigue rechazando columnas financieras. Los conflictos no sobrescriben el registro inicial; las correcciones de deuda y retirada de cobertura se realizan en la ficha. Estado por entorno en RELEASE_READINESS. Antes de incorporar una academia real debe validar un ejemplo sintético de su origen y el cese de renovaciones anteriores.

Ampliación del 18/10/2026: la migración 63 añade varias inscripciones deportivas a una ficha de la misma sede, conservando IDs y disciplina principal compatible. Se ha revisado RLS, progreso, historial, consentimiento, exportación y eliminación. No se fusionan fichas de sedes distintas ni se amplía acceso por compartir pagador. La persona común entre sedes y la importación de varias inscripciones siguen pendientes. Véase STUDENT_PROGRESS.md.

Los contactos y tutores reutilizables deben conservar relación y autoridad por alumno. Un padre puede pagar dos contratos independientes; usar el mismo correo no puede enlazar automáticamente identidades ni dar acceso administrativo. La ficha de recepción debe señalar el caso concreto y ofrecer revisión o excepción auditada, conservando la deuda.

Criterios de salida: B01 a B06 de ACEPTACION_PILOTO_V5, comparación antes/después, repetición idempotente y un único sistema de renovación por contrato durante cualquier migración de proveedor. La entrega cubre fichas, procedencia, idempotencia y una situación financiera inicial limitada. No declara cubiertos íntegramente B02 a B06; contactos, tutela y combinaciones comerciales siguen pendientes. La nueva inscripción deportiva no modifica la asociación individual de contratos de cobro.

El saldo inicial se conserva como una sola deuda, con vencimiento de registro
el día anterior al corte. No reconstruye la antigüedad ni las facturas del
sistema anterior. El ensayo local de conservación mantiene la revisión manual
cuando existen deudas; no cambia la política de borrado vigente.
