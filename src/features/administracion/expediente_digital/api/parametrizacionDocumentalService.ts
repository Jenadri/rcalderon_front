import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';

import type {
  ParametrizacionDocumentalFiltros,
  ParametrizacionDocumentalControles,
  ParametrizacionDocumentalItem,
} from '../models/parametrizacionDocumental';

export const parametrizacionDocumentalService = {
  async getControles(
    tipoCreditoCodigo?: string,
  ): Promise<ApiResponse<ParametrizacionDocumentalControles>> {
    const response = await axiosClient.get<
      ApiResponse<ParametrizacionDocumentalControles>
    >('/api/ExpedienteDigital/GetControlesParametrizacionDocumental', {
      params: tipoCreditoCodigo ? { tipoCreditoCodigo } : undefined,
    });

    return response.data;
  },

  async consultar(
    filtros: ParametrizacionDocumentalFiltros,
  ): Promise<ApiResponse<ParametrizacionDocumentalItem[]>> {
    const params = Object.fromEntries(
      Object.entries(filtros).filter(
        ([, value]) => {
          return value !== undefined && value !== '' && value !== 'Todos';
        },
      ),
    );

    const response = await axiosClient.get<
      ApiResponse<ParametrizacionDocumentalItem[]>
    >('/api/ExpedienteDigital/GetParametrizacionDocumental', { params });

    return response.data;
  },
};
