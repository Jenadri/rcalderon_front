export interface FirmarEscrituraCliente {
  id: number;
  id_expediente: number;
  id_actividad?: string | null;
  notaria?: string | null;
  numero_notaria?: string | null;
  ciudad_notaria?: string | null;
  numero_escritura?: string | null;
  fecha_escritura?: string | null;
  representante_legal?: string | null;
  requiere_escalamiento_comercial?: boolean | null;
  tipologia?: string | null;
  requiere_causar?: boolean | null;
  es_cxi?: boolean | null;
  tipo_credito?: string | null;
  observaciones?: string | null;
  is_active?: boolean;
  row_status?: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface FirmarEscrituraClienteContacto {
  id: number;
  id_expediente: number;
  numero_contacto?: number | null;
  fecha_contacto?: string | null;
  resultado_contacto?: string | null;
  detalle?: string | null;
  inmueble_definido?: boolean | null;
  area_contactada?: string | null;
  observaciones?: string | null;
}

export const buildInitialFirmarEscrituraCliente = (
  id_expediente: number,
): FirmarEscrituraCliente => ({
  id: 0,
  id_expediente,
  id_actividad: 'BBVA_ESCRITURACION_FIRMAR_ESCRITURA_CLIENTE_CE5FAC2F',
  notaria: '',
  numero_notaria: '',
  ciudad_notaria: '',
  numero_escritura: '',
  fecha_escritura: null,
  representante_legal: null,
  requiere_escalamiento_comercial: null,
  tipologia: null,
  requiere_causar: false,
  es_cxi: false,
  tipo_credito: null,
  observaciones: '',
  is_active: true,
  row_status: true,
});
