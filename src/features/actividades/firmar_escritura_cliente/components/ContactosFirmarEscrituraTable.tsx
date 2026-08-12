import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import type { ControlesFirmarEscrituraCliente } from '../models/catalogo';
import type { FirmarEscrituraClienteContacto } from '../models/firmar_escritura_cliente';
import { formatCatalogo, formatDateTime } from '../utils/firmarEscrituraClienteUtils';

type Props = {
  contactos: FirmarEscrituraClienteContacto[];
  controles: ControlesFirmarEscrituraCliente;
  canAdd: boolean;
  onAdd: () => void;
};

const formatSiNo = (value?: boolean | null) => {
  if (value === true) return 'Si';
  if (value === false) return 'No';
  return '';
};

export default function ContactosFirmarEscrituraTable({
  contactos,
  controles,
  canAdd,
  onAdd,
}: Props) {
  return (
    <div className="mt-6">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-base font-semibold">Contactos</h3>
        <Button
          label="Agregar Contacto"
          icon="pi pi-plus"
          size="small"
          onClick={onAdd}
          disabled={!canAdd}
        />
      </div>
      <DataTable
        value={contactos}
        paginator
        rows={5}
        rowsPerPageOptions={[5, 10, 20]}
        size="small"
        emptyMessage="Sin contactos registrados"
      >
        <Column field="numero_contacto" header="Nro." style={{ width: '80px' }} />
        <Column
          field="fecha_contacto"
          header="Fecha"
          body={(row: FirmarEscrituraClienteContacto) => formatDateTime(row.fecha_contacto)}
          style={{ width: '180px' }}
        />
        <Column
          field="resultado_contacto"
          header="Resultado"
          body={(row: FirmarEscrituraClienteContacto) =>
            formatCatalogo(controles.resultado_contacto, row.resultado_contacto)
          }
        />
        <Column
          field="detalle"
          header="Detalle"
          body={(row: FirmarEscrituraClienteContacto) =>
            formatCatalogo(controles.detalle_contacto, row.detalle)
          }
        />
        <Column field="area_contactada" header="Area" />
        <Column
          field="inmueble_definido"
          header="Inmueble Definido"
          body={(row: FirmarEscrituraClienteContacto) => formatSiNo(row.inmueble_definido)}
        />
        <Column field="observaciones" header="Observaciones" />
      </DataTable>
    </div>
  );
}
