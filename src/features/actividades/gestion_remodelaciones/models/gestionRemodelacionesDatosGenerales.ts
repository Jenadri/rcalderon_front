export const ID_ACTIVIDAD_GESTION_REMODELACIONES_DATOS_GENERALES =
  "BBVA_REMODELACIONES_DATOS_GENERALES";

export interface GestionRemodelacionesDatosGeneralesActividadEstado {
  id_actividad: string;
  activa: boolean;
  completada: boolean;
}

export interface GestionRemodelacionesDatosGenerales {
  id: number;
  id_expediente: number;
  id_actividad: string;
  confirmar_escalamiento_area: boolean;
}

export const buildInitialGestionRemodelacionesDatosGenerales = (
  id_expediente: number,
): GestionRemodelacionesDatosGenerales => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_GESTION_REMODELACIONES_DATOS_GENERALES,
  confirmar_escalamiento_area: false,
});

export const normalizeGestionRemodelacionesDatosGenerales = (
  source: Partial<GestionRemodelacionesDatosGenerales> | null | undefined,
  id_expediente_fallback: number,
): GestionRemodelacionesDatosGenerales => ({
  ...buildInitialGestionRemodelacionesDatosGenerales(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  confirmar_escalamiento_area: Boolean(
    source?.confirmar_escalamiento_area ?? false,
  ),
});
