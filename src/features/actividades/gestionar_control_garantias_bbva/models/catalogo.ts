export interface GestionarControlGarantiasControles {
  pendienteGarantias: ControlBaseDTO[];
  tipificacionDevolucionEscrituraAbogado: ControlBaseDTO[];
}

export interface ControlBaseDTO {
  id: number;
  idBig: number;
  code: string;
  description: string;
  parent_code?: string;
}

export const EMPTY_CONTROLES_GESTIONAR_CONTROL_GARANTIAS: GestionarControlGarantiasControles = {
  pendienteGarantias: [],
  tipificacionDevolucionEscrituraAbogado: []
};