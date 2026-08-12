import type { ControlBaseDTO } from "@/shared/models/ControlBaseDTO";

export const VALIDAR_CUMPLIMIENTO_POLITICAS_ACTIVIDAD_ID =
  "BBVA_CUMPLIMIENTO_VALIDAR_CUMPLIMIENTO_DE_POLITICAS";

export const AREAS_ESCALAMIENTO = [
  { key: "GESTION_AVALUOS", label: "Gestión Avalúos" },
  { key: "GESTION_EETT", label: "Gestión EETT" },
  { key: "GESTION_SEGUROS", label: "Gestión Seguros" },
  { key: "GESTION_LEASING", label: "Gestión Leasing" },
  { key: "GESTION_ACTIVOS", label: "Gestión Activos" },
  { key: "GESTION_COBERTURA", label: "Gestión Cobertura" },
  { key: "GESTION_COMPRA_CARTERA", label: "Gestión Compra de Cartera" },
  { key: "GESTION_REMODELACIONES", label: "Gestión Remodelaciones" },
];

export interface InformacionGeneralEscalamientos {
  modo_solo_lectura: boolean;
  folio_presto: number;
  fecha_aprobacion?: string | null;
  monto_otorgado?: number | null;
  tipo_credito?: string | null;
  datos_titular?: string | null;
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

export interface AreaEscalamientoControl {
  code: string;
  description: string | null;
  is_required: boolean;
  aplicabilidad: string;
  estado: string;
  existe: boolean;
  activa: boolean;
  completada: boolean;
  can_add: boolean;
  motivo_no_disponible: string | null;
}

export interface AdicionarEscalamientoRequest {
  area: string;
  datos_iniciales: string;
  es_recaudacion?: boolean | null;
}

export function getAreaAplicabilidad(areaKey: string, controlAreas: AreaEscalamientoControl[]): string {
  const match = controlAreas.find((area) => {
    return area.code === areaKey;
  });

  if (match?.aplicabilidad === "NoAplica") return "No Aplica";
  return match?.aplicabilidad ?? "No Aplica";
}

export interface ValidarCumplimientoPoliticasFormulario {
  id: number;
  id_expediente: number;
  id_actividad: string;
  continuar_escalamientos: boolean | null;
  tiene_inmueble_definido: boolean | null;
  escalar_a_comercial: boolean | null;
  confirmar_areas_gestionadas: boolean;
  email_notaria: string;
  email_constructora: string;
  notaria: string;
  numero_notaria: string;
  ciudad_notaria: string;
  valor_venta: number | null;
  valor_avaluo: number | null;
  valor_credito: number | null;
  porcentaje_carta_aprobacion: number | null;
}

export interface ValidarCumplimientoPoliticasDetalle {
  formulario: ValidarCumplimientoPoliticasFormulario | null;
  informacion_general: InformacionGeneralEscalamientos;
  escalamientos: EscalamientoArea[];
  escalamientos_historicos: EscalamientoArea[];
}

export interface ControlesValidarCumplimientoPoliticas {
  tipo_credito_detectado: string | null;
  areas: AreaEscalamientoControl[];
  conceptos: ControlBaseDTO[];
}
export interface ValidarCumplimientoPoliticasRequest {
  formulario: ValidarCumplimientoPoliticasFormulario;
}
export interface AvanzarValidarCumplimientoPoliticasResponse {
  avanzada: boolean;
}

/**
 * Estado de una actividad interna de subproceso resuelto para el origen
 * Cumplimiento. Solo refleja actividades cuyo nodo SubFlow padre pertenece a
 * `WP_BBVA_CUMPLIMIENTO`; las instancias originadas en BBV-57 se excluyen y se
 * tratan como contexto historico de solo lectura.
 */
export interface EstadoActividadSubproceso {
  id_actividad: string;
  creada: boolean;
  activa: boolean;
  completada: boolean;
}

export interface OrigenSubprocesoCumplimiento {
  es_cumplimiento: boolean;
}

export function buildInitialFormulario(
  idExpediente: number,
): ValidarCumplimientoPoliticasFormulario {
  return {
    id: 0,
    id_expediente: idExpediente,
    id_actividad: VALIDAR_CUMPLIMIENTO_POLITICAS_ACTIVIDAD_ID,
    continuar_escalamientos: null,
    tiene_inmueble_definido: null,
    escalar_a_comercial: null,
    confirmar_areas_gestionadas: false,
    email_notaria: "",
    email_constructora: "",
    notaria: "",
    numero_notaria: "",
    ciudad_notaria: "",
    valor_venta: null,
    valor_avaluo: null,
    valor_credito: null,
    porcentaje_carta_aprobacion: null,
  };
}

export function normalizeFormulario(
  source: Partial<ValidarCumplimientoPoliticasFormulario> | null | undefined,
  idExpediente: number,
): ValidarCumplimientoPoliticasFormulario {
  return {
    ...buildInitialFormulario(idExpediente),
    ...source,
    id_expediente: idExpediente,
  };
}

export function isEmailValid(value: string): boolean {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return value.length <= 254 && emailPattern.test(value);
}

export function isEmailListValid(value: string): boolean {
  const emails = value.split(",").map((email) => {
    return email.trim();
  });
  return value.length <= 1000 && emails.length > 0 && emails.every((email) => {
    return isEmailValid(email);
  });
}

export function validateRequiredFields(
  form: ValidarCumplimientoPoliticasFormulario,
): Set<keyof ValidarCumplimientoPoliticasFormulario> {
  const invalid = new Set<keyof ValidarCumplimientoPoliticasFormulario>();
  if (form.continuar_escalamientos === null) {
    invalid.add("continuar_escalamientos");
  }
  if (form.continuar_escalamientos !== false) {
    return invalid;
  }
  if (form.tiene_inmueble_definido === null) {
    invalid.add("tiene_inmueble_definido");
  }
  if (form.tiene_inmueble_definido !== true) {
    return invalid;
  }
  if (form.escalar_a_comercial === null) {
    invalid.add("escalar_a_comercial");
  }
  if (form.escalar_a_comercial !== false) {
    return invalid;
  }

  if (!form.confirmar_areas_gestionadas) {
    invalid.add("confirmar_areas_gestionadas");
  }
  const textFields = [
    "email_notaria",
    "email_constructora",
    "notaria",
    "numero_notaria",
    "ciudad_notaria",
  ] as const;
  textFields.forEach((field) => {
    if (!form[field].trim()) {
      invalid.add(field);
    }
  });
  if (form.notaria.length > 200) {
    invalid.add("notaria");
  }
  if (form.numero_notaria.length > 50) {
    invalid.add("numero_notaria");
  }
  if (form.ciudad_notaria.length > 100) {
    invalid.add("ciudad_notaria");
  }
  if (form.email_notaria && !isEmailListValid(form.email_notaria)) {
    invalid.add("email_notaria");
  }
  if (form.email_constructora && !isEmailValid(form.email_constructora)) {
    invalid.add("email_constructora");
  }
  const numberFields = [
    "valor_venta",
    "valor_avaluo",
    "valor_credito",
    "porcentaje_carta_aprobacion",
  ] as const;
  numberFields.forEach((field) => {
    if (
      form[field] === null ||
      Number.isNaN(form[field]) ||
      Number(form[field]) < 0
    ) {
      invalid.add(field);
    }
  });
  if (
    form.porcentaje_carta_aprobacion !== null &&
    form.porcentaje_carta_aprobacion > 100
  ) {
    invalid.add("porcentaje_carta_aprobacion");
  }
  return invalid;
}
