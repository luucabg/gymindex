# Resumen de la academia

18/10/2026. Pantalla de operación para responsables y profesores, dentro de la identidad luminosa y azul de gymindex. Se conserva la navegación del producto.

## Decisiones

- Cuatro indicadores al comienzo: alumnos activos, cobrado este mes, alumnos con deuda y asistencias de hoy. Un profesor solo recibe los dos indicadores operativos.
- La cifra económica incluye pagos de cuotas y material registrados, menos devoluciones realizadas durante el mes. Coincide con Informes. No representa beneficio ni una liquidación bancaria. Una disputa conserva sus incidencias y modifica el saldo pendiente de la cuota; no se vuelve a contabilizar como una devolución.
- Deuda significa cuota no anulada con vencimiento anterior al día local de su sede y saldo positivo. Un alumno se cuenta una vez, aunque deba varios meses. Las bajas de alumnos no perdonan deuda. Los ingresos y los registros históricos no desaparecen al desactivar una sede.
- El mes económico utiliza la zona del equipo, igual que Informes. Hoy utiliza la zona local de cada sede y la fecha de la clase. Se excluyen clases canceladas y registros de ausencia.
- Cada cifra abre su recorrido: alumnos activos, informes del mes, cuotas vencidas y agenda. Los enlaces conservan la sede. Los filtros de cuotas se aplican en SQL antes de paginar.
- Pasar lista es la acción principal. Añadir alumno es secundaria. Primeros pasos aparece cuando falta configuración; después se sustituye por accesos habituales. Las incidencias completas quedan después del resumen y de la agenda, conservando sus filtros y acciones.

## Composición e interacción

Cuatro columnas en escritorio amplio y dos en móvil. Cifras tabulares, iconos Lucide y texto que distingue los estados sin depender del color. El ámbar se reserva para deuda vencida. Las tarjetas completas son enlaces con foco visible, respuesta de navegación existente y transiciones de 180 ms que respetan movimiento reducido. No hay contadores animados que dificulten leer el importe.

La escala local de este panel usa títulos de 18 a 20 px, etiquetas de 12 a 14 px, cifras de 28 a 34 px y superficies con radio de 12 px. Los tonos verde y ámbar amplían los estados ya presentes en la aplicación. Las advertencias del detector sobre esos valores son de documentación de escala, no defectos de contraste comprobados. No se modifica la dirección visual de la web pública.

## Referencias

Se ha utilizado la jerarquía de indicadores y enlaces de [Statistics Card 7](https://preview.21st.dev/%40sean0205/components/statistics-card-7) y el catálogo público de [dashboard de 21st.dev](https://21st.dev/community/components/explore/ui-dashboard). La búsqueda de metadatos por CLI respondió 401; se consultaron las referencias públicas. No se recuperó código mediante operaciones de pago, no se instaló un componente y no se añadió una biblioteca de gráficos.

## Criterios de verificación

Las cifras deben coincidir con los registros y los informes, incluir todas las páginas y conservar RLS. Comprobar pagos parciales, devoluciones, disputas, cuotas de hoy y futuras, anulaciones y alumnos inactivos. En navegador, recorrer enlaces, cambiar sede, revisar ES/EN/PT, primer uso, permisos de profesor, foco, movimiento reducido y anchos de 320 y 390 px. Las capturas de pruebas solo contienen datos ficticios.

## Ingresos, cinturones y movimientos

La migración 64 entrega una única respuesta pequeña con seis meses naturales de ingresos, los diez movimientos más recientes y la distribución de niveles por deporte. Es una función invoker que conserva RLS. Un instructor recibe solo niveles, sin los datos económicos. El mes y los ingresos mantienen la definición de Informes; las devoluciones se restan en el mes en el que se registraron, incluso si el pago original era anterior. Puede existir un mes negativo.

Las barras son botones nativos, con selección visible, importe y desglose de cuotas, material y devoluciones. La lista desplegable de cifras ofrece otra forma de consultar los seis meses. En pantallas estrechas el gráfico permite desplazamiento interior para mantener controles de al menos 44 px, sin ensanchar la página. No hay interacción exclusiva al pasar el ratón ni contadores que dificulten leer.

El círculo presenta una disciplina cada vez. Se cuentan alumnos activos con inscripción activa en ese deporte. Cada persona puede estar en varios deportes; cada gráfico la cuenta una vez. Los grados o rayas no crean un segundo cinturón. Se conservan los nombres reales de nivel sin imponer equivalencias. Se muestran siete niveles y, si procede, un grupo de otros que conserva el total. Los colores solo ayudan a localizar: siempre hay etiqueta y cantidad.

Los movimientos incluyen pagos y devoluciones de cuotas y material, con signo, concepto, alumno cuando corresponde, sede, medio y fecha. Cinco filas iniciales y ampliación a diez reducen el recorrido en móvil. El enlace abre la ficha y su cuota o Material. Ver pagos abre el listado existente. No se utilizan movimientos de Stripe SaaS como ingresos de alumnos.

Referencias adicionales, consultadas en sus catálogos públicos sin recuperar código de pago: [Charts & KPI Cards](https://mcp.21st.dev/%40uvain/components/revenue-charts-kpi) y [gráficos de 21st.dev](https://mcp.21st.dev/community/components/s/chart). Se conservan CSS, React y Lucide existentes. La nueva dependencia PDF funciona exclusivamente en servidor; los gráficos no incorporan una biblioteca adicional.

El detector de Impeccable no encontró antipatrones y produjo avisos de escala y paleta. Se mantiene la escala local documentada en esta pantalla, las superficies blancas y azules existentes y los tonos de cinturón con etiquetas explícitas. Las capturas de escritorio y móvil y los recorridos con teclado, toque y movimiento reducido completan esa comprobación; un detector sin errores no acredita por sí solo la experiencia.
