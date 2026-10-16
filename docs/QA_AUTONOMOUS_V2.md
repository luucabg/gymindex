# Revisión y criterios de cierre de la ejecución

## 1. Evidencias, no autovalidación

El propietario solicita varias revisiones. Ejecuta una pasada funcional, otra de
seguridad/integridad y una de UX/accesibilidad. Corrige lo encontrado y repite las
pruebas afectadas con una regresión final. Son revisiones del agente, no una
certificación de seguridad ni una auditoría externa independiente.

Si hay herramientas de subagentes, puedes repartir revisión de código y pruebas
sin escrituras concurrentes sobre los mismos archivos ni sesiones de proveedores.
No es obligatorio ni excusa para consumo ilimitado. No inventes revisores o tests.

## 2. Conservar la línea base

Inspecciona scripts/versiones y ejecuta controles existentes cuando sea posible.
Distingue fallos previos de los introducidos por la entrega. No reemplaces package.json
por una plantilla ni saltes versiones para evitar investigar un error.

Comandos observados en el ZIP, a comprobar en la carpeta actual:
`npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`.
Añade pruebas de integración/RLS según la arquitectura real. El build correcto
solo prueba compilación, no autorización, entrega de emails ni pagos.

## 3. Pasada funcional

- Registro/login/logout/verificación/recuperación, incluyendo correo válido con +.
- Enlaces caducados, revocados, reutilizados y usuario ya existente; no contraseñas
  en emails y no duplicación de organizaciones.
- Onboarding guardado tras volver/cerrar/recargar; invitado no crea organización.
- Rutas correctas para 0, 1 y varias organizaciones. Cambiar organización/sede.
- Crear/editar alumno, clase y asistencia persistente. Doble clic y reintento.
- Panel plataforma y roles de academia realmente aplicados en servidor y BD.
- Inventario si se implementa: reserva/venta/entrega/devolución/traslado coherentes.
- Landing, idiomas y precios sin regresiones. Enlaces ya implementados funcionan.

## 4. Pasada de seguridad e integridad

Usa al menos dos organizaciones ficticias y dos cuentas conectadas de prueba.
- Cambiar IDs/slugs/payloads no permite consultar, modificar, exportar o acceder a
  archivos de otra organización. Comprobar API/RLS directamente, no solo menús.
- Instructor o encargado de sede no escala a owner ni platform_admin. Cambiar
  user_metadata, URL o scope enviado no concede privilegios.
- Sesión/invitación revocada denegada; control actual de permisos sensibles.
- Cliente privilegiado ausente de bundles, repositorio, logs y entorno público.
- Campos, cargas y referencias validados en servidor; archivos R2 privados y
  firmados tras autorización. Probar sustitución del objeto después de validar.
- Webhooks: firma inválida, entorno/cuenta ajenos, replay, duplicado, fuera de orden
  y fallo temporal. Repetir un evento no duplica dinero, stock, acceso ni correo.
- No aparece Aimos en ningún recurso gestionado por el proyecto ni se usan sus
  datos. Comprueba mediante el registro de destinos, NO entrando a inspeccionarlo.
- Integraciones muestran estado honesto cuando faltan claves o aprobación.
- MFA de platform_admin probado en entorno sintético o anotado como pendiente
  específico para la cuenta humana; no saltárselo para que entre una demo.

No ejecutar cargas masivas contra servicios reales ni pruebas ofensivas fuera de
los recursos propios dev. Fijar volumen bajo de pruebas y vigilar consumo incluido.

## 5. Pasada UX

Recorre pantallas reales en navegador con capturas de DATOS SINTÉTICOS. No capturar
páginas de claves o dashboard del proveedor. Verifica escritorio, móvil, teclado,
estados vacíos, carga lenta, error, reintento y reduced motion. Comprueba que la
acción principal sea visible y que el usuario entienda qué configurar después.

No contar capturas de un componente de demo como prueba de un recorrido integrado.
No convertir mensajes de error en éxitos para producir capturas bonitas.

## 6. Regresión y Git

Tras correcciones: repite tests afectados y controles disponibles. Revisa diff,
archivos staged, secretos y permisos del repo. Commits por hitos y push únicamente
al privado del propietario. No subir los archivos *.local.md ni tokens/URLs de
activación en reportes. Si detectas secretos rastreados, no los publiques; avisa
sin revelar valores y no rotes recursos ajenos por iniciativa propia.

## 7. Formato de informe: docs/HANDOFF_LATEST.md

- Resumen de lo implementado, sin calificarlo de perfecto/listo para producción.
- Tabla por módulo: implementado; prueba local; prueba proveedor; pendientes.
- Recursos creados (solo nombres no sensibles; IDs/contextos en RESOURCE_MAP local).
- Commit/rama y estado del push. URLs privadas solo si realmente verificadas.
- Cómo arrancar, rutas y prerequisitos; no contraseñas o claves.
- Tabla de comandos/pruebas, fecha y resultado observado (PASS/FAIL/BLOCKED/SKIPPED).
- Flujo de registro/onboarding y acceso inicial del propietario. Bootstrap seguro
  por UUID si falta elegir su usuario; nunca primera cuenta = administrador.
- Decisiones reversibles adoptadas, bloqueos humanos y pasos exactos pendientes.
- Costes/activaciones evitados y estado de Aimos: ninguna operación sobre sus datos.
- Riesgos abiertos y siguiente tarea concreta para retomar.

Actualizar también PROJECT_STATUS, ROADMAP y arquitectura cuando cambie. Los tests
no ejecutados cuentan como NO VERIFICADOS; una librería instalada no equivale a
proveedor conectado; una prueba de API no equivale a flujo extremo a extremo.

## 8. Criterio de parada y reanudación

No finalizar solo por haber escrito un plan o terminado el primer hito si puedes
seguir con tareas autorizadas. Tampoco repetir revisiones indefinidamente buscando
«perfección». Entrega una aplicación comprobada hasta el alcance logrado, con
bloqueos concretos. Si hay una limitación de sesión/herramientas, registra el estado
para retomarlo; no prometas actividad después de que la ejecución termine.
