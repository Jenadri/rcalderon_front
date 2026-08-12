
export interface EsperarRespuestaOfertaBbva {
  id: number;
  id_expediente: number;
  id_actividad?: string;
  estado_radicacion?: string | null;
  fecha_tentativa_respuesta?: string | null;
  requiere_cargue_documental?: boolean | null;
  concepto?: string | null;
  tipologia_devolucion?: string | null;
  casuistica_devolucion?: string | null;
  observaciones?: string | null;
  
  is_active?: boolean;
  row_status?: boolean;
  created_by?: number;
  created_date?: Date;
  modified_by?: number;
  modified_date?: Date;
}

