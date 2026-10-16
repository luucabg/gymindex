# Onboarding y experiencia de producto

## Intención del propietario

Un producto intuitivo, cuidado, con buen movimiento y preguntas útiles al crear
la empresa. No un formulario corporativo enorme ni otra colección de demos.
Reutilizar el lenguaje visual existente y ampliar ES/EN/PT a todas las áreas
implementadas, incluido portugués europeo, no sustituirlo por otro sistema visual.

## 1. Un usuario no es una empresa ni un alumno

Una identidad personal puede pertenecer a varias organizaciones y sedes. El login
es común; el panel correcto depende de sus permisos. Los alumnos y sus pagadores
no necesitan convertirse en usuarios Auth para registrarse o pagar una cuota.

Recorridos de acceso:
- Usuario nuevo: registro/verificación, elección de contraseña o mecanismo Auth
  elegido, crear organización y comenzar onboarding.
- Usuario existente con organización: volver a su panel; no repetir encuesta ni
  pedir pago si ya tiene acceso válido. Si hay varias, selector claro.
- Usuario existente a mitad de alta: reanudar el paso guardado.
- Usuario invitado: aceptar la invitación después de autenticar/verificar correo.
  No crearle una academia propia ni pedirle la tarjeta de suscripción.
- Usuario de varias organizaciones: recordar la última como preferencia y volver
  a verificar permisos. Si perdió acceso, no entrar con datos cacheados.
- Administrador de plataforma: panel propio protegido, sin identidad implícita
  por correo de proveedor ni ascenso del primero que se registra.

## 2. Alta progresiva, breve y reanudable

Usa pasos cortos, progreso visible, «Atrás», «Guardar y salir» y opciones de
«Lo configuraré después» donde no sean datos esenciales. Autosave o guardado
explícito fiable; no perder respuestas al volver, recargar o caducar la sesión.
No crear duplicados de organización por clics repetidos/callbacks.

### Paso 1. El centro

Obligatorio: nombre visible, país y zona horaria de la primera sede. Idioma
inicial sugerido por la interfaz y editable. Permitir España y otros países sin
usar datos legales inventados; moneda editable según capacidades del producto.

Disciplina/tipo de centro con selección múltiple: BJJ, MMA, grappling, judo,
kickboxing, fitness y «Otra». Logo opcional, con el flujo seguro de archivos.
No obligar a subir una foto ni a activar reconocimiento para continuar.

### Paso 2. Tamaño y forma de trabajar

Preguntas propuestas, configurables y omisibles si no son imprescindibles:
- Personas del equipo (instructores/administración): solo yo, 2–5, 6–15, 16+.
- Alumnos activos aproximados: empezando, 1–50, 51–150, 151–500, más de 500.
- Sedes: una o varias, con opción de añadirlas después.
- Prioridades: cuotas/cobros, asistencia por foto, clases, equipo, inventario.

Explica «Lo usamos para adaptar tu configuración; podrás cambiarlo después».
No confundir número de empleados con alumnos. No usar respuestas estimadas para
facturar ni para elevar un precio. El número de sedes contratadas se valida
separadamente en la suscripción y con el propietario, no con esta encuesta.
No añadir ingresos, NIF, documento o datos de salud por imitar otros SaaS.

### Paso 3. Primera sede

Nombre, zona horaria y, si aporta valor, dirección opcional. Moneda según entidad
de cobro, no cambio arbitrario por cada vista. Mislata: Europe/Madrid; Cork:
Europe/Dublin en fixtures, con pruebas de horario de verano. No usar offsets UTC
fijos como sustituto de las zonas IANA.

No asumir que dos sedes comparten titular financiero. Preparar el modelo de
entidad de cobro separada, pero no exigir identificación legal en este paso.

### Paso 4. Equipo, opcional

Invitar por email, con rol explicado y alcance por sede. Se puede completar más
tarde. No enviar correos reales a terceros durante desarrollo. Una invitación a
un usuario existente no resetea su contraseña. Mostrar pendiente, caducada,
aceptada y revocada, con acciones permitidas.

### Paso 5. Primer valor

Entrar en el panel con una lista de inicio que refleje estado REAL: primera sede,
primer alumno o importación, primera clase, primera asistencia y configuración de
cobros. No forzar diez pasos antes de permitir pasar lista. Datos de demo solo en
un modo claramente separado; nunca mezclados con las métricas del cliente.

## 3. Dos cobros, dos acciones diferentes

«Tu suscripción a gymindex» gestiona el acceso de la academia a la plataforma.
«Cobrar a tus alumnos» conecta la cuenta Stripe de su negocio.
No ocultar esta distinción bajo un único botón «Activar Stripe».

Mantener 7 días de prueba coherentes con la landing. Política de desarrollo
propuesta: sin tarjeta, fechas en servidor, pendiente de validación comercial
antes de producción. Crear una organización piloto no equivale a marcar pagado.
No multiplicar pruebas creando una sede o repitiendo el callback. Cualquier
prevención de abuso debe ser proporcionada y no afectar a otros clientes.

Al completar una compra de prueba: mostrar confirmado solo después de confirmación
servidor, no por querystring. Contemplar pendiente/fallido/SCA/cancelado; habilitar
«Comprobar estado» sin crear otra compra. El correo confirma el estado real.
Nunca enviar una contraseña temporal después de pagar.

Si expira la prueba, proponer estado limitado claro sin destruir datos; decidir y
documentar qué lecturas/exportaciones siguen permitidas. No permitir que deje de
funcionar el acceso al pago o a los ajustes necesarios para reactivar. Revocar
permisos de empleado o suspender por seguridad es distinto de un impago comercial.

## 4. Interfaz útil, no solo vistosa

Conservar tipografía, paleta y componentes de la landing actual. Panel más compacto
y operativo que el marketing: navegación consistente, acciones principales obvias,
filtros de organización/sede visibles, estados de conexión y tablas legibles.

Animaciones propuestas: transiciones cortas aproximadamente 150–250 ms, entrada de
pasos, feedback de guardar y estados de carga. Respetar prefers-reduced-motion;
no animar filas continuamente ni bloquear formularios por efectos. Reutilizar Motion
existente en vez de añadir librerías solapadas. Esto es una pauta de diseño, no
un requisito de duración de cada interacción.

Teclado, foco visible, etiquetas, contraste, errores junto al campo, autocompletado,
lectura de pantalla y estados vacíos reales. Guardar valores válidos cuando falla
un campo. Permitir gestores de contraseñas y pegar. No capturar tokens en analytics.

Móvil: pasar lista, crear alumno y consultar una cuota deben ser recorridos cómodos,
no una tabla de escritorio recortada. Diálogos con foco correcto y confirmaciones
para cambios delicados. Atrás del navegador no debe borrar el formulario.

No pedir consentimiento de biometría como condición general de crear academia o
iniciar sesión. Configuración y finalidad específicas, desactivadas por defecto;
la ausencia de firma nunca bloquea la alternativa de asistencia manual.

## 5. Escenarios que deben recorrerse en navegador

1. Visitante → registro → verificación → nueva academia → alta reanudable → alumno
   → clase → asistencia → recarga: persiste y el resumen muestra números reales.
2. Invitado existente acepta y ve únicamente las sedes/acciones concedidas.
3. Propietario de dos organizaciones cambia de una a otra sin filtrar datos.
4. Compra de prueba pendiente/fallida/confirmada no duplica cuenta ni suscripción.
5. R2 o correo no disponible ofrece explicación/continuación, no un falso éxito.
6. Móvil, teclado, movimiento reducido y cambio ES/EN/PT sin perder contexto.

Las preguntas y rangos anteriores son decisiones de producto propuestas para esta
iteración. Documentar adaptaciones y no presentarlas como exigencias del proveedor.
