import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { catalogoService } from '../api/catalogoService';
import type { CatalogoOption } from '../models/catalogo';

export function useCatalogoSubproducto(enabled = true) {
  return useQuery<ApiResponse<CatalogoOption[]>>({
    queryKey: ['radicacion_catalogo_subproducto'],
    queryFn: () => catalogoService.getCatalogoSubproducto(),
    enabled,
    staleTime: 1000 * 60 * 10,
  });
}
