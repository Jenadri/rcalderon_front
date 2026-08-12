
export interface RealizarVbRemodelaciones {
  id: number;
  id_expediente: number;
  id_actividad?: string | null;
  concepto_remodelacion?: string | null;
  novedades: RealizarVbRemodelacionesNovedad[];
  is_active?: boolean;
  row_status?: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface RealizarVbRemodelacionesNovedad {
  id: number;
  id_realizar_vb_remodelaciones: number;
  id_expediente: number;
  tipologia_remodelacion?: string | null;
  casuistica_remodelacion?: string | null;
  observaciones?: string | null;
  is_active?: boolean;
  row_status?: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export const ACTIVITY_ID_REALIZAR_VB_REMODELACIONES =
  'BBVA_REMODEL_REALIZAR_VB_REMODELACIONES_4FB2AC9F';

export const CONCEPTO_DEVOLUCION_NOVEDADES = 'DEVOLUCION_NOVEDADES_DOCUMENTOS';

export const buildInitialRealizarVbRemodelaciones = (
  idExpediente: number,
): RealizarVbRemodelaciones => ({
  id: 0,
  id_expediente: idExpediente,
  id_actividad: ACTIVITY_ID_REALIZAR_VB_REMODELACIONES,
  concepto_remodelacion: null,
  novedades: [],
  is_active: true,
  row_status: true,
});

export const buildInitialNovedadRemodelacion = (
  idExpediente: number,
  idRealizarVbRemodelaciones = 0,
): RealizarVbRemodelacionesNovedad => ({
  id: 0,
  id_realizar_vb_remodelaciones: idRealizarVbRemodelaciones,
  id_expediente: idExpediente,
  tipologia_remodelacion: null,
  casuistica_remodelacion: null,
  observaciones: '',
  is_active: true,
  row_status: true,
});


