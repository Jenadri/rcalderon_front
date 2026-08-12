import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';

export const ID_ACTIVIDAD_ELABORAR_EETT = 'BBVA_EETT_ELABORAR_EETT_CA093855';

// Casuística es el único catálogo hijo real (id_padre = tipología seleccionada),
// se consume vía GetControlesCodigoPadre. Concepto y Tipología llegan juntos por /Controles.
export const CATALOGO_TIPO_CASUISTICA_EETT = 'CASUISTICA_ESTUDIO_TITULOS';

// Códigos reales del catálogo L17 (catalogo.valor, tipo=CONCEPTO_ESTUDIO_TITULOS):
// CET-1 Favorable, CET-2 Favorable con Observaciones, CET-3 No Favorable,
// CET-4 Devolución Novedades en documentación. El Dropdown usa optionValue="code",
// por eso la comparación debe hacerse contra el código y no contra la descripción.
export const CONCEPTO_NO_FAVORABLE = 'CET-3';
export const CONCEPTO_DEVOLUCION_NOVEDADES = 'CET-4';

export interface ElaboracionEett {
  id: number;
  id_expediente: number;
  id_actividad?: string | null;
  id_concepto_estudio_titulos: string | null;
  id_tipologia?: string | null;
  id_casuistica?: string | null;
  observaciones?: string | null;
  is_active?: boolean;
  row_status?: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

// ControlesDTO (backend): solo trae conceptosEstudioTitulos y tipologiasEett, ambos sin
// filtrar por padre. La casuística se consulta aparte por GetControlesCodigoPadre.
export interface ElaborarEettControles {
  conceptosEstudioTitulos: ControlBaseDTO[];
  tipologiasEett: ControlBaseDTO[];
}

export const buildInitialElaboracionEett = (id_expediente: number): ElaboracionEett => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_ELABORAR_EETT,
  id_concepto_estudio_titulos: null,
  id_tipologia: null,
  id_casuistica: null,
  observaciones: null,
});

export const normalizeElaboracionEett = (
  source: Partial<ElaboracionEett> | null | undefined,
  id_expediente_fallback: number,
): ElaboracionEett => ({
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  id_actividad: source?.id_actividad ?? ID_ACTIVIDAD_ELABORAR_EETT,
  id_concepto_estudio_titulos: source?.id_concepto_estudio_titulos ?? null,
  id_tipologia: source?.id_tipologia ?? null,
  id_casuistica: source?.id_casuistica ?? null,
  observaciones: source?.observaciones ?? null,
  is_active: source?.is_active,
  row_status: source?.row_status,
  created_by: source?.created_by,
  created_date: source?.created_date,
  modified_by: source?.modified_by ?? null,
  modified_date: source?.modified_date ?? null,
});

export const requiereTipologiaEett = (
  id_concepto_estudio_titulos?: string | null,
): boolean =>
  id_concepto_estudio_titulos === CONCEPTO_NO_FAVORABLE ||
  id_concepto_estudio_titulos === CONCEPTO_DEVOLUCION_NOVEDADES;


// Observaciones es obligatorio siempre (Modelado de Datos: Elaboración EETT).
export function validateAvanzarElaboracionEett(
  form: Pick<
    ElaboracionEett,
    'id_concepto_estudio_titulos' | 'id_tipologia' | 'id_casuistica' | 'observaciones'
  >,
): Set<string> {
  const missing = new Set<string>();

  if (!form.id_concepto_estudio_titulos) {
    missing.add('id_concepto_estudio_titulos');
  } else if (requiereTipologiaEett(form.id_concepto_estudio_titulos)) {
    if (!form.id_tipologia) {
      missing.add('id_tipologia');
    } else if (!form.id_casuistica) {
      missing.add('id_casuistica');
    }
  }

  if (!form.observaciones?.trim()) {
    missing.add('observaciones');
  }

  return missing;
}
