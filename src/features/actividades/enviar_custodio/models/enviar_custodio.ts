export interface EnviarCustodio {
  id: number;
  id_expediente: number;
  id_actividad: string;
  fecha_envio: string | null;
  guia: string | null;
  sello: string | null;
  observaciones?: string | null;

  is_active: boolean;
  row_status: boolean;
  created_by: number;
  created_date: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface EnviarCustodioAvanzarResponse {
  workflow_ejecutado: boolean;
  mensaje_workflow: string;
}
