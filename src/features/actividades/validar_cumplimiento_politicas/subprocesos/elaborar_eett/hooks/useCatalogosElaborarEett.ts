
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';
import { CATALOGO_TIPO_CASUISTICA_EETT, type ElaborarEettControles } from '../models/elaborar_eett';
import { elaborarEettService } from '../api/elaborarEettService';

export function useControlesElaborarEett() {
  return useQuery<ApiResponse<ElaborarEettControles>>({
    queryKey: ['elaborar_eett_controles'],
    queryFn: () => elaborarEettService.getControles(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useCasuisticaEett(codigoPadreTipologia: string | null | undefined, enabled: boolean) {
  return useQuery<ApiResponse<ControlBaseDTO[]>>({
    queryKey: ['elaborar_eett_casuistica', codigoPadreTipologia],
    queryFn: () =>
      elaborarEettService.getControlesByCodigoPadre(
        CATALOGO_TIPO_CASUISTICA_EETT,
        codigoPadreTipologia,
      ),
    enabled: enabled && !!codigoPadreTipologia,
    staleTime: 1000 * 60 * 10,
  });
}


