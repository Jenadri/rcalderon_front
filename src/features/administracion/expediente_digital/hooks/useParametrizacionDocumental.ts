import { useQuery } from '@tanstack/react-query';

import { parametrizacionDocumentalService } from '../api/parametrizacionDocumentalService';
import type { ParametrizacionDocumentalFiltros } from '../models/parametrizacionDocumental';

export const useParametrizacionDocumental = (
  filtros: ParametrizacionDocumentalFiltros,
) => {
  return useQuery({
    queryKey: ['parametrizacion-documental', filtros],
    queryFn: () => {
      return parametrizacionDocumentalService.consultar(filtros);
    },
  });
};

export const useControlesParametrizacionDocumental = (tipoCreditoCodigo?: string) => {
  return useQuery({
    queryKey: ['controles-parametrizacion-documental', tipoCreditoCodigo ?? 'todos'],
    queryFn: () => {
      return parametrizacionDocumentalService.getControles(tipoCreditoCodigo);
    },
  });
};
