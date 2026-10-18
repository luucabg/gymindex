# Auditoría UX/UI de GymIndex

Plantilla. COPIAR a `docs/UX_UI_AUDIT.md` o fusionar con el informe vigente. No contiene resultados de pruebas.

## 1. Entorno y alcance real

- Fecha, commit/base y cambios previos del usuario:
- Runtime, gestor, comandos de arranque y URL local:
- Navegadores, tamaños CSS y métodos utilizados:
- Roles y fixtures autorizados:
- Qué se examinó por código, qué se operó en navegador y qué fue simulación:
- Bloqueos y servicios no comprobados:

## 2. Cobertura

| Ruta/módulo | Rol | Tarea | Estados/datos | Método/evidencia | Estado |
| --- | --- | --- | --- | --- | --- |
| Por completar | | | | | No revisado |

Estados: revisado, parcial, bloqueado, no existente, pendiente. No contar un módulo como cubierto solo por abrir su portada.

## 3. Hallazgos

| ID | Ruta y rol | Tarea | Observado y pasos | Impacto/prioridad | Hecho, hipótesis o preferencia | Solución | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |

Evitar puntuaciones inventadas. La prioridad se justifica por impacto, frecuencia y alcance. No duplicar un mismo defecto común en veinte hallazgos independientes sin agruparlo.

## 4. Evidencia de cada corrección

### ID por completar

Problema reproducido:

Causa comprobada o pendiente:

Decisión, alternativa descartada e inconveniente:

Archivos cambiados:

Criterio de aceptación:

Verificación antes y después:

Capturas locales sin datos sensibles:

Regresión incorporada:

Estado final y limitaciones:

## 5. Recorridos de aceptación prioritarios

- Abrir alta sin recorrer el listado; cancelar y volver al mismo contexto.
- Guardar un alumno una sola vez; confirmación real y recarga que conserva el dato.
- Crear con filtros activos: encontrar la ficha sin borrar filtros silenciosamente.
- Cambiar disciplina: opciones y persistencia compatibles con su graduación configurada.
- Error de guardado: conservar datos y permitir corregir/reintentar sin duplicar.
- Teclado: abrir, completar, corregir, guardar/cancelar y devolver el foco.
- Usuario limitado: mensajes útiles sin operaciones o datos fuera de sus permisos.
- Pago pendiente: no mostrar "pagado" ni provocar otro cargo para comprobarlo.

## 6. Comandos y resultados

| Comando real | Entorno | Resultado | Evidencia | Limitación |
| --- | --- | --- | --- | --- |

No dar por ejecutadas suites omitidas ni equivaler mocks a integración externa.

## 7. Pendientes y próxima iteración

Separar bloqueos de producto, mejoras de flujo, barreras de accesibilidad, mantenimiento y preferencias visuales. Indicar qué requiere datos, acceso o decisión del responsable.

## 8. Validación con usuarios reales

Tareas propuestas para Felipe, recepción y un pagador; no presentarlas como realizadas. Registrar sin guiar dónde se detienen, errores, ayudas necesarias y resultado. El criterio del agente no reemplaza esta observación.
