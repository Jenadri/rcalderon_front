
import { PROGRAMAR_VISITA_ACTIVITY_ID } from '../constants/programarVisitaConstants';

export interface ProgramarVisitaForm {
  id: number;
  id_expediente: number;
  id_actividad: string;
  perito_asignado_id: number;
  fecha_programada_visita: string | null;
  hora_visita: string | null;
  nombre_contacto: string | null;
  telefono_contacto: string | null;
  visita_completada: boolean | null;
  observaciones_agendamiento: string | null;
  is_active: boolean;
  row_status: boolean;
  created_by?: number;
  created_date?: string;
  modified_by?: number | null;
  modified_date?: string | null;
}

export interface ProgramarVisitaNotificacionResponse {
  notificacion_registrada: boolean;
  tipo_notificacion: string;
  mensaje: string;
  fecha_programada_visita: string | null;
  hora_visita: string | null;
  nombre_contacto: string | null;
  telefono_contacto: string | null;
}

export interface ProgramarVisitaAssignActivity {
  id_usuario: number;
  id_rol: number;
  id_actividad: string | null;
  display_name: string | null;
}

export const buildInitialProgramarVisita = (
  id_expediente: number,
): ProgramarVisitaForm => ({
  id: 0,
  id_expediente,
  id_actividad: PROGRAMAR_VISITA_ACTIVITY_ID,
  perito_asignado_id: 0,
  fecha_programada_visita: null,
  hora_visita: null,
  nombre_contacto: '',
  telefono_contacto: '',
  visita_completada: false,
  observaciones_agendamiento: '',
  is_active: true,
  row_status: true,
});


