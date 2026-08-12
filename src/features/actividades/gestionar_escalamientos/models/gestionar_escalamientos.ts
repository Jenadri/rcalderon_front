export const GESTIONAR_ESCALAMIENTOS_ACTIVIDAD_ID = 'BBVA_SUBPROC_GESTIONAR_ESCALAMIENTOS_D6DB227D';

export type AplicabilidadArea = 'Aplica' | 'Opcional' | 'No Aplica';

export const AREAS_ESCALAMIENTO: { key: string; label: string }[] = [
  { key: 'GESTION_AVALUOS', label: 'Gestión Avalúos' },
  { key: 'GESTION_EETT', label: 'Gestión EETT' },
  { key: 'GESTION_SEGUROS', label: 'Gestión Seguros' },
  { key: 'GESTION_LEASING', label: 'Gestión Leasing' },
  { key: 'GESTION_ACTIVOS', label: 'Gestión Activos' },
  { key: 'GESTION_COBERTURA', label: 'Gestión Cobertura' },
  { key: 'GESTION_COMPRA_CARTERA', label: 'Gestión Compra de Cartera' },
  { key: 'GESTION_REMODELACIONES', label: 'Gestión Remodelaciones' },
];

export interface InformacionGeneralEscalamientos {
  modo_solo_lectura: boolean;
  folio_presto: number;
  fecha_aprobacion?: string | null;
  monto_otorgado?: number | null;
  tipo_credito?: string | null;
  datos_titular?: string | null;
}

export interface GestionarEscalamientosFormulario {
  id: number;
  id_expediente: number;
  id_actividad: string;
  continuar_escalamientos: boolean | null;
  tiene_inmueble_definido: boolean | null;
  escalar_a_comercial: boolean | null;
  confirmar_areas_gestionadas: boolean | null;
  seguro_endoso: boolean | null;
  es_recaudacion: boolean | null;
  apertura_cuenta: boolean | null;
  wizard_ok: boolean | null;
  porcentaje_financiacion_cumple: boolean | null;
}

export interface EscalamientoArea {
  id: number;
  area: string;
  estado: string | null;
  concepto: string | null;
  etapa_rechazo: string | null;
  tipologia_casuistica: string | null;
  observaciones_area: string | null;
  datos_iniciales: string | null;
  editable: boolean;
  created_date: string;
}

export interface EstadoActividadSubproceso {
  id_actividad: string;
  creada: boolean;
  activa: boolean;
  completada: boolean;
}

export interface SeguimientoSubproceso {
  area: string;
  descripcion_area: string;
  id_actividad_actual: string;
  actividad_actual: string;
  estado: 'No iniciada' | 'Nueva' | 'En progreso' | 'Completada' | string;
  fecha_actualizacion: string | null;
  es_novedad_reciente: boolean;
  motivo_novedad: string | null;
  fecha_novedad: string | null;
}

export interface ResumenSeguimientoSubprocesos {
  total: number;
  no_iniciadas: number;
  nuevas: number;
  en_progreso: number;
  completadas: number;
  pendientes: number;
  novedades_pendientes: number;
  subprocesos: SeguimientoSubproceso[];
}

export interface GestionarEscalamientos {
  informacion_general: InformacionGeneralEscalamientos;
  formulario: GestionarEscalamientosFormulario;
  areas: EscalamientoArea[];
}

export interface AreaEscalamientoControl {
  code: string;
  description: string | null;
  is_required: boolean;
  aplicabilidad?: string;
}

export interface ControlesGestionarEscalamientos {
  tipo_credito_detectado: string | null;
  areas: AreaEscalamientoControl[];
  conceptos: { code: string; description: string | null }[];
}

export function getAreaAplicabilidad(
  areaKey: string,
  controlAreas: AreaEscalamientoControl[],
): AplicabilidadArea {
  const match = controlAreas.find((a) => a.code === areaKey);
  if (!match) return 'No Aplica';

  switch (match.aplicabilidad) {
    case 'Aplica':
      return 'Aplica';
    case 'Opcional':
      return 'Opcional';
    case 'NoAplica':
      return 'No Aplica';
    default:
      return match.is_required ? 'Aplica' : 'Opcional';
  }
}

export interface AdicionarEscalamientoRequest {
  area: string;
  datos_iniciales: string;
  es_recaudacion?: boolean | null;
}

export const buildInitialFormulario = (id_expediente: number): GestionarEscalamientosFormulario => ({
  id: 0,
  id_expediente,
  id_actividad: GESTIONAR_ESCALAMIENTOS_ACTIVIDAD_ID,
  continuar_escalamientos: null,
  tiene_inmueble_definido: false,
  escalar_a_comercial: false,
  confirmar_areas_gestionadas: false,
  seguro_endoso: null,
  es_recaudacion: null,
  apertura_cuenta: null,
  wizard_ok: null,
  porcentaje_financiacion_cumple: null,
});

export const normalizeFormulario = (
  source: Partial<GestionarEscalamientosFormulario> | null | undefined,
  id_expediente_fallback: number,
): GestionarEscalamientosFormulario => ({
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  id_actividad: source?.id_actividad ?? GESTIONAR_ESCALAMIENTOS_ACTIVIDAD_ID,
  continuar_escalamientos: source?.continuar_escalamientos ?? null,
  tiene_inmueble_definido: source?.tiene_inmueble_definido ?? false,
  escalar_a_comercial: source?.escalar_a_comercial ?? false,
  confirmar_areas_gestionadas: source?.confirmar_areas_gestionadas ?? false,
  seguro_endoso: source?.seguro_endoso ?? null,
  es_recaudacion: source?.es_recaudacion ?? null,
  apertura_cuenta: source?.apertura_cuenta ?? null,
  wizard_ok: source?.wizard_ok ?? null,
  porcentaje_financiacion_cumple: source?.porcentaje_financiacion_cumple ?? null,
});

export function validateAvanzarFormulario(
  form: Pick<
    GestionarEscalamientosFormulario,
    | 'continuar_escalamientos'
    | 'tiene_inmueble_definido'
    | 'escalar_a_comercial'
    | 'confirmar_areas_gestionadas'
  >,
): Set<string> {
  const missing = new Set<string>();

  if (form.continuar_escalamientos === null) {
    missing.add('continuar_escalamientos');
    return missing;
  }

  if (form.continuar_escalamientos === false) {
    if (form.tiene_inmueble_definido === null) {
      missing.add('tiene_inmueble_definido');
      return missing;
    }

    if (form.tiene_inmueble_definido === true) {
      if (form.escalar_a_comercial === null) {
        missing.add('escalar_a_comercial');
        return missing;
      }

      if (form.escalar_a_comercial === false && form.confirmar_areas_gestionadas !== true) {
        missing.add('confirmar_areas_gestionadas');
      }
    }
  }

  return missing;
}
