
export const ID_ACTIVIDAD_MARCAR_COBERTURA = 'BBVA_COBERTURA_MARCAR_COBERTURA_2B4C7B90';

export const CONCEPTO_MARCAR_COBERTURA_FAVORABLE = 'Favorable';

export const ESTADO_TAREA_ACTIVO = 'Activo';
export const ESTADO_TAREA_INHABILITADO_EN_ESPERA = 'Inhabilitado / En Espera';

export interface MarcarCobertura {
  id: number;
  id_expediente: number;
  id_actividad: string;
  id_concepto: number | null;
  id_tipologia_devolucion: number | null;
  id_casuistica_devolucion: number | null;
  observaciones: string | null;
  requiere_espera_tiempos: boolean | null;
  estado_interno_tarea: string;
  sla_pausado: boolean;
  read_only: boolean;
}

export const buildInitialMarcarCobertura = (id_expediente: number): MarcarCobertura => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_MARCAR_COBERTURA,
  id_concepto: null,
  id_tipologia_devolucion: null,
  id_casuistica_devolucion: null,
  observaciones: null,
  requiere_espera_tiempos: false,
  estado_interno_tarea: ESTADO_TAREA_ACTIVO,
  sla_pausado: false,
  read_only: false,
});

export const normalizeMarcarCobertura = (
  source: Partial<MarcarCobertura> | null | undefined,
  id_expediente_fallback: number,
): MarcarCobertura => ({
  ...buildInitialMarcarCobertura(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
});

type MarcarCoberturaValidable = Pick<
  MarcarCobertura,
  | 'id_concepto'
  | 'id_tipologia_devolucion'
  | 'id_casuistica_devolucion'
  | 'observaciones'
  | 'requiere_espera_tiempos'
>;

export function validateMarcarCobertura(
  form: MarcarCoberturaValidable,
  esFavorable: boolean | null,
): Set<string> {
  const missing = new Set<string>();

  if (!form.id_concepto) {
    missing.add('id_concepto');
    return missing;
  }

  if (esFavorable === false) {
    if (!form.id_tipologia_devolucion) missing.add('id_tipologia_devolucion');
    if (!form.id_casuistica_devolucion) missing.add('id_casuistica_devolucion');
    if (!form.observaciones?.trim()) missing.add('observaciones');
  }

  return missing;
}


