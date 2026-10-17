# Criterios de aceptación del piloto V5

Fecha: 17-10-2026. Esta lista define los escenarios exigidos, no su estado de aprobación. Las ejecuciones nuevas y sus límites están en HANDOFF_LATEST.md y la matriz vigente en PROJECT_STATUS.md. No marcar como aprobados por leer un documento antiguo. No reemplazan la suite existente. Datos sintéticos y servicios de prueba hasta autorización específica.

| ID | Etapa | Escenario | Resultado exigido |
|---|---|---|---|
| A01 | Operación | Dos academias, un instructor y un administrador | Permisos de filas, archivos y acciones correctos también al manipular identificadores; el instructor no recibe detalles económicos reservados. |
| A02 | Operación | Crear 45 incidencias entre sedes | Total real, páginas completas, filtros correctos, ninguna exige buscar a ciegas alumno por alumno. |
| A03 | Operación | Pagar la cuota reciente manteniendo una anterior pendiente | El alumno no queda falsamente al corriente y se muestra el período pendiente correcto. |
| A04 | Operación | Registrar contacto en una incidencia | Queda trazabilidad sin borrar el hecho económico ni convertirlo en pago. |
| A05 | Operación | 200 archivos caducados, uno no borrable temporalmente | Progreso repetido, reintentos y alerta; el objeto problemático no detiene indefinidamente a los demás. |
| A06 | Operación | Caduca una foto | Caduca su acceso y se verifica eliminación física según política, sin borrar la asistencia ni documentos con otra conservación. |
| A07 | Operación | Apagar el PC del desarrollador | Ejecutores, pagos y correo de pruebas alojadas continúan por mecanismos declarados; no dependen de listeners o túneles locales. |
| A08 | Operación | Aviso de proveedor repetido, antiguo y omitido | Idempotencia, orden seguro y recuperación por conciliación; evidencia de último estado contrastado. |
| A09 | Operación | Flujo cron real con método/configuración admitidos | Autorización válida, invocación programada y observabilidad; requests sin secreto rechazados. |
| A10 | Operación | Cola supera lo procesable en una invocación | Continuación acotada y alerta de retraso; no se presentan resultados inconclusos como completos. |
| A11 | Operación | Credencial/live/host de entorno incorrecto | Fallo seguro; no conectar una cuenta diferente ni ampliar CSP indiscriminadamente. |
| A12 | Operación | Suscripción GymIndex entra en impago y se recupera | Avisos y capacidades según política explícita; recuperación sin duplicar suscripción o modificar cobros deportivos. |
| A13 | Operación | Restauración en entorno aislado | Datos y permisos consistentes; política de archivos respetada; ninguna repetición accidental de cargos o correos al reanudar workers. |
| A14 | Operación | Exportar código para revisión | ZIP solo con lista autorizada, vercel.json y docs relevantes; sin env secretos, .git, .local, bases, sesiones ni tokens. |
| B01 | Implantación | Importar lote dos veces, con errores y nombres iguales | Previsualización, errores por fila, idempotencia; no fusión por nombre ni duplicación de deuda. |
| B02 | Implantación | Importar saldo y cobertura ya pagados | Correcta fecha y procedencia; no cobrar de nuevo, ni dar cobertura ilimitada por un saldo genérico. |
| B03 | Implantación | Un pagador con dos hijos | Cada pago se vincula al contrato y alumno correcto; la vista de cada persona no filtra datos ajenos. |
| B04 | Implantación | Migración desde proveedor/sistema anterior | Comparación previa; un solo sistema renueva cada contrato; plan de reversión sin doble cobro. |
| B05 | Implantación | Teléfono físico con red intermitente al pasar lista | Guardado confirmado distinguible de pendiente/error; se conservan las acciones permitidas sin simular éxito. |
| B06 | Implantación | Profesor atiende alumno con incidencia | Mensaje discreto, acción útil y excepción auditada sin falsificar el estado del cobro. |
| C01 | Producto | Alumno BJJ + MMA, dos sedes autorizadas | Una ficha, permisos por actividad/sede/contrato y ningún acceso entre organizaciones ajenas. |
| C02 | Producto | Pausa con fecha de regreso y cambio desde próxima cuota | Calendario correcto, historial preservado, reanudación autorizada y ningún cobro doble. |
| C03 | Producto | Baja externa en proveedor con período ya pagado | Aviso, fin de renovación y cobertura hasta fecha correcta; ninguna baja legítima depende de que el admin ignore el aviso. |
| C04 | Producto | Una academia deja GymIndex | Exportación y tratamiento de conexiones definidos; no cancelar cuotas deportivas por inferencia ni retener acceso indefinidamente. |
| C05 | Producto | Alta de academia sin acompañamiento del fundador | Puede activar un recorrido real; bloqueos visibles y recuperables, sin depender de explicar cada botón. |
| C06 | Producto | Comparar página comercial con producto alojado | Cada afirmación tiene funcionalidad comprobada o se identifica claramente como pendiente; no confundir local con publicado. |

## Evidencia que debe dejar cada ejecución

Identificador del commit y entorno, versión Node, comandos, resultado y límites. Separar dobles de pruebas, integración local, API sandbox real, navegador, ejecución alojada y operación live autorizada. Capturas sin credenciales, estados de sesión ni datos de personas reales. No declarar completo un escenario con la mitad de sus controles omitidos.

## Casos que no deben arreglarse automáticamente con dinero

Nombre parecido, proveedor sin sincronizar, padre que usa una tarjeta para dos hijos, aparente pago duplicado, alumno sin plan, baja pendiente de proveedor y discrepancia entre importe cobrado e ingresado. Señalar y guiar la revisión; no inventar cargos, reembolsos ni condonaciones.
