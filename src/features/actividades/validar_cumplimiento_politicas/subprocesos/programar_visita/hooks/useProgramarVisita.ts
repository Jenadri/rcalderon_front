
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { programarVisitaService } from '../api/programarVisitaService';
import type { ProgramarVisitaForm } from '../models/ProgramarVisita';

const query_key = (id_expediente: number) => ['programar-visita', id_expediente] as const;

export function useProgramarVisita(id_expediente: number) {
  return useQuery({
    queryKey: query_key(id_expediente),
    queryFn: () => programarVisitaService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}

export function useGuardarProgramarVisita() {
  const query_client = useQueryClient();

  return useMutation({
    mutationFn: (formulario: ProgramarVisitaForm) => programarVisitaService.save(formulario),
    onSuccess: (response, formulario) => {
      query_client.setQueryData(query_key(formulario.id_expediente), response);
    },
  });
}

export function useAvanzarProgramarVisita() {
  return useMutation({
    mutationFn: (id_expediente: number) => programarVisitaService.avanzar(id_expediente),
  });
}

export function useEnviarNotificacionProgramarVisita() {
  return useMutation({
    mutationFn: (id_expediente: number) =>
      programarVisitaService.enviarNotificacion(id_expediente),
  });
}


