export const ID_ACTIVIDAD_GESTION_ACTIVOS_DATOS_GENERALES =
  "BBVA_ACTIVOS_DATOS_GENERALES";

export interface GestionActivosDatosGeneralesActividadEstado {
  id_actividad: string;
  activa: boolean;
  completada: boolean;
}

export interface GestionActivosDatosGenerales {
  id: number;
  id_expediente: number;
  id_actividad: string;
  confirmar_escalamiento_area: boolean;
}

export const buildInitialGestionActivosDatosGenerales = (
  id_expediente: number,
): GestionActivosDatosGenerales => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_GESTION_ACTIVOS_DATOS_GENERALES,
  confirmar_escalamiento_area: false,
});

export const normalizeGestionActivosDatosGenerales = (
  source: Partial<GestionActivosDatosGenerales> | null | undefined,
  id_expediente_fallback: number,
): GestionActivosDatosGenerales => ({
  ...buildInitialGestionActivosDatosGenerales(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  confirmar_escalamiento_area: Boolean(
    source?.confirmar_escalamiento_area ?? false,
  ),
});
