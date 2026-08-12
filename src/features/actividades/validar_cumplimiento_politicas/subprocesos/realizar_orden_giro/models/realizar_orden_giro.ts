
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
  isActive: boolean;
  rowStatus: boolean;
  createdBy: number;
  createdDate: string;
  modifiedBy?: number | null;
  modifiedDate?: string | null;
}

export interface DatosOrdenGiroLectura {
  mesOkCaus: string | null;
  diaOkCaus: string | null;
  tiempoStatusOkCaus: string | null;
  fechaSolicitudGiro: string | null;
  instruccion: string | null;
  formaValorPago1: string | null;
  formaValorPago2: string | null;
  observaciones: string | null;
  fechaHoraIndicadorGiro: string | null;
  revisadoPor: string | null;
  vrColocacion: number | null;
  cuatroPorMil: number | null;
  rop: string | null;
  esUnaRecausacion: string | null;
}

export interface GuardarRealizarOrdenGiroRequest {
  id: number;
  id_expediente: number;
  id_actividad: string;
  concepto: string | null;
  requiere_devolucion: string | null;
  tipologia_devolucion: string | null;
  causistica_devolucion: string | null;
  observaciones_control: string | null;
}

export const EMPTY_DATOS_ORDEN_GIRO_LECTURA: DatosOrdenGiroLectura = {
  mesOkCaus: null,
  diaOkCaus: null,
  tiempoStatusOkCaus: null,
  fechaSolicitudGiro: null,
  instruccion: null,
  formaValorPago1: null,
  formaValorPago2: null,
  observaciones: null,
  fechaHoraIndicadorGiro: null,
  revisadoPor: null,
  vrColocacion: null,
  cuatroPorMil: null,
  rop: null,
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
      mesOkCaus: lectura?.mesOkCaus ?? lectura?.mes_ok_caus ?? null,
      diaOkCaus: lectura?.diaOkCaus ?? lectura?.dia_ok_caus ?? null,
      tiempoStatusOkCaus:
        lectura?.tiempoStatusOkCaus ?? lectura?.tiempo_status_ok_caus ?? null,
      fechaSolicitudGiro:
        lectura?.fechaSolicitudGiro ?? lectura?.fecha_solicitud_giro ?? null,
      instruccion: lectura?.instruccion ?? null,
      formaValorPago1:
        lectura?.formaValorPago1 ??
        lectura?.forma_y_valor_pago_1 ??
        lectura?.forma_valor_pago_1 ??
        null,
      formaValorPago2:
        lectura?.formaValorPago2 ??
        lectura?.forma_y_valor_pago_2 ??
        lectura?.forma_valor_pago_2 ??
        null,
      observaciones: lectura?.observaciones ?? null,
      fechaHoraIndicadorGiro:
        lectura?.fechaHoraIndicadorGiro ??
        lectura?.fecha_hora_indicador_giro ??
        null,
      revisadoPor: lectura?.revisadoPor ?? lectura?.revisado_por ?? null,
      vrColocacion: lectura?.vrColocacion ?? lectura?.vr_colocacion ?? null,
      cuatroPorMil: lectura?.cuatroPorMil ?? lectura?.cuatro_por_mil ?? null,
      rop: lectura?.rop ?? null,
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

  return "Complete los campos requeridos antes de continuar.";
}


