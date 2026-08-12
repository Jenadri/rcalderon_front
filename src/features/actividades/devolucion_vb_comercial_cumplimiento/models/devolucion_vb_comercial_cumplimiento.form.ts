import type {
  DevolucionVbComercialCumplimientoData,
  DevolucionVbComercialCumplimientoForm,
} from './devolucion_vb_comercial_cumplimiento';

export const DEVOLUCION_VB_COMERCIAL_CUMPLIMIENTO_ACTIVITY_ID =
  'BBVA_CUMPLIMIENTO_DESISTIR_PENDIENTE_VB_COMERCIAL';

export const buildInitialDevolucionVbComercialCumplimiento = (
  id_expediente: number,
): DevolucionVbComercialCumplimientoForm => ({
  actividad: {
    id: 0,
    id_expediente: id_expediente,
    id_actividad: DEVOLUCION_VB_COMERCIAL_CUMPLIMIENTO_ACTIVITY_ID,
    cliente_desiste: null,
    motivo_cierre: '',
    observaciones: '',
  },
});

export const normalizeDevolucionVbComercialCumplimiento = (
  source: DevolucionVbComercialCumplimientoData | null | undefined,
  id_expediente_fallback: number,
): DevolucionVbComercialCumplimientoForm => ({
  actividad: {
    id: Number(source?.id ?? 0),
    id_expediente:
      id_expediente_fallback > 0
        ? id_expediente_fallback
        : Number(source?.id_expediente ?? 0),
    id_actividad:
      source?.id_actividad ?? DEVOLUCION_VB_COMERCIAL_CUMPLIMIENTO_ACTIVITY_ID,
    cliente_desiste: source?.cliente_desiste ?? null,
    motivo_cierre: source?.motivo_cierre ?? '',
    observaciones: source?.observaciones ?? '',
  },
});

export const toDevolucionVbComercialCumplimientoSavePayload = (
  form: DevolucionVbComercialCumplimientoForm,
  id_expediente: number,
): DevolucionVbComercialCumplimientoData => ({
  ...form.actividad,
  id_expediente: id_expediente,
});
