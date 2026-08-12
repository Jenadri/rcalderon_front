/**
 * Item del historial de bitacora consultado por las pantallas de subprocesos de
 * Cumplimiento (BBV-104). Contrato propio para no depender de los modelos de
 * `gestionar_escalamientos` (BBV-57).
 */
export interface HistorialBitacoraItem {
  id: number;
  created_date: string;
  actividad: string | null;
  decision: string | null;
  motivo_devolucion: string | null;
  observaciones: string | null;
  usuario_ejecutor: string | null;
}
