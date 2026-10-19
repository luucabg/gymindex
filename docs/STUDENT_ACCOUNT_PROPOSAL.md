# Cuenta personal del alumno y trayectoria entre academias

Propuesta histórica del 19/10/2026, aprobada posteriormente por el propietario. El alcance implementado, sus decisiones y la verificación vigente se encuentran en STUDENT_ACCOUNTS.md y HANDOFF_LATEST.md. Los apartados siguientes conservan el análisis anterior a la implementación.

## Lo que existe hoy

Una identidad de acceso puede pertenecer a varios equipos administrativos mediante organization_memberships. Las fichas students pertenecen a una organización y una sede. No existe una vinculación entre la identidad de acceso del alumno y su ficha. student_grade_history registra nivel, grados, fecha efectiva, fecha de registro y recorded_by. Este último identifica a quien introdujo el dato, no demuestra quién concedió el ascenso. No se debe presentar como profesor certificador.

## Modelo recomendado

Una sola cuenta de acceso por persona. Tras iniciar sesión, «Mi entrenamiento» muestra sus academias y «Gestionar equipo» aparece únicamente cuando tiene un puesto administrativo. Una persona puede utilizar ambas áreas y pertenecer a varias academias sin crear otro correo ni compartir contraseñas.

La invitación de alumno abre su espacio personal, sin obligarle a crear un equipo, recorrer el onboarding administrativo ni contratar una suscripción de academia. El QR de pagos del tutor o pagador no se reutiliza como prueba de identidad del alumno.

Cada academia conserva su ficha operativa y su contrato. Vincular una ficha a la cuenta personal no mezcla alumnos, pagos ni permisos entre equipos. La vinculación parte de una invitación individual, de un solo uso, enviada por la academia y aceptada por el titular con correo verificado. Ni el nombre, el DNI, una cara ni la coincidencia de correo bastan para fusionar fichas automáticamente. El pagador de dos hijos sigue siendo distinto de los dos alumnos.

El alumno tiene una trayectoria deportiva privada. Por disciplina muestra nivel actual, ascensos y su procedencia. Una promoción debe distinguir la persona que la registró, el profesor que la otorgó, la academia emisora y las fechas efectiva y de registro. Un dato importado o añadido por el alumno se identifica como «Declarado» hasta ser confirmado por su emisor. «Confirmado por la academia» no significa homologado por una federación.

## Recorrido de incorporación y traslado

1. La academia invita al alumno desde su ficha. Se explica qué se vincula y qué seguirá siendo privado.
2. El alumno crea su cuenta o accede a la existente y acepta la vinculación. Si la invitación no corresponde a él, la rechaza sin revelar otras fichas.
3. En «Mis academias» ve sus inscripciones por separado. Puede entrenar simultáneamente en dos lugares; no existe un traslado obligatorio.
4. Para otra academia genera una autorización específica de consulta del historial deportivo. Ve de antemano los datos que se compartirán y puede cancelar el acceso futuro.
5. La nueva academia consulta las promociones compartidas y registra su propio nivel de incorporación. No modifica ni se apropia del historial firmado por otra academia. Las discrepancias se corrigen mediante rectificaciones con autor y fecha, no sobrescribiendo la procedencia.

Compartir no incluye DNI, fecha completa de nacimiento, pagos, deuda, notas internas, fotografías de clases ni biometría. No hay perfiles públicos, búsqueda de personas ni publicación automática. Retirar el acceso evita nuevas consultas, pero no promete borrar copias que un destinatario haya obtenido legítimamente; esa conservación necesita reglas y explicación propias.

## Alcance inicial propuesto

Primero, acceso personal privado para adultos con una o varias academias y consulta de su propio historial. Después, permisos de consulta entre academias y ascensos confirmados por el emisor. Tutores, menores, invitaciones delegadas y reclamaciones requieren un recorrido específico antes de incluirlos. No se ofrece una red social ni mensajería como parte de esta entrega.

Si dos academias registran niveles distintos, se muestran con su procedencia. No se elige automáticamente el cinturón más alto como una verdad universal.

Las horas de entrenamiento deben conservar disciplina, duración, procedencia y período. No sumar automáticamente clases solapadas de academias distintas. Los ascensos siguen siendo decisiones del profesor, no consecuencias automáticas del total de horas.

## Decisiones que requieren aprobar la siguiente fase

- Qué datos exactos de la trayectoria puede compartir el alumno y duración del acceso. Recomendación: promociones por disciplina con emisor y fecha, acceso privado revocable por academia receptora.
- Quién puede confirmar un ascenso en nombre de la academia y cómo se atienden rectificaciones o desacuerdos. Registrar un dato y certificarlo son permisos diferentes.
- Condiciones y responsabilidades del perfil personal, devolución/conservación de su historial si una academia deja gymindex y relación con el plazo de borrado del equipo. No ampliar la conservación actual de datos de alumnos de forma implícita.
- Gestión de menores y tutores antes de abrirles cuentas personales. No asociar una cuenta adulta a todos los alumnos que paga.

## Verificación exigida antes de publicar esa fase

Pruebas de identidad e invitaciones caducadas/repetidas; rechazo de acceso cruzado entre equipos; separación del rol profesor y alumno; retiro efectivo de una autorización; trazabilidad de promociones y rectificaciones; conflictos de identidad; exportación y eliminación por sujeto y por academia; navegación móvil y recuperación de cuenta. Ninguna consulta global debe permitir enumerar alumnos por correo o documento.

La propuesta reutiliza Supabase Auth y el historial existente. Requiere nuevas relaciones, permisos RLS, aceptación informada y pruebas propias. No se han añadido tablas ni rutas públicas para simular que está disponible.
