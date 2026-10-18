# Roadmap vigente

El estado comprobado por entorno está exclusivamente en PROJECT_STATUS.md. El historial resumido está en STATUS_HISTORY.md.

## Contratación SaaS real

Integración y aislamiento implementados; recursos Stripe de gymindex y soporte configurados. Publicación y recorrido externo final en curso, según PROJECT_STATUS. No se realizan cargos reales sin permiso específico. Square y cobros de alumnos siguen en Sandbox.

## Prueba sin tarjeta y conservación

Implementados siete días de prueba, exportación de alumnos y registros, catorce días de conservación para nuevas altas y avisos con controles previos al borrado. Checkout respeta el fin original, incluso con menos de 48 horas pendientes. Verificación local aprobada, Stripe Sandbox con primera renovación mensual/anual y correo entregado. Código publicado en ambos entornos; detalle exacto en PROJECT_STATUS. La activación de la política en principal requiere que contratar esté disponible. No se aplican eliminaciones retroactivas. Véase TRIAL_LIFECYCLE.md. La conservación y eliminación en R2 ya tienen diez comprobaciones externas y verificación del proceso automático en gymindex.app con archivos ficticios. La migración 57 corrige interrupciones y subidas tardías; detalle en R2_RETENTION.md.

## Etapa A V5, operación y control

Implementados: bandeja completa, actualización por cambios, limpieza con continuidad y reintentos, métricas protegidas, aviso SaaS, validación previa de staging, exportación controlada, CI y ensayo aislado de recuperación. Publicado db7b5fe con 53 migraciones y verificaciones de navegador aprobadas. Los criterios A07 y A13 tienen límites explícitos: pagos alojados desactivados y restauración completa de servicios externos pendiente.

## Etapa B, primera entrega publicada

Importación CSV de fichas publicada en 25a3578, con revisión, errores y repetición segura. Estado de pruebas y publicación en PROJECT_STATUS. Próxima ampliación: saldos y cobertura con procedencia. Contactos/tutores y recepción requieren conservar el aislamiento y revisar el modelo por sede/disciplina; no se mezclan con esta entrega.

## Hitos comerciales separados

Preparación de Stripe SaaS live revisada el 18 de octubre: comprobador de configuración y plantilla entregados, doce controles externos Sandbox y 53 pruebas unitarias aprobados. Pendientes del titular: verificación de negocio, datos comerciales y definición fiscal, seguidos de autorización expresa para credenciales y compra real. Pendientes de ingeniería: modo SaaS live, separación en base y conciliación, facturación fiscal, condiciones públicas y correo comercial. Mantener Square y Stripe deportivo desactivados. Procedimiento y pruebas de aceptación en STRIPE_LIVE_LAUNCH.md. No confundir esta preparación con una integración live implementada.

Staging de pagos accesible con DNS normal. Stripe mensual/anual y Square España e Irlanda comprobados, con webhooks y conciliación automática. Incidencias de pruebas antiguas resueltas con auditoría. Cuota pagada, código entregado, cambio de tarjeta y baja sin perder cobertura verificados en un recorrido alojado; una suscripción y un pago. También comprobados el retorno automático normal de Stripe, la renovación de las dos conexiones, devoluciones parcial y total y disputas abiertas, aceptadas como pérdida y ganadas. El resultado favorable recupera cobertura y cierra el aviso. La espera de confirmación Stripe se ajustó al ciclo alojado y tiene regresión local. Estado y comandos en PAYMENT_STAGING.md. Las migraciones 55 y 56 ya están aplicadas en principal. Después, verificación del titular y autorización de cobros reales, cuentas/vendedores correctos y prueba de compra autorizada. Mantener la separación entre suscripción gymindex y cuotas deportivas.

Biometría: proveedor real, revisión de políticas y documentos y piloto supervisado. La firma de consentimiento no activa por sí sola el motor. Conservar alternativa manual y retirada.
