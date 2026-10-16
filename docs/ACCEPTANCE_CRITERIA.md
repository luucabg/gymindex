# Criterios de aceptación verificables

Estos escenarios guían la verificación. Los resultados ejecutados y sus límites están en `HANDOFF_LATEST.md` y `PROJECT_STATUS.md`.
Cada evidencia debe identificar entorno, comando/acción, resultado y limitaciones.

## Fase 0: base

| ID | Escenario | Resultado esperado |
| --- | --- | --- |
| F0-01 | Arrancar el proyecto con instrucciones del README. | La demo inicia; pasos reproducibles y sin servicios de pago obligatorios. |
| F0-02 | Navegar entre resumen, alumnos y clases. | Rutas reales, sin enlaces rotos ni afirmaciones de integración inexistente. |
| F0-03 | Cambiar sede/organización de demo. | Datos sintéticos coherentes, aviso DEMO persistente. |
| F0-04 | Abrir a 390 px y navegar con teclado. | Acciones accesibles, foco visible y sin desbordamiento global. |
| F0-05 | Ejecutar build, lint, typecheck y tests disponibles. | Resultado real registrado; lo no ejecutable figura como pendiente. |
| F0-06 | Inicializar scaffolding en carpeta con estos documentos. | Se conservan los archivos, sin reescribir su contenido con plantillas genéricas. |

## Autenticación, acceso y persistencia

| ID | Escenario | Resultado esperado |
| --- | --- | --- |
| SEC-01 | Usuario anónimo llama un endpoint protegido. | Sin datos; respuesta adecuada de acceso no autorizado. |
| SEC-02 | Usuario A cambia IDs de URL/body por los de organización B. | No puede leer, modificar, borrar ni exportar. |
| SEC-03 | Mismo intento directamente contra API de Supabase con JWT A. | RLS lo rechaza o devuelve cero filas, sin filtrar datos de B. |
| SEC-04 | Vincular alumno A a sesión/plan B por escritura directa. | Restricciones y políticas impiden relación cruzada. |
| SEC-05 | Profesor sin permiso financiero consulta cobros o descarga CSV. | Acceso denegado tanto en UI como en backend. |
| SEC-06 | Operador limitado a Mislata solicita datos exclusivos de Cork. | Alcance de sede aplicado según recurso y rol. |
| SEC-07 | Cambiar organización tras cargar una página. | No se muestran datos cacheados de la anterior. |
| SEC-08 | Buscar claves privilegiadas en bundle, logs y repositorio. | Ninguna clave o token sensible expuesto. |
| SEC-09 | Registrar email con '+' y nombre con tildes/apóstrofo. | Entrada válida preservada; no se rompe login ni búsqueda. |
| SEC-10 | Crear alumno, reiniciar y volver a consultar. | Datos persistidos en modo real; demo no se presenta como persistencia real. |
| SEC-11 | Sesión revocada o expiración del enlace de recuperación. | Acceso rechazado y recuperación coherente con proveedor. |

## Clases, fechas y asistencias

| ID | Escenario | Resultado esperado |
| --- | --- | --- |
| ATT-01 | Registrar dos veces al mismo alumno en la misma clase. | Una sola asistencia; restricción de BD además de UI. |
| ATT-02 | Dos peticiones concurrentes registran esa asistencia. | Sin duplicados ni estado inconsistente. |
| ATT-03 | Corregir una asistencia con permiso. | Cambio y actor auditados. |
| ATT-04 | Clase semanal en Madrid/Dublín alrededor del cambio horario. | Se conserva hora local de sede; instantes UTC correctos. |
| ATT-05 | Desactivar reconocimiento o fallar proveedor. | Pasar lista manualmente sigue funcionando. |

## Dinero

| ID | Escenario | Resultado esperado |
| --- | --- | --- |
| PAY-01 | Repetir petición de crear un mismo cobro. | No generar dos operaciones cobrables por reintento. |
| PAY-02 | Recibir dos veces un evento firmado. | Una transición efectiva y evento deduplicado. |
| PAY-03 | Recibir firma inválida o evento de otra cuenta conectada. | Rechazado o aislado según mapeo, nunca atribuido a otro gimnasio. |
| PAY-04 | Llegan eventos en distinto orden. | Estado final conciliable con el proveedor. |
| PAY-05 | Abrir URL de retorno de checkout sin pago válido. | No marcar cuota como pagada. |
| PAY-06 | Cobro pendiente/fallido y pago parcial manual. | Deuda calculada, sin confundir pendiente con cobrado. |
| PAY-07 | Devolución parcial repetida o concurrente. | Sin sobredevolución ni pérdida de historial. |
| PAY-08 | Registrar 55,00 EUR y devolver 10,00 EUR. | Cálculo exacto y moneda explícita; 45,00 EUR netos según alcance. |
| PAY-09 | Intentar cuota de gimnasio con customer del SaaS. | Modelos y cuentas separados, operación rechazada. |
| PAY-10 | Manipular importe/moneda/tenant desde navegador. | El servidor valida importe permitido y titular real. |

## Inventario

| ID | Escenario | Resultado esperado |
| --- | --- | --- |
| INV-01 | Dos ventas simultáneas de la última unidad. | Solo una puede consumirla; no stock negativo por carrera. |
| INV-02 | Cancelar o devolver una venta. | Movimiento compensatorio correcto; no repetir devolución de stock. |
| INV-03 | Trasladar unidades entre sedes. | Total conservado y movimiento trazable de origen/destino. |
| INV-04 | Venta pagada sin entrega. | Dinero y estado de entrega independientes. |

## Fotos y reconocimiento

| ID | Escenario | Resultado esperado |
| --- | --- | --- |
| FACE-01 | Modo no configurado o consentimiento no habilitado. | No se hace ninguna llamada facial real. |
| FACE-02 | Subir imagen válida de varias caras en prueba autorizada. | Se evalúan varias caras, no solo la mayor; referencias de la organización correcta. |
| FACE-03 | Cara desconocida, tapada o con baja calidad. | Pendiente/sin identificar, sin forzar alumno. |
| FACE-04 | Revocar habilitación después de crear job, antes de ejecutarlo. | No procesar; limpieza según política. |
| FACE-05 | Repetir job/confirmación o subir la misma foto. | No duplicar asistencias; costes acotados mediante deduplicación apropiada. |
| FACE-06 | Intentar descargar foto de otra organización. | El backend no emite acceso; enlaces anteriores caducan según política. |
| FACE-07 | Archivo enorme, formato falso o imagen malformada. | Rechazo y limpieza sin agotar recursos. |
| FACE-08 | Proveedor cae a mitad de procesamiento. | Estado durable, reintento limitado, error visible y alternativa manual. |
| FACE-09 | Aplicar eliminación de una referencia. | Retirada en BD/proveedor/objetos aplicables con evidencia no biométrica. |
| FACE-10 | Comparar fixtures con experimento real. | Se reportan por separado; mock no cuenta como precisión medida. |

No fijar una tasa de acierto o umbral por intuición. En el experimento registrar
número de personas, imágenes, condiciones, desconocidos, referencias, versión del
proveedor, parámetros, falsos positivos y no reconocidos. La aceptación se decide
con esos resultados, no con una demostración favorable aislada.

## Operación y recuperación

| ID | Escenario | Resultado esperado |
| --- | --- | --- |
| OPS-01 | Restaurar backup en entorno vacío aislado. | Conteos, relaciones y objetos necesarios verificados. |
| OPS-02 | Reiniciar worker con trabajo reclamado a medias. | Recuperación sin duplicación permanente o pérdida silenciosa. |
| OPS-03 | Importar/exportar CSV con fórmulas y datos inválidos. | Vista previa, errores claros, transacciones apropiadas y exportación segura. |
| OPS-04 | Revisar logs y alertas de fallos. | Diagnóstico posible sin contraseñas, tarjetas, biometría ni URLs firmadas completas. |
| OPS-05 | Aplicar migración con estrategia de reversión. | Recuperación documentada, sin afirmar que un rollback recrea datos borrados. |
| OPS-06 | Falta credencial de integración habilitada. | Error de configuración explícito, nunca éxito simulado automático. |

Antes de piloto se añaden objetivos de capacidad, recuperación y presupuesto
acordados. No existe por ahora una certificación, auditoría o SLA validado.
