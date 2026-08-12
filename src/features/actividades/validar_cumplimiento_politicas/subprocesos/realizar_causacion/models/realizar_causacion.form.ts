
import type {
  RealizarCausacionData,
  RealizarCausacionForm,
} from './realizar_causacion';

export const REALIZAR_CAUSACION_ACTIVITY_ID = 'ACT_REALIZAR_CAUSACION';

export const buildInitialRealizarCausacion = (
  id_expediente: number,
): RealizarCausacionForm => ({
  actividad: {
    id: 0,
    id_expediente,
    id_actividad: REALIZAR_CAUSACION_ACTIVITY_ID,

    fecha_hora_indicador_causacion: null,
    nombre_proveedor: null,
    centro_a_segmentar: null,
    centro_causacion: null,
    es_una_recausacion: null,

    tipo_regimen: null,
    declara_renta: null,
    porcentaje: null,
    ciudad_inmueble: '',
    valor_venta_base_liquidacion: null,
    impo_consumo: null,
    canon_extra: null,
    valor_deuda_cesion: null,
    total_factura: null,
    porcentaje_ret_fte: null,
    retencion_rta: null,
    retencion_rta_dif: null,
    porcentaje_ica: null,
    retencion_ica: null,
    total_impuestos: null,
    total_a_pagar: null,
    nota_adicional: '',

    concepto: null,
    tipologia_devolucion: null,
    casuistica_devolucion: null,
    observaciones: '',
  },
});

export const normalizeRealizarCausacion = (
  source: RealizarCausacionData | null | undefined,
  id_expediente_fallback: number,
): RealizarCausacionForm => ({
  actividad: {
    id: Number(source?.id ?? 0),
    id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
    id_actividad: source?.id_actividad ?? REALIZAR_CAUSACION_ACTIVITY_ID,

    fecha_hora_indicador_causacion: source?.fecha_hora_indicador_causacion ?? null,
    nombre_proveedor: source?.nombre_proveedor ?? null,
    centro_a_segmentar: source?.centro_a_segmentar ?? null,
    centro_causacion: source?.centro_causacion ?? null,
    es_una_recausacion: source?.es_una_recausacion ?? null,

    tipo_regimen: source?.tipo_regimen ?? null,
    declara_renta: source?.declara_renta ?? null,
    porcentaje: source?.porcentaje ?? null,
    ciudad_inmueble: source?.ciudad_inmueble ?? '',
    valor_venta_base_liquidacion: source?.valor_venta_base_liquidacion ?? null,
    impo_consumo: source?.impo_consumo ?? null,
    canon_extra: source?.canon_extra ?? null,
    valor_deuda_cesion: source?.valor_deuda_cesion ?? null,
    total_factura: source?.total_factura ?? null,
    porcentaje_ret_fte: source?.porcentaje_ret_fte ?? null,
    retencion_rta: source?.retencion_rta ?? null,
    retencion_rta_dif: source?.retencion_rta_dif ?? null,
    porcentaje_ica: source?.porcentaje_ica ?? null,
    retencion_ica: source?.retencion_ica ?? null,
    total_impuestos: source?.total_impuestos ?? null,
    total_a_pagar: source?.total_a_pagar ?? null,
    nota_adicional: source?.nota_adicional ?? '',

    concepto: source?.concepto ?? null,
    tipologia_devolucion: source?.tipologia_devolucion ?? null,
    casuistica_devolucion: source?.casuistica_devolucion ?? null,
    observaciones: source?.observaciones ?? '',
  },
});

export const toRealizarCausacionSavePayload = (
  form: RealizarCausacionForm,
  id_expediente: number,
): RealizarCausacionData => ({
  id: Number(form.actividad.id ?? 0),
  id_expediente,
  id_actividad: form.actividad.id_actividad ?? REALIZAR_CAUSACION_ACTIVITY_ID,
  nombre_proveedor: form.actividad.nombre_proveedor ?? null,
  centro_a_segmentar: form.actividad.centro_a_segmentar ?? null,
  centro_causacion: form.actividad.centro_causacion ?? null,
  tipo_regimen: form.actividad.tipo_regimen ?? null,
  declara_renta: form.actividad.declara_renta ?? null,
  porcentaje: form.actividad.porcentaje ?? null,
  ciudad_inmueble: form.actividad.ciudad_inmueble ?? null,
  valor_venta_base_liquidacion: form.actividad.valor_venta_base_liquidacion ?? null,
  impo_consumo: form.actividad.impo_consumo ?? null,
  canon_extra: form.actividad.canon_extra ?? null,
  valor_deuda_cesion: form.actividad.valor_deuda_cesion ?? null,
  total_factura: form.actividad.total_factura ?? null,
  porcentaje_ret_fte: form.actividad.porcentaje_ret_fte ?? null,
  retencion_rta: form.actividad.retencion_rta ?? null,
  retencion_rta_dif: form.actividad.retencion_rta_dif ?? null,
  porcentaje_ica: form.actividad.porcentaje_ica ?? null,
  retencion_ica: form.actividad.retencion_ica ?? null,
  total_impuestos: form.actividad.total_impuestos ?? null,
  total_a_pagar: form.actividad.total_a_pagar ?? null,
  nota_adicional: form.actividad.nota_adicional ?? null,
  concepto: form.actividad.concepto ?? null,
  tipologia_devolucion: form.actividad.tipologia_devolucion ?? null,
  casuistica_devolucion: form.actividad.casuistica_devolucion ?? null,
  es_una_recausacion: form.actividad.es_una_recausacion ?? null,
  observaciones: form.actividad.observaciones ?? null,
});


