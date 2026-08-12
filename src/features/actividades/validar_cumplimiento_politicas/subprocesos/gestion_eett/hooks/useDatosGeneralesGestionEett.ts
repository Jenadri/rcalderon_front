
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionEett } from '../models/gestionEett';
import { gestionEettService } from '../api/gestionEettService';

export function useDatosGeneralesGestionEett(id_expediente: number) {
  return useQuery<ApiResponse<GestionEett>>({
    queryKey: ['gestion_eett_datos_generales', id_expediente],
    queryFn: () => gestionEettService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}


