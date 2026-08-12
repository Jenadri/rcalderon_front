
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesGestionCobertura } from '../models/gestionCobertura';
import { gestionCoberturaService } from '../api/gestionCoberturaService';

export function useControlesGestionCobertura(id_expediente: number) {
  return useQuery<ApiResponse<ControlesGestionCobertura>>({
    queryKey: ['gestion_cobertura_controles', id_expediente],
    queryFn: () => gestionCoberturaService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}


