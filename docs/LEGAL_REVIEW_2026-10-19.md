# Documentos y aceptación del 19/10/2026

## Alcance y decisiones

Condiciones, privacidad, encargo de tratamiento, cookies y aviso legal en ES/EN/PT.
La identidad del prestador procede de la configuración confirmada por el titular,
sin copiar datos personales al código. Se conservan los precios, Stripe SaaS,
Square deportivo y los límites de activación facial. No se contratan proveedores
ni se ejecutan cobros. La versión publicada anterior permanece accesible mediante
`?version=2026-10-18` en condiciones y privacidad.

La contratación se explica con aceptación expresa, revisión del importe y
confirmación. Visitar la web no equivale a aceptar un contrato. La privacidad se
presenta como información, sin convertir el consentimiento en base jurídica
universal. No se incluyen una exención total de responsabilidad, una renuncia
automática de consumidores ni un fuero obligatorio inventado.

El titular ha autorizado 30 días de conservación para nuevos equipos. La migración
73 sustituye únicamente la función de inscripción futura. No actualiza fechas de
equipos existentes ni incorpora los excluidos. Los avisos calculan 14 o 30 días a
partir de las fechas almacenadas. Los avisos del panel y el control de borrado
siguen usando esas mismas fechas.

## Aceptación verificable

El registro exige una casilla sin marcar y una versión vigente. El servidor
rechaza formularios sin aceptación aunque se omita la validación del navegador.
Un trigger de alta guarda usuario, versión, idioma, ámbito y fecha del servidor
en `account_terms_acceptances`. No toma cambios posteriores de los metadatos de
Auth como nuevas aceptaciones. No se utilizan esos metadatos para conceder roles.

Crear el equipo exige otra aceptación en representación de la academia, incluyendo
el encargo de tratamiento. La función autenticada verifica usuario confirmado,
versión e idioma. Los reintentos no cambian la primera fecha. La evidencia solo es
legible por su usuario, sin escrituras directas de los clientes. No se han
rellenado aceptaciones de usuarios antiguos. Una invitación o alta administrativa
no se presenta como un contrato aceptado.

Esta evidencia acredita la acción de la cuenta, no una firma electrónica
cualificada ni la comprobación independiente de poderes de representación. La
confirmación de correo sigue siendo necesaria para usar el panel.

## Fuentes primarias consultadas

- [LSSI, Ley 34/2002](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758),
  identificación, información previa y confirmación de contratación, artículos
  10, 21, 22, 27 y 28.
- [Ley 7/1998](https://www.boe.es/eli/es/l/1998/04/13/7/con), incorporación de
  condiciones generales, artículos 5 y 7.
- [RDL 1/2007](https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555), condición de
  consumidor, contratación a distancia y desistimiento cuando corresponda.
- [RGPD](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679),
  bases, transparencia, encargo, seguridad, incidentes, impacto y transferencias.
- [Guía de contratos de la AEPD](https://www.aepd.es/guias/guia-directrices-contratos.pdf),
  contenido del encargo conforme al artículo 28 del RGPD.
- [Reglamento de Datos](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32023R2854)
  y [explicación de la Comisión](https://digital-strategy.ec.europa.eu/en/factpages/data-act-explained),
  cambio de proveedor y alcance de la excepción de evaluación no productiva.
- [Cookies, AEPD](https://www.aepd.es/recurso-multimedia/guia-sobre-el-uso-de-las-cookies),
  tecnologías necesarias y elección previa para otras finalidades.
- Acuerdos publicados por [Vercel](https://vercel.com/legal/dpa),
  [Supabase](https://supabase.com/legal/customer-resources/data-processing-addendum),
  [Cloudflare](https://www.cloudflare.com/cloudflarecustomer-dpa/) y
  [Resend](https://resend.com/legal/dpa). Consultar un texto público no demuestra
  que la cuenta concreta tenga formalizado cada documento o garantía.

## Límites y trabajo pendiente

Los documentos son una implementación contractual y de transparencia apoyada en
fuentes primarias, no un dictamen de abogado ni una certificación de cumplimiento.
Antes de declarar cumplimiento integral, el titular debe validar con asesoría:
su situación profesional y fiscal, la información identificativa, los contratos
efectivamente aplicables a cada cuenta de proveedor, destinos de acceso y
transferencias, inventario de tratamientos y plazos de documentación obligatoria.
No se han activado impuestos automáticos ni alterado las instrucciones de precio.

El plazo de 30 días tras la prueba no sustituye el procedimiento del Reglamento de
Datos: cuando resulte aplicable, la recuperación mínima se computa tras el período
transitorio correspondiente. El producto exporta registros CSV/JSON, no archivos.
La devolución completa de archivos y el cambio de proveedor requieren soporte;
no hay todavía un recorrido automático de migración o suspensión por reclamación.

Procedimiento operativo pendiente de una solicitud real: verificar al titular y
el equipo, registrar alcance y fecha, comprobar que no esté ya en purga, conservar
los datos durante los plazos obligatorios y acordar la entrega segura. La pausa
global existente `configure_trial_policy(false)` detiene nuevas inscripciones y
el avance y purga de pruebas, pero no debe confundirse con una retención específica
por equipo ni con la detención de archivos que ya hayan expirado. Si una solicitud
requiere actuar sobre registros reales o parar la limpieza, aplicar el procedimiento
de incidentes con autorización y comprobación de archivos. No bastaría con cambiar
`hold_reason`, porque el ejecutor lo recalcula. No se ha ejecutado esta pausa en
producción. Automatizar la conservación específica y la exportación de archivos es
el siguiente trabajo necesario para hacer autoservicio ese recorrido.

Los documentos no habilitan biometría ni sustituyen la evaluación y documentación
de cada academia. El servicio facial real sigue desactivado. Las traducciones ES,
EN y PT no equivalen a una validación profesional para todas las jurisdicciones.

## Verificación

Pruebas de migración desde la versión 72: equipos excluidos, plazos antiguos de
14 días intactos y nuevos de 30; evidencia sin relleno retroactivo, privacidad,
inmutabilidad, reintento y rechazo de usuario no confirmado. Registro real local
con Supabase Auth, envío a Mailpit, confirmación y onboarding en ES/EN/PT.
La lista definitiva de resultados, publicaciones y límites está en HANDOFF_LATEST.
