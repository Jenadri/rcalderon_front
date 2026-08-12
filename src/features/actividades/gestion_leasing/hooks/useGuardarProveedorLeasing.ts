import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { ProveedorLeasing } from '../models/proveedorLeasing';
import { gestionLeasingService } from '../api/gestionLeasingService';

interface SaveProveedorRequest {
  id_expediente: number;
  data: ProveedorLeasing;
}

export function useGuardarProveedorLeasing() {
  return useMutation<ApiResponse<ProveedorLeasing>, unknown, SaveProveedorRequest>({
    mutationFn: ({ id_expediente, data }) =>
      gestionLeasingService.saveProveedor(id_expediente, data),
  });
}
