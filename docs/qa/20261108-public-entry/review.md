# Revisión final de portada y accesos

disposition: ship

Revisión ejecutada en un único contexto por instrucción expresa de no delegar. Dictamen limitado a esta portada y sus entradas públicas. No aprueba globalmente el piloto ni activa proveedores. Se han abierto las capturas de escritorio, portátil, tablet, móvil y los estados de precio y cierre. Se descarta como evidencia la captura automática de un elemento más alto que la pantalla: sus capas fijas se intercalaban. Se usan capturas del desplazamiento real a precio e inclusiones.

## persistence

PRODUCT.md y DESIGN.md conservan la marca. La composición de esta portada queda registrada en PUBLIC_SITE_DESIGN, con investigación y consultas reales. Arc MCP y Context7 no están expuestos; se usaron el catálogo y markdown públicos de Arc y documentación oficial de Next.js. La consulta gratuita autenticada de 21st y su preview sí se ejecutaron. No se ha rehecho el sistema global ni generado animación, vídeo o audio nuevos.

## fidelity

| Elemento | Resultado | Evidencia |
| --- | --- | --- |
| Tipo | Coincide | Manrope, escala de titulares e interfaces de la marca; alineación corregida |
| Material | Coincide | Fotografía deportiva aportada y panel funcional con datos ficticios y etiqueta DEMO |
| Fondo | Coincide | Papel #fafaf7 y azul #2946cf existentes |
| Acción principal | Adaptación autorizada | El propietario pidió hacer la portada más intuitiva para contratar; registro visible, sin tarjeta e importe posterior |
| Móvil | Adaptación comprobada | Siete anchuras de 320 a 1440, sin desbordamiento. Demo a tres columnas en la anchura mínima, sin etiquetas pegadas |
| Acceso personal | Comprobado | Soy alumno conserva el destino training al entrar o registrarse |
| Precio | Comprobado | Importes 49/29 y 490/290 conservados, cálculo de sedes y ahorro, sin contratar al seleccionar |
| Metadatos | Comprobado | Solo el host principal en entorno production permite indexar la portada. Staging, desarrollo, previews y rutas de acceso conservan noindex; contraste alojado aprobado en los tres idiomas de ambos dominios |

## ceiling

Se mantiene la expresión visual existente. No se añaden adornos, prueba social, vídeo ni efectos para satisfacer una plantilla. El inspector general de estilo devolvió 12 fallos y 5 avisos en la primera ejecución, conservados en el registro local; no se declara aprobado. Confunde los rodillos numéricos ocultos con titulares y aplica prohibiciones de bordes, sombras y papel que no son las reglas de esta marca. El panel real conserva sus controles y densidad. Se retiró la etiqueta superior redundante y se corrigieron tamaños, alineación y proximidad a partir de capturas. El detector estático Impeccable no devolvió hallazgos. Ni ese detector ni el dictamen demuestran un aumento de conversión o conformidad WCAG completa.

## material_fixes

Resueltos: titular centrado dentro de un bloque alineado a la izquierda; encabezado de precio demasiado largo; descuento y grupos de demo pequeños; Escape fuera de header en WebKit; etiquetas pegadas a 320 px. Las dos últimas correcciones tienen reproducción fallida y repetición aprobada. La política de indexación se ha contrastado en los dominios publicados: principal indexable y staging noindex.

## keep

Conservar marca, idiomas, accesos diferenciados, demo honesta, condiciones visibles y controles de activación. No afirmar que Square deportivo o biometría están activos.

## Comprobaciones y límites

Puerta completa local: 142 unitarias, 134 DB, tipos, lint y compilación aprobados. Tras el ajuste final de CSS y metadatos: nueva compilación, tipos, lint y 56 recorridos públicos sobre esa compilación aprobados. Seis comprobaciones públicas de PWA aprobadas: hidratación lenta, instalación, manifiestos, iconos y recuperación sin conexión, con Chrome, Android emulado y WebKit móvil. No se han repetido operaciones privadas con Auth ni pasarelas externas para este cambio de portada.

Se conserva la prueba original de tabulación en Chrome. WebKit móvil omite por configuración los enlaces al pulsar Tab, también en la versión anterior publicada; la variante WebKit ejecuta los demás recorridos y prueba Escape. No se ha modificado su aserción para conseguir verde. Referencias: https://github.com/microsoft/playwright/issues/5609 y https://developer.apple.com/documentation/webkit/wkpreferences/tabfocuseslinks.

Las tipografías se ven más finas en este WebKit de Windows tanto antes como después, con pesos calculados 570/650 y la misma fuente cargada. No se introduce una corrección global de fuente sin reproducirlo en iPhone físico. Las capturas no sustituyen la validación del teléfono ni del entrenador.

Medición de alcance limitado: props JSON de la cabecera de 8455 a 239 bytes; no equivale al tamaño total de la página ni a ahorro facturado. CSS nuevo comprimido: 1807 bytes. Sin dependencias nuevas. Los borradores, cuentas, cuotas, pagos, RLS y retención no cambian.

## Publicación comprobada

Cierre de publicación: código 4888e214b22276fddb83cf5451efdb2539fba4b7, CI 42524396727 aprobada. Producción dpl_DQAcRLwpaTnADvsh6bmzZ8kcky7L y staging dpl_BJhnkpysPPd1Cc1ALbU8AgGwoKUQ, ambos READY, puerta propia del mismo commit aprobada y alias comprobados. Diecisiete controles HTTP, metadatos ES/EN/PT y esquema 106 comprobados. Veintiocho recorridos públicos adicionales aprobados en los dos dominios, Chrome y WebKit, sin enviar formularios. Toques de WebKit comprobados en producción para registro, alumno, menú y precio anual de dos sedes. Sin errores de página. No equivale a iPhone físico, nueva contratación real ni una prueba privada completa. Square deportivo real y biometría siguen cerrados.

Captura .local/conversion-20261108/published-mobile.png revisada con el código publicado. La validación del teléfono físico sigue pendiente.

El commit de cierre cambia únicamente siete archivos Markdown. Conserva los artefactos del código verificado y utiliza [skip ci] para no repetir la suite por el registro de resultados. La CI citada corresponde al commit de código exacto de ambos despliegues, con sus dos puertas independientes aprobadas. No se modifica la configuración de publicación ni sus controles.

Evidencia saneada del cierre:

```json
{
  "at": "2026-11-08T21:42:19.457Z",
  "sourceCommit": "4888e214b22276fddb83cf5451efdb2539fba4b7",
  "ci": {
    "id": 42524396727,
    "conclusion": "success"
  },
  "deployments": [
    {
      "name": "gymindex",
      "id": "dpl_DQAcRLwpaTnADvsh6bmzZ8kcky7L",
      "state": "READY",
      "gate": true,
      "aliased": true
    },
    {
      "name": "gymindex-staging",
      "id": "dpl_BJhnkpysPPd1Cc1ALbU8AgGwoKUQ",
      "state": "READY",
      "gate": true,
      "aliased": true
    }
  ],
  "httpChecks": 17,
  "hostedBrowserTests": 28,
  "publicMetadata": [
    {
      "host": "gymindex.app",
      "locale": "es",
      "robots": "index, follow"
    },
    {
      "host": "gymindex.app",
      "locale": "en",
      "robots": "index, follow"
    },
    {
      "host": "gymindex.app",
      "locale": "pt",
      "robots": "index, follow"
    },
    {
      "host": "staging.gymindex.app",
      "locale": "es",
      "robots": "noindex, nofollow"
    },
    {
      "host": "staging.gymindex.app",
      "locale": "en",
      "robots": "noindex, nofollow"
    },
    {
      "host": "staging.gymindex.app",
      "locale": "pt",
      "robots": "noindex, nofollow"
    }
  ],
  "schemaVersion": 106,
  "productionRecognitionDisabled": true,
  "noRealPaymentsActivated": true,
  "touch": {
    "at": "2026-11-08T21:30:16.283Z",
    "host": "gymindex.app",
    "engine": "WebKit",
    "synthesizedTouch": true,
    "physicalPhone": false,
    "trialEntry": true,
    "studentEntry": true,
    "menuOutsideAndAnchor": true,
    "annualTwoLocations": 780,
    "pageErrors": 0,
    "formsSubmitted": false,
    "realCharges": false
  },
  "limitations": [
    "Physical iPhone not tested",
    "No new account, email or payment submitted",
    "No private dashboard audit in this change"
  ]
}
```
