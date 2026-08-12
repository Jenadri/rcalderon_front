import type { EstadoActividadSubproceso } from '../models/gestionar_escalamientos';

export function buildActivityStateMap(
  estados: EstadoActividadSubproceso[] | null | undefined,
): Record<string, EstadoActividadSubproceso> {
  return Object.fromEntries(
    (estados ?? []).map((estado) => [estado.id_actividad, estado]),
  );
}

export function isAccordionDisabled(
  stateMap: Record<string, EstadoActividadSubproceso>,
  activityId: string,
  escalamientoActivo: boolean,
): boolean {
  const state = stateMap[activityId];
  return state?.activa !== true && !(escalamientoActivo && state?.completada === true);
}

export function isActivityHistoricalReadOnly(
  stateMap: Record<string, EstadoActividadSubproceso>,
  activityId: string,
  escalamientoActivo: boolean,
): boolean {
  const state = stateMap[activityId];
  return escalamientoActivo && state?.completada === true && state?.activa !== true;
}
