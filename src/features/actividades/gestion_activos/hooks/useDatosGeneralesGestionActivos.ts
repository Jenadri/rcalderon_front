import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionActivosDatosGenerales } from '../models/gestionActivosDatosGenerales';
import { gestionActivosService } from '../api/gestionActivosService';

export function useDatosGeneralesGestionActivos(id_expediente: number) {
  return useQuery<ApiResponse<GestionActivosDatosGenerales>>({
    queryKey: ['gestion_activos_datos_generales', id_expediente],
    queryFn: () => gestionActivosService.getDatosGenerales(id_expediente),
    enabled: id_expediente > 0,
  });
}
