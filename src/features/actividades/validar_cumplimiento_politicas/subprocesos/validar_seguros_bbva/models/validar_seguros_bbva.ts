
export interface ValidarSegurosBbva {
  id?: number;
  id_expediente: number;
  id_actividad?: string;
  es_cliente_endoso?: boolean;
  requiere_examenes_medicos?: boolean;
  producto?: string;
  concepto_seguros?: string;
  tipologia_seguros?: string;
  casuistica_seguros?: string;
  observaciones?: string;
  estado_actividad?: string;
  sla_pausado?: boolean;
  fecha_habilitacion_sla?: Date;
  is_active?: boolean;
  row_status?: boolean;
  created_by?: number;
  created_date?: Date;
  modified_by?: number;
  modified_date?: Date;
}

