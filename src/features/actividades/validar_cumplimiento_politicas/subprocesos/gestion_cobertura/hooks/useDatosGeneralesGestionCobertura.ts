
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesCobertura } from '../models/gestionCobertura';
import { gestionCoberturaService } from '../api/gestionCoberturaService';

export function useDatosGeneralesGestionCobertura(id_expediente: number) {
  return useQuery<ApiResponse<DatosGeneralesCobertura>>({
    queryKey: ['gestion_cobertura_datos_generales', id_expediente],
    queryFn: () => gestionCoberturaService.getDatosGenerales(id_expediente),
    enabled: id_expediente > 0,
  });
}


