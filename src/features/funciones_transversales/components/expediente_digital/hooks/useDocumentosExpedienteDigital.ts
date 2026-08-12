import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { expedienteDigitalService } from '../api/expedienteDigitalService';
import type { ChecklistDocumentalResponse } from '../models/ExpedienteDigital';

export function useDocumentosExpedienteDigital(id_expediente: number, activity_id: string) {
  return useQuery<ApiResponse<ChecklistDocumentalResponse>>({
    queryKey: ['expediente_digital', 'documentos', id_expediente, activity_id],
    queryFn: () => {
      return expedienteDigitalService.getChecklistDocumental(id_expediente, activity_id);
    },
    enabled: id_expediente > 0 && Boolean(activity_id),
  });
}
