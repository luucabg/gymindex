# GymIndex: reglas de diseño de producto, UX y UI

## Comprensión en el trabajo diario

Mostrar la tarea habitual con un nombre reconocible y un botón visible. No exigir
que el profesor descubra gestos, iconos sin texto o atajos de teclado. Separar
elegir una foto, guardarla y confirmar asistencia: cada paso tiene un resultado
distinto. Mostrar lo guardado solo después de confirmarlo con el servidor.

Conservar equipo, sede y filtros al cambiar de idioma o volver de una ayuda.
No repetir un aviso global dentro de la tarea que ya lo resuelve. Los detalles
secundarios pueden plegarse; los importes, permisos, errores y límites relevantes
deben seguir siendo comprensibles. La instalación muestra primero el dispositivo
utilizado, conserva el regreso y no exige crear otra cuenta.

Estas decisiones se apoyan en reconocimiento frente a recuerdo y divulgación
progresiva, según las fuentes y pruebas de UX_UI_AUDIT. Una revisión técnica no
demuestra por sí sola facilidad de uso con entrenadores reales.

## Alcance y uso

Reglas para revisar e implementar la interfaz de GymIndex. Son criterios de trabajo, no una certificación de usabilidad ni una nueva especificación financiera. Consultar el código vigente y los documentos funcionales antes de cambiar comportamientos.

Base de este encargo: captura de la pantalla Alumnos y descripción del propietario del proyecto. No constituye una auditoría nueva del repositorio completo. El agente debe reproducir cada hallazgo; no trasladar automáticamente observaciones de versiones antiguas a la actual.

Objetivo: que propietarios, recepción, profesores, alumnos/pagadores y administradores de la plataforma completen sus tareas con claridad, sin errores evitables y con sus permisos reales. Optimizar resultados, no número de componentes, animaciones ni cambios de código.

## 1. Decidir por tarea, no por tabla de la base de datos

Identificar la tarea principal de cada pantalla y distinguir consultar, crear, editar, pagar y resolver incidencias. No añadir permanentemente al final de un listado cualquier formulario nuevo por comodidad de implementación.

Elegir el contenedor según complejidad y contexto:

| Situación | Criterio propuesto |
| --- | --- |
| Alta breve desde un listado | Panel lateral o diálogo accesible; conservar contexto del listado. |
| Alta extensa, varias etapas o documentos | Página propia o recorrido reanudable. |
| Corrección local de un dato sencillo | Edición en contexto si admite validación, guardado y cancelación claros. |
| Acción irreversible o con consecuencias económicas | Resumen específico y confirmación proporcionada al riesgo. |

No convertir todas las pantallas en modales. Un panel lateral que bloquea el fondo debe cumplir el comportamiento de un diálogo modal. Evitar modales anidados y avisos de confirmación rutinarios que no previenen un riesgo real.

## 2. Aplicación a Alumnos

Propuesta inicial a validar: listado dedicado a buscar y consultar, alta rápida bajo demanda y ficha completa para información adicional. En escritorio, preferir un panel lateral para el alta breve; en móvil, un formulario que aproveche la pantalla y admita el teclado virtual. Adaptar si el código o las tareas justifican otra solución.

No duplicar formularios. Varios accesos a una misma acción solo son aceptables si ayudan a tareas distintas y reutilizan el mismo flujo.

Conservar filtros, orden, página y contexto al abrir/cerrar la ficha o el alta. Tras guardar, confirmar el alumno realmente creado. Si los filtros actuales lo ocultan, ofrecer abrir su ficha o ajustar el filtro; no falsear el resultado ni quitar filtros silenciosamente. No perder datos introducidos por un fallo de validación.

Preseleccionar sede o disciplina únicamente cuando el contexto lo determina sin ambigüedad. No elegir al azar una sede en una vista de todas las sedes. No asignar una cuota ni iniciar un cobro por crear la ficha.

## 3. Coherencia semántica y reglas del negocio

No asumir que grappling, MMA u otra disciplina heredan el sistema de grados de BJJ. Obtenerlo de la configuración de la disciplina y academia. Si no hay graduación, no presentar un cinturón ficticio. "Sin asignar" no significa "blanco" ni "principiante".

El nivel pertenece a la inscripción/disciplina pertinente, no se debe propagar automáticamente a otras actividades. Revisar interfaz, valores predeterminados y validación del servidor. No convertir ni borrar grados históricos para corregir su representación sin estudiar los datos existentes.

Diferenciar estado administrativo, cobertura para una clase e incidencia económica. "Activo" y "Revisar en recepción" pueden coexistir; explicar qué mide cada uno. Mostrar a administración el motivo y la acción que procedan, y al profesor solo la información autorizada.

Mantener separados academia y sede, alumno y pagador, cuota y pago, cancelación solicitada y efectiva, y guardado local y confirmación del proveedor. No crear nuevas políticas fiscales, comerciales, de baja o biométricas como parte de un cambio visual.

## 4. Jerarquía, redacción y consistencia

Identificar una acción principal clara por contexto; no imponer una prohibición absoluta de tener varias acciones útiles. Priorizar frecuencia, importancia y riesgo. Lo secundario no debe competir innecesariamente con lo principal.

Usar la misma terminología para el mismo concepto. Etiquetas como "Registrar pago", "Enviar enlace" o "Guardar alumno" deben describir la acción real. Evitar "Aceptar" cuando hay un resultado más preciso.

Agrupar controles relacionados, alinear campos y mantener patrones compartidos para listados, fichas, filtros y formularios. Reutilizar componentes existentes; no instalar un nuevo sistema visual solo para conseguir uniformidad.

La captura parece tener texto y acciones secundarios pequeños, pero no demuestra por sí sola el tamaño CSS ni un incumplimiento de contraste. Medir en navegador a escala normal. Ajustar ancho, espaciado y densidad a la tarea; no llenar todo el espacio ni reducir fuentes para mostrar más filas.

## 5. Formularios y navegación

Pedir primero lo necesario para completar la tarea. La información poco frecuente puede quedar en secciones opcionales o en la ficha posterior. No ocultar el importe, la recurrencia, el destinatario o las consecuencias de una operación.

Utilizar etiquetas persistentes, instrucciones junto al campo y errores que indiquen cómo corregirlo. Indicar qué datos son obligatorios y para qué se piden cuando no sea evidente. No depender solo de placeholders.

Definir guardado, cancelar, cerrar, Escape, atrás y salida con cambios sin guardar. Preservar o confirmar el descarte de trabajo útil sin bloquear al usuario indefinidamente.

La búsqueda y filtros deben tener un comportamiento coherente: aplicación explícita o automática justificada por latencia y coste. Si es automática, evitar peticiones redundantes y resultados de respuestas antiguas. Enter debe funcionar donde se espera. Restablecer filtros debe ser visible cuando haya filtros aplicados.

Comprobar enlaces profundos, recargas, navegación atrás y sesión caducada. No usar el frontend para saltarse permisos del servidor.

## 6. Estados completos y prevención de errores

Por cada acción contemplar: disponible, en curso, confirmada, fallida, sin permisos y resultado todavía desconocido. No mostrar éxito solo por haber pulsado un botón.

Las acciones reintentables deben prevenir duplicados con controles de servidor; deshabilitar temporalmente un botón no basta. Ante una confirmación de pago desconocida, ofrecer comprobar su estado, no generar inmediatamente otro cargo.

Distinguir lista realmente vacía, búsqueda sin resultados, error de carga y falta de permisos. No representar estos cuatro casos como "No hay alumnos".

Los mensajes deben permitir actuar. Agrupar avisos relacionados sin ocultar incidencias pendientes. No resolver deudas al cerrar un banner.

## 7. Accesibilidad y movimiento

Usar WCAG 2.2 AA como objetivo técnico de revisión, sin declarar conformidad por una sola herramienta automática. Revisar contraste, nombres accesibles, orden de tabulación, foco visible, navegación por teclado, errores asociados al campo y anuncios de cambios importantes.

Comprobar contraste del texto: 4,5:1 para texto normal y 3:1 para texto grande según la definición del criterio. Verificar los demás criterios aplicables a componentes y estados, no extrapolar desde una captura.

El criterio de tamaño de objetivo 2.5.8 de nivel AA establece 24 × 24 píxeles CSS con excepciones. Como objetivo de diseño propio, priorizar áreas de interacción de alrededor de 44 × 44 o mayores para acciones táctiles frecuentes, sin presentarlo como requisito AA universal.

Un modal debe tener título accesible, foco inicial razonable, foco contenido mientras está abierto, cierre operable por teclado y retorno del foco al elemento apropiado. Comprobar el comportamiento cuando hay datos sin guardar y evitar atrapar al usuario.

No depender únicamente del color para estados. Probar ampliación, reflujo, teclado virtual y textos ES/EN/PT. Una tabla ancha puede requerir una estrategia específica; no hacer ilegible todo para eliminar cualquier desplazamiento horizontal.

Animaciones solo para explicar una transición, una relación o un resultado. Respetar prefers-reduced-motion; no bloquear tareas hasta que termine una animación. Evitar movimiento decorativo continuo en paneles operativos. Las duraciones y densidad son decisiones a comprobar, no leyes psicológicas.

## 8. Diseño ético y límites

No usar falsa urgencia, consentimiento preseleccionado, costes ocultos ni obstáculos deliberados a bajas o exportación. Simplificar no significa esconder información importante o retirar controles de seguridad.

Mantener marca, idiomas, precios y funciones correctas. No desplegar, contratar, modificar producción ni ejecutar operaciones de dinero o datos reales durante la auditoría sin autorización específica. No tocar Aimos ni otras cuentas/proyectos. Trabajar con usuarios y datos ficticios en un entorno autorizado.

No copiar ni imprimir secretos. Las capturas de revisión deben excluir credenciales y datos personales. Guardar artefactos en rutas ignoradas por Git y no subirlos automáticamente.

## 9. Criterios de cierre de un cambio UX

No basta con que compile. Antes de cerrar una modificación:

1. Reproducir el problema y comprobar el recorrido actual antes de cambiarlo.
2. Elegir una solución suficiente y explicar brevemente el motivo y el inconveniente.
3. Implementar en un bloque revisable, conservando comportamiento y permisos.
4. Recorrer de nuevo la tarea desde la interfaz y con el rol apropiado.
5. Ejecutar pruebas de regresión, accesibilidad y estados relevantes; inspeccionar capturas reales antes/después.
6. Registrar qué se comprobó, con qué entorno y qué quedó pendiente.

No inventar incidencias para completar una cuota. Separar error observado, riesgo reproducible, hipótesis de usabilidad y preferencia estética. Una prueba del agente o un análisis estático no equivale a observar usuarios reales.

No afirmar que se revisó "todo" sin un inventario de pantallas, roles y recorridos con cobertura explícita. Si una parte no es accesible, marcarla bloqueada y continuar con las independientes.

## 10. Uso cotidiano en PWA

- Dar una instrucción breve que permita actuar. Reservar las explicaciones extensas para el momento en que ayudan a decidir.
- Comprobar el aviso de conexión después de desplazarse. No anunciar sincronización automática si el usuario debe volver a guardar.
- Una actualización no debe descartar borradores ni interrumpir subidas. No recargar automáticamente al volver del segundo plano.
- Con teclado virtual, mantener accesibles el campo, el cierre y el guardado. No confundir ampliar la pantalla con abrir el teclado; conservar el zoom.
- Usar al menos 16 px en campos móviles y áreas táctiles cómodas. Revisar también filtros y controles secundarios.
- No insistir en instalar cuando la web ya se abre desde su icono. Conservar la cuenta existente y los mismos permisos.
- Mantener fuera de la caché PWA datos privados, fotos, Auth, API y operaciones. La pantalla sin conexión no debe mostrar datos de una sesión anterior.
- Distinguir emulación de móvil, geometría simulada del teclado y prueba en teléfono físico. Ninguna sustituye a las otras.

## Referencias consultadas

Las propuestas concretas para GymIndex son decisiones de diseño a validar, no reglas universales. Principios y procedimientos de referencia:

- Jakob Nielsen, diez heurísticas: https://www.nngroup.com/articles/ten-usability-heuristics/
- NN/g, información progresiva: https://www.nngroup.com/articles/progressive-disclosure/
- NN/g, diálogos modales y no modales: https://www.nngroup.com/articles/modal-nonmodal-dialog/
- NN/g, límites de la regla de tres clics: https://www.nngroup.com/articles/3-click-rule/
- W3C, patrón de diálogo: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- W3C, contraste: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- W3C, tamaño de objetivos: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- W3C, reflujo: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
- W3C, animación de interacciones: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- Playwright, pruebas automáticas y límites: https://playwright.dev/docs/accessibility-testing
- NN/g, pruebas con usuarios: https://www.nngroup.com/articles/usability-testing-101/
- OpenAI, instrucciones de proyecto: https://developers.openai.com/codex/guides/agents-md/
