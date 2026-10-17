# Impago de la suscripción gymindex

Política implementada: solo trialing vigente, pilot vigente o active con período vigente permite escrituras habituales. past_due mantiene lectura y permite comunicar bajas de cuotas deportivas y registrar contacto. El propietario conserva el acceso a la gestión de su suscripción cuando Stripe esté configurado. Recuperar la suscripción no crea otra academia ni cambia deudas o contratos de alumnos.

El aviso del panel explica esa limitación y la vía de recuperación. No se añade un plazo de gracia nuevo. La tarifa sigue siendo 49/29 EUR mensuales y 490/290 EUR anuales, según sedes.

Propuesta pendiente de decisión comercial: aviso al fallar la renovación, período de gracia explícito si se aprueba, suspensión de escrituras al agotarlo y posterior cierre conforme a condiciones aceptadas. Antes de implantarlo hay que aprobar duración, notificaciones, excepciones, conservación y exportación de salida. No deducir esos plazos de los reintentos de Stripe.

La consulta y las exportaciones actualmente disponibles se conservan; no se afirma que exista ya una exportación integral de salida. El borrado o la desconexión de gymindex tampoco autoriza cancelar automáticamente las cuotas deportivas. Un impago del SaaS no equivale al impago de un alumno.

La prueba A12 cambia estados sintéticos en PostgreSQL y comprueba lectura, bloqueo de edición, baja permitida y recuperación sin alterar el contrato deportivo. El comportamiento externo de Stripe se apoya en la entrega Sandbox anterior, no en un pago nuevo de V5.
