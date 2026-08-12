
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ReservarCoberturaBeneficiario } from '../models/beneficiario';
import { reservarCoberturaService } from '../api/reservarCoberturaService';

export function useBeneficiarios(id_expediente: number) {
  return useQuery<ApiResponse<ReservarCoberturaBeneficiario[]>>({
    queryKey: ['reservar_cobertura_beneficiarios', id_expediente],
    queryFn: () => reservarCoberturaService.getBeneficiarios(id_expediente),
    enabled: id_expediente > 0,
  });
}


