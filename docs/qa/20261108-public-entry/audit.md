# Evaluación B y auditoría, 08/11/2026

Ejecución secuencial en el agente principal. Evaluación A terminada antes de consultar el detector. Detector estático sobre landing-page, site-header y pricing: salida [], código 0. Detección en navegador: preflight de escritura correcto, script local inyectado en un contexto nuevo; revisión visible solo en el navegador local de QA, no se afirma que el usuario tenga una superposición abierta. Servidor 8400 detenido; la limpieza automática de la etiqueta no pudo usar una configuración live inexistente, por lo que se cerrará ese contexto.

Hallazgos confirmados: grupos de navegación de la demo y porcentaje anual a 10 px. Se subirán a 12 px en el alcance público. Otros avisos del detector: Programada repetido pertenece a tres clases distintas; idiomas ocultos de details no son enlaces pintados que deban quedar delante del producto; contraste blanco calculado contra el color de respaldo de una fotografía no mide su imagen y degradado reales. No se eliminan estados, cierres o descripciones por esas alertas. Los avisos de medida de líneas se acotan reduciendo la medida máxima de la FAQ. No se atribuye conformidad WCAG global a estas comprobaciones.

| Dimensión | Puntos | Evidencia y límite |
| --- | --- | --- |
| Accesibilidad | 3 | Controles con nombre, semántica de enlaces, foco y avisos; pendiente corregir tamaños pequeños de demo |
| Rendimiento | 3 | Sin dependencias, foto fuera del primer plano con lazy, cabecera recibe solo su contenido; falta medición en compilación final |
| Adaptación | 3 | Sin desbordamiento a 320, 390, 768, 1280 y 1440; registro de 52 px y acceso de alumno de 44 px |
| Temas | 3 | Marca clara existente, sin modo oscuro nuevo; colores de superficie heredados |
| Integridad | 3 | Límites financieros visibles y demostraciones separadas; detector estático limpio |
| Total | 15/20 | Evaluación técnica, no certificación ni aprobación del piloto completo |

Prueba inicial: 31/34 aprobadas. Dos fallos del arnés nuevo buscaban Abrir menú después de que su nombre correcto cambiase a Cerrar menú. Se conserva el cambio de nombre y se corrige el localizador. Un caso anterior de teclado presupone que Tab enfoca enlaces en WebKit móvil. Reproducción acotada en la web publicada y en local: Tab y Alt+Tab enfocan el botón de menú en ambos. No se cambia el código para forzar el foco ni se debilita esa aserción. Se verificará la suite original con sus motores Chrome y el resto de los recorridos también con WebKit táctil, dejando fuera de esa variante únicamente la premisa de tabulación no válida. El caso de teclado original se conserva y ejecuta en Chrome.

Revisión Emil, navegación y cálculo:

| Antes | Después previsto | Motivo |
| --- | --- | --- |
| Menú público permanece abierto al tocar fuera | Cierre inmediato fuera, Escape con retorno del foco y cierre al seguir un destino | Orientación y control sin esperar animación |
| Ahorro anual cambia todo el botón de compra a verde | El botón conserva el azul de la acción principal | Mismo significado visual al alternar período |
| Cabecera recibe todo el texto de la portada | Solo recibe enlaces y etiquetas usados | Evitar serialización innecesaria |
| Indicaciones técnicas pequeñas de demo | Grupos y descuento a 12 px; gestos siguen siendo clic o toque nativos | Lectura sin introducir otro componente |

Se conservan cifra animada, subrayado de pestañas y reducción de movimiento ya existentes; no se añaden esperas para la acción principal. El alcance no valida Safari físico, lector de pantalla real, altas completas, cobros o biometría.
