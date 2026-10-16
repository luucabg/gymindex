---
target_identity: "file:C:\\Users\\skr\\Desktop\\gymindex app\\src\\components\\landing-page.tsx"
target_fingerprint: "sha256:f4e5110eee271749396a0c3db0442715e19d2a31451b2bc6a7728b9f9bb0c73a"
target_path: "C:\\Users\\skr\\Desktop\\gymindex app\\src\\components\\landing-page.tsx"
timestamp: 2026-10-15T23-47-38Z
slug: src-components-landing-page-tsx
closed: true
---
DEGRADED: single-context. El usuario prohíbe delegar. Evaluación visual registrada antes del detector.

Objetivo: src/components/landing-page.tsx. Superficie pública local ES/EN.
Evidencia: escritorio 1440, portátil 1280, tableta 768 y móvil 390. Capturas de portada, producto, asistencia, academias, precios y preguntas en .design-research. La primera captura móvil se tomó durante la entrada; mobile-still sustituye esa evidencia.

La composición adapta el aire y la jerarquía de las referencias del usuario. El azul del tatami, la foto de equipo y las clases de BJJ y judo dan identidad concreta al producto. El calendario, la revisión de asistentes y el cálculo por sede explican el negocio sin testimonios inventados. La estructura sigue convenciones SaaS deliberadas, con variación entre foto, panel interactivo, proceso, calendario y cálculo.

Fortalezas: jerarquía clara; demos útiles con datos ficticios; separación explícita de funciones previstas y contratación no disponible.

Prioridades antes del pulido:
1. P1. La demo y las condiciones utilizan textos de 7 a 11 px. Ampliar tipografía de controles y notas, medir contraste. Afecta a lectura y comprensión de la simulación.
2. P2. Controles de sedes, periodo y pestañas tienen alturas menores de 44 px. Ampliar área táctil y usar al menos 16 px en entradas móviles.
3. P2. El ejemplo de asistencia sustituye su botón al avanzar sin dirigir el foco. Mantener el recorrido de teclado y anunciar el estado final.
4. P2. La imagen principal carga de forma diferida y el navegador la identifica como LCP. Dar prioridad solo a esa instancia.

Nielsen: estado 3, mundo real 4, control 3, consistencia 3, prevención 3, reconocimiento 3, eficiencia n/a (página comercial), estética 3, recuperación 3, ayuda 3. Total 28/36.
Carga: ocho criterios revisados, una debilidad en jerarquía de notas pequeñas. Pestañas de producto con cuatro opciones; disciplina con tres; precios con dos decisiones sucesivas. Preguntas frecuentes con seis opciones, agrupadas en un bloque secundario.
Recorrido emocional: promesa centrada en el equipo, comprensión mediante demo, cautela en biometría y precios, cierre con vuelta a la demo. No existe captación conectada en esta entrega.
Personas: Jordan puede confundir detalle pequeño con función real; Casey encuentra controles demasiado pequeños; Sam pierde la continuidad de foco en asistencia. Propietario de varias sedes puede comparar importes y capacidad sin calcularlos mentalmente.
Questions skipped: el usuario delegó las decisiones reversibles de diseño y autorizó la implementación y sus correcciones. No falta una decisión esencial.
