
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesMarcarCobertura } from '../models/catalogo';
import { marcarCoberturaService } from '../api/marcarCoberturaService';

export function useMarcarCoberturaControles(id_expediente: number) {
  return useQuery<ApiResponse<ControlesMarcarCobertura>>({
    queryKey: ['marcar_cobertura_controles', id_expediente],
    queryFn: () => marcarCoberturaService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}


