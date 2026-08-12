export interface ReporteDTO {
  id_reporte: number;
  codigo?: string;
  nombre: string;
  descripcion?: string | null;
  stored_procedure?: string;
  report_path: string;
  template?: string | null;
  extension?: string | null;
  formato_salida?: string;
  orden?: number;
  is_active: boolean;
  row_status: boolean;
}

export interface ReportFiltroDTO {
  id: number;
  id_reporte: number;
  codigo_filtro: string;
  parametro_sp: string;
  orden_parametro: number;
  etiqueta: string;
  tipo_dato: string;
  es_requerido: boolean;
  valor_default?: string | null;
  orden: number;
  opciones_origen?: string | null;
}

export interface ReporteFiltroValor {
  codigo_filtro: string;
  valor?: string | null;
}

export interface GenerarReporteRequest {
  id_reporte: number;
  filtros: ReporteFiltroValor[];
}

export interface ParametroResuelto {
  parametro_sp: string;
  orden_parametro: number;
  valor?: string | null;
}

export interface GenerarReporteResolved {
  id_reporte: number;
  codigo: string;
  report_path: string;
  stored_procedure: string;
  formato_salida: string;
  parametros: ParametroResuelto[];
}

export interface ReportViewerConfig {
  report_service_url: string;
  report_path: string;
  parameters?: { name: string; values: string[] }[];
}
