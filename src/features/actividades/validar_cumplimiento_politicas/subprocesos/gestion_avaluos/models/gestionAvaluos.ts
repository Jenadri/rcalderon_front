
import type { CatalogoOption } from '@/features/actividades/radicacion/models/catalogo';

export const ID_ACTIVIDAD_GESTION_AVALUOS = 'BBVA_AVALUOS_DATOS_GENERALES';

export const CODIGO_CLASE_AVALUO_TIPO = 'AVALUO_TIPO';

export interface GestionAvaluosActividadEstado {
  id_actividad: string;
  activa: boolean;
  completada: boolean;
  editable: boolean;
  puede_guardar: boolean;
  puede_avanzar: boolean;
}

export interface GestionAvaluos {
  id: number;
  id_expediente: number;
  id_actividad: string;
  id_inmueble: number | null;
  id_departamento_inmueble: number | null;
  id_municipio_inmueble: number | null;
  direccion_inmueble: string;
  barrio: string;
  id_tipo_predio: number | null;
  id_clase_avaluo: number | null;
  avaluo_tipo: boolean | null;
  hipoteca_bbva: boolean;
  cobertura_gobierno: boolean;
  requiere_visita: boolean;
  observaciones_generales: string;
  subproducto: string;
  firma_valuadora: string;
}

export interface ControlesGestionAvaluos {
  inmuebles: CatalogoOption[];
  tipos_predio: CatalogoOption[];
  clases_avaluo: CatalogoOption[];
  departamentos: CatalogoOption[];
  municipios: CatalogoOption[];
}

export const EMPTY_CONTROLES_GESTION_AVALUOS: ControlesGestionAvaluos = {
  inmuebles: [],
  tipos_predio: [],
  clases_avaluo: [],
  departamentos: [],
  municipios: [],
};

export const buildInitialGestionAvaluos = (id_expediente: number): GestionAvaluos => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_GESTION_AVALUOS,
  id_inmueble: null,
  id_departamento_inmueble: null,
  id_municipio_inmueble: null,
  direccion_inmueble: '',
  barrio: '',
  id_tipo_predio: null,
  id_clase_avaluo: null,
  avaluo_tipo: null,
  hipoteca_bbva: false,
  cobertura_gobierno: false,
  requiere_visita: false,
  observaciones_generales: '',
  subproducto: '',
  firma_valuadora: '',
});

export const normalizeGestionAvaluos = (
  source: Partial<GestionAvaluos> | null | undefined,
  id_expediente_fallback: number,
): GestionAvaluos => ({
  ...buildInitialGestionAvaluos(id_expediente_fallback),
  ...source,
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  // El backend devuelve null en los textos vacíos; los inputs son controlados y
  // necesitan cadena, no null.
  direccion_inmueble: source?.direccion_inmueble ?? '',
  barrio: source?.barrio ?? '',
  observaciones_generales: source?.observaciones_generales ?? '',
  subproducto: source?.subproducto ?? '',
  firma_valuadora: source?.firma_valuadora ?? '',
});


