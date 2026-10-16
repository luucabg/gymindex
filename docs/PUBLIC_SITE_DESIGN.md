# Dirección de la web pública

Encargo del 16 de octubre de 2026. Página explicativa con animaciones y referencias aportadas por el propietario. No desarrolla el panel ni los proveedores.

## Direction contract

THESIS: trasladar la atención desde la gestión cotidiana hacia el equipo que entrena. La página une una escena de tatami y una demostración de agenda y alumnos, sin testimonios ni cifras de adopción.

OWN-WORLD: luz de gimnasio de día, blanco cálido de los kimonos, azul intenso de los tatamis y tinta azul oscura. Manrope, reglas finas, controles compactos, fotografías amplias y esquinas moderadas. La superficie pública es Persuade; las demostraciones internas priorizan legibilidad.

STORY: entender a quién sirve gymindex, explorar las funciones previstas, conocer el flujo de asistencia por foto, comparar disciplinas y calcular el precio propuesto. La demostración usa datos sintéticos. En la revisión del propietario se retiraron las notas públicas de desarrollo y se mantuvo el distintivo DEMO.

FIRST VIEWPORT: navegación horizontal compacta, titular de dos líneas hasta 96 px, explicación breve y dos acciones. Debajo, composición ancha con fotografía del equipo y agenda de producto. El producto se endereza suavemente durante el desplazamiento; los cambios de sección se animan sin ocultar contenido inicial.

FORM: referencias visuales del usuario prevalecen sobre el sorteo de Impeccable, seed 0dd20c1a. Se evalúan siete sistemas: señalética de academia, revista deportiva, calendario de entrenamiento, fichas de alumnos, tejido de kimono, encuentro de equipo y cuadrícula de tatami. El encuentro de equipo articula la composición y la fotografía. Se rechazan los seis retadores del sorteo por perder identificación deportiva o claridad del producto; se conservan como disciplinas abstractas progresión clara, contraste, estados legibles, densidad controlada, ritmo y control del movimiento. No se imitan sus motivos.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Interacciones

- Vista de producto con controles de alumnos, clases y cobros y filtros de sede, limitada a datos de ejemplo.
- Demostración de asistencia por foto, en pasos, con personas ficticias y sin cargas ni llamadas de reconocimiento.
- Precio mensual o anual y selector de sedes; importes propuestos, sin contratación.
- Preguntas frecuentes accesibles, navegación móvil y selector ES/EN.
- CSS y Motion para movimientos breves y desplazamiento suave, sin secuestrar scroll. Movimiento reducido mantiene contenido y controles.

## Referencias y decisiones

- Paylio y NorthStrm, capturas del usuario: relación de imagen y producto, tipografía amplia y navegación ligera. Adaptar a una academia y una agenda realista de ejemplo.
- DigitalDojo, visita en Playwright: contexto de artes marciales claro. Rechazar su hero de fotografía oscura con tres CTA y su contenido comercial.
- Natural, catálogo y visita: la captura contiene una animación incompleta; no se usa como prueba de calidad o movimiento ni como referencia principal.
- 21st Container Scroll Animation, preview público https://cdn.21st.dev/bundled/1081.html?theme=light: adaptar la progresión de perspectiva del producto con menor inclinación y sin recorrido largo. Se inspecciona en navegador. Código original del proyecto, sin recuperar componentes ni cuotas.
- 21st Animated Tabs de kuratlielia: metadatos localizados; preview redirige a 404. No se considera inspeccionado ni se copia.

## Límites de contenido

Precios propuestos 49 EUR/mes, 29 EUR/sede adicional, 490 EUR/año primera sede. Para el cálculo anual se propone 290 EUR/año por sede adicional; elección reversible documentada. Sin compra, reserva ni alta simulada. Los CTA abren o desplazan a la demostración y los planes.

## Activos

Imagen editorial de cinco adultos ficticios en un dojo, generada con imagegen. No representa clientes, alumnos reales ni una prueba biométrica. Prompt y procedencia en docs/ASSETS.md.

## Revisión del propietario

Se mantiene la dirección visual existente como punto de partida. La revisión centra la portada en reconocimiento facial, seguimiento de asistencia y grados, y cuotas con fechas. Se retira la perspectiva del producto y se elimina su segunda aparición. El titular y el precio reciben movimiento contenido, con pausa y movimiento reducido. No se han añadido dependencias, servicios ni nuevas operaciones de 21st.dev.
