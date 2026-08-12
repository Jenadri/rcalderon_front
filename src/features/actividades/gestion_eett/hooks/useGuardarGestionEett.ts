import { useMutation } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { GestionEett } from '../models/gestionEett';
import { gestionEettService } from '../api/gestionEettService';

export function useGuardarGestionEett() {
  return useMutation<ApiResponse<GestionEett>, unknown, GestionEett>({
    mutationFn: (payload) => gestionEettService.guardar(payload),
  });
}
