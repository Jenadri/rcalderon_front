import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Toast } from 'primereact/toast';

import { expedienteDigitalService } from '../api/expedienteDigitalService';
import {
  CargarDocumentoDialog,
  type CargaDocumentoSubmitData,
} from '../components/CargarDocumentoDialog';
import { ValidarDocumentoDialog, type ValidacionDocumentoSubmitData } from '../components/ValidarDocumentoDialog';
import { useArchivosExpedienteDigital } from '../hooks/useArchivosExpedienteDigital';
import { useDocumentosExpedienteDigital } from '../hooks/useDocumentosExpedienteDigital';
import { useSaveExpedienteDigital } from '../hooks/useSaveExpedienteDigital';
import { useUploadExpedienteDigitalFile } from '../hooks/useUploadExpedienteDigitalFile';
import { useUpdateEstadoDocumento } from '../hooks/useUpdateEstadoDocumento';
import {
  CHECKLIST_DOCUMENTAL_ESTADO,
  type ChecklistDocumentoExpediente,
  type ExpedienteDigital,
} from '../models/ExpedienteDigital';
import { DOCUMENTOS_SIN_ACTIVIDAD_IDS } from '../utils/documentosSinActividad';
import { calcularEstadoVigencia } from '../utils/vigenciaDocumento';

const VALIDAR_INFORMACION_ACTIVITY_ID = 'BBVA_CONTACTO_VALIDAR_INFORMACION_8DAA7A61';

type ExpedienteDigitalPageProps = {
  id_expediente: number;
  activity_id?: string;
  files_activity_id?: string;
  filter_by_activity?: boolean;
  locked_categoria_id?: number;
  locked_documento_id?: number;
  /** Indica si el documento admite varios archivos; por defecto se habilita hasta recibir BBV-84. */
  carga_multiple?: boolean;
  read_only?: boolean;
  show_validation_action?: boolean;
  onDocumentUploaded?: () => void;
  onDocumentsLoaded?: (docs: { id_tipo_documento: number; estado: string }[]) => void;
  onDocumentExpirationChange?: (has_expired_or_expiring_documents: boolean) => void;
};

type ChecklistRow = ExpedienteDigital & {
  checklist_key: string;
  checklist_numero: number;
  documento_descripcion: string;
  tiene_archivo: boolean;
  configuracion: ChecklistDocumentoExpediente;
};

function getExtensionesPermitidas(value: string): string[] {
  return value.split(',').map((extension) => {
    const normalizada = extension.trim();
    return normalizada && !normalizada.startsWith('.') ? `.${normalizada}` : normalizada;
  }).filter((extension) => {
    return Boolean(extension);
  });
}

function getExtension(fileName: string): string {
  const parts = fileName.split('.');
  return parts.length > 1 ? `.${parts.pop()}` : '';
}

function formatFecha(value?: string | null): string {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  document.body.appendChild(anchor);
  anchor.style.display = 'none';
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();

  window.URL.revokeObjectURL(url);
  anchor.remove();
}

const VIEWABLE_MIME_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  xml: 'application/xml',
};

function openBlob(blob: Blob, extension: string) {
  const mimeType = VIEWABLE_MIME_TYPES[extension] ?? blob.type;
  const typedBlob = new Blob([blob], { type: mimeType });
  const url = window.URL.createObjectURL(typedBlob);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export default function ExpedienteDigitalPage({
  id_expediente,
  activity_id,
  files_activity_id,
  filter_by_activity = false,
  locked_documento_id,
  carga_multiple = true,
  read_only = false,
  show_validation_action = true,
  onDocumentUploaded,
  onDocumentsLoaded,
  onDocumentExpirationChange,
}: ExpedienteDigitalPageProps) {
  const expediente_id = Number(id_expediente ?? 0);
  const toast = useRef<Toast>(null);

  const [documento_carga, setDocumentoCarga] = useState<ChecklistRow | null>(null);
  const [documento_validacion, setDocumentoValidacion] = useState<ChecklistRow | null>(null);

  const mostrarNotificacion = (severity: 'success' | 'warn' | 'error', detail: string) => {
    toast.current?.show({
      severity,
      summary: severity === 'success' ? 'Éxito' : severity === 'warn' ? 'Validación' : 'Error',
      detail,
      life: 4000,
    });
  };

  const {
    data: documentos_response,
    isLoading: isLoadingDocumentos,
  } = useDocumentosExpedienteDigital(expediente_id, activity_id ?? '');

  const documentos = useMemo(() => {
    const catalogo = documentos_response?.status
      ? documentos_response.detail?.documentos ?? []
      : [];
    const documentos_unicos = new Map<number, ChecklistDocumentoExpediente>();

    catalogo.forEach((documento) => {
      const documento_id = Number(documento.id_documento);
      if (documento_id > 0 && !documentos_unicos.has(documento_id)) {
        documentos_unicos.set(documento_id, documento);
      }
    });

    return Array.from(documentos_unicos.values()).filter((documento) => {
      return documento.visible;
    });
  }, [documentos_response]);

  const checklist_estado = documentos_response?.detail?.estado;
  const checklist_no_disponible =
    checklist_estado === CHECKLIST_DOCUMENTAL_ESTADO.tipo_credito_no_definido ||
    checklist_estado === CHECKLIST_DOCUMENTAL_ESTADO.tipo_credito_sin_configuracion;
  let checklist_mensaje = '';
  if (checklist_estado === CHECKLIST_DOCUMENTAL_ESTADO.tipo_credito_sin_configuracion) {
    checklist_mensaje = 'El tipo de crédito del expediente no tiene configuraciones para el Expediente Digital.';
  } else if (checklist_estado === CHECKLIST_DOCUMENTAL_ESTADO.tipo_credito_no_definido) {
    checklist_mensaje = activity_id === VALIDAR_INFORMACION_ACTIVITY_ID
      ? 'Debe seleccionar el tipo de crédito y guardar los cambios para poder acceder al Expediente Digital.'
      : 'El tipo de crédito no ha sido definido para el expediente.';
  }

  const documento_carga_descripcion = useMemo(() => {
    if (!documento_carga) return '';

    const documento_id = locked_documento_id ?? documento_carga.id_documento;
    const documento_catalogo = documentos.find(
      (documento) => documento.id_documento === documento_id,
    );

    return documento_catalogo
      ? documento_catalogo.documento
      : documento_carga.documento_descripcion;
  }, [documento_carga, documentos, locked_documento_id]);

  const effective_files_activity_id =
    files_activity_id ?? (filter_by_activity ? activity_id : undefined);

  const {
    data: archivos_response,
    isLoading: isLoadingArchivos,
    refetch: refetchArchivos,
  } = useArchivosExpedienteDigital(expediente_id, effective_files_activity_id);
  const {
    data: archivos_generales_response,
    isLoading: isLoadingArchivosGenerales,
    refetch: refetchArchivosGenerales,
  } = useArchivosExpedienteDigital(expediente_id);

  const archivos = useMemo<ExpedienteDigital[]>(() => {
    const archivos_actividad = archivos_response?.status ? archivos_response.detail ?? [] : [];
    if (!effective_files_activity_id) {
      return archivos_actividad;
    }

    const documentos_visibles_ids = new Set(documentos.map((documento) => {
      return documento.id_documento;
    }));

    const archivos_generales = archivos_generales_response?.status ? archivos_generales_response.detail ?? [] : [];
    
    const archivos_transversales = archivos_generales.filter((archivo) => {
      return !archivo.activity_id && DOCUMENTOS_SIN_ACTIVIDAD_IDS.has(archivo.id_documento) && documentos_visibles_ids.has(archivo.id_documento);
    });
    
    const archivos_actividad_ids = new Set(archivos_actividad.map((archivo) => {
      return archivo.id_archivo;
    }));
    
    return [...archivos_actividad, ...archivos_transversales.filter((archivo) => {
      return !archivos_actividad_ids.has(archivo.id_archivo);
    })];
  }, [archivos_generales_response, archivos_response, documentos, effective_files_activity_id]);

  const refetchTodosLosArchivos = async () => {
    await refetchArchivos();
    if (effective_files_activity_id) {
      await refetchArchivosGenerales();
    }
  };

  const checklist = useMemo<ChecklistRow[]>(() => {
    const archivos_activos = new Map<number, ExpedienteDigital[]>();
    archivos.filter((item) => item.is_active).forEach((item) => {
      const documento_id = Number(item.id_documento);
      const archivos_documento = archivos_activos.get(documento_id) ?? [];
      archivos_documento.push(item);
      archivos_activos.set(documento_id, archivos_documento);
    });

    const filas_catalogo = documentos.flatMap((documento, documento_index) => {
      const documento_id = documento.id_documento;
      const archivos_documento = archivos_activos.get(documento_id) ?? [];
      const documento_multiple = documento.carga_multiple;
      const archivos_visibles = documento_multiple
        ? archivos_documento
        : archivos_documento.slice(0, 1);

      if (archivos_visibles.length === 0) {
        return [{
          id_expediente: expediente_id,
          id_documento: documento_id,
          nombre_archivo: '',
          nombre_archivo_original: '',
          extension: '',
          version_archivo: 0,
          comentarios: '',
          is_active: false,
          carga_multiple: documento_multiple,
          checklist_key: `documento-${documento_id}`,
          checklist_numero: documento.orden_checklist ?? documento_index + 1,
          documento_descripcion: documento.documento,
          tiene_archivo: false,
          configuracion: documento,
        }];
      }

      return archivos_visibles.map((archivo_actual) => ({
        ...archivo_actual,
        checklist_key: `documento-${documento_id}-archivo-${archivo_actual.id_archivo}`,
        checklist_numero: documento.orden_checklist ?? documento_index + 1,
        documento_descripcion: documento.documento,
        tiene_archivo: true,
        configuracion: documento,
      }));
    });

    return filas_catalogo;
  }, [archivos, documentos, expediente_id]);

  const mostrar_alerta_vigencia = useMemo(() => {
    return checklist.some((item) => {
      if (!item.tiene_archivo) {
        return false;
      }

      const estado_vigencia = calcularEstadoVigencia(item.fecha_inicio_vigencia, item.configuracion.vigencia_dias);
      return estado_vigencia === 'Por Vencer' || estado_vigencia === 'Vencido';
    });
  }, [checklist]);

  useEffect(() => {
    if (onDocumentExpirationChange) {
      onDocumentExpirationChange(mostrar_alerta_vigencia);
    }
  }, [mostrar_alerta_vigencia, onDocumentExpirationChange]);

  useEffect(() => {
    if (!onDocumentsLoaded) return;
    const mapped = archivos.map((a) => ({
      id_tipo_documento: Number(a.id_documento ?? 0),
      estado: a.is_active ? 'CARGADO' : 'INACTIVO',
    }));
    onDocumentsLoaded(mapped);
  }, [archivos, onDocumentsLoaded]);

  const uploadFileMutation = useUploadExpedienteDigitalFile();
  const saveExpedienteDigitalMutation = useSaveExpedienteDigital();
  const updateEstadoDocumentoMutation = useUpdateEstadoDocumento();

  const is_saving =
    uploadFileMutation.isPending || saveExpedienteDigitalMutation.isPending;

  const handleValidarDocumento = async (data: ValidacionDocumentoSubmitData): Promise<boolean> => {
    if (!documento_validacion?.id_archivo) {
      mostrarNotificacion('warn', 'El archivo seleccionado no es válido.');
      return false;
    }

    try {
      const response = await updateEstadoDocumentoMutation.mutateAsync({
        id_archivo: documento_validacion.id_archivo,
        id_expediente: expediente_id,
        id_documento: documento_validacion.id_documento,
        nombre_archivo: documento_validacion.nombre_archivo,
        nombre_archivo_original: documento_validacion.nombre_archivo_original,
        extension: documento_validacion.extension,
        estado_documental: data.estado_documental,
        comentarios: data.comentarios,
      });
      if (!response.status) {
        mostrarNotificacion('error', response.message ?? 'No se pudo validar el documento.');
        return false;
      }

      await refetchTodosLosArchivos();
      mostrarNotificacion('success', 'Documento validado correctamente.');
      return true;
    } catch {
      mostrarNotificacion('error', 'No se pudo validar el documento.');
      return false;
    }
  };

  const handleSubmit = async (data: CargaDocumentoSubmitData): Promise<boolean> => {
    if (!expediente_id || expediente_id <= 0) {
      mostrarNotificacion('warn', 'El expediente no es válido.');
      return false;
    }

    const effective_id_documento =
      locked_documento_id ?? documento_carga?.id_documento ?? 0;

    if (!effective_id_documento || effective_id_documento <= 0) {
      mostrarNotificacion('warn', 'Seleccione un documento.');
      return false;
    }

    const carga_multiple_documento =
      documento_carga?.carga_multiple ?? carga_multiple;
    const doc_name = documento_carga_descripcion;

    for (const archivo_carga of data.archivos) {
      const uploadResponse = await uploadFileMutation.mutateAsync({
        file: archivo_carga.file,
        id_expediente: expediente_id,
        id_documento: effective_id_documento,
        activity_id,
        doc_name,
      });

      if (!uploadResponse.status) {
        mostrarNotificacion('error', uploadResponse.message ?? `No se pudo subir ${archivo_carga.file.name}.`);
        return false;
      }

      const payload: ExpedienteDigital = {
        id_expediente: expediente_id,
        activity_id: activity_id ?? null,
        id_documento: effective_id_documento,
        id_usuario: null,
        nombre_archivo: String(uploadResponse.detail ?? ''),
        nombre_archivo_original: archivo_carga.file.name,
        extension: getExtension(archivo_carga.file.name),
        version_archivo: 0,
        fecha_alta: null,
        fecha_inicio_vigencia: documento_carga?.configuracion.vigencia_dias !== null && documento_carga?.configuracion.vigencia_dias !== undefined
          ? (carga_multiple_documento ? archivo_carga.fecha_inicio_vigencia : data.fecha_inicio_vigencia_individual) || null
          : null,
        estado_documental: 'En validacion',
        carga_multiple: carga_multiple_documento,
        comentarios: data.comentarios,
        is_active: true,
      };

      const saveResponse = await saveExpedienteDigitalMutation.mutateAsync(payload);

      if (!saveResponse.status) {
        mostrarNotificacion('error', saveResponse.message ?? `No se pudo guardar ${archivo_carga.file.name}.`);
        return false;
      }
    }

    await refetchTodosLosArchivos();
    onDocumentUploaded?.();
    return true;
  };

  const handleDownloadFile = async (file: ExpedienteDigital) => {
    if (!file.id_archivo) return;

    try {
      const response = await expedienteDigitalService.downloadFile(file.id_archivo);
      downloadBlob(
        response.blob,
        response.file_name ?? file.nombre_archivo_original ?? 'archivo',
      );
    } catch (error) {
      console.error('Error al descargar archivo:', error);
      mostrarNotificacion('error', 'El archivo no existe o no pudo ser descargado.');
    }
  };

  const handleViewFile = async (file: ExpedienteDigital) => {
    if (!file.id_archivo) return;

    const extension = file.nombre_archivo_original?.split('.').pop()?.toLowerCase();

    if (extension !== 'pdf' && extension !== 'xml') {
      mostrarNotificacion('warn', 'Visor no disponible.');
      return;
    }

    try {
      const response = await expedienteDigitalService.downloadFile(file.id_archivo);
      openBlob(response.blob, extension);
    } catch (error) {
      console.error('Error al visualizar archivo:', error);
      mostrarNotificacion('error', 'El archivo no existe o no pudo ser visualizado.');
    }
  };

  const renderResponsiveCell = (
    value: React.ReactNode,
    titulo: string,
  ) => <div data-titulo={titulo}>{value ?? ''}</div>;

  const documentoBodyTemplate = (rowData: ChecklistRow) =>
    renderResponsiveCell(`${rowData.documento_descripcion}${rowData.configuracion.obligatorio ? ' *' : ''}`, 'Documento: ');

  const archivoBodyTemplate = (rowData: ChecklistRow) =>
    renderResponsiveCell(rowData.nombre_archivo_original || '-', 'Archivo: ');

  const estadoBodyTemplate = (rowData: ChecklistRow) =>
    renderResponsiveCell(
      rowData.tiene_archivo ? rowData.estado_documental || 'En validacion' : 'Pendiente',
      'Estado archivo: ',
    );

  const fechaBodyTemplate = (rowData: ChecklistRow) =>
    renderResponsiveCell(formatFecha(rowData.fecha_alta) || '-', 'Fecha Digitalización: ');

  const vigenciaBodyTemplate = (rowData: ChecklistRow) =>
    renderResponsiveCell(
      rowData.tiene_archivo
        ? calcularEstadoVigencia(rowData.fecha_inicio_vigencia, rowData.configuracion.vigencia_dias)
        : '-',
      'Estado vigencia: ',
    );

  const inicioVigenciaBodyTemplate = (rowData: ChecklistRow) =>
    renderResponsiveCell(rowData.configuracion.vigencia_dias !== null && rowData.configuracion.vigencia_dias !== undefined ? formatFecha(rowData.fecha_inicio_vigencia) || '-' : '-', 'Inicio vigencia: ');

  const comentariosBodyTemplate = (rowData: ExpedienteDigital) =>
    renderResponsiveCell(rowData.comentarios, 'Comentarios: ');

  const actionBodyTemplate = (rowData: ChecklistRow) => (
    <div className="flex gap-2 justify-content-center">
      {!read_only && (
        <Button
          type="button"
          icon="pi pi-upload"
          rounded
          text
          tooltip={rowData.tiene_archivo ? 'Cargar nueva version' : 'Cargar'}
          tooltipOptions={{ position: 'top' }}
          onClick={() => setDocumentoCarga(rowData)}
        />
      )}
      {rowData.configuracion.descargable && rowData.tiene_archivo && <Button
        type="button"
        icon="pi pi-download"
        rounded
        outlined
        severity="info"
        tooltip="Descargar"
        tooltipOptions={{ position: 'top' }}
        onClick={() => handleDownloadFile(rowData)}
      />}
      {rowData.configuracion.descargable && rowData.tiene_archivo && <Button
        type="button"
        icon="pi pi-eye"
        rounded
        outlined
        severity="secondary"
        tooltip="Ver"
        tooltipOptions={{ position: 'top' }}
        onClick={() => handleViewFile(rowData)}
      />}
      {show_validation_action && rowData.tiene_archivo && <Button
        type="button"
        icon="pi pi-check-circle"
        rounded
        text
        className="expediente-validar-button"
        aria-label="Validar documento"
        tooltip="Validar documento"
        tooltipOptions={{ position: 'top' }}
        style={{ color: '#000000' }}
        onClick={() => setDocumentoValidacion(rowData)}
      />}
    </div>
  );

  if (!expediente_id || expediente_id <= 0) {
    return (
      <>
        <div className="mt-2 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
          El expediente digital se habilitará cuando exista un expediente válido.
        </div>
      </>
    );
  }

  return (
    <>
      <Toast ref={toast} />
      {documento_validacion && (
        <ValidarDocumentoDialog
          visible
          tipo_credito={documento_validacion.configuracion.tipo_credito}
          documento_descripcion={documento_validacion.documento_descripcion}
          carga_multiple={documento_validacion.carga_multiple ?? carga_multiple}
          is_saving={updateEstadoDocumentoMutation.isPending}
          onHide={() => setDocumentoValidacion(null)}
          onSubmit={handleValidarDocumento}
        />
      )}

      {!read_only && documento_carga && (
        <CargarDocumentoDialog
          visible
          tipo_credito={documento_carga.configuracion.tipo_credito}
          documento_descripcion={documento_carga_descripcion}
          carga_multiple={documento_carga.carga_multiple ?? carga_multiple}
          peso_maximo_mb={documento_carga.configuracion.peso_maximo_mb}
          extensiones_permitidas={getExtensionesPermitidas(documento_carga.configuracion.extensiones_permitidas)}
          vigencia_dias={documento_carga.configuracion.vigencia_dias}
          texto_ayuda={documento_carga.configuracion.requiere_mensaje_ayuda ? documento_carga.configuracion.texto_mensaje_ayuda : null}
          is_saving={is_saving}
          onHide={() => setDocumentoCarga(null)}
          onSubmit={handleSubmit}
        />
      )}

      <Card className="w-full shadow-md">
        {!isLoadingDocumentos && checklist_no_disponible ? (
          <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            {checklist_mensaje}
          </div>
        ) : (
          <DataTable
          value={checklist}
          dataKey="checklist_key"
          loading={isLoadingArchivos || isLoadingArchivosGenerales || isLoadingDocumentos}
          paginator
          rows={5}
          className="text-sm datatable-presto"
          rowsPerPageOptions={[5, 10, 20]}
          emptyMessage="Ningún dato disponible en esta tabla"
          responsiveLayout="scroll"
          size="small"
        >
          <Column
            header="Checklist"
            body={(rowData: ChecklistRow) => rowData.checklist_numero}
            headerStyle={{ width: '5rem' }}
            bodyStyle={{ textAlign: 'center' }}
          />
          <Column
            field="documento_descripcion"
            header="Documento"
            body={documentoBodyTemplate}
            sortable
          />
          <Column
            field="nombre_archivo_original"
            header="Archivo"
            body={archivoBodyTemplate}
            sortable
          />
          <Column
            field="estado_documental"
            header="Estado archivo"
            body={estadoBodyTemplate}
            sortable
          />
          <Column header="Estado vigencia" body={vigenciaBodyTemplate} />
          <Column
            field="fecha_alta"
            header="Fecha Digitalización"
            body={fechaBodyTemplate}
            sortable
          />
          <Column
            field="fecha_inicio_vigencia"
            header="Inicio vigencia"
            body={inicioVigenciaBodyTemplate}
          />
          <Column
            field="comentarios"
            header="Comentarios"
            body={comentariosBodyTemplate}
          />
          <Column
            header="Acciones"
            body={actionBodyTemplate}
            exportable={false}
            style={{ minWidth: '8rem' }}
          />
          </DataTable>
        )}
      </Card>

    </>
  );
}
