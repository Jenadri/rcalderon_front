
export const ID_ACTIVIDAD_GESTION_COBERTURA = 'BBVA_COBERTURA_DATOS_GENERALES';

export const TIPO_SUBSIDIO_MI_CASA_YA = 'MI_CASA_YA';
export const TIPO_SUBSIDIO_REDUCE_TU_CUOTA = 'REDUCE_TU_CUOTA';
export const TIPO_SUBSIDIO_MI_TECHO_PROPIO_BQUILLA = 'MI_TECHO_PROPIO_BQUILLA';

export interface GestionCoberturaActividadEstado {
  id_actividad: string;
  activa: boolean;
  completada: boolean;
}

export interface DatosGeneralesCobertura {
  id: number;
  id_expediente: number;
  id_actividad: string;
  tipo_subsidio: string | null;
  codigo_hogar: string;
  valor_subsidio: string;
  programa: string;
  pertenencia_etnica: string;
  vendedor_constructor: string;
  nombre_proyecto: string;
  tipo_avaluo: string;
  fecha_avaluo: string | null;
  valor_vivienda: string;
}

export interface CatalogoOpcionCobertura {
  code: string;
  description: string;
}

export interface ControlesGestionCobertura {
  tipos_subsidio: CatalogoOpcionCobertura[];
}

export const EMPTY_CONTROLES_GESTION_COBERTURA: ControlesGestionCobertura = {
  tipos_subsidio: [],
};

export const buildInitialDatosGeneralesCobertura = (id_expediente: number): DatosGeneralesCobertura => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_GESTION_COBERTURA,
  tipo_subsidio: null,
  codigo_hogar: '',
  valor_subsidio: '',
  programa: '',
  pertenencia_etnica: '',
  vendedor_constructor: '',
  nombre_proyecto: '',
  tipo_avaluo: '',
  fecha_avaluo: null,
  valor_vivienda: '',
});

export const normalizeDatosGeneralesCobertura = (
  source: Partial<DatosGeneralesCobertura> | null | undefined,
  id_expediente_fallback: number,
): DatosGeneralesCobertura => ({
  ...buildInitialDatosGeneralesCobertura(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
});


