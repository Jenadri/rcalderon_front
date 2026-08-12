
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesCompraCartera } from '../models/gestionCompraCartera';
import { gestionCompraCarteraService } from '../api/gestionCompraCarteraService';

export function useGuardarDatosGeneralesGestionCompraCartera() {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<DatosGeneralesCompraCartera>, unknown, DatosGeneralesCompraCartera>({
    mutationFn: (payload) => gestionCompraCarteraService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gestion_compra_cartera_datos_generales', variables.id_expediente],
      });
    },
  });
}


