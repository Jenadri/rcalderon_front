import type { ControlBaseDTO } from "@/shared/models/ControlBaseDTO";

// El backend expone tipologia_devolucion/causistica_devolucion como ControlBaseDTO[]
// (con parent_code); la causistica se filtra en el cliente por parent_code == tipologia.code.
export interface RealizarOrdenGiroCatalogos {
  concepto: string[];
  requiere_devolucion: string[];
  tipologia_devolucion: ControlBaseDTO[];
  causistica_devolucion: ControlBaseDTO[];
  pendiente_catalogos_reales?: boolean;
}

export const EMPTY_CONTROLES_REALIZAR_ORDEN_GIRO: RealizarOrdenGiroCatalogos = {
  concepto: [],
  requiere_devolucion: [],
  tipologia_devolucion: [],
  causistica_devolucion: [],
  pendiente_catalogos_reales: false,
};

// Valores exactos confirmados por la HU (ver Constants.RealizarOrdenGiroDestinos
// y GetControles() en el backend); usados solo si la API no responde.
export const CONTRATO_CONTROLES_REALIZAR_ORDEN_GIRO: RealizarOrdenGiroCatalogos = {
  concepto: ["Favorable", "No Favorable"],
  requiere_devolucion: ["Analista Leasing (Causacion)", "Analista de Vivienda"],
  tipologia_devolucion: [],
  causistica_devolucion: [],
};

export function causisticasDeTipologia(
  causisticas: ControlBaseDTO[],
  tipologiaCode: string | null | undefined,
): ControlBaseDTO[] {
  if (!tipologiaCode) return [];
  return causisticas.filter((c) => c.parent_code === tipologiaCode);
}
