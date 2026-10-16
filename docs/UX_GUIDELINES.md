# Interfaz y experiencia de uso

Propuesta de diseño, no una identidad visual aprobada por el propietario.

## Dirección

Panel de operaciones claro, sobrio y rápido de usar. Priorizar tablas legibles,
búsqueda, filtros y acciones evidentes. No confundir este trabajo con una landing
promocional, un dashboard de criptomonedas ni una app para contar repeticiones.

Diseño claro por defecto, tipografía del sistema, fondos neutros y un color de
acento consistente. Evitar imágenes decorativas, gráficos sin utilidad, degradados
excesivos y tarjetas enormes con métricas inventadas. La marca es sustituible.

## Navegación propuesta

Barra lateral en escritorio y navegación adaptable en móvil:
- Resumen.
- Alumnos.
- Clases y asistencias.
- Cobros.
- Inventario y ventas.
- Informes.
- Configuración.

Selector persistente de organización y sede. Mostrar claramente qué sede se está
operando antes de pasar lista, cobrar o ajustar inventario. Al cambiar organización,
limpiar datos y cachés de la anterior; no solo cambiar el título.

## Pantallas prioritarias

### Resumen

Filtros de sede y periodo. Próximas clases, incidencias de cobro, alumnos activos
y stock bajo. Los importes muestran moneda y periodo. En demo, aviso visible
`DEMO · datos ficticios · sin cobros reales`.

### Alumnos

Tabla buscable, filtros por estado/sede/disciplina, alta y ficha. No exponer fecha
de nacimiento, contacto ni deudas a quien no deba verlo. No exigir email único por
alumno: hermanos pueden compartir el correo del pagador.

### Clases

Calendario o lista útil, sesión y botón «Pasar lista». Móvil: selección manual
sencilla, contador y guardado claro. Mostrar clases canceladas sin mezclarlas con
asistencias reales. Fechas y horarios según la sede, no según el ordenador del profesor.

### Foto de clase

Flujo guiado: clase → carga → procesamiento → revisión → confirmación.
Mostrar qué ocurre, permitir abandonar la pantalla sin perder el trabajo persistido
y explicar errores de formato/calidad. No presentar un porcentaje como certeza.
Un rostro sin coincidencia queda «Sin identificar». Si falta proveedor, mostrar
«Reconocimiento no configurado»; no un botón que siempre simule éxito.

### Cobros

Separar lo pendiente de lo cobrado. Mostrar alumno/pagador, concepto, periodo,
importe, método y estado. Confirmación explícita para cobrar, devolver o corregir.
No incluir formularios propios de número de tarjeta o CVC.

### Inventario

Producto, variante, sede, disponible/reservado y movimientos. Venta con selección
de SKU/talla y estados de pago/entrega. Explicar un fallo de stock sin duplicar pedidos.

## Comportamiento transversal

- Estados de carga, vacío, éxito y fallo en cada pantalla; conservar formularios
  cuando una validación falla. Errores accionables, no solo «algo ha ido mal».
- Navegación por teclado, foco visible, etiquetas y mensajes asociados a campos.
  Contraste suficiente; un estado no se distingue solo por color.
- Interfaz usable a 390 px de ancho y en portátil. Las tablas pueden desplazarse
  dentro de su contenedor, pero la página no debe desbordarse entera.
- Idiomas es-ES/en desde una estructura de traducciones. Nombres propios sin traducir.
- Confirmar acciones destructivas; no ofrecer «deshacer» financiero si realmente
  requiere una nueva operación de devolución o un asiento compensatorio.
- Funciones aún no construidas se indican como pendientes, no con datos inventados
  que parezcan venir de una integración real.

## Primera entrega visual

Shell, selector de sede, resumen, lista de alumnos y lista de clases con fixtures.
La navegación puede mostrar módulos pendientes correctamente etiquetados. No es
necesario diseñar todas las pantallas de la primera versión antes de validar datos.
