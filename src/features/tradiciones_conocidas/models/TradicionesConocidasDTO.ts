export type EstadoTradicion = 'Activo' | 'Inactivo';
export type EstadoSolicitud = 'En aprobación' | 'Activo' | 'Inactivo';

export interface DocumentoTradicionArchivo {
  id: number;
  nombre_documento: string;
  nombre_archivo: string | null;
  fecha_carga: string | null;
  cargado_por: number | null;
}

export interface CatalogoOpcion {
  code: string;
  description: string;
}

export interface TradicionConocida {
  id_tradicion_conocida: number;
  ciudad_inmueble: string;
  codigo_proyecto: string;
  proyecto: string;
  constructora: string;
  nro_id_firma: string;
  firma: string;
  nit_abogado: string;
  nombre_abogado: string;
  vip: string;
  proyecto_av_tipo: string;
  tipo_desembolso: string;
  correo_constructora: string;
  estado: EstadoTradicion;
  created_date: string;
  modified_date?: string | null;
}

export interface SolicitudTradicionFormValues {
  ciudad_inmueble: string;
  codigo_proyecto: string;
  proyecto: string;
  constructora: string;
  nro_id_firma: string;
  firma: string;
  nit_abogado: string;
  nombre_abogado: string;
  vip: string;
  proyecto_av_tipo: string;
  tipo_desembolso: string;
  correo_constructora: string;
}

export interface SolicitudTradicion extends SolicitudTradicionFormValues {
  id_solicitud_tradicion: number;
  estado: EstadoSolicitud;
  solicitado_por: number;
  motivo_rechazo?: string | null;
  resuelto_por?: number | null;
  fecha_resolucion?: string | null;
  id_tradicion_generada?: number | null;
  solicitado_por_nombre?: string | null;
  solicitado_por_rol?: string | null;
  created_date: string;
  modified_date?: string | null;
}
