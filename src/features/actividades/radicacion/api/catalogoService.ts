import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  CatalogoOption,
  ControlesAntecedenteComprador,
  ControlesDatosOperacion,
} from '../models/catalogo';

/**
 * Los catálogos ya no se piden por tipo desde frontend.
 * El backend expone los controles por sección y resuelve los tipos usando Constants.Catalogos.
 */
const radicacionBaseUrl = '/api/Radicacion';

export const catalogoService = {
  async getControlesDatosOperacion(): Promise<
    ApiResponse<ControlesDatosOperacion>
  > {
    const response = await axiosClient.get<
      ApiResponse<ControlesDatosOperacion>
    >(`${radicacionBaseUrl}/GetControlesDatosOperacion`);

    return response.data;
  },

  async getControlesAntecedenteComprador(): Promise<
    ApiResponse<ControlesAntecedenteComprador>
  > {
    const response = await axiosClient.get<
      ApiResponse<ControlesAntecedenteComprador>
    >(`${radicacionBaseUrl}/GetControlesAntecedenteComprador`);

    return response.data;
  },

  async getCatalogoSubproducto(): Promise<ApiResponse<CatalogoOption[]>> {
    const response = await axiosClient.get<ApiResponse<CatalogoOption[]>>(
      `${radicacionBaseUrl}/GetCatalogoSubproducto`,
    );

    return response.data;
  },
};
