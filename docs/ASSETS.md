# Activos de la página pública

## Presentación de producto V5 · 28/12/2026

Las copias de reproducción están en `public/presentations/gymindex-intro-v5-{es,en,pt}` con extensiones MP4, WebP y VTT. Vídeo H.264 1920 × 1080 a 30 fps en 4:2:0, audio AAC estéreo a 48 kHz y metadatos de inicio al principio del fichero. Cada copia web ocupa menos de 9 MB. Las portadas WebP miden 1440 × 810. El proyecto de edición independiente de Remotion, los originales y sus subtítulos se han entregado por separado en `.local/gymindex-presentation-v5/`.

La secuencia parte de las siluetas de jiu-jitsu de la propia web, con [créditos de las disciplinas](../public/sport-credits.txt). El material procede de [RDNE Stock project](https://www.pexels.com/video/men-practicing-martial-arts-8611711/) con [licencia Pexels](https://www.pexels.com/license/). Las capturas son de la simulación pública, con datos ficticios. El montaje, los cinturones animados y los gráficos se crearon para gymindex. La banda instrumental se generó con Sound para esta pieza. El editable incluye la licencia OFL de Manrope.

Fecha: 16 de octubre de 2026.

## Ilustración de disciplinas, 14/11/2026

Los once WebP de `intro-media/sports` ocupan 611 008 bytes. Cada uno contiene 48 fotogramas de tres segundos de movimiento. Cloudflare los sirve como archivos estáticos versionados. La portada carga el deporte visible y prepara el siguiente. `public/images/jiu-jitsu-points-v1.webp` sirve de imagen inicial y de alternativa estática.

Los puntos proceden de las siluetas y la luz de grabaciones de archivo. Las fuentes, las licencias y las atribuciones figuran en `public/sport-credits.txt`, enlazado en el pie de la portada. Las grabaciones originales y el proceso de edición se conservan en `.local/landing-particles-20261114`.

## Portada actual: fotografía aportada por el propietario

La portada usa `C:/Users/skr/Downloads/pexels-davidgari-11740028.jpg`, aportada expresamente para este uso. No representa clientes de gymindex y no se usa para reconocimiento facial. Original de 3745 por 4681 píxeles y 3385150 bytes, conservado fuera del repositorio.

Se sirven `public/images/tatami-progress-480-v1.webp` (16374 bytes) y `public/images/tatami-progress-960-v1.webp` (56724 bytes). Conversión con Sharp, WebP de calidad 78, orientación corregida y metadatos eliminados. Sin modificar a las personas. El navegador elige el tamaño con srcset. Son activos estáticos con caché pública anual; cualquier sustitución debe cambiar el sufijo de versión. No pasan por el optimizador de imágenes de Vercel.

La imagen generada descrita a continuación es la portada anterior. Ya no se muestra en esa sección. La demostración de asistencia sigue usando el archivo sintético `class-team.webp`.

## Fotografía ilustrativa

- Archivo servido: `public/images/academy-team.webp`, 147572 bytes antes de optimización de Next.js.
- Procedencia: imagen generada para este proyecto mediante imagegen, sin fotos de referencia ni personas reales aportadas.
- Original conservado fuera del repositorio: `C:/Users/skr/.codex/generated_images/01a141d5-90e3-7262-9944-fd09c90a7a0a/exec-7b1de26a-65c4-48ee-a13b-14476e1c7457.png`.
- Transformación: conversión a WebP con FFmpeg, calidad 85. Los encuadres se realizan mediante CSS; no se ha modificado el contenido fotográfico después de generarlo.
- Uso: portada y ejemplo de revisión de asistencia. La imagen no representa clientes ni alumnos reales. Las coincidencias de nombres del ejemplo están predefinidas; no existe reconocimiento facial.

Prompt original:

> Create a high-end editorial sports photograph for a modern martial arts academy software website. Landscape aspect ratio 3:2. Authentic documentary photography, not a website mockup, no graphics and absolutely no text or logos. A candid moment just before Brazilian jiu-jitsu training in a bright contemporary dojo: five fictional adult athletes, mixed genders and diverse appearances, wearing clean off-white and deep cobalt blue gi uniforms with simple belts, sitting or kneeling together at the edge of a deep blue tatami, one coach standing to the left casually discussing the session. Natural relaxed expressions, team camaraderie, no fighting pose, accurate hands and anatomical proportions. Wide architectural framing, large high windows, white plaster walls and warm light oak paneling. Directional afternoon sunlight makes long soft shadows across blue mats. Colour story rich ultramarine blue, warm white cotton, pale oak, natural skin. Premium sports magazine aesthetic, tactile woven fabric, shot on 35mm lens, restrained film grain, realistic documentary lighting, elegant composition, subjects clustered in central and right area, no brand identifiers, no real people, no watermarks.

## Tipografía e iconos

- Manrope, obtenida mediante `next/font/google` y servida localmente por Next.js. Conservar la licencia incluida en la distribución de la fuente.
- Lucide React para iconos de interfaz; versión y dependencia en package-lock.json.
- Marca gymindex provisional en SVG, creada para esta entrega. No se ha realizado búsqueda de marca o dominio.

## Referencias de composición

Las seis capturas del propietario son referencias visuales. No se reutilizan sus imágenes, marcas, testimonios o código. La referencia pública Container Scroll Animation de 21st.dev orienta el movimiento de perspectiva; la implementación es original y no se ha recuperado código de pago.

## Imagen aportada para la demostración de asistencia

- Archivo original aportado expresamente por el propietario: `C:/Users/skr/Downloads/Six-Man Martial Arts Team Portrait.png`, 1672 por 941 píxeles.
- El 16 de octubre de 2026 el propietario confirma que es una imagen generada con personas ficticias. Puede conservarse como activo sintético en el repositorio privado autorizado.
- Archivo servido: `public/images/class-team.webp`, 120360 bytes. Conversión a WebP, calidad 88, sin recorte ni modificación de las personas.
- Uso vigente desde el 13/11/2026. La demo sirve la foto WebP como activo estático, con carga diferida y dimensiones explícitas.
- La lista y las tres caras marcadas se definen en el código de la demo. Las coincidencias y las correcciones se simulan en el navegador con nombres inventados. Se reutiliza la silueta vectorial del móvil y las manos para la secuencia de captura. La demo funciona sin cámara, proveedor biométrico ni datos de pago.
