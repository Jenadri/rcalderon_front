import { axiosClient } from '@/core/api/axiosClient';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  CatalogoOpcion,
  DocumentoTradicionArchivo,
  SolicitudTradicion,
  SolicitudTradicionFormValues,
  TradicionConocida,
} from '../models/TradicionesConocidasDTO';

export const tradicionesConocidasService = {
  async getAll(): Promise<ApiResponse<TradicionConocida[]>> {
    const response = await axiosClient.get<ApiResponse<TradicionConocida[]>>('/api/TradicionConocida/GetAll');
    return response.data;
  },

  async update(payload: TradicionConocida): Promise<ApiResponse<TradicionConocida>> {
    const response = await axiosClient.put<ApiResponse<TradicionConocida>>('/api/TradicionConocida/Update', payload);
    return response.data;
  },

  async cambiarEstado(
    idTradicionConocida: number,
    nuevoEstado: 'Activo' | 'Inactivo',
  ): Promise<ApiResponse<TradicionConocida>> {
    const response = await axiosClient.put<ApiResponse<TradicionConocida>>(
      `/api/TradicionConocida/CambiarEstado/${idTradicionConocida}/${nuevoEstado}`,
    );
    return response.data;
  },

  async getVipOptions(): Promise<ApiResponse<CatalogoOpcion[]>> {
    const response = await axiosClient.get<ApiResponse<CatalogoOpcion[]>>('/api/TradicionConocida/GetVipOptions');
    return response.data;
  },

  async getProyectoAvTipoOptions(): Promise<ApiResponse<CatalogoOpcion[]>> {
    const response = await axiosClient.get<ApiResponse<CatalogoOpcion[]>>(
      '/api/TradicionConocida/GetProyectoAvTipoOptions',
    );
    return response.data;
  },

  async getTipoDesembolsoOptions(): Promise<ApiResponse<CatalogoOpcion[]>> {
    const response = await axiosClient.get<ApiResponse<CatalogoOpcion[]>>(
      '/api/TradicionConocida/GetTipoDesembolsoOptions',
    );
    return response.data;
  },

  async getCiudadOptions(): Promise<ApiResponse<CatalogoOpcion[]>> {
    const response = await axiosClient.get<ApiResponse<CatalogoOpcion[]>>(
      '/api/TradicionConocida/GetCiudadOptions',
    );
    return response.data;
  },
};

export const solicitudesTradicionConocidaService = {
  async getAll(): Promise<ApiResponse<SolicitudTradicion[]>> {
    const response = await axiosClient.get<ApiResponse<SolicitudTradicion[]>>('/api/SolicitudTradicionConocida/GetAll');
    return response.data;
  },

  async solicitar(payload: SolicitudTradicionFormValues): Promise<ApiResponse<SolicitudTradicion>> {
    const response = await axiosClient.post<ApiResponse<SolicitudTradicion>>(
      '/api/SolicitudTradicionConocida/Solicitar',
      payload,
    );
    return response.data;
  },

  async aprobar(idSolicitudTradicion: number): Promise<ApiResponse<SolicitudTradicion>> {
    const response = await axiosClient.put<ApiResponse<SolicitudTradicion>>(
      `/api/SolicitudTradicionConocida/Aprobar/${idSolicitudTradicion}`,
    );
    return response.data;
  },

  async negar(idSolicitudTradicion: number, motivoRechazo: string): Promise<ApiResponse<SolicitudTradicion>> {
    const response = await axiosClient.put<ApiResponse<SolicitudTradicion>>(
      `/api/SolicitudTradicionConocida/Negar/${idSolicitudTradicion}`,
      { motivo_rechazo: motivoRechazo },
    );
    return response.data;
  },
};

// Fase 5: cargue/consulta real de documentos, siempre en disco local,
// enlazados por codigo_proyecto (ver database/106_...sql).
export const documentosTradicionService = {
  async listarPorTradicion(idTradicionConocida: number): Promise<ApiResponse<DocumentoTradicionArchivo[]>> {
    const response = await axiosClient.get<ApiResponse<DocumentoTradicionArchivo[]>>(
      `/api/TradicionConocidaDocumento/Listar/${idTradicionConocida}`,
    );
    return response.data;
  },

  async subirParaTradicion(
    idTradicionConocida: number,
    nombreDocumento: string,
    archivo: File,
  ): Promise<ApiResponse<DocumentoTradicionArchivo>> {
    const formData = new FormData();
    formData.append('id_tradicion_conocida', String(idTradicionConocida));
    formData.append('nombre_documento', nombreDocumento);
    formData.append('archivo', archivo);

    const response = await axiosClient.post<ApiResponse<DocumentoTradicionArchivo>>(
      '/api/TradicionConocidaDocumento/Subir',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data;
  },

  async eliminarDeTradicion(idDocumento: number): Promise<ApiResponse<boolean>> {
    const response = await axiosClient.delete<ApiResponse<boolean>>(
      `/api/TradicionConocidaDocumento/Eliminar/${idDocumento}`,
    );
    return response.data;
  },

  async listarPorSolicitud(idSolicitudTradicion: number): Promise<ApiResponse<DocumentoTradicionArchivo[]>> {
    const response = await axiosClient.get<ApiResponse<DocumentoTradicionArchivo[]>>(
      `/api/SolicitudTradicionDocumento/Listar/${idSolicitudTradicion}`,
    );
    return response.data;
  },

  async subirParaSolicitud(
    idSolicitudTradicion: number,
    nombreDocumento: string,
    archivo: File,
  ): Promise<ApiResponse<DocumentoTradicionArchivo>> {
    const formData = new FormData();
    formData.append('id_solicitud_tradicion', String(idSolicitudTradicion));
    formData.append('nombre_documento', nombreDocumento);
    formData.append('archivo', archivo);

    const response = await axiosClient.post<ApiResponse<DocumentoTradicionArchivo>>(
      '/api/SolicitudTradicionDocumento/Subir',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data;
  },

  async eliminarDeSolicitud(idDocumento: number): Promise<ApiResponse<boolean>> {
    const response = await axiosClient.delete<ApiResponse<boolean>>(
      `/api/SolicitudTradicionDocumento/Eliminar/${idDocumento}`,
    );
    return response.data;
  },
};
