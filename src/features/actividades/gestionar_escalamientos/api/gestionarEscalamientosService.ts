import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  AdicionarEscalamientoRequest,
  ControlesGestionarEscalamientos,
  EscalamientoArea,
  EstadoActividadSubproceso,
  GestionarEscalamientos,
  GestionarEscalamientosFormulario,
  ResumenSeguimientoSubprocesos,
} from '../models/gestionar_escalamientos';

const baseUrl = '/api/gestionar-escalamientos';

export const gestionarEscalamientosService = {
  async getByExpediente(id_expediente: number): Promise<ApiResponse<GestionarEscalamientos>> {
    const response = await axiosClient.get<ApiResponse<GestionarEscalamientos>>(
      `${baseUrl}/GetByExpediente/${id_expediente}`,
    );
    return response.data;
  },

  async getControles(id_expediente: number): Promise<ApiResponse<ControlesGestionarEscalamientos>> {
    const response = await axiosClient.get<ApiResponse<ControlesGestionarEscalamientos>>(
      `${baseUrl}/GetControles/${id_expediente}`,
    );
    return response.data;
  },

  async getEstadosActividades(
    id_expediente: number,
  ): Promise<ApiResponse<EstadoActividadSubproceso[]>> {
    const response = await axiosClient.get<
      ApiResponse<EstadoActividadSubproceso[]>
    >(`${baseUrl}/estado-actividades/${id_expediente}`);

    return response.data;
  },

  async getSeguimientoSubprocesos(
    id_expediente: number,
  ): Promise<ApiResponse<ResumenSeguimientoSubprocesos>> {
    const response = await axiosClient.get<
      ApiResponse<ResumenSeguimientoSubprocesos>
    >(
      `${baseUrl}/GetSeguimientoSubprocesos/${id_expediente}`,
    );

    return response.data;
  },

  async intentarCerrarGestionSubprocesos(
    id_expediente: number,
  ): Promise<ApiResponse<boolean>> {
    const response = await axiosClient.post<ApiResponse<boolean>>(
      `${baseUrl}/IntentarCerrarGestionSubprocesos/${id_expediente}`,
    );

    return response.data;
  },

  async guardar(
    payload: { formulario: GestionarEscalamientosFormulario },
  ): Promise<ApiResponse<{ formulario: GestionarEscalamientosFormulario }>> {
    const response = await axiosClient.post<ApiResponse<{ formulario: GestionarEscalamientosFormulario }>>(
      `${baseUrl}/Guardar`,
      payload,
    );
    return response.data;
  },

  async adicionarEscalamiento(
    id_expediente: number,
    payload: AdicionarEscalamientoRequest,
  ): Promise<ApiResponse<EscalamientoArea>> {
    const response = await axiosClient.post<ApiResponse<EscalamientoArea>>(
      `${baseUrl}/AdicionarEscalamiento/${id_expediente}`,
      payload,
    );
    return response.data;
  },

  async iniciarEscalamientos(
    id_expediente: number,
  ): Promise<ApiResponse<unknown[]>> {
    const response = await axiosClient.post<ApiResponse<unknown[]>>(
      `${baseUrl}/IniciarEscalamientos/${id_expediente}`,
      undefined,
      {
        timeout: 120000,
      },
    );
    return response.data;
  },

  async avanzar(id_expediente: number): Promise<ApiResponse<unknown>> {
    const response = await axiosClient.post<ApiResponse<unknown>>(
      `${baseUrl}/Avanzar/${id_expediente}`,
    );
    return response.data;
  },
};
