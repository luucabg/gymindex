# Siguiente etapa B, solo planificación

Primera entrega propuesta: importación de alumnos con previsualización, validación por fila y confirmación antes de guardar. Reutilizar cuotas, períodos e incidencias existentes. La importación no debe enviar invitaciones, crear suscripciones ni cobrar por defecto.

Definir primero el formato y la procedencia con un fichero sintético representativo. Conservar identificador externo y lote para repetir sin duplicados. Nombres iguales no identifican a una persona. Los errores deben poder corregirse sin repetir las filas aceptadas. Saldo anterior y cobertura pagada necesitan campos separados con fecha, período, moneda y procedencia; no convertir saldo importado en cobro de tarjeta.

El modelo actual contiene un alumno por sede y disciplina. Antes de permitir varias, separar persona de inscripciones mediante una migración compatible y mapa de identificadores. Revisar todos los ámbitos RLS, asistencia, graduación, contratos, consentimientos y archivos. No fusionar automáticamente alumnos parecidos ni ampliar acceso por compartir pagador.

Los contactos y tutores reutilizables deben conservar relación y autoridad por alumno. Un padre puede pagar dos contratos independientes; usar el mismo correo no puede enlazar automáticamente identidades ni dar acceso administrativo. La ficha de recepción debe señalar el caso concreto y ofrecer revisión o excepción auditada, conservando la deuda.

Criterios de salida: B01 a B06 de ACEPTACION_PILOTO_V5, comparación antes/después, repetición idempotente y un único sistema de renovación por contrato durante cualquier migración de proveedor. Esta entrega V5 no implementa importación, tutores ni el cambio de cardinalidad del alumno.
