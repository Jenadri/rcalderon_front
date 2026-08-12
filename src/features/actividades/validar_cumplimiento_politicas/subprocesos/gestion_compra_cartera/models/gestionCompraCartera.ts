
export const ID_ACTIVIDAD_GESTION_COMPRA_CARTERA = 'BBVA_CARTERA_DATOS_GENERALES';

export const MATRICULAS_MIN = 1;
export const MATRICULAS_MAX = 10;

export interface GestionCompraCarteraActividadEstado {
  id_actividad: string;
  activa: boolean;
  completada: boolean;
}

export interface DatosGeneralesCompraCartera {
  id: number;
  id_expediente: number;
  id_actividad: string;
  nro_obligacion_comprar: string;
  matriculas_inmobiliarias: string[];
}

export const buildInitialDatosGeneralesCompraCartera = (
  id_expediente: number,
): DatosGeneralesCompraCartera => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_GESTION_COMPRA_CARTERA,
  nro_obligacion_comprar: '',
  matriculas_inmobiliarias: [''],
});

export const normalizeDatosGeneralesCompraCartera = (
  source: Partial<DatosGeneralesCompraCartera> | null | undefined,
  id_expediente_fallback: number,
): DatosGeneralesCompraCartera => ({
  ...buildInitialDatosGeneralesCompraCartera(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  matriculas_inmobiliarias:
    source?.matriculas_inmobiliarias && source.matriculas_inmobiliarias.length > 0
      ? source.matriculas_inmobiliarias
      : [''],
});


