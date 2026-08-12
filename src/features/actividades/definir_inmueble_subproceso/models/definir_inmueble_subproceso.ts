import type {
  DefinirInmuebleAvanzarResponse,
  DefinirInmuebleBBVA,
} from '../../definir_inmueble/models/definir_inmueble';

export const DEFINIR_INMUEBLE_SUBPROCESO_ACTIVITY_ID =
  'BBVA_SUBPROC_DEFINIR_INMUEBLE_PENDIENTE';

export type DefinirInmuebleSubprocesoBBVA = DefinirInmuebleBBVA;

export interface DefinirInmuebleSubprocesoAvanzarResponse
  extends DefinirInmuebleAvanzarResponse {}

export const EMPTY_DEFINIR_INMUEBLE_SUBPROCESO = (
  id_expediente: number,
): DefinirInmuebleSubprocesoBBVA => ({
  id_expediente,
  id_actividad: DEFINIR_INMUEBLE_SUBPROCESO_ACTIVITY_ID,
  cliente_cuenta_inmueble_definido: false,
  estatus_general: 'SIN_INM',
  constructora: '',
  fecha_estimada_entrega: null,
  motivo_devolucion: '',
  observaciones: '',
});
