export interface DevolucionVbComercialCumplimientoData {
  id: number;
  id_expediente: number;
  id_actividad: string;
  cliente_desiste: boolean | null;
  motivo_cierre?: string | null;
  observaciones?: string | null;
}

export interface DevolucionVbComercialCumplimientoForm {
  actividad: DevolucionVbComercialCumplimientoData;
}
