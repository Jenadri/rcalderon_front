
export const ID_ACTIVIDAD_GESTION_LEASING = 'BBVA_LEASING_DATOS_GENERALES';

export interface GestionLeasingActividadEstado {
  id_actividad: string;
  activa: boolean;
  completada: boolean;
}

export interface DatosGeneralesLeasing {
  id: number;
  id_expediente: number;
  id_actividad: string;
  no_radicado: string;
  marca_temporal: string | null;
  correo_electronico: string;
  linea: string;
  scoring: string;
  centro_hipotecario: string;
  territorial: string;
  banca: string;
  centro_causacion: string;
}

export const buildInitialDatosGeneralesLeasing = (id_expediente: number): DatosGeneralesLeasing => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_GESTION_LEASING,
  no_radicado: '',
  marca_temporal: null,
  correo_electronico: '',
  linea: '',
  scoring: '',
  centro_hipotecario: '',
  territorial: '',
  banca: '',
  centro_causacion: '',
});

export const normalizeDatosGeneralesLeasing = (
  source: Partial<DatosGeneralesLeasing> | null | undefined,
  id_expediente_fallback: number,
): DatosGeneralesLeasing => ({
  ...buildInitialDatosGeneralesLeasing(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
});


