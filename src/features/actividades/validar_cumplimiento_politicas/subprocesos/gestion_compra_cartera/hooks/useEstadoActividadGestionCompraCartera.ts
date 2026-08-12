
import { useQuery } from '@tanstack/react-query';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionCompraCarteraService } from '../api/gestionCompraCarteraService';
import type { GestionCompraCarteraActividadEstado } from '../models/gestionCompraCartera';

export function useEstadoActividadGestionCompraCartera(id_expediente: number) {
  return useQuery<ApiResponse<GestionCompraCarteraActividadEstado>>({
    queryKey: ['gestion_compra_cartera', 'estado_actividad', id_expediente],
    queryFn: () => gestionCompraCarteraService.getEstadoActividad(id_expediente),
    enabled: id_expediente > 0,
  });
}


