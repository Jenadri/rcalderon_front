import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { gestionLeasingService } from '../api/gestionLeasingService';

interface InactivarProveedorRequest {
  id_expediente: number;
  id: number;
}

/** Baja lógica del proveedor (is_active = false). No borra la fila. */
export function useInactivarProveedorLeasing() {
  return useMutation<ApiResponse<unknown>, unknown, InactivarProveedorRequest>({
    mutationFn: ({ id_expediente, id }) =>
      gestionLeasingService.inactivarProveedor(id_expediente, id),
  });
}
