import { Dialog } from 'primereact/dialog';

import type { ParametrizacionDocumentalItem } from '../models/parametrizacionDocumental';

interface Props {
  item: ParametrizacionDocumentalItem | null;
  visible: boolean;
  onHide: () => void;
}

export function EditarParametrizacionDocumentalDialog({
  item,
  visible,
  onHide,
}: Props) {
  return (
    <Dialog
      header="Edición de Documento Parametrizado"
      visible={visible}
      modal
      draggable={false}
      resizable={false}
      style={{ width: 'min(42rem, 92vw)' }}
      onHide={onHide}
    >
      {item && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <span className="block text-sm text-gray-500">Tipo de crédito</span>
            <strong>{item.tipoCreditoDescripcion || item.tipoCreditoCodigo}</strong>
          </div>
          <div>
            <span className="block text-sm text-gray-500">Documento</span>
            <strong>{item.documento}</strong>
          </div>
          <div className="md:col-span-2 rounded-md bg-blue-50 p-3 text-sm text-blue-800">
            La administración de esta configuración documental se encuentra fuera del alcance de esta consulta.
          </div>
        </div>
      )}
    </Dialog>
  );
}
