import type { CatalogoOption } from '@/features/actividades/radicacion/models/catalogo';
import type { FirmarEscrituraCliente } from '../models/firmar_escritura_cliente';
import { buildInitialFirmarEscrituraCliente } from '../models/firmar_escritura_cliente';

export const ACTIVITY_ID =
  'BBVA_ESCRITURACION_FIRMAR_ESCRITURA_CLIENTE_CE5FAC2F';

export const toDate = (value?: string | null): Date | null => {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const toApiDate = (
  value: Date | string | null | undefined,
): string | null => {
  if (!value) return null;
  if (typeof value === 'string') return value;
  return value.toISOString();
};

export const normalizeFirmarEscrituraCliente = (
  source: Partial<FirmarEscrituraCliente> | null | undefined,
  idExpediente: number,
): FirmarEscrituraCliente => ({
  ...buildInitialFirmarEscrituraCliente(idExpediente),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? idExpediente),
});

export const formatDateTime = (value?: string | null) => {
  if (!value) return '';

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('es-CO');
};

export const formatCatalogo = (
  options: CatalogoOption[],
  code?: string | null,
) => {
  if (!code) return '';
  return options.find((option) => option.code === code)?.description ?? code;
};

export const validateFirmarEscrituraCliente = (
  form: FirmarEscrituraCliente,
) => {
  if (!form.id_expediente || form.id_expediente <= 0) {
    return 'No existe un id_expediente valido.';
  }

  if (form.requiere_escalamiento_comercial == null) {
    return 'Debe indicar si requiere escalamiento comercial.';
  }

  if (form.requiere_escalamiento_comercial === true && !form.tipologia) {
    return 'Debe seleccionar la tipologia para el escalamiento comercial.';
  }

  if (
    form.requiere_escalamiento_comercial === false &&
    (!form.numero_escritura?.trim() || !form.fecha_escritura)
  ) {
    return 'Numero/Fecha de la escritura son obligatorios';
  }

  return '';
};
