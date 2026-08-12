export const ID_ACTIVIDAD_CONSULTA_FAVORABILIDAD =
  'BBVA_AVALUOS_REALIZAR_CONSULTA_DE_FAVORABILIDAD_065E3ABB';

export const CONCEPTO_RIESGOS_FAVORABLE = 'Favorable';

// Refleja ControlBaseDTO (Multibanca.DTO.Common): catálogo genérico code/description/parent_code.
export interface CatalogoOpcion {
  id: number;
  idBig: number;
  code: string | null;
  description: string | null;
  parent_code: string | null;
}

export interface ConsultaFavorabilidad {
  id: number;
  id_expediente: number;
  id_actividad: string;
  concepto_riesgos: string | null;
  id_tipologia_parametrica: number | null;
  id_casuistica_parametrica: number | null;
  observaciones_riesgo: string | null;
  created_date?: string;
}

export interface ConsultaFavorabilidadControles {
  conceptos_riesgos: CatalogoOpcion[];
  tipologias: CatalogoOpcion[];
  casuisticas: CatalogoOpcion[];
}

export const buildInitialConsultaFavorabilidad = (id_expediente: number): ConsultaFavorabilidad => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_CONSULTA_FAVORABILIDAD,
  concepto_riesgos: null,
  id_tipologia_parametrica: null,
  id_casuistica_parametrica: null,
  observaciones_riesgo: null,
});

export const normalizeConsultaFavorabilidad = (
  source: Partial<ConsultaFavorabilidad> | null | undefined,
  id_expediente_fallback: number,
): ConsultaFavorabilidad => ({
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  id_actividad: source?.id_actividad ?? ID_ACTIVIDAD_CONSULTA_FAVORABILIDAD,
  concepto_riesgos: source?.concepto_riesgos ?? null,
  id_tipologia_parametrica: source?.id_tipologia_parametrica ?? null,
  id_casuistica_parametrica: source?.id_casuistica_parametrica ?? null,
  observaciones_riesgo: source?.observaciones_riesgo ?? null,
});

export function validateGuardarConsultaFavorabilidad(
  form: Pick<ConsultaFavorabilidad, 'concepto_riesgos' | 'observaciones_riesgo'>,
): Set<string> {
  const missing = new Set<string>();

  if (!form.concepto_riesgos) {
    missing.add('concepto_riesgos');
    return missing;
  }

  if (
    form.concepto_riesgos.toLowerCase() !== CONCEPTO_RIESGOS_FAVORABLE.toLowerCase() &&
    !form.observaciones_riesgo?.trim()
  ) {
    missing.add('observaciones_riesgo');
  }

  return missing;
}
