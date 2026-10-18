# Representación de cinturones BJJ

19/10/2026. El dibujo representa un registro, sin certificar aptitud o condición
de profesor. No modifica edades ni permanencias para graduar.

## Categoría Negro y nivel exacto

El selector BJJ y BJJ Gi ofrece una sola categoría Negro, de 0 a 10 grados.
Los grados 7, 8, 9 y 10 cambian el nombre y el dibujo sin exigir elegir otro
cinturón: Negro / Rojo en el 7, Rojo / blanco en el 8 y Rojo en el 9 y 10.
Siguiente grado mantiene esa secuencia y el 10 no permite otro ascenso.

El nivel físico exacto sigue guardándose para conservar el historial y las
horas desde cada graduación. La migración 72 agrupa esas apariencias bajo Negro
en los gráficos antes de limitar categorías, sin reescribir alumnos o historial.
Judo, Grappling, niveles infantiles y personalizados mantienen sus reglas.
La corrección del nivel permite escribir los grados o usar botones de 48 px,
con límites, teclado y previsualización antes de guardar. Tras guardar y recargar
se conserva la categoría y el grado confirmados.

| Cinturón | Franja de graduación | Marcas |
| --- | --- | --- |
| Blanco, azul, morado y marrón | Negra | Hasta cuatro blancas |
| Negro, grados 0 a 6 | Roja entre dos bandas blancas | Cero a seis blancas; las bandas límite no cuentan como grados |
| Coral rojo/negro, grado 7 | Blanca con bordes plateados | Siete rojas |
| Coral rojo/blanco, grado 8 | Blanca con bordes plateados | Ocho rojas |
| Rojo, grados 9/10 | Blanca con bordes dorados | Nueve/diez rojas |

El cuerpo del coral es segmentado y el del rojo liso. Las marcas se afinan un
45 % respecto a la primera implementación, tras el segundo ajuste solicitado.
Se conservan las posiciones reservadas y los márgenes de la franja. Se aplica
también al listado compacto, al negro y a los cinturones superiores. El primer
grado ocupa el extremo derecho de su franja y los siguientes avanzan hacia
la izquierda; el dibujo mantiene explícitamente este sentido en cualquier idioma.
La vista compacta utiliza el mismo criterio. El número acompaña siempre al dibujo,
decorativo para lectores de pantalla. Infantiles y niveles propios conservan el
sistema existente; Grappling no hereda estas franjas. La confirmación del 10.º
explica su reserva a los pioneros del BJJ por IBJJF.

Fuentes primarias:

- [Sistema de graduación IBJJF](https://ibjjf.com/graduation-system), documento
  enlazado 20260611_IBJJF_Graduacao_EN.pdf. Descargado y leído el 19/10/2026,
  apartados 1.3.1/1.3.2 en página 5, 1.3.3/1.3.4/1.3.5 en página 6 y 4.1 en
  página 10. Páginas 5 y 6 renderizadas con Poppler e inspeccionadas. Copia y
  renderizados locales ignorados en .local/student-profile-ux.
- [Uniforme IBJJF](https://ibjjf.com/uniform): admite punta roja o blanca en el
  negro de competición. Se sigue el dibujo de graduación sin inferir una
  credencial de instructor por el color de la franja.
