import type { EstadoActividadSubproceso } from '../models/validarCumplimientoPoliticas';

/**
 * Indexa los estados de actividad por su identificador para consultarlos en O(1)
 * desde los paneles de area de Cumplimiento.
 */
export function buildActivityStateMap(
  estados: EstadoActividadSubproceso[] | null | undefined,
): Record<string, EstadoActividadSubproceso> {
  return Object.fromEntries(
    (estados ?? []).map((estado) => [estado.id_actividad, estado]),
  );
}

/**
 * Determina si el acordeon de una actividad debe permanecer deshabilitado.
 * Se habilita cuando la actividad esta activa, o cuando el escalamiento sigue
 * activo y la actividad ya fue completada (consulta historica navegable).
 */
export function isAccordionDisabled(
  stateMap: Record<string, EstadoActividadSubproceso>,
  activityId: string,
  escalamientoActivo: boolean,
): boolean {
  const state = stateMap[activityId];
  return state?.activa !== true && !(escalamientoActivo && state?.completada === true);
}

/**
 * Determina si la actividad debe renderizarse en modo historico de solo lectura:
 * el escalamiento sigue activo, la actividad fue completada y ya no esta activa.
 */
export function isActivityHistoricalReadOnly(
  stateMap: Record<string, EstadoActividadSubproceso>,
  activityId: string,
  escalamientoActivo: boolean,
): boolean {
  const state = stateMap[activityId];
  return escalamientoActivo && state?.completada === true && state?.activa !== true;
}
