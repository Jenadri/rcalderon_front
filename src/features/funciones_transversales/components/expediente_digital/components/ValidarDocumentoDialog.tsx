import { useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';

type ValidarDocumentoDialogProps = {
  visible: boolean;
  tipo_credito: string;
  documento_descripcion: string;
  carga_multiple: boolean;
  is_saving: boolean;
  onHide: () => void;
  onSubmit: (data: ValidacionDocumentoSubmitData) => Promise<boolean>;
};

export type ValidacionDocumentoSubmitData = {
  estado_documental: string;
  comentarios: string;
};

type ResultadoValidacionOption = {
  label: string;
  value: string;
};

const MAX_COMENTARIOS = 500;
const RESULTADOS_VALIDACION: ResultadoValidacionOption[] = [
  { label: 'Aprobado', value: 'Aprobado' },
  { label: 'Rechazado', value: 'Rechazado' },
  { label: 'Solicitar Subsanación', value: 'Subsanación' },
];

export function ValidarDocumentoDialog({
  visible,
  tipo_credito,
  documento_descripcion,
  carga_multiple,
  is_saving,
  onHide,
  onSubmit,
}: ValidarDocumentoDialogProps) {
  const [resultado_validacion, setResultadoValidacion] = useState<string | null>(null);
  const [comentarios_validacion, setComentariosValidacion] = useState('');
  const [error_validacion, setErrorValidacion] = useState('');
  const requiere_comentario = resultado_validacion === 'Rechazado' || resultado_validacion === 'Subsanación';
  const puede_guardar = Boolean(resultado_validacion) && (!requiere_comentario || Boolean(comentarios_validacion.trim()));

  const cerrarDialog = () => {
    setResultadoValidacion(null);
    setComentariosValidacion('');
    setErrorValidacion('');
    onHide();
  };

  const guardarValidacion = async () => {
    if (!resultado_validacion) {
      setErrorValidacion('Seleccione un resultado de validación.');
      return;
    }

    if (requiere_comentario && !comentarios_validacion.trim()) {
      setErrorValidacion('Los comentarios son obligatorios para rechazar o solicitar subsanación.');
      return;
    }

    setErrorValidacion('');

    const guardado = await onSubmit({
      estado_documental: resultado_validacion,
      comentarios: comentarios_validacion,
    });
    
    if (guardado) {
      cerrarDialog();
    }
  };

  return (
    <Dialog header="Validar documento" visible={visible} modal style={{ width: 'min(42rem, 94vw)' }} onHide={cerrarDialog}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700">
          <span><strong>Tipo de crédito</strong>&nbsp;&nbsp;{tipo_credito}</span>
          <span><strong>Documento:</strong>&nbsp;&nbsp;{documento_descripcion}</span>
          <span><strong>Carga múltiple</strong>&nbsp;&nbsp;{carga_multiple ? 'Sí' : 'No'}</span>
        </div>

        <div className="grid gap-2 md:grid-cols-[10rem_1fr] md:items-center">
          <label htmlFor="resultado-validacion" className="text-sm font-semibold text-gray-800">Resultado de validación</label>
          <Dropdown
            inputId="resultado-validacion"
            value={resultado_validacion}
            options={RESULTADOS_VALIDACION}
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccione"
            onChange={(event) => {
              setResultadoValidacion(event.value as string);
              setErrorValidacion('');
            }}
            className="form-dropdown-presto w-full"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="comentarios-validacion" className="text-sm font-semibold text-gray-800">Comentarios:</label>
          <InputTextarea
            id="comentarios-validacion"
            value={comentarios_validacion}
            onChange={(event) => {
              setComentariosValidacion(event.target.value);
              setErrorValidacion('');
            }}
            rows={4}
            maxLength={MAX_COMENTARIOS}
            className="form-textarea-presto w-full"
          />
          {error_validacion && <small className="p-error">{error_validacion}</small>}
        </div>

        <div className="flex w-full flex-wrap gap-3 border-top-1 border-gray-200 pt-4" style={{ justifyContent: 'flex-end' }}>
          <Button type="button" label="Cancelar" rounded disabled={is_saving} onClick={cerrarDialog} />
          <Button type="button" label="Guardar" rounded loading={is_saving} disabled={is_saving || !puede_guardar} onClick={guardarValidacion} />
        </div>
      </div>
    </Dialog>
  );
}
