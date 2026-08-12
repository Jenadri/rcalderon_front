export const DEFINIR_INMUEBLE_CUMPLIMIENTO_ACTIVITY_ID =
  'BBVA_CUMPLIMIENTO_DEFINIR_INMUEBLE';

export interface DefinirInmuebleCumplimientoBBVA {
  id?: number;
  id_expediente: number;
  id_actividad?: string | null;
  cliente_cuenta_inmueble_definido?: boolean | null;
  constructora?: string | null;
  fecha_estimada_entrega?: string | null;
  estatus_general?: string | null;
  motivo_devolucion?: string | null;
  observaciones?: string | null;
}

export interface DefinirInmuebleCumplimientoAvanzarResponse {
  requiere_confirmacion?: boolean;
  mensaje?: string | null;
  workflow?: unknown;
}

export type DefinirInmuebleCumplimientoDetalle =
  | DefinirInmuebleCumplimientoBBVA
  | {
      formulario?: DefinirInmuebleCumplimientoBBVA | null;
    };

export const EMPTY_DEFINIR_INMUEBLE_CUMPLIMIENTO = (
  id_expediente: number,
): DefinirInmuebleCumplimientoBBVA => ({
  id: 0,
  id_expediente,
  cliente_cuenta_inmueble_definido: false,
  constructora: '',
  fecha_estimada_entrega: null,
  estatus_general: 'SIN_INM',
  motivo_devolucion: '',
  observaciones: '',
});

export function normalizeDefinirInmuebleCumplimiento(
  detail: DefinirInmuebleCumplimientoDetalle | null | undefined,
  id_expediente: number,
): DefinirInmuebleCumplimientoBBVA {
  const formulario =
    detail && 'formulario' in detail ? detail.formulario : detail;

  return {
    ...EMPTY_DEFINIR_INMUEBLE_CUMPLIMIENTO(id_expediente),
    ...(formulario ?? {}),
    id_expediente,
  };
}
