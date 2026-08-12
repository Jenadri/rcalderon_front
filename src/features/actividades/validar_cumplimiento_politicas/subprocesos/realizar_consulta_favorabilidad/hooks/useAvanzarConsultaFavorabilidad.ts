
import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { consultaFavorabilidadService } from '../api/consultaFavorabilidadService';

export function useAvanzarConsultaFavorabilidad() {
  return useMutation<ApiResponse<unknown>, unknown, number>({
    mutationFn: (id_expediente) => consultaFavorabilidadService.avanzar(id_expediente),
  });
}


