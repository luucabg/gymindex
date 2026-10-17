# Roadmap vigente

El estado comprobado por entorno está exclusivamente en PROJECT_STATUS.md. El historial resumido está en STATUS_HISTORY.md.

## Etapa A V5, operación y control

Implementados: bandeja completa, actualización por cambios, limpieza con continuidad y reintentos, métricas protegidas, aviso SaaS, validación previa de staging, exportación controlada, CI y ensayo aislado de recuperación. Publicado db7b5fe con 53 migraciones y verificaciones de navegador aprobadas. Los criterios A07 y A13 tienen límites explícitos: pagos alojados desactivados y restauración completa de servicios externos pendiente.

## Etapa B, primera entrega publicada

Importación CSV de fichas publicada en 25a3578, con revisión, errores y repetición segura. Estado de pruebas y publicación en PROJECT_STATUS. Próxima ampliación: saldos y cobertura con procedencia. Contactos/tutores y recepción requieren conservar el aislamiento y revisar el modelo por sede/disciplina; no se mezclan con esta entrega.

## Hitos comerciales separados

Staging de pagos publicado y accesible con DNS normal. Stripe mensual/anual y Square España e Irlanda comprobados, con webhooks y conciliación automática de contratos de staging. Correo real, invitación aceptada y verificación del pagador comprobados. Pendiente tratar incidencias de fixtures antiguos, repetir tarjeta y baja pagada con correo en el mismo recorrido y el retorno automático normal de Stripe. Estado y comandos en PAYMENT_STAGING.md. Después, verificación del titular y autorización de cobros reales, cuentas/vendedores correctos y prueba de compra autorizada. Mantener la separación entre suscripción gymindex y cuotas deportivas.

Biometría: proveedor real, revisión de políticas y documentos y piloto supervisado. La firma de consentimiento no activa por sí sola el motor. Conservar alternativa manual y retirada.
