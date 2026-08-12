import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import type { TradicionConocida } from '../models/TradicionesConocidasDTO';

interface ConfirmarCambioEstadoDialogProps {
  visible: boolean;
  tradicion: TradicionConocida | null;
  accion: 'inhabilitar' | 'habilitar';
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmarCambioEstadoDialog({
  visible,
  tradicion,
  accion,
  onCancel,
  onConfirm,
}: ConfirmarCambioEstadoDialogProps) {
  const esInhabilitar = accion === 'inhabilitar';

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
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100">
          <i className="pi pi-exclamation-triangle text-2xl text-orange-500" />
        </div>

        <h3 className="text-lg font-bold text-gray-900">
          {esInhabilitar ? 'Confirmar Inhabilitación' : 'Confirmar Habilitación'}
        </h3>

        {tradicion && (
          <p className="text-sm text-gray-600">
            ¿Estás seguro de {esInhabilitar ? 'inhabilitar' : 'habilitar nuevamente'} la tradición
            &quot;{tradicion.constructora} - {tradicion.proyecto}&quot;?
            {esInhabilitar && (
              <> Dejará de generar match automático en Cargue Documentos Constructora.</>
            )}
          </p>
        )}

        <div className="flex justify-center gap-3 mt-2">
          <Button label="Cancelar" className="btn-modal-cancelar" onClick={onCancel} />
          <Button label="Confirmar" className="btn-modal-confirmar" onClick={onConfirm} />
        </div>
      </div>
    </Dialog>
  );
}
