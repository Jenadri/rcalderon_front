export interface ExpedienteDigital {
  id_archivo?: number;
  id_expediente: number;
  activity_id?: string | null;
  id_documento: number;
  id_usuario?: number | null;
  nombre_archivo: string;
  nombre_archivo_original: string;
  extension: string;
  version_archivo: number;
  fecha_alta?: string | null;
  fecha_inicio_vigencia?: string | null;
  estado_documental?: string | null;
  carga_multiple?: boolean;
  comentarios: string;
  is_active: boolean;

  // Campos solo de UI.
  is_checked?: boolean;
}

export interface ValidacionDocumentoPayload {
  id_archivo: number;
  id_expediente: number;
  id_documento: number;
  nombre_archivo: string;
  nombre_archivo_original: string;
  extension: string;
  estado_documental: string;
  comentarios: string;
}

export interface ChecklistDocumentoExpediente {
  id_documento: number;
  tipo_credito: string;
  documento: string;
  categoria_funcional?: string | null;
  obligatorio: boolean;
  visible: boolean;
  editable: boolean;
  descargable: boolean;
  orden_checklist?: number | null;
  carga_multiple: boolean;
  peso_maximo_mb: number;
  vigencia_dias?: number | null;
  requiere_mensaje_ayuda: boolean;
  texto_mensaje_ayuda?: string | null;
  extensiones_permitidas: string;
}

export const CHECKLIST_DOCUMENTAL_ESTADO = {
  configurado: 'CONFIGURADO',
  tipo_credito_no_definido: 'TIPO_CREDITO_NO_DEFINIDO',
  tipo_credito_sin_configuracion: 'TIPO_CREDITO_SIN_CONFIGURACION',
} as const;

export type ChecklistDocumentalEstado =
  typeof CHECKLIST_DOCUMENTAL_ESTADO[keyof typeof CHECKLIST_DOCUMENTAL_ESTADO];

export interface ChecklistDocumentalResponse {
  estado: ChecklistDocumentalEstado;
  documentos: ChecklistDocumentoExpediente[];
}

