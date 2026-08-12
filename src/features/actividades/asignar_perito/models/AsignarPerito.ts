import { isValidEmail } from '@/features/actividades/radicacion/utils/inputFilters';

export const ID_ACTIVIDAD_ASIGNAR_PERITO = 'BBVA_AVALUOS_ASIGNAR_PERITO_D1348CE0';

export const ES_RECONSIDERACION_SI = 'SI';
export const ES_RECONSIDERACION_NO = 'NO';

export const ES_RECONSIDERACION_OPCIONES = [
  { label: 'Sí', value: ES_RECONSIDERACION_SI },
  { label: 'No', value: ES_RECONSIDERACION_NO },
];

// Literales exactos exigidos (comparación insensible a mayúsculas, no a tildes).
export const ACCION_REQUERIDA_ACTUALIZACION = 'Actualización';
export const ACCION_REQUERIDA_PROGRAMAR_VISITA = 'Programar Visita';

export const ACCION_REQUERIDA_OPCIONES = [
  { label: ACCION_REQUERIDA_ACTUALIZACION, value: ACCION_REQUERIDA_ACTUALIZACION },
  { label: ACCION_REQUERIDA_PROGRAMAR_VISITA, value: ACCION_REQUERIDA_PROGRAMAR_VISITA },
];

export interface AsignarPerito {
  id: number;
  id_expediente: number;
  id_actividad: string;
  es_reconsideracion: string | null;
  accion_requerida: string | null;
  nombre_perito: string | null;
  correo_perito: string | null;
  telefono_perito: string | null;
  observaciones: string | null;
  created_date?: string;
}

export const buildInitialAsignarPerito = (id_expediente: number): AsignarPerito => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_ASIGNAR_PERITO,
  es_reconsideracion: null,
  accion_requerida: null,
  nombre_perito: null,
  correo_perito: null,
  telefono_perito: null,
  observaciones: null,
});

export const normalizeAsignarPerito = (
  source: Partial<AsignarPerito> | null | undefined,
  id_expediente_fallback: number,
): AsignarPerito => ({
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  id_actividad: source?.id_actividad ?? ID_ACTIVIDAD_ASIGNAR_PERITO,
  es_reconsideracion: source?.es_reconsideracion ?? null,
  accion_requerida: source?.accion_requerida ?? null,
  nombre_perito: source?.nombre_perito ?? null,
  correo_perito: source?.correo_perito ?? null,
  telefono_perito: source?.telefono_perito ?? null,
  observaciones: source?.observaciones ?? null,
});

// Rutas C/D  (responsable = Perito) exigen nombre y correo del perito (CA06).
export function requierePerito(
  form: Pick<AsignarPerito, 'es_reconsideracion'>,
): boolean {
  return (form.es_reconsideracion ?? '').toUpperCase() === ES_RECONSIDERACION_NO;
}

export function validateGuardarAsignarPerito(
  form: Pick<
    AsignarPerito,
    'es_reconsideracion' | 'accion_requerida' | 'nombre_perito' | 'correo_perito'
  >,
): Set<string> {
  const missing = new Set<string>();

  if (!form.es_reconsideracion) missing.add('es_reconsideracion');
  if (!form.accion_requerida) missing.add('accion_requerida');

  if (requierePerito(form)) {
    if (!form.nombre_perito?.trim()) missing.add('nombre_perito');
    if (!form.correo_perito?.trim()) missing.add('correo_perito');
  }

  if (!isValidEmail(form.correo_perito)) missing.add('correo_perito');

  return missing;
}
