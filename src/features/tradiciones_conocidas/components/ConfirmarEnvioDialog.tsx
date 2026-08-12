import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';

interface ConfirmarEnvioDialogProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmarEnvioDialog({
  visible,
  onCancel,
  onConfirm,
}: ConfirmarEnvioDialogProps) {
  return (
    <Dialog
      visible={visible}
      onHide={onCancel}
      modal
      draggable={false}
      resizable={false}
      showHeader={false}
      style={{ width: '28rem' }}
    >
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500">
          <i className="pi pi-info text-2xl text-white" />
        </div>

        <h3 className="text-lg font-bold text-gray-900">Confirmar Envío</h3>

        <p className="text-sm text-gray-600">
          ¿Está seguro de enviar esta solicitud de nueva tradición? Quedará en estado
          &quot;En aprobación&quot; hasta la revisión del Gerente COH.
        </p>

        <div className="flex justify-center gap-3 mt-2">
          <Button label="Cancelar" className="btn-modal-cancelar" onClick={onCancel} />
          <Button label="Confirmar" className="btn-modal-confirmar" onClick={onConfirm} />
        </div>
      </div>
    </Dialog>
  );
}
