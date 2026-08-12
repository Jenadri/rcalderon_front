
export const ID_ACTIVIDAD_RESERVAR_COBERTURA =
  'BBVA_COBERTURA_RESERVAR_COBERTURA_1C45DB3D';

export const CONCEPTO_RESERVAR_COBERTURA_FAVORABLE = 'Favorable';

export interface ReservarCobertura {
  id: number;
  id_expediente: number;
  id_actividad: string;
  responsable: string | null;
  comercial: string | null;
  canal: string | null;
  oficina: string | null;
  fecha_hora_recibido: string | null;
  respuesta_consulta: string | null;
  concepto: string | null;
  id_tipificacion: number | null;
  id_detalle_devolucion: number | null;
  codigo_hogar: string | null;
  calificacion_sisben_iv: string | null;
  condiciones_especiales: string | null;
  subsidios_complementarios: string | null;
  fecha_nacimiento: string | null;
  id_sexo: number | null;
  pais: string | null;
  estado_civil: string | null;
  discapacidad: string | null;
}

export const buildInitialReservarCobertura = (
  id_expediente: number,
): ReservarCobertura => ({
  id: 0,
  id_expediente,
  id_actividad: ID_ACTIVIDAD_RESERVAR_COBERTURA,
  responsable: null,
  comercial: null,
  canal: null,
  oficina: null,
  fecha_hora_recibido: null,
  respuesta_consulta: null,
  concepto: null,
  id_tipificacion: null,
  id_detalle_devolucion: null,
  codigo_hogar: null,
  calificacion_sisben_iv: null,
  condiciones_especiales: null,
  subsidios_complementarios: null,
  fecha_nacimiento: null,
  id_sexo: null,
  pais: null,
  estado_civil: null,
  discapacidad: null,
});

export const normalizeReservarCobertura = (
  source: Partial<ReservarCobertura> | null | undefined,
  id_expediente_fallback: number,
): ReservarCobertura => ({
  id: Number(source?.id ?? 0),
  id_expediente: Number(source?.id_expediente ?? id_expediente_fallback),
  id_actividad: source?.id_actividad ?? ID_ACTIVIDAD_RESERVAR_COBERTURA,
  responsable: source?.responsable ?? null,
  comercial: source?.comercial ?? null,
  canal: source?.canal ?? null,
  oficina: source?.oficina ?? null,
  fecha_hora_recibido: source?.fecha_hora_recibido ?? null,
  respuesta_consulta: source?.respuesta_consulta ?? null,
  concepto: source?.concepto ?? null,
  id_tipificacion: source?.id_tipificacion ?? null,
  id_detalle_devolucion: source?.id_detalle_devolucion ?? null,
  codigo_hogar: source?.codigo_hogar ?? null,
  calificacion_sisben_iv: source?.calificacion_sisben_iv ?? null,
  condiciones_especiales: source?.condiciones_especiales ?? null,
  subsidios_complementarios: source?.subsidios_complementarios ?? null,
  fecha_nacimiento: source?.fecha_nacimiento ?? null,
  id_sexo: source?.id_sexo ?? null,
  pais: source?.pais ?? null,
  estado_civil: source?.estado_civil ?? null,
  discapacidad: source?.discapacidad ?? null,
});

type ReservarCoberturaValidable = Pick<
  ReservarCobertura,
  | 'responsable'
  | 'comercial'
  | 'canal'
  | 'oficina'
  | 'fecha_hora_recibido'
  | 'respuesta_consulta'
  | 'concepto'
  | 'id_tipificacion'
  | 'id_detalle_devolucion'
  | 'calificacion_sisben_iv'
>;

export function validateReservarCobertura(
  form: ReservarCoberturaValidable,
  tipoSubsidio: string | null,
): Set<string> {
  const missing = new Set<string>();

  if (!form.responsable?.trim()) missing.add('responsable');
  if (!form.comercial?.trim()) missing.add('comercial');
  if (!form.canal?.trim()) missing.add('canal');
  if (!form.oficina?.trim()) missing.add('oficina');
  if (!form.fecha_hora_recibido) missing.add('fecha_hora_recibido');
  if (!form.respuesta_consulta?.trim()) missing.add('respuesta_consulta');
  if (!form.concepto) missing.add('concepto');

  if (form.concepto && form.concepto.toLowerCase() !== CONCEPTO_RESERVAR_COBERTURA_FAVORABLE.toLowerCase()) {
    if (!form.id_tipificacion) missing.add('id_tipificacion');
    if (!form.id_detalle_devolucion) missing.add('id_detalle_devolucion');
  }

  if (tipoSubsidio && !form.calificacion_sisben_iv?.trim()) {
    missing.add('calificacion_sisben_iv');
  }

  return missing;
}


