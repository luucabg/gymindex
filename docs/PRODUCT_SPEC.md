# Especificación del producto

## 1. Requisitos confirmados por el propietario

- Felipe necesita gestionar las sedes de BJJ Mislata y BJJ Cork.
- Debe poder cobrar desde la aplicación, consultar quién ha pagado, cuánto, cuándo
  y a qué cuota o compra corresponde; también controlar impagos.
- Registrar alumnos, clases y asistencias. Una función central es subir una foto
  del grupo, reconocer a alumnos previamente registrados y registrar la clase.
- Gestionar existencias y ventas de rashguards, kimonos y otro material.
- Comercializar después el SaaS a otras academias, no solo a Barão.
- Admitir BJJ, MMA, grappling y otras disciplinas, sin reglas exclusivas de BJJ.
- Considerar Next.js/Vercel, Supabase y Cloudflare R2. Evitar pagar infraestructura
  durante el arranque y mantener una vía de migración futura.
- El propietario indica que los alumnos han firmado y quienes no firman salen de
  la foto. No se ha revisado el documento ni validado jurídicamente ese tratamiento.
- Las dos aplicaciones anteriores existen, pero aquí no hay sus URLs, código,
  esquemas ni exportaciones. No inventar sus pantallas ni reproducir funciones no vistas.

## 2. Propuestas iniciales de producto

Estas decisiones sirven para avanzar; no son hechos confirmados por el usuario:
- Aplicación web responsive, primero panel de administración y uso móvil para pasar lista.
- Idiomas iniciales español de España e inglés; moneda inicial EUR.
- Marca gymindex configurable. Barão será un cliente, no el nombre del sistema.
- Una organización de demo Barão con Mislata y Cork, más otra organización sintética
  para verificar aislamiento. La estructura legal y de cobros real queda pendiente.
- Propietario, administrador de sede, recepción y profesor con permisos diferentes.
- La ficha de un alumno no exige crearle una cuenta de acceso en la primera versión.

## 3. Organizaciones, sedes y personal

Cada cliente tiene un espacio aislado. Un propietario autorizado puede consultar
varias sedes. Un profesor solo ve las clases y datos mínimos que necesita; el acceso
a finanzas e inventario se concede aparte. La autorización incluye recurso, acción
(consultar, crear, modificar, exportar, devolver) y alcance (organización o sede).

No inferir que controlar dos gimnasios implique una sola entidad jurídica. Si
Mislata y Cork pertenecen a entidades independientes, modelarlas como organizaciones
separadas con acceso de Felipe a ambas. No unir bases de alumnos, biometría ni
recaudación por compartir marca. Una vista consolidada solo agrega datos autorizados.

## 4. Alumnos y membresías

Ficha con nombre, contacto, estado, sede principal, disciplinas y notas mínimas de
operación. Historial de asistencias y obligaciones de pago. Evitar campos de salud
por defecto. Cinturón y grados son una función configurable por disciplina.

Separar alumno, usuario de acceso y pagador. Un pagador puede abonar cuotas de varios
alumnos. Preparar relaciones de tutores; el piloto biométrico no incluirá menores
hasta revisar sus requisitos específicos. No asumir políticas de graduación.

Planes configurables: importe, periodicidad, sedes y disciplinas permitidas, y
fecha de inicio/fin de la contratación. Empezar con mensualidades sencillas; aplazar
prorrateos, promociones y combinaciones complejas si no son imprescindibles.

## 5. Cobros y control de pagos

Distinguir dos negocios: (a) gimnasio cobra a sus alumnos, (b) gymindex cobra al
cliente por el software. Sus facturas, clientes del proveedor y estados no se mezclan.

El panel permite:
- Consultar cuotas vencidas, pendientes y pagadas por sede y periodo.
- Crear una contratación y un cobro mediante un proveedor especializado.
- Registrar efectivo o transferencias con fecha, importe, referencia y operador.
- Consultar pagos parciales, devoluciones y su relación con la obligación original.
- Ver historial y exportar movimientos con permisos apropiados.

Estados de obligación (p. ej. pendiente/parcial/pagada/anulada) y de pago
(pendiente/confirmado/fallido/devuelto) son distintos. La devolución de un pago
no se resuelve borrando la transacción anterior.

Propuesta: Stripe en modo de prueba primero. No asumir que las tarjetas o mandatos
del sistema anterior puedan importarse por CSV. Revisar proveedor, titular del
cobro, periodicidad, fiscalidad y facturación antes del dinero real.

## 6. Clases y asistencias

Horario por sede, disciplina y profesor. Diferenciar una regla semanal de una
sesión concreta con fecha, aforo opcional y estado (prevista, realizada, cancelada).

Pasar lista manualmente es una alternativa funcional desde el primer módulo.
Una asistencia corresponde a un alumno y una sesión; puede corregirse con historial.
Guardar método de registro y operador, sin considerar una foto prueba infalible.

QR es una mejora opcional posterior. No es sustituto del reconocimiento que solicita
Felipe ni un requisito que deba retrasar el primer circuito manual.

## 7. Reconocimiento facial por foto de grupo

Flujo deseado:
1. Vincular referencias faciales a alumnos habilitados de la organización correcta.
2. Elegir sede y sesión y subir una fotografía privada.
3. Crear un trabajo de procesamiento y mostrar su estado.
4. Detectar varias caras y buscar coincidencias solo en el conjunto autorizado.
5. Presentar propuestas, desconocidos y dudas sin forzar coincidencias.
6. Confirmar o corregir la lista y guardar asistencias, sin duplicados.

En la primera versión se revisarán todas las propuestas antes de confirmar.
No imponer ahora un umbral inventado ni prometer 100 % de acierto. Medir falsos
positivos, no reconocidos, latencia y coste por clase con una muestra autorizada,
incluyendo personas no registradas y clases distintas de las usadas para el alta.

El modo demo usa fixtures de resultados y no reconoce personas reales. Una prueba
real necesitará un proveedor y fotografías habilitadas para esa finalidad. Identificar
caras no equivale a detectar que existe una cara en una imagen.

No buscar identidades en internet ni cruzar academias independientes. La revocación
debe bloquear nuevas búsquedas y activar la retirada de las referencias aplicables.
Mantener asistencia manual cuando el servicio falle. No desarrollar vigilancia en
vídeo ni identificación continua.

## 8. Inventario y ventas

Catálogo de productos y variantes por talla/color, SKU, precio y existencias por sede.
Entradas, reservas, entregas, ventas, devoluciones y ajustes con motivo y operador.
No basta con editar un número de stock sin historial.

Separar estado de pago y entrega. La venta de un kimono puede estar pagada y pendiente
de entrega, o entregada y pendiente de pago, según una política explícita. Los
traslados entre sedes deben conservar el total y su rastro de movimientos.

## 9. Panel e informes

Resumen por organización/sede y periodo: alumnos activos, asistentes únicos,
asistencias totales, cobros confirmados, cuotas vencidas y stock bajo.
Cada cifra explica qué mide y se calcula a partir de registros, no de números fijos.
No confundir facturación, obligaciones pendientes e ingresos cobrados.

## 10. Primera versión operativa y exclusiones

La primera versión completa debe cubrir el circuito alumno → cuota → pago → clase
→ asistencia → venta, con permisos, exportación, copias y pruebas. El reconocimiento
se valida temprano y solo entra en producción cuando supera controles técnicos y
revisión de tratamiento de datos.

No construir inicialmente: aplicación móvil nativa, red social, chat, nutrición,
rutinas de entrenamiento, torneos, marketplace, contabilidad integral, IA conversacional,
certificaciones SOC 2, SAML/SCIM, API pública ni despliegue multirregión.

No afirmar conformidad fiscal en España o Irlanda sin determinar primero las
obligaciones aplicables y validar el alcance de emisión de facturas. Registrar
pagos no equivale a ofrecer un sistema de facturación fiscal validado.
