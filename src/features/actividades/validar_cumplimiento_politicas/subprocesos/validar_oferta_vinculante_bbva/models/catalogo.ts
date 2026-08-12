
export interface ValidarOfertaVinculanteControles {
  conceptosOfertaVinculante: ControlBaseDTO[];
  tipologiasDevolucion: ControlBaseDTO[];
  casuisticasDevolucion: ControlBaseDTO[];
}

export interface ControlBaseDTO {
  id: number;
  idBig: number;
  code: string;
  description: string;
  parent_code?: string;
}

export const EMPTY_CONTROLES_VALIDAR_OFERTA_VINCULANTE: ValidarOfertaVinculanteControles = {
  conceptosOfertaVinculante: [],
  tipologiasDevolucion: [],
  casuisticasDevolucion: []
};

