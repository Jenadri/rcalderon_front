
export interface RadicarOfertaVinculanteBbva {
  id: number;
  id_expediente: number;
  id_actividad?: string;

  saldo?: number | null;
  scoring?: string | null;
  subproducto?: string | null;
  canal?: string | null;
  oficina?: string | null;
  regional?: string | null;
  fecha_radicacion?: string | null;
  entidad?: string | null;
  observaciones_radicacion?: string | null;

  is_active?: boolean;
  row_status?: boolean;
  created_by?: number;
  created_date?: Date;
  modified_by?: number;
  modified_date?: Date;
}

