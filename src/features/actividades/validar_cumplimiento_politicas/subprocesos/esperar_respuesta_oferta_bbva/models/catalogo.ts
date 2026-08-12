
export interface ControlBaseDTO {
  id: number;
  idBig: number;
  code: string;
  description: string;
  parent_code?: string;
}

export interface EsperarRespuestaOfertaControles {
  estadosRadicacion: ControlBaseDTO[];
  conceptosOfertaVinculante: ControlBaseDTO[];
  tipologiasDevolucion: ControlBaseDTO[];
  casuisticasDevolucion: ControlBaseDTO[];
}

export const EMPTY_CONTROLES_ESPERAR_RESPUESTA_OFERTA: EsperarRespuestaOfertaControles = {
  estadosRadicacion: [],
  conceptosOfertaVinculante: [],
  tipologiasDevolucion: [],
  casuisticasDevolucion: []
};

