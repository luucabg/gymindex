# Revisión de la página pública

16 de octubre de 2026. DEGRADED: single-context. Revisión secuencial en el agente principal por prohibición expresa de delegar. No equivale a una revisión independiente por otra persona.

## Crítica antes del detector

Registrada en `.design-research/assessment-a.md` y archivada mediante critique-storage para `src/components/landing-page.tsx`. La composición sigue las referencias aportadas: jerarquía amplia, fotografía y producto. La agenda, las disciplinas y el cálculo por sede la vinculan a la academia.

| Heurística | Puntos sobre 4 | Observación inicial |
| --- | --- | --- |
| Estado visible | 3 | Estados claros; foco mejorable al avanzar. |
| Lenguaje del usuario | 4 | Sedes, clases, alumnos, cuotas. |
| Control | 3 | Reinicio y búsquedas reversibles. |
| Consistencia | 3 | Controles pequeños dentro de la demo. |
| Prevención | 3 | Límites de sedes y selección vacía. |
| Reconocimiento | 3 | Etiquetas visibles y contexto local. |
| Eficiencia | No aplica | Página de presentación. |
| Estética | 3 | Composición coherente, texto secundario pequeño. |
| Recuperación | 3 | Vacíos con opción de limpiar búsqueda. |
| Ayuda | 3 | Explicaciones y preguntas en contexto. |

Total inicial 28/36. Carga moderada únicamente por legibilidad; cuatro pestañas de producto, tres disciplinas y dos decisiones en precios. La foto y el recorrido crean interés, las notas de simulación y precios explican los límites. Personas consideradas: primera visita, uso móvil entre clases y navegación con teclado.

## Auditoría y correcciones

| Prioridad | Evidencia | Corrección |
| --- | --- | --- |
| P1 | Axe detectó contraste insuficiente en fechas y horarios, entre 3,61 y 4,27:1. | Colores secundarios oscurecidos y comprobados otra vez. |
| P1 | Textos de demo entre 7 y 11 px; detector visual confirmó tamaños pequeños. | Tipografía de demo mínima de 12 px y campos móviles de 16 px. |
| P2 | Controles de periodo y sedes menores de 44 px. | Áreas táctiles ampliadas. |
| P2 | El avance de asistencia retiraba el control con foco. | Foco al siguiente control; resultado anunciado; panel estable al abrir clases. |
| P2 | Aviso de imagen principal como LCP. | Carga eager y prioridad alta en la portada. La segunda instancia sigue diferida. |
| P1 | Tabla desplazable sin foco en móvil y contraste del estado pausado. | Región etiquetada con tabIndex y color corregido. |

El detector CLI sobre `src/components` devolvió cero hallazgos. La inyección del detector visual funcionó en una pestaña separada y detectó tipografía pequeña y contrastes. El contraste del texto blanco sobre foto requería revisión manual: el detector tomaba el color de reserva, sin interpretar el oscurecimiento de la fotografía. Se añadieron fondos oscuros a las etiquetas de simulación y hora. El servidor de revisión se detuvo al finalizar; no forma parte de la aplicación.

Valoración tras correcciones: accesibilidad 3/4, rendimiento 3/4, adaptación 3/4, sistema visual 3/4, integridad 4/4. Total 16/20. Son valoraciones de revisión, no certificaciones. El tema claro es intencionado; no se ofrece modo oscuro.

## Movimiento y respuesta

Revisión con el criterio de Emil Design Engineering:

| Antes | Después | Motivo |
| --- | --- | --- |
| Hover con desplazamiento en cualquier dispositivo. | Limitado a punteros precisos. | Evitar estados pegados tras tocar. |
| Reducción global de duraciones a 0,01 ms. | Se retira movimiento espacial y se conserva respuesta de color. | Respetar la preferencia sin perder estados. |
| Barrido animando top y entrada con blur. | Barrido mediante transform y entrada con opacidad y desplazamiento. | Reducir trabajo de composición. |
| Botón sustituido sin foco. | Foco dirigido y estado anunciado. | Continuidad de teclado. |

La entrada principal dura 800 ms, una vez al entrar; las pestañas usan transiciones de 150 a 250 ms. El barrido del ejemplo es finito y desaparece con movimiento reducido. El desplazamiento no está secuestrado.

## Evidencia y límites

Se revisaron capturas legibles de portada, producto, asistencia, academias, precios y preguntas en 1440, 1280, 768, 390 y 320 px. Las pruebas automatizadas usan Chrome en escritorio y emulación móvil, con toque sintetizado en menú y periodo de precios. Se corrigió un desbordamiento de inventario a 320 px y se separó el recibo para conservar la lectura de las existencias. No se ha probado un dispositivo físico, Safari, NVDA ni VoiceOver. La emulación y Axe no certifican conformidad completa.

Los datos, importes cobrados y nombres en las demos son sintéticos. No hay API de reconocimiento, autenticación, almacenamiento, pagos, envío de formularios ni analítica conectados. Los precios son una propuesta pendiente de validación.

## Dependencias

`npm audit --omit=dev` no encontró vulnerabilidades de producción. La auditoría completa señaló cinco entradas de severidad alta asociadas a la misma cadena de desarrollo: `eslint-config-next`, `@next/eslint-plugin-next`, `fast-glob`, `micromatch`, `braces`. Advisory GHSA-vfj7-8cjw-p6xm. No hay parche compatible disponible en el árbol instalado; no se aplicó la propuesta de downgrade mayor automático. Revisar la actualización antes de publicación y no procesar patrones externos no confiables en esas herramientas.

Questions skipped: el propietario autorizó la implementación y sus correcciones reversibles. No se necesitaba una decisión adicional de producto.

## Cierre verificado

Lint, tipos y build correctos. Dos pruebas de lógica y traducciones y cuatro recorridos de navegador correctos. Revisión final secuencial con disposición `ship` para esta entrega local. Se conserva evidencia en `.design-research/finish-review.md`. No implica autorización de publicación ni validación del backend.

Comprobación final sobre `npm start`: cero errores de JavaScript, cero infracciones de Axe en la portada, redirección 307 de `/` a `/es`, idioma no soportado con 404 y sin desbordamiento a 320 px en español e inglés. Revisión del diff de documentos con `git diff --no-index --check`, sin errores de espacios. La carpeta original no contiene historial Git.

## Revisión 2: asistencia, contenido y estabilidad

Petición del propietario aplicada sobre la misma dirección visual, sin nuevas dependencias ni servicios. La portada destaca reconocimiento facial; los textos conectan la foto con clase, fecha, hora e historial. Se amplían las disciplinas y la explicación de grados, pagos y renovaciones. Se eliminan el segundo panel y los avisos públicos de desarrollo. Los datos del ejemplo siguen siendo sintéticos y no hay cargas de fotos reales.

Diagnóstico reproducible: antes de corregirlo, el panel medía aproximadamente 546, 519, 435 y 533 px al alternar sus cuatro pestañas. El contenido posterior cambiaba de posición. Un marco fijo y desplazamiento interno eliminaron el cambio; se retiró también la perspectiva ligada al desplazamiento. La prueba automatizada comprueba que no cambian la altura del documento, del panel ni la posición de la sección siguiente.

Revisión visual de Impeccable y movimiento: se conserva la identidad, se reduce la repetición y se ordena el mensaje por asistencia, progreso y cuotas. El titular tiene un espacio reservado para la palabra más larga, transición de 380 ms, pausa accesible y versión sin rotación con movimiento reducido. Precios usa un indicador deslizante, cambios de importe de 250 ms y desglose de altura estable. La tarjeta permite calcular entre una y diez sedes y muestra el ahorro anual real de la propuesta, sin cobros. Las cajas del ejemplo fotográfico mantienen proporciones y una relación de aspecto constante.

Se detectó y corrigió un fallo de hidratación al cargar con movimiento reducido: el botón de pausa cambiaba el HTML inicial entre servidor y navegador. Ahora el HTML es estable y su visibilidad responde a CSS. La prueba recoge errores de JavaScript y comprueba el acceso por teclado.

Comprobaciones finales ejecutadas: `npm run lint`, `npm run typecheck`, `npm test` (2 pruebas), `npm run test:e2e` (8 recorridos) y `npm run build`. Todas correctas. Inspección mediante Playwright CLI en 320, 390, 768, 1024 y 1440 px, español e inglés, sin desbordamiento horizontal de página. Verificado el cambio automático de palabra y su pausa durante un ciclo completo.

La versión compilada se inició con `npm start -- --port 3001`. Sin errores de JavaScript ni infracciones de Axe en los estados estables examinados: portada de escritorio, cobros, confirmación del ejemplo de asistencia y portada inglesa a 390 y 320 px. Una lectura inicial durante la transición de opacidad señaló contraste transitorio en el contador de alumnos; el estado estabilizado no tiene infracciones. No equivale a una certificación ni a una prueba en Safari o hardware móvil.

Capturas y copias de comparación en `.design-research/revision-02`. Se revisaron los cambios de componentes y se corrigieron los espacios finales detectados por `git diff --no-index --check`. Esta revisión no cambia los precios de la propuesta ni valida reconocimiento facial, persistencia, cobros o integración con proveedores. La presentación comercial solicitada está separada de esas tareas pendientes.

## Revisión 3: captura de clase y ahorro anual

El propietario aporta una nueva imagen y pide una secuencia de foto, escaneo y nombres, un ejemplo de impago, retirar el control del titular y mejorar el cambio de precios con ahorro anual visible.

Se reutilizan React y Motion. La secuencia de captura dura 1,8 segundos, seguida de 1,9 segundos de escaneo. El móvil y las manos son SVG; una sola exposición luminosa representa la captura. Se muestran seis nombres de ejemplo, cinco cuotas al día y una pendiente de 65 EUR. La cuota no impide seleccionar o confirmar la asistencia. Se puede reiniciar la secuencia y se cancelan los temporizadores al cambiar de fase o desmontar el componente. Con movimiento reducido, el botón muestra directamente los resultados, sin teléfono, destello ni barrido.

El titular mantiene sus palabras alternas y respeta el movimiento reducido. Su control visible se ha retirado por petición expresa del propietario. La región animada es decorativa; el encabezado conserva un nombre accesible estable.

Se inspeccionó Pricing Interaction de lndev-ui en 21st.dev y su preview público: https://21st.dev/@ln-dev7/components/pricing-interaction y https://cdn.21st.dev/bundled/69.html?theme=light. Se probaron los periodos y se observaron sus cifras móviles y selección. El visor externo produjo un error de consola, pero los estados se renderizaron y se capturaron. No se recuperó código de componentes ni se consumieron cuotas. La adaptación usa cifras por posición decimal, un selector verde, comparación anual y un bloque de ahorro. Los precios no cambian; el ahorro es dos cuotas mensuales, un 16,666... % mostrado con un decimal como 16,7 %.

Revisión visual: imágenes de encuadre, captura, barrido y resultados en escritorio y móvil. Se ajustó el encuadre de la silueta para mostrar las manos y se mantuvo una proporción fija de la fotografía para alinear las seis cajas. El bloque de resultados reserva altura; la animación no desplaza el contenido inferior. Se retiraron estilos de la demostración sustituida y del control eliminado.

Verificación ejecutada: lint, typecheck, 2 pruebas unitarias, 12 recorridos de Playwright y build correctos. Los recorridos comprueban captura, cancelación, seis resultados, selección, cuota pendiente, confirmación, teclado, movimiento reducido y precios de una a diez sedes. Inspección con Playwright CLI a 1440, 390 y 320 px. Axe sin infracciones en los estados estables examinados, incluidos español e inglés a 320 px con diez sedes y precio anual. Sin desbordamiento de página. Comparación de los cuatro componentes y estilos afectados con las copias previas; comprobación de espacios correcta.

La técnica de Cinetic se adapta a una interacción dentro de la web: objeto de continuidad, encuadre, captura, retirada, barrido y resultado. No se solicita ni se entrega un vídeo, audio o proyecto de renderizado. Evidencia en `.design-research/revision-03`. No se conecta reconocimiento facial, cámara, pagos ni almacenamiento.

## Revisión 4: contenido, portugués y navegación

Se eliminan las dos frases indicadas en la demostración de captura y párrafos repetidos en producto, disciplinas y pie. Se añade la oferta de 7 días gratis en portada, precios y cierre, sin presentar un alta o activación ficticia. Se conserva la información de impuestos, comisiones y asistencia manual. La marca pasa a minúsculas en interfaz, accesibilidad, metadatos y documentación.

Las líneas del titular comparten exactamente la coordenada horizontal inicial. Comprobado en 1440, 390 y 320 px. La mención al reconocimiento facial pasa a 18 px en escritorio y 14 px en móvil, con icono de 28 px. Los precios usan transiciones de 220 ms para cifras, 180 ms para el selector y 80 ms por fase para el texto comparativo. Se mantiene movimiento reducido.

Se incorpora `/pt` con portugués europeo, importes, fechas y todos los textos de las interacciones. El selector ofrece los tres idiomas, cierre al salir o pulsar Escape y navegación por teclado. El fallo anterior se reprodujo con Playwright CLI: desde scrollY 0, el cambio de idioma acababa en 4972. Con `scroll={false}` y la configuración de desplazamiento suave, se mantiene la portada; también se verifica la permanencia en la sección de precios al cambiar de idioma. El clic automático de Playwright puede desplazar una cabecera fija durante su preparación; se contrastó con clics por coordenadas y recorrido por teclado.

Verificación: lint, tipos, 2 pruebas unitarias y traducciones, 14 recorridos de navegador y compilación correctos. Los 2 recorridos de idiomas se repiten después de corregir en el propio test el enfoque nativo con `preventScroll`. Build genera `/es`, `/en` y `/pt`. Inspección visual con Playwright CLI de portada y precios; sin desbordamiento horizontal en los tamaños revisados. Axe sin infracciones WCAG A/AA detectadas con el selector abierto en portugués a 320 px y español a 1440 px. Capturas y copias anteriores en `.design-research/revision-04`.

La entrega sigue siendo frontend local. No activa pruebas gratuitas, cobros ni reconocimiento facial real.
