
export type NhiaValue = string | number | boolean | null;

export interface GenerarInformeAvaluo {
  id: number;
  id_expediente: number;
  id_actividad: string;
  causal_registro: string;
  fecha_temporalidad: string | null;
  observaciones_temporales: string;
  decision_gestion_avaluos: string;
  concepto_firma_valuadora: string;
  requiere_gestion_nhia: boolean | null;
  id_tipo_inmueble_nhia_parametrica: number | null;
  datos_nhia: string | null;
  requiere_escalamiento_riesgos: boolean | null;
  linea_comercial: boolean;
  finagro: boolean;
  bancoldex: boolean;
  linea_hipotecaria_vivienda: boolean;
  linea_leasing_habitacional: boolean;
  linea_leasing_inmobiliario: boolean;
  id_tipologia_parametrica: number | null;
  id_casuistica_parametrica: number | null;
  observaciones: string;
}

export interface ParametricaValor {
  id: number;
  code: string;
  description: string;
  parentCode?: string | null;
}

export interface GenerarInformeControles {
  tipologias: ParametricaValor[];
  casuisticas: ParametricaValor[];
  tipos_inmueble_nhia: ParametricaValor[];
}

export type NhiaControl = 'text' | 'number' | 'date' | 'select';

export interface NhiaFieldOption {
  label: string;
  value: string | boolean;
}


export interface NhiaFieldDefinition {
  key: string;
  label: string;
  section: string;
  control: NhiaControl;
  required: boolean;
  readOnly: boolean;
  inheritedValue: string | null;
  options?: readonly NhiaFieldOption[];
}

export interface ConfiguracionCampoNhia {
  codigo_bloque: string;
  nombre_bloque: string;
  orden_bloque: number;
  codigo_campo: string;
  etiqueta: string;
  orden_campo: number;
  tipo_control: NhiaControl;
  tipo_dato: string;
  opciones: string[];
  obligatorio: boolean;
  posicion_origen: string | null;
  solo_lectura: boolean;
  valor_heredado: string | null;
}

export interface NhiaDownload {
  blob: Blob;
  fileName: string;
}

export const EMPTY_GENERAR_INFORME: GenerarInformeAvaluo = {
  id: 0,
  id_expediente: 0,
  id_actividad: '',
  causal_registro: '',
  fecha_temporalidad: null,
  observaciones_temporales: '',
  decision_gestion_avaluos: '',
  concepto_firma_valuadora: '',
  requiere_gestion_nhia: null,
  id_tipo_inmueble_nhia_parametrica: null,
  datos_nhia: null,
  requiere_escalamiento_riesgos: null,
  linea_comercial: false,
  finagro: false,
  bancoldex: false,
  linea_hipotecaria_vivienda: false,
  linea_leasing_habitacional: false,
  linea_leasing_inmobiliario: false,
  id_tipologia_parametrica: null,
  id_casuistica_parametrica: null,
  observaciones: '',
};

export const GENERAR_INFORME_PERITO_ACTIVITY_ID = 'BBVA_AVALUOS_GENERAR_INFORME_PERITO';

export const GENERAR_INFORME_FIRMA_ACTIVITY_ID = 'BBVA_AVALUOS_GENERAR_INFORME_FIRMA';


