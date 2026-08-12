
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesSeguros } from '../models/gestionSeguros';
import { gestionSegurosService } from '../api/gestionSegurosService';

export function useDatosGeneralesGestionSeguros(id_expediente: number) {
  return useQuery<ApiResponse<DatosGeneralesSeguros>>({
    queryKey: ['gestion_seguros_datos_generales', id_expediente],
    queryFn: () => gestionSegurosService.getDatosGenerales(id_expediente),
    enabled: id_expediente > 0,
  });
}


