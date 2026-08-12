
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesReservarCobertura } from '../models/catalogo';
import { reservarCoberturaService } from '../api/reservarCoberturaService';

export function useReservarCoberturaControles() {
  return useQuery<ApiResponse<ControlesReservarCobertura>>({
    queryKey: ['reservar_cobertura_controles'],
    queryFn: () => reservarCoberturaService.getControles(),
  });
}


