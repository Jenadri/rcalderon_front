import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { MAX_ARCHIVOS_MULTIPLES } from '../constants';

export interface DocumentoResumenItem {
  nombre: string;
  cantidadCargados: number;
  esMultiple: boolean;
}

interface DocumentosResumen {
  constructora: string;
  proyecto: string;
  documentos: DocumentoResumenItem[];
}

interface DocumentosTradicionDialogProps {
  tradicion: DocumentosResumen | null;
  onHide: () => void;
}

export default function DocumentosTradicionDialog({
  tradicion,
  onHide,
}: DocumentosTradicionDialogProps) {
  return (
    <Dialog
      header="Documentos de la Tradición"
      visible={!!tradicion}
      style={{ width: '40vw' }}
      modal
      draggable={false}
      resizable={false}
      onHide={onHide}
    >
      {tradicion && (
        <>
          <p className="font-semibold text-gray-800 mb-4">
            {tradicion.constructora} — {tradicion.proyecto}
          </p>

          <div className="flex flex-col divide-y divide-gray-200 border border-gray-200 rounded-md">
            {tradicion.documentos.map((doc) => (
              <div key={doc.nombre} className="flex items-center justify-between px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-gray-800">
                  <i className="pi pi-file text-blue-500" />
                  {doc.nombre}
                </span>

                {doc.cantidadCargados > 0 ? (
                  <span className="flex items-center gap-1 text-sm font-semibold text-green-600">
                    <i className="pi pi-check-circle" />
                    {doc.esMultiple
                      ? `Cargado (${doc.cantidadCargados}/${MAX_ARCHIVOS_MULTIPLES})`
                      : 'Cargado'}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-sm font-semibold text-gray-400">
                    <i className="pi pi-exclamation-circle" />
                    Pendiente
                  </span>
                )}
              </div>
            ))}
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs text-gray-500">
            <i className="pi pi-info-circle mt-0.5" />
            Estos documentos son los que se relacionarán automáticamente al Expediente Digital
            cuando exista match, quedando pendientes de confirmación del analista de vivienda.
          </p>
        </>
      )}

      <div className="flex justify-end mt-6">
        <Button label="Cerrar" severity="secondary" outlined onClick={onHide} />
      </div>
    </Dialog>
  );
}
