# Estado del proyecto

Actualizado: 16 de octubre de 2026.

## Hechos observados

- Carpeta local inspeccionada y editable: `C:\Users\skr\Desktop\gymindex app`.
- Documentación inicial conservada. Existe una página pública Next.js/TypeScript; no existe todavía una aplicación privada de gestión.
- Entorno comprobado: Node.js 24.19.0, npm 11.17.0, Git y Docker disponibles. No se ha iniciado una base de datos ni se ha conectado ningún proveedor.
- Dependencias fijadas mediante package-lock.json: Next.js 16.4.2, React 19.3.1, Motion 14.3.0 y TypeScript 5.9.3. ESLint y Playwright están configurados.
- La carpeta no era un repositorio Git al empezar. No se ha creado un commit ni un despliegue.

## Alcance confirmado

El producto sigue siendo un SaaS para alumnos, cuotas, clases, asistencia por foto e inventario. Caso inicial: Felipe, Mislata y Cork. Debe admitir otras organizaciones y disciplinas.

La petición vigente limita esta entrega a la página pública, explicativa, animada y adaptable a móvil. Primero frontend. Destino previsto por el propietario: Vercel, Supabase y Cloudflare R2, sin conexión ni contratación en esta entrega.

## Entrega del 16 de octubre de 2026

- Rutas `/es`, `/en` y `/pt`, metadatos y redirección inicial a español.
- Portada con fotografía ilustrativa de adultos ficticios, una agenda de altura fija y titular con palabras alternas.
- Demo local: alumnos, búsqueda por nombre, cambio de sede, clases, selección de asistentes y estado de cuotas. Incluye asistencias acumuladas, grados y fechas de pago y renovación. Sin persistencia ni llamadas externas.
- Demostración de revisión de asistencia por foto, con coincidencias predefinidas. No realiza reconocimiento facial.
- Explicación por disciplinas, inventario ilustrativo, calculadora de precios, preguntas frecuentes y menú móvil.
- Fuente Manrope servida localmente, imagen WebP optimizada, preferencia de movimiento reducido y controles de teclado.
- Documentos nuevos: PRODUCT.md, DESIGN.md, docs/PUBLIC_SITE_DESIGN.md, docs/PUBLIC_SITE_QA.md y docs/ASSETS.md.

## Revisión solicitada por el propietario

El propietario pidió reforzar el reconocimiento facial y orientar la página a venta, sin avisos públicos de desarrollo. La página explica foto de grupo, revisión y asistencia vinculada a clase, fecha y hora. Se han eliminado el segundo panel interactivo y las notas públicas de provisionalidad. Se conserva una demostración identificada como DEMO y un ejemplo de clase con coincidencias predefinidas; no se ha implementado ni activado reconocimiento real.

Se amplían las disciplinas y se relaciona el historial de asistencia con la valoración de grados por el profesor. Los importes propuestos no cambian. La presentación comercial no confirma condiciones de contratación ni autoriza publicación.

## Captura y precios, revisión 3

Se integra la imagen aportada por el propietario en la demostración de asistencia. La interacción muestra manos y móvil en horizontal, captura, barrido y seis nombres inventados. Un estado de cuota pendiente ilustra la consulta de pagos, sin atribuir esos datos a las personas de la imagen. Se retira el control visible del titular. Los precios usan cifras rodantes y un anual verde con ahorro del 16,7 % y su importe según sedes. Se mantienen los importes anteriores y no se conecta ningún servicio.

## Decisiones y propuestas

Revisión 4: el propietario fija la escritura de marca como `gymindex`. Se incorpora portugués europeo, incluidos menús, demostraciones, precios y metadatos. El selector de idioma desactiva el desplazamiento automático de la navegación: se reproduce y corrige el salto desde la portada hasta casi 5.000 píxeles de desplazamiento.

La página anuncia 7 días gratis en portada, precios y cierre. Esta es la oferta elegida para el frontend; todavía no hay registro, activación de prueba, tarjeta ni contratación. No se añaden promesas sobre condiciones de cobro no acordadas. Se recorta texto repetido, se alinean las dos líneas del titular, se amplía la mención al reconocimiento facial y su icono, y las cifras de precios cambian en 220 ms.

| Decisión | Estado y motivo |
| --- | --- |
| gymindex | Nombre provisional. Marca y dominio sin confirmar. |
| Next.js y TypeScript | Implementados para la página pública; compatibles con el destino Vercel indicado. |
| Supabase y R2 | Previstas, sin SDK, credenciales, acceso ni recursos creados. |
| Stripe y Rekognition | Candidatos previos, no elegidos ni configurados para producción. |
| Datos de las demos | Sintéticos, en memoria del navegador, se reinician al recargar. |
| Precios | Propuesta visual: 49 EUR/mes primera sede, 29 EUR/mes adicional; 490 y 290 EUR/año respectivamente. 500 alumnos activos por sede. Impuestos y proveedor de pagos aparte. Sin contratación. |
| Prueba gratuita | Oferta de 7 días incorporada por petición del propietario. Activación y condiciones operativas pendientes de implementar con el registro. |
| Reconocimiento facial | Central en el alcance futuro; no activado. Precisión, costes y habilitación pendientes. |
| SEO | Noindex durante la revisión local. Cambiar al preparar una publicación con dominio y contenido confirmados. |

## Comprobaciones ejecutadas

- `npm run lint`: correcto.
- `npm run typecheck`: correcto.
- `npm test`: 2 pruebas correctas.
- `npm run test:e2e`: 14 recorridos correctos, escritorio y emulación móvil. Repetidos los 2 de cambio de idioma tras ajustar el enfoque por teclado en la prueba.
- `npm run build`: compilación de producción correcta; rutas ES/EN/PT pregeneradas.
- `npm start -- --port 3001`: servidor de producción iniciado correctamente para verificación.
- Inspección real con Playwright CLI en 1440, 1280, 768 y 390 px; teclado, filtros, estados vacíos, selección, precios y movimiento reducido.
- Axe: correcciones de contraste y foco; sin infracciones detectadas en los estados finales comprobados. El alcance exacto y límites están en docs/PUBLIC_SITE_QA.md.
- `npm audit --omit=dev`: cero vulnerabilidades. Auditoría completa: cinco entradas altas de una cadena de desarrollo sin parche compatible disponible; documentadas en PUBLIC_SITE_QA.md.

## Estado por fase

| Fase | Estado |
| --- | --- |
| Entrega previa: página pública | Implementada, con los cambios de contenido e interacción solicitados. Verificada localmente. |
| 0: base y demo de gestión | Parcial: base técnica y controles listos. Área privada, esquema y migraciones pendientes. |
| 1: persistencia y acceso | No iniciada. |
| 2: prueba facial | No iniciada. La simulación pública no valida viabilidad. |
| 3: cuotas y cobros | No iniciada. |
| 4: inventario e informes | No iniciada. |
| 5: piloto operativo | No iniciado. |
| 6: segundo cliente | No iniciado. |

## Pendientes y momento en que bloquean

| Dato | Cuándo hace falta |
| --- | --- |
| Marca, dominio y titularidad | Antes de publicar y contratar. |
| Precio definitivo y condiciones | Antes de ofrecer contratación. |
| Titulares jurídicos de Mislata y Cork | Antes de organizaciones y cobros reales. |
| Exportaciones y acceso a aplicaciones anteriores | Antes de la importación. |
| Cuotas, vencimientos e impagos reales | Antes de configuración comercial real. |
| Evaluación y habilitación del tratamiento facial | Antes de fotos reales, prueba técnica y activación. |
| Fotos autorizadas y volumen por clase | Para validar precisión, latencia y coste. |
| Menores y tutores | Antes de incluirlos en el piloto. |
| Presupuesto y servicios autorizados | Antes de contratar o desplegar. |

## Siguiente acción

Revisar la página pública con el propietario. Después continuar la base del área privada por fases, con autenticación, aislamiento y persistencia verificables. La entrega actual no valida RLS, pagos, inventario real ni reconocimiento facial.
