import type {
  DevolucionVbComercialData,
  DevolucionVbComercialForm,
} from './devolucion_vb_comercial';

export const DEVOLUCION_VB_COMERCIAL_ACTIVITY_ID =
  'ACT_DEVOLUCION_VB_COMERCIAL';

export const buildInitialDevolucionVbComercial = (
  id_expediente: number,
): DevolucionVbComercialForm => ({
  actividad: {
    id: 0,
    id_expediente: id_expediente,
    id_actividad: DEVOLUCION_VB_COMERCIAL_ACTIVITY_ID,
    cliente_desiste: null,
    motivo_cierre: '',
    motivo_devolucion: '',
    observaciones: '',
  },
});

export const normalizeDevolucionVbComercial = (
  source: DevolucionVbComercialData | null | undefined,
  id_expediente_fallback: number,
): DevolucionVbComercialForm => ({
  actividad: {
    id: Number(source?.id ?? 0),
    id_expediente:
      id_expediente_fallback > 0
        ? id_expediente_fallback
        : Number(source?.id_expediente ?? 0),
    id_actividad:
      source?.id_actividad ?? DEVOLUCION_VB_COMERCIAL_ACTIVITY_ID,
    cliente_desiste: source?.cliente_desiste ?? null,
    motivo_cierre: source?.motivo_cierre ?? '',
    motivo_devolucion: source?.motivo_devolucion ?? '',
    observaciones: source?.observaciones ?? '',
  },
});

export const toDevolucionVbComercialSavePayload = (
  form: DevolucionVbComercialForm,
  id_expediente: number,
): DevolucionVbComercialData => ({
  ...form.actividad,
  id_expediente: id_expediente,
});
