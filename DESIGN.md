---
name: gymindex
description: Gestión de academias con el equipo en primer plano.
colors:
  primary: "#2946cf"
  primary-deep: "#2038a7"
  paper: "#fafaf7"
  ink: "#202a33"
  muted: "#60686f"
  line: "#e3e5e1"
  white: "#ffffff"
  success: "#286444"
typography:
  caption:
    fontSize: "12px"
  note:
    fontSize: "13px"
  control-label:
    fontSize: "14px"
  section-label:
    fontSize: "18px"
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(60px, 6.4vw, 92px)"
    fontWeight: 570
    lineHeight: 1.06
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "15px"
    fontWeight: 400
rounded:
  control: "8px"
  surface: "18px"
spacing:
  small: "8px"
  medium: "16px"
  large: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    height: "50px"
    padding: "0 23px"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    height: "50px"
---

# Design System: gymindex

## Overview

**Creative North Star: "El equipo en el tatami"**

Una interfaz clara, luminosa y tranquila. La fotografía aporta el contexto deportivo; la agenda y los controles explican la gestión. El diseño público mantiene espacio entre mensajes y mayor densidad dentro de las demostraciones.

Características: tipografía amplia, azul del tatami, blancos cálidos y controles con estados explícitos. Se conserva la identidad de gymindex en la web, los paneles y los correos.

## Colors

El azul principal identifica acciones y selección. La tinta oscura sostiene los titulares; el papel y el blanco separan la página de las interfaces de ejemplo. El gris de apoyo debe conservar contraste suficiente, incluso sobre superficies coloreadas.

Los estados añaden texto junto al color. Una cuota pendiente o un alumno pausado no se distingue únicamente por su tono.

## Typography

Manrope se sirve mediante fuentes locales generadas por Next.js. El titular principal usa dos líneas; los títulos de sección establecen una segunda voz en gris. Los párrafos explicativos tienen medida contenida y altura de línea amplia.

Los correos usan Arial, Helvetica y sans-serif del sistema para no depender de fuentes externas. Conservan el logo, el azul principal, el tamaño legible y la separación entre texto y acción.

Los controles y las notas de la demo usan al menos 12 px. En móvil, los campos de texto y selectores usan 16 px. El listado privado de alumnos utiliza tarjetas en móvil y tablet, y una tabla en escritorio.

## Layout

Contenedor máximo de 1240 px, con márgenes laterales que se reducen en móvil. Puntos de adaptación observados: 1100, 800 y 540 px. El móvil muestra primero el equipo y después el producto; la navegación de la demo se convierte en una fila de cuatro controles con icono y texto.

La página alterna composiciones amplias, panel de producto, proceso de revisión, calendario, inventario y precios. La jerarquía y la secuencia comercial se documentan en docs/PUBLIC_SITE_DESIGN.md. Los paneles privados priorizan la tarea, la sede seleccionada y los permisos del usuario.

## Elevation & Depth

Las superficies se distinguen por fondo y borde fino. Las sombras suaves sitúan las demostraciones sobre su marco. El panel de producto mantiene su altura al cambiar pestañas y no tiene perspectiva ni desplazamiento animado. El titular alterna palabras cada 3,2 segundos, sin control visible por petición del propietario; no rota con movimiento reducido. Los precios combinan cifras rodantes por posición decimal y un selector anual verde con porcentaje e importe del ahorro; se respeta el movimiento reducido.

## Shapes

Controles de esquinas moderadas y superficies algo más redondeadas. La marca utiliza una cuadrícula sencilla inspirada en módulos de tatami. No representa una identidad comercial registrada.

## Components

- Botones: azul para la acción principal, tinta para acciones complementarias. Foco visible y respuesta breve; el desplazamiento de hover solo se aplica a punteros precisos.
- Navegación: enlaces reales, salto al contenido y menú móvil con cierre mediante Escape.
- Pestañas: selección visible, estado ARIA y navegación con teclado. El contenido sigue disponible con movimiento reducido.
- Demostraciones: un solo panel con etiqueta DEMO y datos sintéticos. El recorrido fotográfico usa la indicación Ejemplo de clase y una foto predefinida, sin permitir cargas reales. No se muestran notas de desarrollo por indicación del propietario.
- Precios: periodo y número de sedes con importe animado, desglose estable y ahorro anual calculado. El registro permite probar siete días sin tarjeta. La contratación SaaS está conectada a Stripe y respeta los días de prueba restantes. Estado efectivo y límites en docs/PROJECT_STATUS.md.
- Preguntas: elementos details y summary nativos, con respuesta expandida y foco visible.

## Do's and Don'ts

- Usar imágenes deportivas relevantes y documentar su procedencia.
- Mantener contraste, áreas táctiles y legibilidad antes que densidad.
- Mostrar estados, límites y recuperación junto al control correspondiente.
- No introducir testimonios, clientes, reconocimientos ni resultados comerciales sin evidencia.
- No presentar una simulación como una función conectada.
- No añadir movimiento continuo ni bloquear el desplazamiento del usuario.


## Cuenta personal, 19/10/2026

Impeccable mantiene la marca y los componentes existentes. Consulta real de Arc:
`private profile timeline permissions sharing`; se revisó su referencia timeline.
Consulta gratuita 21st: `student profile private sharing activity timeline`.
Se adopta la secuencia cronológica con academia emisora y confirmación explícita.
Se descartan estadísticas públicas, desplazamiento automático y nuevas librerías.
Tres destinos móviles: Mi progreso, Compartir y Mi cuenta. Las acciones indican
qué datos se comparten, con quién y durante cuánto tiempo. Las capturas de
escritorio y móvil se guardan fuera de Git en .local/student-accounts.
