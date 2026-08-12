
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import type { ControlesRealizarVbRemodelaciones } from '../models/catalogo';
import type { RealizarVbRemodelacionesNovedad } from '../models/realizar_vb_remodelaciones';
import { formatCatalogo } from '../utils/realizarVbRemodelacionesUtils';

type Props = {
  novedades: RealizarVbRemodelacionesNovedad[];
  controles: ControlesRealizarVbRemodelaciones;
  canEdit: boolean;
  onAdd: () => void;
  onEdit: (row: RealizarVbRemodelacionesNovedad, rowIndex: number) => void;
  onRemove: (row: RealizarVbRemodelacionesNovedad, rowIndex: number) => void;
};

export default function NovedadesRemodelacionesTable({
  novedades,
  controles,
  canEdit,
  onAdd,
  onEdit,
  onRemove,
}: Props) {
  const rows = (novedades ?? []).filter((novedad) => novedad.row_status !== false);

  const actionBodyTemplate = (
    rowData: RealizarVbRemodelacionesNovedad,
    options: { rowIndex: number },
  ) => (
    <div className="flex justify-center gap-2">
      <Button
        type="button"
        icon="pi pi-pencil"
        severity="info"
        outlined
        size="small"
        tooltip="Editar"
        disabled={!canEdit}
        onClick={() => onEdit(rowData, options.rowIndex)}
      />
      <Button
        type="button"
        icon="pi pi-trash"
        severity="danger"
        outlined
        size="small"
        tooltip="Eliminar"
        disabled={!canEdit}
        onClick={() => onRemove(rowData, options.rowIndex)}
      />
    </div>
  );

  return (
    <div className="mt-5 border-t border-slate-200 pt-4">
      <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[#1973b8]">
          Historial de Registro (Gestión Remodelaciones)
        </h3>
        <Button
          type="button"
          label="Agregar Novedad"
          icon="pi pi-plus"
          size="small"
          disabled={!canEdit}
          onClick={onAdd}
        />
      </div>

      <DataTable
        value={rows}
        paginator={rows.length > 5}
        rows={5}
        rowsPerPageOptions={[5, 10, 20]}
        size="small"
        stripedRows
        responsiveLayout="scroll"
        emptyMessage="Sin novedades registradas"
        className="datatable-presto"
      >
        <Column
          header="Tipología Remodelación"
          body={(row: RealizarVbRemodelacionesNovedad) =>
            formatCatalogo(controles.tipologia_remodelacion, row.tipologia_remodelacion)
          }
        />
        <Column
          header="Causística Remodelación"
          body={(row: RealizarVbRemodelacionesNovedad) =>
            formatCatalogo(controles.casuistica_remodelacion, row.casuistica_remodelacion)
          }
        />
        <Column field="observaciones" header="Observaciones" />
        <Column
          header="Acciones"
          body={actionBodyTemplate}
          style={{ width: '140px' }}
        />
      </DataTable>
    </div>
  );
}


