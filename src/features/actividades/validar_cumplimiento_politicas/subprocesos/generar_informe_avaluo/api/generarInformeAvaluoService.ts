
import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  GenerarInformeAvaluo,
  GenerarInformeControles,
  ConfiguracionCampoNhia,
  NhiaDownload,
} from '../models/generarInformeAvaluo';

function getDownloadFileName(contentDisposition: string | undefined): string {
  const encodedName = contentDisposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  if (encodedName) {
    return decodeURIComponent(encodedName);
  }
  const name = contentDisposition?.match(/filename="?([^";]+)"?/i)?.[1];
  return name ?? 'Certificacion_Favorabilidad_NHIA.pdf';
}

export const generarInformeAvaluoService = {

  async getByExpediente(idExpediente: number): Promise<ApiResponse<GenerarInformeAvaluo>> {
    const response = await axiosClient.get<ApiResponse<GenerarInformeAvaluo>>(
      `/api/GenerarInformeAvaluoCumplimiento/GetByExpediente/${idExpediente}`,
    );
    return response.data;
  },


  async getControles(idExpediente: number): Promise<ApiResponse<GenerarInformeControles>> {
    const response = await axiosClient.get<ApiResponse<GenerarInformeControles>>(
      `/api/GenerarInformeAvaluoCumplimiento/GetControles/${idExpediente}`,
    );
    return response.data;
  },

  async getConfiguracionNhia(idExpediente: number, idTipoInmueble: number): Promise<ApiResponse<ConfiguracionCampoNhia[]>> {
    const response = await axiosClient.get<ApiResponse<ConfiguracionCampoNhia[]>>(
      `/api/GenerarInformeAvaluoCumplimiento/GetConfiguracionNhia/${idExpediente}/${idTipoInmueble}`,
    );
    return response.data;
  },

  async guardar(payload: GenerarInformeAvaluo): Promise<ApiResponse<GenerarInformeAvaluo>> {
    const response = await axiosClient.post<ApiResponse<GenerarInformeAvaluo>>(
      '/api/GenerarInformeAvaluoCumplimiento/Guardar',
      payload,
    );
    return response.data;
  },

  async avanzar(idExpediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `/api/GenerarInformeAvaluoCumplimiento/Avanzar/${idExpediente}`,
      {},
    );
    return response.data;
  },

  async descargarCertificacion(idExpediente: number): Promise<NhiaDownload> {
    const response = await axiosClient.get<Blob>(
      `/api/GenerarInformeAvaluoCumplimiento/DescargarCertificacion/${idExpediente}`,
      { responseType: 'blob' },
    );
    return {
      blob: response.data,
      fileName: getDownloadFileName(response.headers['content-disposition'] as string | undefined),
    };
  },
};


