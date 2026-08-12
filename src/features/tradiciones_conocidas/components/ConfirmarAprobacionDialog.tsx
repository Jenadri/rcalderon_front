import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';

interface ConfirmarAprobacionDialogProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmarAprobacionDialog({
  visible,
  onCancel,
  onConfirm,
}: ConfirmarAprobacionDialogProps) {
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
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <i className="pi pi-check text-2xl text-green-600" />
        </div>

        <h3 className="text-lg font-bold text-gray-900">Confirmar Aprobación</h3>

        <p className="text-sm text-gray-600">
          ¿Está seguro de aprobar esta solicitud? La combinación constructora-proyecto se
          incorporará de inmediato a la matriz oficial.
        </p>

        <div className="flex justify-center gap-3 mt-2">
          <Button label="Cancelar" className="btn-modal-cancelar" onClick={onCancel} />
          <Button label="Aprobar" className="btn-modal-confirmar-success" onClick={onConfirm} />
        </div>
      </div>
    </Dialog>
  );
}
