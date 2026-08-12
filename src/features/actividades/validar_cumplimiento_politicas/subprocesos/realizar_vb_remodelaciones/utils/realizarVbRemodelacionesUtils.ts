
import type { CatalogoOption } from '@/features/actividades/radicacion/models/catalogo';
import {
  ACTIVITY_ID_REALIZAR_VB_REMODELACIONES,
  CONCEPTO_DEVOLUCION_NOVEDADES,
  type RealizarVbRemodelaciones,
} from '../models/realizar_vb_remodelaciones';

export const normalizeRealizarVbRemodelaciones = (
  value: Partial<RealizarVbRemodelaciones> | null | undefined,
  idExpediente: number,
): RealizarVbRemodelaciones => ({
  id: value?.id ?? 0,
  id_expediente: value?.id_expediente ?? idExpediente,
  id_actividad: value?.id_actividad || ACTIVITY_ID_REALIZAR_VB_REMODELACIONES,
  concepto_remodelacion: value?.concepto_remodelacion ?? null,
  novedades: value?.novedades ?? [],
  is_active: value?.is_active ?? true,
  row_status: value?.row_status ?? true,
  created_by: value?.created_by,
  created_date: value?.created_date,
  modified_by: value?.modified_by ?? null,
  modified_date: value?.modified_date ?? null,
});

export const getCatalogCode = (option?: CatalogoOption | null) =>
  option?.code ?? option?.valor ?? null;

export const formatCatalogo = (
  options: CatalogoOption[],
  code?: string | null,
) => {
  if (!code) return '';

  return (
    options.find((option) => getCatalogCode(option) === code)?.description ??
    code
  );
};

export const isConceptoDevolucion = (concepto?: string | null) => {
  const normalized = concepto?.trim().toUpperCase();

  return (
    normalized === CONCEPTO_DEVOLUCION_NOVEDADES ||
    normalized === 'DEVOLUCION NOVEDADES EN DOCUMENTOS' ||
    normalized === 'DEVOLUCIÓN NOVEDADES EN DOCUMENTOS'
  );
};

export const validateRealizarVbRemodelaciones = (
  form: RealizarVbRemodelaciones,
) => {
  if (!form.concepto_remodelacion) {
    return 'Debe seleccionar el concepto de remodelación.';
  }

  if (!isConceptoDevolucion(form.concepto_remodelacion)) {
    return '';
  }

  const rows = (form.novedades ?? []).filter(
    (novedad) => novedad.row_status !== false,
  );
  if (rows.length === 0) {
    return 'Debe registrar al menos una novedad de remodelación.';
  }

  const incomplete = rows.some(
    (novedad) =>
      !novedad.tipologia_remodelacion ||
      !novedad.casuistica_remodelacion ||
      !novedad.observaciones?.trim(),
  );

  if (incomplete) {
    return 'Debe completar tipología, causística y observaciones en todas las novedades.';
  }

  return '';
};


