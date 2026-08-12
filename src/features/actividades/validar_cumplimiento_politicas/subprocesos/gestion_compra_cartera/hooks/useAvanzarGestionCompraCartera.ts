
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionCompraCarteraService } from '../api/gestionCompraCarteraService';

export function useAvanzarGestionCompraCartera() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => gestionCompraCarteraService.avanzar(id_expediente),
    onSuccess: async (_, id_expediente) => {
      await queryClient.invalidateQueries({ queryKey: ['gestion_compra_cartera', id_expediente] });
      await queryClient.invalidateQueries({
        queryKey: ['gestion_compra_cartera', 'estado_actividad', id_expediente],
      });
    },
  });
}


