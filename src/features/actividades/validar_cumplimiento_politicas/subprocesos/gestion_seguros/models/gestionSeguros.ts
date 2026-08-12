
import type { CatalogoOption } from '@/features/actividades/radicacion/models/catalogo';

export const ID_ACTIVIDAD_GESTION_SEGUROS = 'BBVA_SEGUROS_DATOS_GENERALES';

export const CODIGO_VALIDACION_ELEVAR_UNIDAD_SEGUROS = 'ELEVAR_UNIDAD_SEGUROS';
export const CODIGO_VALIDACION_NO_APLICA = 'NO_APLICA';

export interface GestionSegurosActividadEstado {
  id_actividad: string;
  activa: boolean;
  completada: boolean;
}

export interface DatosGeneralesSeguros {
  id: number;
  id_expediente: number;
  id_actividad: string;
  seguro_endoso: boolean;
  id_sexo: number | null;
  id_tipo_cliente: number | null;
  id_validacion: number | null;
  cumulo: string;
  id_concepto_consulta: number | null;
  requiere_examenes_medicos: boolean;
}

export interface ControlesGestionSeguros {
  sexos: CatalogoOption[];
  tipos_cliente: CatalogoOption[];
  validaciones: CatalogoOption[];
  conceptos_consulta: CatalogoOption[];
}

export const EMPTY_CONTROLES_GESTION_SEGUROS: ControlesGestionSeguros = {
  sexos: [],
  tipos_cliente: [],
  validaciones: [],
  conceptos_consulta: [],
};

export const buildInitialDatosGeneralesSeguros = (id_expediente: number): DatosGeneralesSeguros => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_GESTION_SEGUROS,
  seguro_endoso: false,
  id_sexo: null,
  id_tipo_cliente: null,
  id_validacion: null,
  cumulo: '',
  id_concepto_consulta: null,
  requiere_examenes_medicos: false,
});

export const normalizeDatosGeneralesSeguros = (
  source: Partial<DatosGeneralesSeguros> | null | undefined,
  id_expediente_fallback: number,
): DatosGeneralesSeguros => ({
  ...buildInitialDatosGeneralesSeguros(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
});


