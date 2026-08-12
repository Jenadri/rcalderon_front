import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionActivosDatosGeneralesActividadEstado } from '../models/gestionActivosDatosGenerales';
import { gestionActivosService } from '../api/gestionActivosService';

export function useEstadoDatosGeneralesGestionActivos(id_expediente: number) {
  return useQuery<ApiResponse<GestionActivosDatosGeneralesActividadEstado>>({
    queryKey: ['gestion_activos', 'estado_datos_generales', id_expediente],
    queryFn: () =>
      gestionActivosService.getEstadoActividadDatosGenerales(id_expediente),
    enabled: id_expediente > 0,
  });
}
