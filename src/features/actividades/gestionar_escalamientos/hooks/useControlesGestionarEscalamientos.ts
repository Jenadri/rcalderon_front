import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlesGestionarEscalamientos } from '../models/gestionar_escalamientos';
import { gestionarEscalamientosService } from '../api/gestionarEscalamientosService';

export function useControlesGestionarEscalamientos(id_expediente: number) {
  return useQuery<ApiResponse<ControlesGestionarEscalamientos>>({
    queryKey: ['gestionar_escalamientos_controles', id_expediente],
    queryFn: () => gestionarEscalamientosService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}
