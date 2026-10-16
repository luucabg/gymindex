# gymindex: encargo vigente de desarrollo y configuración

Fecha: 16 de octubre de 2026. Marca provisional: `gymindex`, en minúsculas.

## 1. Alcance autorizado en esta ejecución

El propietario amplía expresamente el alcance: no solo landing ni solo diseño.
Quiere que configures los recursos de desarrollo indicados, implementes la
aplicación privada, revises funcionalidad, seguridad y experiencia de usuario,
y continúes por los hitos disponibles sin terminar en una simple propuesta.

El primer caso es Barão, con Mislata y Cork. Debe servir a otras academias de BJJ,
MMA, grappling, judo, kickboxing y gimnasios. Producto multiempresa y multisedes:
una plataforma, identidades personales, permisos por organización/sede y datos
separados. El operador tiene panel propio; cada academia administra únicamente
sus datos. El reconocimiento facial por foto es central, no un adorno, pero su
uso real no está habilitado por este encargo de desarrollo.

La elección de cuentas procede del propietario; su estado de sesión aún debe
comprobarse. No confundas una instrucción con un recurso ya creado.

## 2. Lectura y precedencia dentro del proyecto

Lee las instrucciones aplicables de AGENTS.md. Después lee este archivo,
`docs/ACCOUNTS_SETUP.local.md` y `docs/SERVICE_PROVISIONING_V2.md`.

ANTES de entrar en implementación prolongada: prepara GitHub según el paso 0.
El propietario quiere resolver sus avisos de autorización mientras está en el PC.
Después lee README, PROJECT_STATUS y la especificación de producto/arquitectura.

Para esta ejecución, el nuevo encargo del propietario sustituye estas decisiones
anteriores: «solo landing», «no crear recursos», «el usuario creará el repositorio
/proyecto» y «parar al entregar HITO A». No sustituye los controles de seguridad,
veracidad, protección de datos, presupuesto o confirmaciones de la herramienta.

Actualiza AGENTS.md y las secciones de estado/roadmap contradictorias CONSERVANDO
las reglas y decisiones útiles. Añade referencias a estos documentos; no copies
los datos privados de las cuentas a AGENTS.md. No alteres instrucciones globales
del equipo o del agente, ni elimines restricciones de sandbox/aprobación.

Documentos de ejecución:
- `docs/SERVICE_PROVISIONING_V2.md`: orden, recursos y límites de cuentas.
- `docs/IMPLEMENTATION_SPEC_V2.md`: arquitectura, identidad, cobros y datos.
- `docs/ONBOARDING_UX_V2.md`: alta y experiencia de los distintos usuarios.
- `docs/QA_AUTONOMOUS_V2.md`: evidencias y revisiones antes de entregar.
- `docs/REFERENCES_V2.md`: documentación oficial a verificar al implementar.

El código y estado de la carpeta actual prevalecen sobre una descripción histórica
del ZIP. Inspecciona y conserva lo que haya avanzado; no vuelvas a generar todo.

## 3. Autonomía y límites

Puedes elegir y ejecutar decisiones técnicas reversibles dentro de este proyecto:
crear los recursos de desarrollo expresamente descritos, editar código, añadir
migraciones, instalar dependencias justificadas verificadas, probar, revisar,
corregir y crear commits/pushes únicamente al repositorio privado autorizado.
Documenta tus decisiones; no preguntes por cada variable, color, tabla o componente.

No tienes autorización para:
- Consultar datos o modificar recursos de Aimos, ni siquiera su sandbox, salvo
  ver el nombre mínimo en un selector para salir de ese contexto. No reutilices
  clientes, precios, claves, identidad fiscal, banco, correo de envío o webhooks.
- Operar sobre otros proyectos, repositorios, cuentas o dominios del propietario.
- Contratar planes, activar suscripciones de facturación, gastar dinero, ampliar
  límites o aceptar condiciones financieras/legales en nombre del propietario.
- Activar Stripe live, realizar cargos/devoluciones reales, introducir identidad
  fiscal inventada, procesar datos de alumnos o invitar a clientes reales.
- Comprar/configurar un dominio no identificado, cambiar DNS/MX/nameservers
  existentes o utilizar dominios de otra empresa como remitente de gymindex.
- Desplegar públicamente sin autorización específica ni desplegar comercialmente
  en un plan que no permita ese uso. GitHub privado NO significa hosting privado.
- Publicar repositorios, borrar proyectos, reescribir historia remota o reiniciar
  bases de datos alojadas. Una limpieza local de fixtures debe ser explícita y acotada.
- Desactivar MFA, controles del sistema, sandbox o aprobaciones; extraer cookies
  del navegador, contraseñas guardadas o credenciales de otros proyectos.

Las sesiones abiertas no garantizan identidad, plan, permisos ni ausencia de MFA.
Verifica destino antes de cada operación relevante. Si no coincide, bloquea solo
ese servicio y sigue con tareas independientes. No pruebes otras cuentas al azar.

Si un acceso pide confirmación personal, solicítala mientras el propietario está
presente. Si no responde o se ha ido, documenta el punto exacto y continúa en local
con las partes que sí puedas ejecutar. No sortees el requisito ni lo marques resuelto.

No trabajes en bucles interminables. Completa hitos y revisiones con evidencias;
si el entorno o la sesión impiden seguir, deja un estado limpio y reanudable.
No prometas que continuarás cuando la ejecución haya terminado.

## 4. Conservación, integridad y secretos

Conserva la landing, sus activos, precios actuales y ES/EN/PT. Reutiliza sus
componentes y estilo en los paneles; no cambies la marca ni hagas otro proyecto.
No afirmes que la demo facial identifica personas de verdad.

Antes de Git: revisa .gitignore y archivos ya rastreados. Excluye configuraciones
privadas, claves, dumps, capturas de proveedores, informes con datos privados y
`docs/ACCOUNTS_SETUP.local.md` / `docs/RESOURCE_MAP.local.md` / `.local/`.
No escribas valores secretos en consola, prompts, commits ni documentación.

Usa únicamente secretos propios de los nuevos recursos dev, por un mecanismo
seguro disponible, directo a entorno local ignorado o gestor de secretos. No
exportes cookies ni explores el almacén de contraseñas. Si una herramienta revela
el secreto en la conversación al obtenerlo, deja la configuración para el humano.
No imprimas todo .env ni valores completos al comprobar conectividad.

Revisa dependencias y versiones existentes antes de instalar; no actualices todo
el framework por defecto ni elimines pruebas para tener una compilación verde.

## 5. Ejecución por hitos, sin confundir pantalla con funcionalidad

0. GitHub privado y permisos iniciales. Inventario local mínimo sin secretos.
1. Supabase dev: Auth, RLS, roles, panel de plataforma y panel de academia.
2. Alta/invitaciones/onboarding, alumnos/clases/asistencias persistentes y Resend
   en modo permitido. Validar HITO A completo.
3. R2 privado y pruebas de acceso. Si no se puede activar sin facturación, dejar
   adaptador y pruebas locales, con estado «no conectado» explícito.
4. Stripe independiente y Connect en sandbox: suscripción SaaS y cobros a alumnos,
   webhooks, duplicados y separación de cuentas. No cobrar de verdad.
5. Preparar y validar localmente la integración de reconocimiento/job/revisión,
   antes de ampliar todo el inventario. No activar proveedor ni procesar caras
   reales sin la autorización específica pendiente.
6. Inventario útil: variantes, existencias por sede, ventas, reservas, devoluciones
   y movimientos auditados. No presentar un contador aislado como sistema completo.
7. Configuración de Vercel solo en el contexto permitido; si requiere despliegue
   público, plan comercial o costes no autorizados, entregar configuración y bloqueo.
8. Revisión funcional, seguridad/datos y UX, correcciones y regresión final.

Avanza al siguiente hito disponible al cerrar el anterior. Un bloqueo externo
no debe paralizar desarrollo independiente ni justificar inventar un éxito.
Prioriza recorridos completos sobre gran cantidad de pantallas incompletas.

## 6. Entrega

Mantén `docs/PROJECT_STATUS.md`, `docs/ROADMAP.md` y `docs/HANDOFF_LATEST.md` al día.
Registra recursos/IDs no secretos en `docs/RESOURCE_MAP.local.md`, excluido de Git.
En el informe: implementado, probado localmente, probado contra proveedor,
simulado de forma declarada y bloqueado deben ser estados diferentes.

Da los comandos de arranque reales, rutas, pasos para acceso inicial y pruebas
realizadas. No publiques una contraseña de administrador. Deja el procedimiento
para promover MI usuario Auth verificado por UUID; los correos de proveedores no
seleccionan automáticamente al administrador de la aplicación.

«Perfecto» no es un criterio verificable: busca una entrega sólida y demuestra
lo que comprobaste, sin certificar seguridad absoluta ni ausencia total de fallos.
