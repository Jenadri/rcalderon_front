export interface GestionarControlGarantiasBbva {
  id?: number;
  id_expediente: number;
  id_actividad?: string;

  numero_wizard?: string;

  requiere_correccion_registro?: boolean;
  tipologia_devolucion_abogado?: string;
  requiere_gestion_avaluo?: boolean;

  pendiente?: string;
  observaciones?: string;
}

export interface HistorialInteraccionesGarantiasDTO {
  nro_iteracion: number;
  fecha: string;
  actividad: string;
  usuario_ejecutor: string;
  decision_tomada: string;
  motivo_devolucion: string;
  observaciones: string;
}