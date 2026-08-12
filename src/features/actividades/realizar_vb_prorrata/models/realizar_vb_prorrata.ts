import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';

export const ACTIVITY_ID_REALIZAR_VB_PRORRATA =
  'BBVA_CXI_REALIZAR_VB_PRORRATA_06DD7137';

export interface RealizarVbProrrata {
  id: number;
  id_expediente: number;
  id_actividad: string;
  proyecto: string | null;
  codigo_proyecto: string | null;
  unidad: string | null;
  centro_costo: string | null;
  scoring: string | null;
  monto_solicitado: number | null;
  tipo_vivienda: string | null;
  escritura_publica_conforme: boolean | null;
  tipologia: string | null;
  casuistica: string | null;
  observaciones: string | null;
  token_generado: string | null;
  is_active: boolean;
  row_status: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface RealizarVbProrrataControles {
  proyectos: ControlBaseDTO[];
  tipos_vivienda: ControlBaseDTO[];
  tipologias: ControlBaseDTO[];
  casuisticas: ControlBaseDTO[];
}

export const EMPTY_CONTROLES_REALIZAR_VB_PRORRATA: RealizarVbProrrataControles = {
  proyectos: [],
  tipos_vivienda: [],
  tipologias: [],
  casuisticas: [],
};

export const buildInitialRealizarVbProrrata = (
  idExpediente: number,
): RealizarVbProrrata => ({
  id: 0,
  id_expediente: idExpediente,
  id_actividad: ACTIVITY_ID_REALIZAR_VB_PRORRATA,
  proyecto: null,
  codigo_proyecto: null,
  unidad: null,
  centro_costo: null,
  scoring: null,
  monto_solicitado: null,
  tipo_vivienda: null,
  escritura_publica_conforme: null,
  tipologia: null,
  casuistica: null,
  observaciones: null,
  token_generado: null,
  is_active: true,
  row_status: true,
});

export const normalizeRealizarVbProrrata = (
  value: RealizarVbProrrata | null | undefined,
  idExpediente: number,
): RealizarVbProrrata => ({
  ...buildInitialRealizarVbProrrata(idExpediente),
  ...(value ?? {}),
  id_expediente: value?.id_expediente || idExpediente,
  id_actividad: value?.id_actividad || ACTIVITY_ID_REALIZAR_VB_PRORRATA,
  scoring:
    value?.scoring === null || value?.scoring === undefined
      ? null
      : String(value.scoring),
});
