
export interface ValidarSegurosControles {
  productosSeguros: ControlBaseDTO[];
  conceptosSeguros: ControlBaseDTO[];
  tipologiasSeguros: ControlBaseDTO[];
  casuisticasSeguros: ControlBaseDTO[];
}

export interface ControlBaseDTO {
  id: number;
  idBig: number;
  code: string;
  description: string;
  parent_code?: string;
}

export const EMPTY_CONTROLES_VALIDAR_SEGUROS: ValidarSegurosControles = {
  productosSeguros: [],
  conceptosSeguros: [],
  tipologiasSeguros: [],
  casuisticasSeguros: []
};

