export const ACT_REALIZAR_ORDEN_GIRO =
  "BBVA_LEASING_REALIZAR_ORDEN_DE_GIRO_1CE85DD6";

export interface RealizarOrdenGiroConEncabezado {
  encabezado: Record<string, unknown>;
  realizarOrdenGiroData: RealizarOrdenGiroData;
  datosOrdenGiroLectura: DatosOrdenGiroLectura;
}

export interface RealizarOrdenGiroData {
  id: number;
  idExpediente: number;
  idActividad: string;
  concepto: string | null;
  requiereDevolucion: string | null;
  tipologiaDevolucion: string | null;
  causisticaDevolucion: string | null;
  observacionesControl: string | null;
  mesOkCaus: string | null;
  diaOkCaus: string | null;
  semOkCaus: string | null;
  tiempoOkCaus: string | null;
  statusOkCaus: string | null;
  fechaSolicitudGiro: string | null;
  instruccion: string | null;
  formaPago1: string | null;
  valorPago1: number | null;
  formaPago2: string | null;
  valorPago2: number | null;
  fechaHoraIndicadorGiro: string | null;
  fechaHoraAutorizacionPagoDevolucion: string | null;
  revisadoPor: string | null;
  aprobada: string | null;
  vrColocacion: number | null;
  cuatroPorMil: number | null;
  estadoActual: string | null;
  rop: number | null;
  noRop: string | null;
  fechaPagoRop: string | null;
  observaciones: string | null;
  isActive: boolean;
  rowStatus: boolean;
  createdBy: number;
  createdDate: string;
  modifiedBy?: number | null;
  modifiedDate?: string | null;
}

export interface DatosOrdenGiroLectura {
  esUnaRecausacion: string | null;
}

// Forma real que espera BBVA.Backend.Api RealizarOrdenGiroController.Save
// (RealizarOrdenGiroFormularioDTO es snake_case, no camelCase como RealizarOrdenGiroData).
export interface GuardarRealizarOrdenGiroRequest {
  id: number;
  id_expediente: number;
  id_actividad: string;
  concepto: string | null;
  requiere_devolucion: string | null;
  tipologia_devolucion: string | null;
  causistica_devolucion: string | null;
  observaciones_control: string | null;
  mes_ok_caus: string | null;
  dia_ok_caus: string | null;
  sem_ok_caus: string | null;
  tiempo_ok_caus: string | null;
  status_ok_caus: string | null;
  fecha_solicitud_giro: string | null;
  instruccion: string | null;
  forma_pago_1: string | null;
  valor_pago_1: number | null;
  forma_pago_2: string | null;
  valor_pago_2: number | null;
  fecha_hora_indicador_giro: string | null;
  fecha_hora_autorizacion_pago_devolucion: string | null;
  revisado_por: string | null;
  aprobada: string | null;
  vr_colocacion: number | null;
  cuatro_por_mil: number | null;
  estado_actual: string | null;
  rop: number | null;
  no_rop: string | null;
  fecha_pago_rop: string | null;
  observaciones: string | null;
}

export const EMPTY_DATOS_ORDEN_GIRO_LECTURA: DatosOrdenGiroLectura = {
  esUnaRecausacion: null,
};

export const buildInitialState = (
  idExpediente: number,
): RealizarOrdenGiroConEncabezado => ({
  encabezado: {},
  realizarOrdenGiroData: {
    id: 0,
    idExpediente,
    idActividad: ACT_REALIZAR_ORDEN_GIRO,
    concepto: null,
    requiereDevolucion: null,
    tipologiaDevolucion: null,
    causisticaDevolucion: null,
    observacionesControl: null,
    mesOkCaus: null,
    diaOkCaus: null,
    semOkCaus: null,
    tiempoOkCaus: null,
    statusOkCaus: null,
    fechaSolicitudGiro: null,
    instruccion: null,
    formaPago1: null,
    valorPago1: null,
    formaPago2: null,
    valorPago2: null,
    fechaHoraIndicadorGiro: null,
    fechaHoraAutorizacionPagoDevolucion: null,
    revisadoPor: null,
    aprobada: null,
    vrColocacion: null,
    cuatroPorMil: null,
    estadoActual: null,
    rop: null,
    noRop: null,
    fechaPagoRop: null,
    observaciones: null,
    isActive: true,
    rowStatus: true,
    createdBy: 0,
    createdDate: new Date().toISOString(),
    modifiedBy: null,
    modifiedDate: null,
  },
  datosOrdenGiroLectura: { ...EMPTY_DATOS_ORDEN_GIRO_LECTURA },
});

export function normalizeRealizarOrdenGiro(
  source: any | null | undefined,
  idExpedienteFallback: number,
): RealizarOrdenGiroConEncabezado {
  const dataCore =
    source?.formulario ??
    source?.realizarOrdenGiroData ??
    source?.realizar_orden_giro_data ??
    source?.realizarOrdenGiro ??
    source;

  const lectura =
    source?.datos_heredados ??
    source?.datosOrdenGiroLectura ??
    source?.datos_orden_giro_lectura ??
    source?.datosOrdenGiroLecturaDto ??
    {};

  return {
    encabezado: source?.encabezado ?? {},
    realizarOrdenGiroData: {
      id: Number(dataCore?.id ?? 0),
      idExpediente: Number(
        dataCore?.idExpediente ??
          dataCore?.id_expediente ??
          source?.idExpediente ??
          source?.id_expediente ??
          idExpedienteFallback,
      ),
      idActividad:
        dataCore?.idActividad ??
        dataCore?.id_actividad ??
        source?.idActividad ??
        source?.id_actividad ??
        ACT_REALIZAR_ORDEN_GIRO,
      concepto: dataCore?.concepto ?? null,
      requiereDevolucion:
        dataCore?.requiereDevolucion ?? dataCore?.requiere_devolucion ?? null,
      tipologiaDevolucion:
        dataCore?.tipologiaDevolucion ?? dataCore?.tipologia_devolucion ?? null,
      causisticaDevolucion:
        dataCore?.causisticaDevolucion ?? dataCore?.causistica_devolucion ?? null,
      observacionesControl:
        dataCore?.observacionesControl ?? dataCore?.observaciones_control ?? null,
      mesOkCaus: dataCore?.mesOkCaus ?? dataCore?.mes_ok_caus ?? null,
      diaOkCaus: dataCore?.diaOkCaus ?? dataCore?.dia_ok_caus ?? null,
      semOkCaus: dataCore?.semOkCaus ?? dataCore?.sem_ok_caus ?? null,
      tiempoOkCaus: dataCore?.tiempoOkCaus ?? dataCore?.tiempo_ok_caus ?? null,
      statusOkCaus: dataCore?.statusOkCaus ?? dataCore?.status_ok_caus ?? null,
      fechaSolicitudGiro:
        dataCore?.fechaSolicitudGiro ?? dataCore?.fecha_solicitud_giro ?? null,
      instruccion: dataCore?.instruccion ?? null,
      formaPago1: dataCore?.formaPago1 ?? dataCore?.forma_pago_1 ?? null,
      valorPago1: dataCore?.valorPago1 ?? dataCore?.valor_pago_1 ?? null,
      formaPago2: dataCore?.formaPago2 ?? dataCore?.forma_pago_2 ?? null,
      valorPago2: dataCore?.valorPago2 ?? dataCore?.valor_pago_2 ?? null,
      fechaHoraIndicadorGiro:
        dataCore?.fechaHoraIndicadorGiro ??
        dataCore?.fecha_hora_indicador_giro ??
        null,
      fechaHoraAutorizacionPagoDevolucion:
        dataCore?.fechaHoraAutorizacionPagoDevolucion ??
        dataCore?.fecha_hora_autorizacion_pago_devolucion ??
        null,
      revisadoPor: dataCore?.revisadoPor ?? dataCore?.revisado_por ?? null,
      aprobada: dataCore?.aprobada ?? null,
      vrColocacion: dataCore?.vrColocacion ?? dataCore?.vr_colocacion ?? null,
      cuatroPorMil: dataCore?.cuatroPorMil ?? dataCore?.cuatro_por_mil ?? null,
      estadoActual: dataCore?.estadoActual ?? dataCore?.estado_actual ?? null,
      rop: dataCore?.rop ?? null,
      noRop: dataCore?.noRop ?? dataCore?.no_rop ?? null,
      fechaPagoRop: dataCore?.fechaPagoRop ?? dataCore?.fecha_pago_rop ?? null,
      observaciones: dataCore?.observaciones ?? null,
      isActive: Boolean(dataCore?.isActive ?? dataCore?.is_active ?? true),
      rowStatus: Boolean(dataCore?.rowStatus ?? dataCore?.row_status ?? true),
      createdBy: Number(dataCore?.createdBy ?? dataCore?.created_by ?? 0),
      createdDate:
        dataCore?.createdDate ??
        dataCore?.created_date ??
        new Date().toISOString(),
      modifiedBy: dataCore?.modifiedBy ?? dataCore?.modified_by ?? null,
      modifiedDate: dataCore?.modifiedDate ?? dataCore?.modified_date ?? null,
    },
    datosOrdenGiroLectura: {
      esUnaRecausacion:
        lectura?.esUnaRecausacion ?? lectura?.es_una_recausacion ?? null,
    },
  };
}

export function validateRealizarOrdenGiroFields(
  form: Pick<
    RealizarOrdenGiroData,
    | "idExpediente"
    | "concepto"
    | "requiereDevolucion"
    | "tipologiaDevolucion"
    | "causisticaDevolucion"
    | "observacionesControl"
  >,
): Set<string> {
  const missing = new Set<string>();

  if (!form.idExpediente || form.idExpediente <= 0) {
    missing.add("idExpediente");
  }

  if (!form.concepto) {
    missing.add("concepto");
  }

  if (form.concepto === "No Favorable") {
    if (!form.requiereDevolucion?.trim()) {
      missing.add("requiereDevolucion");
    }

    if (!form.tipologiaDevolucion?.trim()) {
      missing.add("tipologiaDevolucion");
    }

    if (!form.causisticaDevolucion?.trim()) {
      missing.add("causisticaDevolucion");
    }

    if (!form.observacionesControl?.trim()) {
      missing.add("observacionesControl");
    }
  }

  return missing;
}

// Guardar admite datos incompletos (captura progresiva); Avanzar exige el bloque
// completo de Informacion General porque esos datos ya no se heredan de otro lado.
const INFORMACION_GENERAL_LABELS: Partial<Record<keyof RealizarOrdenGiroData, string>> = {
  mesOkCaus: "Mes OkCaus",
  diaOkCaus: "Dia OkCaus",
  semOkCaus: "Sem OkCaus",
  tiempoOkCaus: "Tiempo OkCaus",
  statusOkCaus: "Status OkCaus",
  fechaSolicitudGiro: "Fecha Solicitud Giro",
  instruccion: "Instruccion",
  formaPago1: "Forma de Pago 1",
  valorPago1: "Valor Pago 1",
  formaPago2: "Forma de Pago 2",
  valorPago2: "Valor Pago 2",
  fechaHoraIndicadorGiro: "Fecha Hora Indicador Giro",
  fechaHoraAutorizacionPagoDevolucion: "Fecha Hora Autorizacion Pago y/o Devolucion",
  revisadoPor: "Revisado Por",
  aprobada: "Aprobada (Si/No)",
  vrColocacion: "VR Colocacion",
  cuatroPorMil: "4x1000",
  estadoActual: "Estado Actual",
  rop: "ROP",
  noRop: "No. ROP",
  fechaPagoRop: "Fecha Pago ROP",
  observaciones: "Observaciones",
};

function isBlank(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === "string" && !value.trim());
}

export function validateRealizarOrdenGiroFieldsForAdvance(
  form: RealizarOrdenGiroData,
): Set<string> {
  const missing = validateRealizarOrdenGiroFields(form);

  for (const field of Object.keys(INFORMACION_GENERAL_LABELS) as Array<
    keyof RealizarOrdenGiroData
  >) {
    if (isBlank(form[field])) {
      missing.add(field);
    }
  }

  return missing;
}

export function getValidationMessage(missing: Set<string>): string {
  if (missing.has("idExpediente")) {
    return "No existe un id_expediente valido.";
  }

  if (missing.has("concepto")) {
    return "Debe seleccionar el concepto.";
  }

  if (missing.has("requiereDevolucion")) {
    return "Debe seleccionar el destino de devolucion.";
  }

  if (missing.has("tipologiaDevolucion")) {
    return "Debe seleccionar la tipologia de devolucion.";
  }

  if (missing.has("causisticaDevolucion")) {
    return "Debe seleccionar la causistica de devolucion.";
  }

  if (missing.has("observacionesControl")) {
    return "Las observaciones de control son obligatorias.";
  }

  const camposInformacionGeneral = Array.from(missing)
    .map((field) => INFORMACION_GENERAL_LABELS[field as keyof RealizarOrdenGiroData])
    .filter((label): label is string => Boolean(label));

  if (camposInformacionGeneral.length > 0) {
    return `Debe completar en Informacion General: ${camposInformacionGeneral.join(", ")}.`;
  }

  return "Complete los campos requeridos antes de continuar.";
}
