# Contratación internacional de gymindex

La [revisión de 28 de diciembre](LEGAL_REVIEW_2026-12-28.md) amplía los controles para España, Brasil, Georgia y Rusia. Esta página conserva las decisiones de octubre.

Revisión del 31 de octubre de 2026. La preparación por entorno se registra en RELEASE_READINESS.md. Este documento conserva las fuentes y los límites de la ampliación.

## Decisiones de implementación

- Alta de academias en ES, IE, PT, DE, FR, PL, IT, NL, BR, GE, US y GB. Italia y Países Bajos se añaden por compartir el marco europeo. Se conservan los países anteriores.
- Selección explícita del país que contrata y del huso local. Georgia usa GE y Asia/Tbilisi. Brasil y Estados Unidos ofrecen varias zonas. Cada sede conserva su hora independiente.
- Precios actuales en EUR. El contrato mensual se renueva por mes natural de suscripción, con los días de prueba restantes. Se informa de posibles conversiones del banco del cliente.
- Stripe sigue cobrando la suscripción de las academias. La disponibilidad de Square y la habilitación biométrica se evalúan de forma independiente.
- Nueva versión jurídica 2026-10-31. Se conserva el texto 2026-10-19, su URL y las aceptaciones históricas. La migración admite ambas versiones durante la publicación.
- Notas por país en su idioma, con fuentes oficiales. La interfaz y el contrato completo conservan ES/EN/PT. Las notas locales tienen alcance informativo y no acreditan una revisión jurídica profesional.

## Hallazgos contrastados

El alta anterior ofrecía ES, IE, PT, BR y GB. La base admitía otros códigos de país, pero faltaban las opciones y varios husos en la interfaz. Stripe ya exige dirección de facturación en las operaciones SaaS actuales y guarda el nombre y dirección del cliente. Su cuenta española puede vender internacionalmente. Esto no demuestra aceptación de toda tarjeta, métodos locales, obligaciones fiscales satisfechas ni recepción bancaria en cada país.

La condición anterior describía un plazo general de desistimiento de 14 días. Se ha sustituido por la aplicación territorial de los derechos imperativos, distinguiendo UE y Brasil. El fin profesional no excluye automáticamente toda protección de consumidores. El contrato de tratamiento incorpora obligaciones territoriales condicionales para LGPD, Georgia y prestadores de servicios sujetos a California.

## Validaciones pendientes que afectan a la apertura comercial

1. El titular confirma los precios EUR y asume la gestión fiscal y de facturación. Esa decisión está cerrada para la implementación. No se añaden cálculos ni servicios fiscales, ni se afirma que el software acredite sus obligaciones particulares.
2. Definir facturas, identificación fiscal B2B y validación de números fiscales. No se han activado Stripe Tax ni registros fiscales supuestos. El cálculo fiscal correcto no queda acreditado por cobrar 49 EUR.
3. Revisar las cláusulas y las traducciones locales con asesor cualificado antes de anunciar cumplimiento integral. Para Alemania, determinar si algún contratante puede ser consumidor y si exige el recorrido público de cancelación del §312k BGB. Para Polonia, evaluar la protección de determinadas personas autónomas. La presencia de un portal privado de Stripe no acredita por sí sola todos esos requisitos.
4. Estados Unidos requiere conocer los estados aplicables, umbrales, avisos de renovación, reglas de privacidad y posibles obligaciones fiscales. El campo de país US no resuelve estas diferencias.
5. Confirmar los mecanismos de las transferencias efectivas de cada proveedor. Brasil reconoce adecuación UE/EEE desde 2026, con obligaciones para transferencias posteriores. Para Georgia deben revisarse las garantías aplicables del artículo 37 y su texto consolidado vigente.
6. Los consentimientos biométricos existentes cubren determinadas jurisdicciones. Esta entrega no añade plantillas nativas de consentimiento para Francia, Polonia, Italia, Países Bajos o estados de EE. UU. Se mantiene la revisión local exigida y los controles de activación. Tampoco amplía Square a vendedores de países no soportados.
7. Los correos de producto conservan ES/EN/PT. Las traducciones completas alemana, francesa, polaca, georgiana, italiana y neerlandesa quedan pendientes. Las notas por país no equivalen a una traducción integral.

## Fuentes oficiales consultadas

- Disponibilidad internacional de Stripe. https://stripe.com/global
- Recogida de identificación fiscal en Checkout, independiente de contratar Stripe Tax. https://docs.stripe.com/tax/checkout/tax-ids
- Tarjetas ficticias internacionales y autenticación. https://docs.stripe.com/testing
- IVA transfronterizo y distinción empresarial. https://europa.eu/youreurope/business/finance-and-tax/vat/cross-border-vat/index_en.htm
- Facturación europea. https://taxation-customs.ec.europa.eu/taxation/vat/vat-businesses/invoicing_en
- Transferencias bajo RGPD. https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/rules-international-data-transfers_en
- Alemania, cancelación de contratos con consumidores. https://www.gesetze-im-internet.de/bgb/__312k.html
- Francia, obligaciones del subcontratante. https://www.cnil.fr/fr/qualification-juridique-sous-traitance
- Polonia, artículo 28 y responsabilidades. https://www.uodo.gov.pl/pl/676/4258
- Polonia, personas autónomas y protección del consumidor. https://wiih.rzeszow.pl/dla-konsumenta-/czy-jestem-konsumentem
- Brasil, mecanismos de transferencia y adecuación UE/EEE. https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados
- Brasil, CDC artículo 49. https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm
- Georgia, ley consolidada y autoridad. https://matsne.gov.ge/document/view/5827307 y https://pdp.sao.ge/en
- California, texto vigente en 2026. https://cppa.ca.gov/regulations/pdf/ccpa_statute_eff_20260101.pdf
- Estados Unidos, ROSCA. https://www.ftc.gov/legal-library/browse/statutes/restore-online-shoppers-confidence-act
- Reino Unido, transferencias. https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-guide-to-international-transfers/

La normativa y los proveedores pueden cambiar. Las fuentes anteriores apoyan las decisiones concretas y no certifican por sí solas la operación publicada.

## Prueba reproducible

Con Supabase local preparado mediante scripts/local-v3.mjs, ejecutar npm run
test:international. La suite usa usuarios ficticios y correo local, conserva
las aserciones de retorno, aislamiento y recuperación y comprueba 14 y 30 días.
La configuración de Stripe del servidor de esta suite es ficticia y solo permite
mostrar la interfaz. La evidencia externa procede de la API Sandbox y del
recorrido alojado separado. Nunca equivale a una prueba de cargo real.
