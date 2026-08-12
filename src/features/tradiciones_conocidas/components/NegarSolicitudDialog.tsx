import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';

interface NegarSolicitudDialogProps {
  visible: boolean;
  motivo: string;
  onChangeMotivo: (motivo: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function NegarSolicitudDialog({
  visible,
  motivo,
  onChangeMotivo,
  onCancel,
  onConfirm,
}: NegarSolicitudDialogProps) {
  return (
    <Dialog
      visible={visible}
      onHide={onCancel}
      modal
      draggable={false}
      resizable={false}
      showHeader={false}
      style={{ width: '30rem' }}
    >
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
          <i className="pi pi-times text-2xl text-red-500" />
        </div>

        <h3 className="text-lg font-bold text-gray-900">Negar Solicitud</h3>

        <p className="text-sm text-gray-600">
          Indique el motivo de la negación. Este comentario quedará visible para el rol Consulta.
        </p>

        <InputTextarea
          value={motivo}
          onChange={(e) => onChangeMotivo(e.target.value)}
          rows={3}
          autoResize
          className="w-full form-textarea-presto"
          placeholder="Ej: Documentación incompleta, información de la firma no coincide, etc."
        />

        <div className="mt-2 flex w-full justify-center gap-3">
          <Button label="Cancelar" className="btn-modal-cancelar" onClick={onCancel} />
          <Button label="Confirmar Negación" className="btn-modal-confirmar-danger" onClick={onConfirm} />
        </div>
      </div>
    </Dialog>
  );
}
