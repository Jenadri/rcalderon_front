
export const ID_ACTIVIDAD_GESTION_EETT = 'BBVA_EETT_DATOS_GENERALES';

export interface GestionEettActividadEstado {
  id_actividad: string;
  activa: boolean;
  completada: boolean;
}

export interface GestionEett {
  id: number;
  id_expediente: number;
  id_actividad: string;
  valor_inmueble: number | null;
  monto_solicitado: number | null;
  canal: string | null;
  legalizacion_coh: string | null;
  abogado_asignado: string | null;
  monto_otorgado: number | null;
}

export const buildInitialGestionEett = (id_expediente: number): GestionEett => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_GESTION_EETT,
  valor_inmueble: null,
  monto_solicitado: null,
  canal: null,
  legalizacion_coh: null,
  abogado_asignado: null,
  monto_otorgado: null,
});

export const normalizeGestionEett = (
  source: Partial<GestionEett> | null | undefined,
  id_expediente_fallback: number,
): GestionEett => ({
  ...buildInitialGestionEett(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
});

export interface HistorialGestionEettItem {
  id: number;
  created_date: string;
  actividad: string;
  concepto: string | null;
  observaciones: string | null;
  usuario_ejecutor: string;
}


