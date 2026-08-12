import { useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';

type ArchivoCarga = {
  key: string;
  file: File;
  fecha_inicio_vigencia: string;
};

export type CargaDocumentoSubmitData = {
  archivos: ArchivoCarga[];
  comentarios: string;
  fecha_inicio_vigencia_individual: string;
};

type CargarDocumentoDialogProps = {
  visible: boolean;
  tipo_credito: string;
  documento_descripcion: string;
  carga_multiple: boolean;
  peso_maximo_mb: number;
  extensiones_permitidas: string[];
  vigencia_dias?: number | null;
  texto_ayuda?: string | null;
  is_saving: boolean;
  onHide: () => void;
  onSubmit: (data: CargaDocumentoSubmitData) => Promise<boolean>;
};

const MAX_COMENTARIOS = 500;

function parseInputDate(value?: string | null): Date | null {
  if (!value) return null;

  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

function formatInputDate(value?: Date | null): string {
  if (!value) return '';

  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function CargarDocumentoDialog({
  visible,
  tipo_credito,
  documento_descripcion,
  carga_multiple,
  peso_maximo_mb,
  extensiones_permitidas,
  vigencia_dias,
  texto_ayuda,
  is_saving,
  onHide,
  onSubmit,
}: CargarDocumentoDialogProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toast = useRef<Toast>(null);
  const [comentarios, setComentarios] = useState('');
  const [fecha_inicio_vigencia_individual, setFechaInicioVigenciaIndividual] = useState('');
  const [archivos_carga, setArchivosCarga] = useState<ArchivoCarga[]>([]);

  const mostrarValidacion = (detail: string) => {
    toast.current?.show({
      severity: 'warn',
      summary: 'Validación',
      detail,
      life: 4000,
    });
  };

  const limpiarFormulario = () => {
    setComentarios('');
    setFechaInicioVigenciaIndividual('');
    setArchivosCarga([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const cerrarDialog = () => {
    limpiarFormulario();
    onHide();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected_files = Array.from(event.target.files ?? []);
    const extensiones_normalizadas = extensiones_permitidas.map((extension) => {
      return extension.startsWith('.') ? extension.toLowerCase() : `.${extension.toLowerCase()}`;
    });
    const archivos_invalidos = selected_files.filter((file) => {
      const extension = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
      const excede_peso = peso_maximo_mb > 0 && file.size > peso_maximo_mb * 1024 * 1024;
      const extension_invalida = extensiones_normalizadas.length > 0 && !extensiones_normalizadas.includes(extension);
      return excede_peso || extension_invalida;
    });

    if (archivos_invalidos.length > 0) {
      mostrarValidacion(`Revise formato y peso máximo (${peso_maximo_mb} MB): ${archivos_invalidos.map((file) => file.name).join(', ')}`);
      event.target.value = '';
      return;
    }

    setArchivosCarga((current) => {
      const current_keys = new Set(current.map((item) => item.key));
      const nuevos = selected_files
        .map((file) => ({
          key: `${file.name}-${file.size}-${file.lastModified}`,
          file,
          fecha_inicio_vigencia: '',
        }))
        .filter((item) => !current_keys.has(item.key));

      if (!carga_multiple) {
        const archivo_unico = nuevos.at(0);
        return archivo_unico
          ? [{ ...archivo_unico, fecha_inicio_vigencia: fecha_inicio_vigencia_individual }]
          : current;
      }

      return [...current, ...nuevos];
    });

    event.target.value = '';
  };

  const handleFechaInicioVigenciaChange = (key: string, value: string) => {
    setArchivosCarga((current) =>
      current.map((item) =>
        item.key === key ? { ...item, fecha_inicio_vigencia: value } : item,
      ),
    );
  };

  const handleRemoveArchivo = (key: string) => {
    setArchivosCarga((current) => current.filter((item) => item.key !== key));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (archivos_carga.length === 0) {
      mostrarValidacion('Seleccione al menos un archivo.');
      return;
    }

    if (vigencia_dias !== null && vigencia_dias !== undefined && !carga_multiple && !fecha_inicio_vigencia_individual) {
      mostrarValidacion('Seleccione la fecha inicio vigencia.');
      return;
    }

    if (
      vigencia_dias !== null
      && vigencia_dias !== undefined
      && carga_multiple
      && archivos_carga.some((item) => !item.fecha_inicio_vigencia)
    ) {
      mostrarValidacion('Seleccione la fecha inicio vigencia de cada archivo.');
      return;
    }

    const completed = await onSubmit({
      archivos: archivos_carga,
      comentarios: comentarios.trim(),
      fecha_inicio_vigencia_individual,
    });

    if (completed) {
      cerrarDialog();
    }
  };

  return (
    <>
      <Toast ref={toast} />
      <Dialog
      header="Cargar documento"
      visible={visible}
      modal
      style={{ width: 'min(80rem, 96vw)' }}
      onHide={cerrarDialog}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-4 mb-4 text-gray-700">
          <span><strong>Tipo de crédito</strong>&nbsp;&nbsp;{tipo_credito || '-'}</span>
          <span><strong>Documento:</strong>&nbsp;&nbsp;{documento_descripcion}</span>
          <span><strong>Carga múltiple</strong>&nbsp;&nbsp;{carga_multiple ? 'Sí' : 'No'}</span>
          <span><strong>Peso máximo:</strong>&nbsp;&nbsp;{peso_maximo_mb} MB</span>
          <span><strong>Extensiones:</strong>&nbsp;&nbsp;{extensiones_permitidas.join(', ') || 'Sin restricción'}</span>
        </div>
        {texto_ayuda && <div className="rounded border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-800">{texto_ayuda}</div>}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-800">
                Nombre del documento
              </label>
              <InputText
                readOnly
                value={documento_descripcion}
                className="form-input-presto w-full"
              />
            </div>

            {!carga_multiple && vigencia_dias !== null && vigencia_dias !== undefined && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-800">
                  Fecha inicio vigencia *
                </label>
                <Calendar
                  value={parseInputDate(fecha_inicio_vigencia_individual)}
                  onChange={(event) =>
                    setFechaInicioVigenciaIndividual(
                      formatInputDate(event.value as Date | null),
                    )
                  }
                  dateFormat="dd/mm/yy"
                  showIcon
                  placeholder="Seleccione fecha"
                  className="w-full"
                  inputClassName="form-input-presto w-full"
                  required
                />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept={extensiones_permitidas.join(',')}
              multiple={carga_multiple}
              hidden
              onChange={handleFileChange}
            />

            {carga_multiple ? (
              <div className="overflow-x-auto rounded border border-gray-300">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      {vigencia_dias !== null && vigencia_dias !== undefined && <th className="border-b border-r border-gray-300 p-3">Fecha inicio vigencia *</th>}
                      <th className="border-b border-r border-gray-300 p-3">Archivo</th>
                      <th className="border-b border-gray-300 p-3">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {archivos_carga.length === 0 ? (
                      <tr>
                        <td colSpan={vigencia_dias !== null && vigencia_dias !== undefined ? 3 : 2} className="p-4 text-center text-gray-500">
                          No hay archivos agregados
                        </td>
                      </tr>
                    ) : archivos_carga.map((item) => (
                      <tr key={item.key}>
                        {vigencia_dias !== null && vigencia_dias !== undefined && <td className="border-r border-gray-300 p-2">
                          <Calendar
                            value={parseInputDate(item.fecha_inicio_vigencia)}
                            onChange={(event) =>
                              handleFechaInicioVigenciaChange(
                                item.key,
                                formatInputDate(event.value as Date | null),
                              )
                            }
                            dateFormat="dd/mm/yy"
                            showIcon
                            placeholder="Seleccione fecha"
                            className="w-full"
                            inputClassName="form-input-presto w-full"
                            required
                          />
                        </td>}
                        <td className="border-r border-gray-300 p-2 break-all">
                          {item.file.name}
                        </td>
                        <td className="p-2 text-center">
                          <Button
                            type="button"
                            icon="pi pi-trash"
                            text
                            severity="danger"
                            tooltip="Eliminar archivo"
                            onClick={() => handleRemoveArchivo(item.key)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded border border-gray-300 p-4 text-sm text-gray-700">
                <strong>Archivo:</strong>{' '}
                {archivos_carga[0]?.file.name ?? 'Ningún archivo seleccionado'}
              </div>
            )}

            {carga_multiple && (
              <div className="flex justify-content-end">
                <Button
                  type="button"
                  label="Agregar otro archivo"
                  icon="pi pi-plus"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={is_saving}
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <label className="text-sm font-semibold text-gray-800">Comentarios:</label>
          <InputTextarea
            value={comentarios}
            onChange={(event) => setComentarios(event.target.value)}
            rows={5}
            maxLength={MAX_COMENTARIOS}
            autoResize
            className="form-textarea-presto w-full"
          />
          <small className={comentarios.length > MAX_COMENTARIOS - 20 ? 'text-red-500' : 'text-gray-500'}>
            Máximo: {comentarios.length}/{MAX_COMENTARIOS} caracteres
          </small>
        </div>

        <div
          className="w-full flex flex-wrap gap-3 mt-5 pt-4 border-top-1 border-gray-200"
          style={{ justifyContent: 'flex-end' }}
        >
          <Button
            label="Cancelar"
            type="button"
            rounded
            onClick={cerrarDialog}
            disabled={is_saving}
          />
          {!carga_multiple && (
            <Button
              label="Subir documento"
              icon="pi pi-upload"
              type="button"
              rounded
              onClick={() => fileInputRef.current?.click()}
              disabled={is_saving}
            />
          )}
          <Button
            label={is_saving ? 'Cargando...' : 'Cargar documento'}
            type="submit"
            rounded
            disabled={is_saving || archivos_carga.length === 0}
          />
        </div>
      </form>
      </Dialog>
    </>
  );
}
