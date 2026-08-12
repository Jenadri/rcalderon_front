export interface RegistroContactoBBVA {
  id?: number;
  id_expediente: number;
  id_actividad: string;
  id_usuario?: number;
  nro_contacto?: number | null;
  // Canal de Contacto: comentado por ahora, no forma parte de la HU000 (Registro Contacto transversal).
  canal_contacto?: string | null;
  resultado_contacto: string;
  detalle_contacto?: string | null;
  causal_contacto?: string | null;
  contacto_realizado_a?: string | null;
  // Inmueble Definido: comentado por ahora, no forma parte de la HU000 (Registro Contacto transversal).
  inmueble_definido?: boolean | null;
  observaciones?: string | null;
  fecha_contacto?: string;
  fecha_proximo_contacto?: string | null;
}

export const EMPTY_REGISTRO_CONTACTO = (
  id_expediente: number,
  id_actividad: string,
): RegistroContactoBBVA => ({
  id_expediente,
  id_actividad,
  nro_contacto: null,
  canal_contacto: '',
  resultado_contacto: '',
  detalle_contacto: null,
  causal_contacto: null,
  contacto_realizado_a: '',
  inmueble_definido: null,
  observaciones: '',
  fecha_proximo_contacto: null,
});
