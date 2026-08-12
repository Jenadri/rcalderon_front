import type { DevolucionVbComercialCumplimientoData } from './devolucion_vb_comercial_cumplimiento';

export type DevolucionVbComercialCumplimientoApiDetail = DevolucionVbComercialCumplimientoData;

export interface AvanzarDevolucionVbComercialCumplimientoRequest {
  id_expediente: number;
  confirmar_cierre: boolean;
}

export interface AvanzarDevolucionVbComercialCumplimientoResponse {
  workflow?: unknown;
  cierre_confirmado?: boolean;
}
