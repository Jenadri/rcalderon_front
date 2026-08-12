
export const EMITIR_VB_INMUEBLES_ACTIVITY_ID =
  "BBVA_ACTIVOS_EMITIR_VB_INMUEBLES_3471CEEE";

export interface EmitirVbInmueblesFormulario {
  id: number;
  id_expediente: number;
  id_actividad: string;
  concepto: string | null;
  tipologia_devolucion: string | null;
  casuistica_devolucion: string | null;
  observaciones: string | null;
  is_active?: boolean;
  row_status?: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface EmitirVbInmueblesDatosHeredados {
  nombre_titular: string | null;
  cedula_titular: string | null;
  scoring_actual: string | null;
  nombre_vendedor: string | null;
  cedula_vendedor: string | null;
  scoring_a_cancelar: string | null;
  mostrar_datos_vendedor: boolean;
  tipo_visto_bueno: string | null;
}

export interface EmitirVbInmueblesConEncabezado {
  encabezado: Record<string, unknown>;
  formulario: EmitirVbInmueblesFormulario;
  datos_heredados: EmitirVbInmueblesDatosHeredados;
  pendiente_datos_heredados: boolean;
}

export type GuardarEmitirVbInmueblesRequest = EmitirVbInmueblesFormulario;

export const EMPTY_DATOS_HEREDADOS_EMITIR_VB_INMUEBLES: EmitirVbInmueblesDatosHeredados =
  {
    nombre_titular: null,
    cedula_titular: null,
    scoring_actual: null,
    nombre_vendedor: null,
    cedula_vendedor: null,
    scoring_a_cancelar: null,
    mostrar_datos_vendedor: false,
    tipo_visto_bueno: null,
  };

const toNullableString = (value: unknown): string | null => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return typeof value === "string" ? value : String(value);
};

const toBoolean = (value: unknown, fallback = false): boolean => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }

  return fallback;
};

export const buildInitialState = (
  id_expediente: number,
): EmitirVbInmueblesConEncabezado => ({
  encabezado: {},
  formulario: {
    id: 0,
    id_expediente,
    id_actividad: EMITIR_VB_INMUEBLES_ACTIVITY_ID,
    concepto: null,
    tipologia_devolucion: null,
    casuistica_devolucion: null,
    observaciones: null,
    is_active: true,
    row_status: true,
    created_by: 0,
    created_date: new Date().toISOString(),
    modified_by: null,
    modified_date: null,
  },
  datos_heredados: { ...EMPTY_DATOS_HEREDADOS_EMITIR_VB_INMUEBLES },
  pendiente_datos_heredados: false,
});

export function normalizeEmitirVbInmuebles(
  source: unknown,
  idExpedienteFallback: number,
): EmitirVbInmueblesConEncabezado {
  const record = (source ?? {}) as Record<string, any>;
  const formulario = (record.formulario ?? record.emitir_vb_inmuebles ?? record) as Record<
    string,
    any
  >;
  const datosHeredados = (record.datos_heredados ?? {}) as Record<string, any>;

  return {
    encabezado:
      record.encabezado && typeof record.encabezado === "object"
        ? (record.encabezado as Record<string, unknown>)
        : {},
    formulario: {
      id: Number(formulario.id ?? 0),
      id_expediente: Number(
        formulario.id_expediente ?? record.id_expediente ?? idExpedienteFallback,
      ),
      id_actividad:
        toNullableString(formulario.id_actividad) ??
        EMITIR_VB_INMUEBLES_ACTIVITY_ID,
      concepto: toNullableString(formulario.concepto),
      tipologia_devolucion: toNullableString(formulario.tipologia_devolucion),
      casuistica_devolucion: toNullableString(formulario.casuistica_devolucion),
      observaciones: toNullableString(formulario.observaciones),
      is_active: toBoolean(formulario.is_active, true),
      row_status: toBoolean(formulario.row_status, true),
      created_by: Number(formulario.created_by ?? 0),
      created_date:
        toNullableString(formulario.created_date) ?? new Date().toISOString(),
      modified_by:
        formulario.modified_by === undefined || formulario.modified_by === null
          ? null
          : Number(formulario.modified_by),
      modified_date: toNullableString(formulario.modified_date),
    },
    datos_heredados: {
      nombre_titular: toNullableString(datosHeredados.nombre_titular),
      cedula_titular: toNullableString(datosHeredados.cedula_titular),
      scoring_actual: toNullableString(datosHeredados.scoring_actual),
      nombre_vendedor: toNullableString(datosHeredados.nombre_vendedor),
      cedula_vendedor: toNullableString(datosHeredados.cedula_vendedor),
      scoring_a_cancelar: toNullableString(datosHeredados.scoring_a_cancelar),
      mostrar_datos_vendedor: toBoolean(
        datosHeredados.mostrar_datos_vendedor,
        false,
      ),
      tipo_visto_bueno: toNullableString(datosHeredados.tipo_visto_bueno),
    },
    pendiente_datos_heredados: toBoolean(
      record.pendiente_datos_heredados,
      false,
    ),
  };
}

export function validateEmitirVbInmueblesFields(
  form: Pick<
    EmitirVbInmueblesFormulario,
    | "id_expediente"
    | "concepto"
    | "tipologia_devolucion"
    | "observaciones"
  >,
): Set<string> {
  const missing = new Set<string>();

  if (!form.id_expediente || form.id_expediente <= 0) {
    missing.add("id_expediente");
  }

  if (!form.concepto?.trim()) {
    missing.add("concepto");
  }

  if (form.concepto === "No Favorable") {
    if (!form.tipologia_devolucion?.trim()) {
      missing.add("tipologia_devolucion");
    }

    if (!form.observaciones?.trim()) {
      missing.add("observaciones");
    }
  }

  return missing;
}

export function getValidationMessage(missing: Set<string>): string {
  if (missing.has("id_expediente")) {
    return "No existe un id_expediente valido.";
  }

  if (missing.has("concepto")) {
    return "Debe seleccionar el concepto.";
  }

  if (missing.has("tipologia_devolucion")) {
    return "Debe seleccionar la tipologia de devolucion.";
  }

  if (missing.has("observaciones")) {
    return "Las observaciones son obligatorias cuando el concepto es No Favorable.";
  }

  return "Complete los campos requeridos antes de continuar.";
}


