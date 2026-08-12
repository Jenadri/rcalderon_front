
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesGestionSeguros } from '../models/gestionSeguros';
import { gestionSegurosService } from '../api/gestionSegurosService';

export function useControlesGestionSeguros(id_expediente: number) {
  return useQuery<ApiResponse<ControlesGestionSeguros>>({
    queryKey: ['gestion_seguros_controles', id_expediente],
    queryFn: () => gestionSegurosService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}


