
export interface ControlBaseDTO {
  id: number;
  idBig: number;
  code: string;
  description: string;
  parent_code?: string;
}

export interface RadicarOfertaVinculanteControles {
  subproductos: ControlBaseDTO[];
  canales: ControlBaseDTO[];
  oficinas: ControlBaseDTO[];
  regionales: ControlBaseDTO[];
  entidad_bancaria: ControlBaseDTO[];
}

export const EMPTY_CONTROLES_RADICAR_OFERTA_VINCULANTE: RadicarOfertaVinculanteControles = {
  subproductos: [],
  canales: [],
  oficinas: [],
  regionales: [],
  entidad_bancaria: []
};

