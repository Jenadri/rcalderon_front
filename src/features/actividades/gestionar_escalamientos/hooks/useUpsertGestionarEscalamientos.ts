import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionarEscalamientosFormulario } from '../models/gestionar_escalamientos';
import { gestionarEscalamientosService } from '../api/gestionarEscalamientosService';

export function useUpsertGestionarEscalamientos() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<{ formulario: GestionarEscalamientosFormulario }>,
    unknown,
    { formulario: GestionarEscalamientosFormulario }
  >({
    mutationFn: (payload) => gestionarEscalamientosService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestionar_escalamientos', variables.formulario.id_expediente],
      });
    },
  });
}
