# GymIndex: revisión de producto, operación y negocio V5

**Fecha:** 17 de octubre de 2026.
**Base:** copia `gymindex app(3).zip`.
**Decisión recomendada:** cerrar un piloto operativo, no empezar otra aplicación ni añadir indiscriminadamente módulos.

## 1. Alcance y grado de evidencia

Se ha examinado la estructura del archivo, las rutas de aplicación, módulos de alumnos, pagos, asistencia, plataforma y archivos, las definiciones SQL vigentes a través de 51 migraciones, documentación de entrega, pruebas y una selección de capturas. Esta es una revisión técnica y de producto basada en esa copia, no una certificación de seguridad ni una inspección de cada archivo del archivo comprimido.

Se distinguen tres niveles:

- **Código observado:** existe una implementación localizable en la copia. Su mera existencia no demuestra operación correcta en producción.
- **Verificación documentada:** HANDOFF y documentos del proyecto relatan pruebas anteriores. No se presentan como repetidas durante esta revisión.
- **Propuesta:** recomendación o criterio de aceptación; no se afirma que esté implementado.

Se ejecutaron las pruebas unitarias que pudieron cargarse en una copia sin secretos: **27 aprobadas y cuatro archivos de pruebas con error de carga por dependencias no disponibles** (`standardwebhooks`, `stripe` y `sharp`). El entorno tenía Node 22.16.0; el proyecto requiere Node 24. La instalación de dependencias no pudo completarse por resolución DNS del registro npm. No se ejecutaron compilación, suite completa, base de datos, pagos externos ni pruebas alojadas. No se utilizaron las credenciales adjuntas ni se modificaron servicios del propietario.

El código puede haber cambiado después del ZIP. Antes de actuar, contrastar todos los hallazgos con el repositorio actual y sus últimas migraciones.

## 2. Conclusión ejecutiva

La copia contiene una aplicación con lógica persistente, permisos y trabajo sustancial de integraciones, no solamente una landing. Ya hay autenticación, sedes, cuotas, períodos de cobertura, incidencias, inventario, portal por enlace del pagador y trabajo de integración Square y Stripe.

No concluiría que solo queda acabar el reconocimiento facial. Las carencias más relevantes son:

1. Un despliegue operativamente autónomo: configuración de pagos alojados, recepción estable de eventos, ejecutores supervisados, limpieza que alcance la carga real y recuperación.
2. Que no se oculten problemas al crecer: incidencias paginadas, contadores completos y priorización.
3. Una migración fiable de una academia existente, no solo altas una a una.
4. Un modelo de personas, familias, disciplinas y cobertura que represente una academia de verdad sin duplicar alumnos.
5. La operación del propio negocio GymIndex: activación, soporte, fiscalidad, exportación, salida y costes.

No propongo sustituir la arquitectura, rehacer la interfaz ni incorporar tres pasarelas más. Stripe para la suscripción de GymIndex y Square para las cuotas de alumnos es la decisión vigente que hay que terminar y validar.

## 3. Lo que conviene conservar

- Separación de organización, sedes y permisos, con RLS y operaciones de servidor.
- Separación entre alumno, pagador y usuario de acceso, aunque faltan relaciones familiares reutilizables.
- Saldo, período cubierto, estado de integración y suscripción como conceptos distintos.
- Bajas comunicadas con trazabilidad, acceso hasta el período correspondiente y excepciones que no falsifican pagos.
- QR/enlace individual y comprobaciones del pagador, sin obligar al alumno a entrar en administración.
- Square OAuth, credenciales cifradas, eventos, conciliación y recorrido de tarjeta en sandbox. No sigue siendo solo el stub de versiones antiguas.
- Stripe para GymIndex: el HANDOFF más reciente documenta pruebas de alta mensual/anual, ampliaciones, autenticación reforzada, fallos, recuperación y cancelación en sandbox. No está bloqueado por la creación de aquella cuenta antigua.
- Inventario con movimientos, reservas, entrega, devoluciones y traslado, sin reducirlo a un contador de existencias.
- Consentimientos con versiones, firma, retirada y firmante adulto o tutor. No describir la funcionalidad de tutor como completamente inexistente.
- ES/EN/PT, navegación móvil y PWA; no es necesario desarrollar una aplicación nativa para el piloto.
- Estados de espera explícitos tras pagar: la URL de éxito no debe conceder por sí sola acceso.

## 4. Hallazgos técnicos prioritarios

### H01. Pagos alojados y comerciales deliberadamente bloqueados

**Observado.** `src/lib/payments/square-config.ts:4-5` exige desarrollo, ausencia de VERCEL, proveedor sandbox y hosts locales de aplicación/base. `src/lib/payments/stripe.ts:4,17,28` valida contexto de pruebas y rechaza eventos y precios live. `scripts/check-deployment.mjs` prohíbe activar los proveedores en el despliegue actual. `src/proxy.ts:7-10` contiene orígenes Square sandbox.

**Consecuencia.** Terminar una pantalla o el reconocimiento no convierte el entorno publicado en un producto con cobros comerciales habilitados. Es una barrera de seguridad intencionada, no un bug que deba eliminarse a ciegas.

**Acción.** Definir una matriz de configuración soportada: local/sandbox, staging/sandbox alojado y producción autorizada. Separar cuentas, credenciales, precios, firmas, orígenes y CSP. Toda activación live, titularidad, banco o cambio con costes sigue requiriendo autorización específica. Demostrar primero eventos y conciliación estables con pruebas alojadas.

**Aceptación.** Una combinación incorrecta de entorno, cuenta o credencial falla de forma segura. Un estado local de pago simulado no se considera evidencia de cobro externo.

### H02. Ejecutores: la programación tiene que existir fuera del ordenador

**Observado.** `vercel.json` solo declara la limpieza de archivos diaria. `/api/cron/billing/route.ts` expone POST, ejecuta pagos y correo con autorización y presupuesto de tiempo, pero no figura en ese calendario. Existen workers, leases y recuperación: no hay que construirlos otra vez. La copia no acredita un invocador externo permanente.

**Inferencia acotada.** No puede deducirse del ZIP que ningún scheduler externo exista. Sí falta una configuración reproducible y evidencia actual de quién invoca cada proceso. Añadir esta ruta POST directamente a un cron Vercel tampoco basta: Vercel invoca GET [R1].

**Acción.** Elegir y documentar un ejecutor compatible, autorizado y supervisado. Medir última ejecución, antigüedad del trabajo pendiente, errores, reintentos y capacidad de drenaje. Mantener idempotencia y reparto entre organizaciones. Probar con el portátil del desarrollador apagado.

### H03. Limpieza de archivos: como máximo 50 por ejecución diaria declarada

**Observado.** `vercel.json` programa `/api/cron/files` a las 03:00 UTC. `src/lib/storage/cleanup.ts` selecciona un máximo de 50 objetos caducados, dispone de 45 segundos y devuelve `batchFull`; la ruta hace una única llamada. Puede procesar menos si vence el presupuesto o falla una eliminación.

**Consecuencia bajo ese calendario.** Si entran más de 50 objetos caducados al día, la cola puede crecer indefinidamente. Que ya no se permita leer un archivo caducado no demuestra que sus bytes hayan sido eliminados. El plazo de acceso y la eliminación física son estados distintos.

**Acción.** Drenaje repetido y acotado, continuación explícita, reintentos por objeto y alarma por antigüedad. Un objeto problemático no debe bloquear perpetuamente los siguientes. No solucionar el problema descargando o procesando toda la tabla de golpe ni eliminando evidencias que deban conservarse.

**Aceptación.** 200 objetos sintéticos caducados se eliminan mediante sucesivas ejecuciones del mecanismo declarado; se conservan consentimientos o metadatos que deban conservarse y no se borran asistencias. Simular error de uno y comprobar progreso de los demás.

### H04. Incidencias limitadas a las 30 más antiguas

**Observado.** `src/components/private/student-billing.tsx:37-53` refresca incidencias, consulta las no resueltas ordenadas por antigüedad con `limit(30)` y obtiene todos los nombres de alumnos visibles. La interfaz informa del límite, pero no ofrece navegación por el resto.

**Consecuencia.** La incidencia 31 no desaparece de la base, pero deja de aparecer en esa bandeja. Consultar cada ficha no es un sustituto de un control global. La limitación puede ocultar una incidencia nueva importante detrás de casos antiguos pendientes.

**Acción.** Paginación, total real, filtros por sede/tipo/alumno/antigüedad, resumen financiero según permisos y orden útil. Añadir propietario de seguimiento y próxima acción cuando el piloto lo necesite. Acusar recibo o registrar contacto no resuelve la causa financiera. No descargar todos los alumnos para paginar las incidencias.

**Aceptación.** 45 incidencias distribuidas entre sedes son localizables sin abrir 45 fichas. El total es correcto. Un instructor no recibe importes de deuda que no deba ver. Una incidencia nueva crítica puede encontrarse aunque existan 30 antiguas.

### H05. Un impago de GymIndex bloquea escrituras de la academia

**Observado.** `private.assert_access` en `202610160001_core.sql:167-174` permite escrituras por prueba vigente, cuenta activa vigente o piloto. `past_due` no se incluye. `src/modules/core/data.ts` aplica el mismo criterio al estado escribible.

**Consecuencia.** El retraso de la propia academia al pagar GymIndex puede impedir operaciones habituales aunque sus alumnos sí hayan pagado. El margen de gracia de los alumnos no resuelve la licencia SaaS.

**Propuesta.** Política independiente de aviso, plazo de gracia y suspensión gradual para la academia. El plazo es decisión comercial, no un número que el agente deba inventar como contrato. Conservar acciones de recuperación y los canales de baja/exportación aplicables. Algunas bajas ya usan operaciones que no exigen escritura general: no romper esa garantía.

**Aceptación.** Suscripción SaaS fallida temporalmente: aviso correcto y capacidades exactas según política. Al recuperar la misma factura se restablece el acceso sin crear otra suscripción ni modificar las cuotas deportivas.

### H06. Secretos y datos locales en el archivo compartido

**Observado únicamente por nombres de entradas.** El ZIP contiene `.env.local`, `.env.services.local`, `.env.square.local`, `.env.stripe.local`, `.git` y artefactos locales de sesión/base. No se utilizaron ni reprodujeron sus valores. No se afirma que exista explotación ni que toda clave sea válida.

**Acción inmediata del propietario.** Dejar de comprimir la carpeta entera. Ya existe `scripts/export-review.mjs`, basado en lista permitida, comprobación de secretos y manifiesto. Usar `node scripts/export-review.mjs` y compartir únicamente el resultado. Revisar de forma controlada credenciales válidas expuestas y sus consumidores. No revocar todas automáticamente; una clave de cifrado de tokens Square puede requerir migración de datos cifrados.

**Mejora pequeña del exportador.** Incluir expresamente `vercel.json`, documentos vigentes y configuraciones de CI necesarias que hoy no están en su lista. No volver a añadir directorios locales ni sesiones por comodidad. La revisión de secretos por patrones es una ayuda, no una garantía absoluta.

### H07. Verificación de publicación y recuperación

**Observado.** Hay numerosas pruebas y scripts. No se ha localizado una configuración `.github/workflows` en esta copia. La orden de construcción Vercel valida configuración y compila, sin declarar la ejecución completa de pruebas. No se puede determinar desde el ZIP si hay reglas o comprobaciones externas adicionales.

**Acción.** Una ruta documentada de Node 24, pruebas de permisos/DB y recorridos críticos como condición de publicación. Ensayar recuperación en un entorno distinto y seguro. Incluir base, archivos que corresponda, secretos operativos recuperables y reconciliación posterior con los proveedores. Las copias de base no sustituyen las copias de objetos; Supabase lo advierte incluso para su Storage [R2].

**No prometer.** Alta disponibilidad, cero pérdida, seguridad certificada o recuperación instantánea sin objetivos y ensayo.

## 5. Modelo y funcionalidades que faltan para academias reales

### P01. Importar la academia existente

No se ha localizado un importador CSV de alumnos/saldos, un flujo de correspondencia o fusión de duplicados. Sí existe exportación de movimientos. Crear alumnos uno a uno sirve para pruebas, no demuestra una migración comercial.

**Primera versión propuesta:** plantilla, mapeo de columnas, previsualización, errores por fila, referencias externas, fechas de cobertura y saldos iniciales explícitos. El mismo lote debe poder reintentarse sin duplicar alumnos o deudas. Los nombres iguales no se fusionan automáticamente; un tutor puede pagar a varios hijos.

Importar registros administrativos no autoriza crear suscripciones nuevas ni mover tarjetas. El traspaso de métodos de pago depende del proveedor y permisos correspondientes. Un competidor como Gymdesk dedica documentación específica a la migración de pagos [R3]; es parte del producto de cambio, no un detalle posterior.

**Prueba comercial:** arrancar primero en modo de comparación, con cobros actuales intactos, y revisar diferencias antes del corte de un único sistema de renovación. Tener responsables y reversión. Nunca dos motores renovando simultáneamente la misma contratación.

### P02. Una persona, varias disciplinas y sedes autorizadas

**Observado.** `students` tiene un `location_id`, un `discipline` y un `grade` (`202610160001_core.sql:75-86`; tipo Student en `src/modules/core/data.ts:13`). `save_student`, misma migración desde línea 257, impide cambiar la sede de ese identificador. `record_attendance`, migración 21 desde línea 29, comprueba coincidencia de sede. `private.student_position`, migración 18 desde línea 90, toma un contrato principal reciente y compara una disciplina. El contrato copia la disciplina del alumno (migración 28 desde línea 33).

**Consecuencia.** “Un alumno paga BJJ y MMA” o “su plan permite ambas sedes” no queda modelado de forma nativa con esa estructura. Una cadena de texto libre no es una colección de permisos deportivos.

**Propuesta.** Persona/alumno dentro de la organización; sede principal opcional más sedes autorizadas; disciplinas y grupos separados; contratos con derechos de acceso por período y actividad. Grado por disciplina. Mantener total aislamiento entre organizaciones de clientes distintos; no crear una identidad biométrica mundial ni fusionar alumnos de academias ajenas.

**Alcance.** Una academia de una sede y disciplina puede pilotar antes. Para vender como multideporte y multisedes sin duplicaciones, hay que resolverlo. Migraciones compatibles, no reconstruir toda la base en una noche.

### P03. Ficha útil y familias

La ficha central de alumno no contiene fecha de nacimiento, contacto propio o contactos de emergencia. Hay correo del pagador en contratos y consentimiento con firmante tutor, lo cual es una base real, pero no una relación familiar reutilizable.

**Propuesta:** identidad del alumno, pagador reutilizable, tutor legal cuando proceda y usuario de acceso separados. Dos hijos pueden compartir pagador sin compartir permisos entre alumnos ajenos. Datos de contacto mínimos para operar, y fecha de nacimiento cuando se necesite para edad/grupos/tutela. No exigir DNI, diagnósticos o información de salud por defecto.

**Aceptación:** padre paga dos hijos; alumno adulto se paga a sí mismo; cambio de pagador futuro sin alterar quién pagó facturas pasadas; retirada o modificación de representación revisada con permisos.

### P04. Pausas auténticas, cambios de plan y reactivación

La aplicación sí presenta “Pausa sin renovación”. `private.receive_cancellation` en migración 18 desde línea 280 la trata como comunicación que detiene renovación, sin un flujo completo de congelación con fecha de regreso. No afirmar que no haya ninguna pausa; la diferencia es la reanudación operativa.

La modalidad actual contempla mes, pago único y matrícula. No se ha encontrado un recorrido completo de cambio de cuota del alumno, tarifa antigua frente a nueva, crédito por suspensión y reanudación. La ampliación prorrateada de sedes del SaaS ya existe y es un problema distinto.

**Primero:** cambio de plan desde la siguiente renovación, pausa con comienzo/fin y comportamiento claro, reactivación sin doble cobro y conservación de deuda/cobertura. Prorrateos inmediatos complejos, planes familiares combinados y bonos por sesiones después de validar demanda.

### P05. Graduaciones y organización de clases

El grado actual está en texto; no se ha encontrado una tabla o recorrido de historial de promociones por disciplina. Sí existe `instructor_id` en sesiones, y creación asigna al usuario actual; no confundir esta base con un flujo completo para asignar otro profesor, suplencias o filtrar su agenda. No existe en la copia un modelo completo de grupos de edad/nivel con membresías.

La landing (`src/content/public-site.ts:38-39` y traducciones correspondientes) anuncia historial de grados, grupos y clases por profesor. Hay que implementar lo anunciado o ajustar temporalmente el texto. La advertencia de reconocimiento facial no disponible ya está explicitada y debe mantenerse veraz.

**Mínimo útil para BJJ:** historial de grado, fecha, disciplina y quién lo concedió. Nada de ascensos automáticos por número de clases. Asignación de profesor y grupo si lo necesita el piloto. Capacidad y lista de espera solo si hay cupos reales.

### P06. Qué significa realmente el dinero del panel

Hay movimientos, devoluciones e informes que aclaran que no son beneficio contable. Es correcto conservar esa distinción. El CSV de `/api/reports` exporta fecha, importe en unidad menor, moneda, método y referencia; avisa si el volumen supera el límite en lugar de truncar silenciosamente. No es una exportación completa del alumno, contrato o entidad fiscal.

**Propuesta:** poder relacionar cuota → período → factura/recibo → cobro → devolución → comisión → liquidación bancaria, cuando el proveedor lo permita. Proporcionar exportación útil para gestoría con identificadores y conceptos. No prometer contabilidad integral ni facturación fiscal correcta por tener un PDF bonito. El reglamento español exige datos concretos de factura y contempla distintos tipos [R6]. Validar por separado Irlanda y la entidad que realmente presta el servicio.

Los límites temporales de informes utilizan actualmente la zona de la organización en `report_summary` (migración 43, línea 48). Decidir y mostrar si una vista de sede usa esa zona contable común o su hora local: no cambiarla silenciosamente ni declarar que es un error universal.

### P07. Portal del pagador y vida cotidiana

El enlace específico de contratación ya permite acciones reales y no requiere construir otra vez ese checkout. A medio plazo falta una vista unificada de todos los alumnos a su cargo, sus recibos, clases y documentos, y un canal para corregir datos.

**Antes de ampliar:** que cada pantalla diga quién cobra, para qué alumno y período, qué está confirmado y qué sigue pendiente. Que el idioma del pagador o sede no se confunda automáticamente con el del propietario de una organización multilingüe. No pedir repetir el pago por un retraso de sincronización.

Un modo recepción/clase puede ser una presentación focalizada de componentes existentes: clase siguiente, alumno, estado operativo, mostrar QR para pagar y registrar asistencia. Un instructor ve lo necesario sin detalles financieros reservados. Las fotografías posteriores a clase no son control preventivo de entrada; generan evidencias e incidencias después.

### P08. Clases sin internet y pruebas físicas

La PWA está implementada; la documentación reconoce que no almacena datos privados ni una cola offline de asistencias, y que no hay push externo con la app cerrada. No presentarlo como aplicación offline completa.

**Mínimo para piloto:** mostrar con claridad si algo se ha guardado o no; preservar el trabajo permitido y dar un procedimiento manual de contingencia. Probar iPhone/Android físicos, móvil de profesor, cámara y red mala. Una cola offline cifrada, acotada, con resolución de conflictos puede añadirse si la necesidad se confirma; no cachear fotografías biométricas o el histórico de todos los alumnos por comodidad.

## 6. El producto para quien vende GymIndex

### Negocio de nicho primero

Mi posicionamiento recomendado es gestión para academias de artes marciales, con facilidad de cobro y seguimiento que evite incidencias inadvertidas. La estructura puede admitir otras actividades sin intentar resolver desde el primer día el funcionamiento de cualquier centro deportivo.

Las listas de alumnos, cobros, asistencia, horarios e inventario ya aparecen en productos del sector como Gymdesk [R4]. Por tanto, mi inferencia comercial es que una enumeración de módulos no basta para diferenciar GymIndex. Hay que probar la facilidad de cambio, de uso y de resolución de problemas.

### Alta que conduce a valor

El onboarding actual ya simplifica equipo, sedes y horarios y ha retirado la encuesta inicial innecesaria. No volver a añadir preguntas por apariencia “típica SaaS”. Guiar por resultados: importar o crear primeros alumnos, asignar un plan, registrar una clase y comprobar la primera cuota. Poder saltar pasos no esenciales y retomar los pendientes. Una cuenta creada no equivale a una academia activada.

**Medir:** registro → equipo creado → alumnos cargados → primera clase → primer cobro confirmado → uso continuado. Separar eventos operativos mínimos de seguimiento publicitario y evitar datos sensibles en analítica.

### Tu panel no puede ser solo un listado

`src/app/[locale]/platform/page.tsx` tiene acceso MFA, búsqueda, pilotos, invitaciones y estado básico de servicios. `platform_overview` devuelve 200 organizaciones recientes; la búsqueda filtra esa muestra, no todo el negocio.

**Propuesta:** búsqueda paginada real, academias por activar, pruebas por vencer, pagos SaaS pendientes, incidencias de integración, última actividad y coste/consumo agregado por cliente. Métricas económicas del SaaS separadas de los cobros deportivos. Herramientas de diagnóstico y soporte limitadas, con trazabilidad, no acceso permanente e indiscriminado a alumnos y fotografías.

### Cancelación, cambio de propietario y salida

Definir qué ocurre si una academia deja GymIndex: sus datos exportables, plazo de acceso, obligaciones de conservación, conexión Square y suscripciones de alumnos. Cancelar la factura SaaS no autoriza por sí mismo a cancelar todas las cuotas deportivas ni a seguir operando conexiones indefinidamente. Ofrecer una transición clara.

Completar transferencia de propiedad, recuperación segura del propietario sin su teléfono, cierre de sede y disminución de plan con conservación del historial. No requerir que el fundador edite SQL para cada operación normal.

### Fiscalidad, condiciones y privacidad

Antes de vender: identificar al prestador y contacto, condiciones de precio/prueba/renovación/baja, alcance del servicio, encargos de tratamiento, proveedores y procedimiento de derechos. La LSSI incluye información del prestador [R7]; RGPD regula información y relación responsable-encargado, entre otras obligaciones [R8]. Revisión profesional por la actividad en España e Irlanda. No convertir una plantilla generada en una garantía de cumplimiento.

Distinguir tratamientos de la cuenta comercial propia de GymIndex y tratamientos de alumnos realizados para academias. No toda operación necesita el mismo tipo de consentimiento. Esta revisión no vuelve a decidir la licitud del reconocimiento facial; su activación sigue condicionada a revisión técnica y jurídica separada.

### Márgenes y precios

No propongo cambiar 49/29 EUR mensuales, 490/290 EUR anuales ni 500 alumnos activos por sede con esta revisión. Esos valores son decisiones vigentes, no tarifas validadas por demanda. Medir soporte y onboarding manual, almacenamiento, consultas, correo, procesamiento y errores por cliente antes de decidir descuentos o “ilimitado”.

Como simple escenario aritmético, 20 academias de una sede a 49 EUR generan 980 EUR mensuales antes de costes e impuestos. Ese ingreso no justifica una atención artesanal ilimitada. Automatizar operaciones repetitivas y medir tiempo de soporte es más útil que añadir métricas decorativas.

Una implantación asistida puede ser un servicio cobrable o incluido según la oferta que se valide. No imponer un precio de implantación nuevo desde código.

## 7. Tres apuestas de producto que probaría

### 1. Detector de incoherencias, no solo detector de morosos

Alerta cuando un alumno activo no tiene plan, dos suscripciones pueden cobrar lo mismo, existe pago confirmado sin cobertura, sigue renovando una baja efectiva o la integración no se comprueba desde hace demasiado. Ya hay algunas alertas de deuda y sincronización: ampliar la cobertura de consistencia, no duplicar bandejas.

La acción es revisar, no corregir dinero automáticamente con inferencias. Esto protege de errores de la aplicación, del proveedor y de introducción de datos.

### 2. Personas que pagan pero están dejando de venir

Un seguimiento inicial basado en reglas puede detectar cambios en asistencia y proponer un contacto humano. “Catorce días sin venir” es una hipótesis a probar, no una probabilidad demostrada de baja. Excluir pausas, vacaciones, falta de clases y sesiones no registradas; no convertir una foto no reconocida en ausencia segura.

La versión mínima es una lista privada de seguimiento con motivo y última interacción, no un modelo de IA que decida o envíe campañas indiscriminadamente.

### 3. Convertir pruebas en alumnos

Un registro ligero de interesados y clase de prueba: pendiente, asistió, contacto pendiente y convertido en alumno. QR de visitante opcional, consentimiento y comunicación adecuados, datos mínimos. Reutilizar la ficha al convertir para no duplicar personas. Esto puede conectar captación y cobro sin construir un CRM empresarial completo.

## 8. Orden propuesto de ejecución

| Etapa | Resultado verificable | Fuera de alcance por defecto |
|---|---|---|
| A. Operación y control | Workers/configuración reproducible, incidencias completas, limpieza que drena, política SaaS explícita, exportador seguro, documentación vigente y pruebas. | Live sin autorización, nueva pasarela, rediseño, nuevos datos reales. |
| B. Implantación piloto | Importación comprobable, contactos/tutores necesarios, flujo completo de recepción y corte sin cobros dobles. | Migración masiva simultánea de ambas sedes. |
| C. Producto vendible | Multidisciplina/sedes según oferta, pausas/cambios de plan, exportación útil, soporte/activación, condiciones revisadas. | “Universal” sin validar con otra academia. |
| D. Ventaja comercial | Seguimiento de abandono, pruebas comerciales, mejoras deportivas, reservas si hacen falta. | IA genérica, red social, app nativa, contabilidad completa. |

Hay tareas pequeñas que pueden adelantarse, como corregir textos comerciales no sustentados. No hacer un refactor global de personas mientras se cambian pagos y workers en el mismo lote. Cada cambio necesita migración compatible y regresiones independientes.

## 9. Criterio de éxito del piloto

No es “todos los tests verdes” ni “al fundador le gusta el diseño”. Es que Felipe pueda operar y que los registros cuadren.

Probar: alta adulto; tutor de dos menores; cobro confirmado; rechazo y recuperación; baja que conserva cobertura; período pendiente anterior aunque se pague el actual; asistencia sin cobertura; corte de red; tarea que falla y se recupera; exportación de datos; descanso del desarrollador sin parar jobs.

Validación con usuarios: Felipe, un empleado con menos permisos y al menos una academia que no comparta sus costumbres. Observar tareas sin dirigir cada clic. Fijar umbrales después de medir, no anunciar tiempos de ahorro inventados.

La operación real requiere un tramo de piloto controlado tras la autorización y revisión correspondientes. Las pruebas con relojes acelerados de Stripe ayudan, pero no sustituyen observar cierres, devoluciones e incidencias de un ciclo real.

## 10. Referencias externas verificadas

Las observaciones del código anterior proceden del ZIP. Estas fuentes se usan para contrastes específicos y no sustituyen esa evidencia.

- **R1.** Vercel, Cron Jobs. GET y programación UTC: https://vercel.com/docs/cron-jobs
- **R2.** Supabase, Database Backups. Alcance, restauración y separación de objetos: https://supabase.com/docs/guides/platform/backups
- **R3.** Gymdesk, Payment Migration: https://docs.gymdesk.com/en/help/docs/payment-migration
- **R4.** Gymdesk, funciones publicadas por el proveedor: https://gymdesk.com/
- **R5.** Square, Subscription Billing and Invoices: https://developer.squareup.com/docs/subscriptions-api/subscription-billing
- **R6.** BOE, Reglamento de obligaciones de facturación, RD 1619/2012: https://www.boe.es/buscar/act.php?id=BOE-A-2012-14696
- **R7.** BOE, LSSI, Ley 34/2002: https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758
- **R8.** BOE, RGPD: https://www.boe.es/buscar/doc.php?id=DOUE-L-2016-80807

**Conclusión:** conservar lo construido, cerrar operación y migración, representar bien a los alumnos y validar uso. El producto no necesita parecer más grande: necesita que una academia pueda confiar en él sin depender del ordenador o la memoria del desarrollador.
