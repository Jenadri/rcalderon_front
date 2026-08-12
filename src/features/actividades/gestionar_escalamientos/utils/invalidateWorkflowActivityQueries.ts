import type { QueryClient, QueryKey } from '@tanstack/react-query';

function containsExpediente(queryKey: QueryKey, idExpediente: number): boolean {
  return queryKey.some((value) => Number(value) === idExpediente);
}

function isEstadoActividadQuery(queryKey: QueryKey): boolean {
  return queryKey.some(
    (value) =>
      typeof value === 'string' &&
      (
        value === 'estado_actividad' ||
        value === 'estado-actividad' ||
        value.includes('estado_actividad') ||
        value.includes('estado-actividad')
      ),
  );
}

export async function invalidateWorkflowActivityQueries(
  queryClient: QueryClient,
  idExpediente: number,
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({
      predicate: (query) =>
        containsExpediente(query.queryKey, idExpediente) &&
        isEstadoActividadQuery(query.queryKey),
    }),
    queryClient.invalidateQueries({
      queryKey: ['gestionar-escalamientos', 'seguimiento-subprocesos', idExpediente],
    }),
    queryClient.invalidateQueries({
      queryKey: ['gestionar_escalamientos', idExpediente],
    }),
    queryClient.invalidateQueries({
      queryKey: [
        'gestionar-escalamientos',
        'estado-actividades-subprocesos',
        idExpediente,
      ],
    }),
  ]);
}
