export interface RealizarCausacionData {
  id: number;
  id_expediente: number;
  id_actividad?: string | null;
  nombre_proveedor?: string | null;
  centro_a_segmentar?: string | null;
  centro_causacion?: string | null;
  tipo_regimen?: string | null;
  declara_renta?: boolean | null;
  porcentaje?: number | null;
  ciudad_inmueble?: string | null;
  valor_venta_base_liquidacion?: number | null;
  impo_consumo?: number | null;
  canon_extra?: number | null;
  valor_deuda_cesion?: number | null;
  total_factura?: number | null;
  porcentaje_ret_fte?: number | null;
  retencion_rta?: number | null;
  retencion_rta_dif?: number | null;
  porcentaje_ica?: number | null;
  retencion_ica?: number | null;
  total_impuestos?: number | null;
  total_a_pagar?: number | null;
  nota_adicional?: string | null;
  concepto?: string | null;
  tipologia_devolucion?: string | null;
  casuistica_devolucion?: string | null;
  es_una_recausacion?: boolean | null;
  observaciones?: string | null;

  // Campo auxiliar de UI en solo lectura (no persistido por backend)
  fecha_hora_indicador_causacion?: string | null;
}

export interface RealizarCausacionForm {
  actividad: RealizarCausacionData;
}
