export interface DevolucionVbComercialData {
  id: number;
  id_expediente: number;
  id_actividad: string;
  cliente_desiste: boolean | null;
  motivo_cierre?: string | null;
  motivo_devolucion?: string | null;
  observaciones?: string | null;
}

export interface DevolucionVbComercialForm {
  actividad: DevolucionVbComercialData;
}
