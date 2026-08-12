import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';

export const ACTIVITY_ID_GESTIONAR_CREDITO_CXI =
  'BBVA_CXI_GESTIONAR_CREDITO_CXI_DE13FB54';

export interface GestionarCreditoCxiFormulario {
  id: number;
  id_expediente: number;
  id_actividad: string;
  origen_bypass: boolean;
  dictamen_final_ep: boolean | null;
  motivo_devolucion: string | null;
  observaciones_dictamen: string | null;
}

export interface FirmarEscrituraClienteResumen {
  notaria: string | null;
  numero_notaria: string | null;
  ciudad_notaria: string | null;
  numero_escritura: string | null;
  fecha_escritura: string | null;
  representante_legal: string | null;
  requiere_causar: boolean | null;
  es_cxi: boolean | null;
  tipo_credito: string | null;
  observaciones: string | null;
}

export interface ActividadParalelaCxi {
  codigo: string;
  actividad: string;
  aplica: boolean;
  finalizada: boolean;
  concepto: string | null;
  tipologia: string | null;
  casuistica: string | null;
  observaciones: string | null;
}

export interface GestionarCreditoCxiDetalle {
  formulario: GestionarCreditoCxiFormulario;
  firmar_escritura_cliente: FirmarEscrituraClienteResumen;
  actividades_paralelas: ActividadParalelaCxi[];
  actividades_paralelas_finalizadas: boolean;
  dictamen_habilitado: boolean;
}

export interface GestionarCreditoCxiControles {
  motivos_devolucion: ControlBaseDTO[];
}

export const buildInitialGestionarCreditoCxi = (
  id_expediente: number,
): GestionarCreditoCxiFormulario => ({
  id: 0,
  id_expediente,
  id_actividad: ACTIVITY_ID_GESTIONAR_CREDITO_CXI,
  origen_bypass: false,
  dictamen_final_ep: null,
  motivo_devolucion: null,
  observaciones_dictamen: null,
});

export const EMPTY_GESTIONAR_CREDITO_CXI_DETALLE: GestionarCreditoCxiDetalle = {
  formulario: buildInitialGestionarCreditoCxi(0),
  firmar_escritura_cliente: {
    notaria: null,
    numero_notaria: null,
    ciudad_notaria: null,
    numero_escritura: null,
    fecha_escritura: null,
    representante_legal: null,
    requiere_causar: null,
    es_cxi: null,
    tipo_credito: null,
    observaciones: null,
  },
  actividades_paralelas: [],
  actividades_paralelas_finalizadas: false,
  dictamen_habilitado: false,
};

export const EMPTY_GESTIONAR_CREDITO_CXI_CONTROLES: GestionarCreditoCxiControles = {
  motivos_devolucion: [],
};
