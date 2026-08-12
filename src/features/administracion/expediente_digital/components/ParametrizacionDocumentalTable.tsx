import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable, type DataTablePageEvent } from 'primereact/datatable';
import { Tag } from 'primereact/tag';

import type { ParametrizacionDocumentalItem } from '../models/parametrizacionDocumental';

interface Props {
  items: ParametrizacionDocumentalItem[];
  loading: boolean;
  first: number;
  rows: number;
  onPage: (event: DataTablePageEvent) => void;
  onEditar: (item: ParametrizacionDocumentalItem) => void;
}

const siNo = (value: boolean) => {
  return value ? 'Sí' : 'No';
};
const estaActivo = (value: ParametrizacionDocumentalItem['estado']) => {
  return value === 'Activo';
};

export function ParametrizacionDocumentalTable({
  items,
  loading,
  first,
  rows,
  onPage,
  onEditar,
}: Props) {
  return (
    <DataTable
      value={items}
      loading={loading}
      paginator
      first={first}
      rows={rows}
      rowsPerPageOptions={[5, 10, 20]}
      onPage={onPage}
      responsiveLayout="scroll"
      size="small"
      className="text-sm datatable-presto"
      emptyMessage="No se encontraron documentos parametrizados para los criterios seleccionados."
    >
      <Column
        field="tipoCreditoDescripcion"
        header="Tipo de crédito"
        sortable
        body={(item: ParametrizacionDocumentalItem) => {
          return item.tipoCreditoDescripcion || item.tipoCreditoCodigo;
        }}
      />
      <Column field="documento" header="Documento" sortable />
      <Column field="categoriaFuncional" header="Categoría funcional" sortable />
      <Column header="Obligatorio" body={(item) => {
        return siNo(item.obligatorio);
      }} />
      <Column header="Bloquea" body={(item) => {
        return siNo(item.bloqueante);
      }} />
      <Column header="Checklist" body={(item) => {
        return siNo(item.checklist);
      }} />
      <Column
        header="Estado"
        body={(item: ParametrizacionDocumentalItem) => {
          const activo = estaActivo(item.estado);
          return <Tag value={activo ? 'Activo' : 'Inactivo'} severity={activo ? 'success' : 'danger'} />;
        }}
      />
      <Column
        header="Acción"
        body={(item: ParametrizacionDocumentalItem) => {
          return (
            <Button
              type="button"
              label="Editar"
              icon="pi pi-pencil"
              link
              onClick={() => {
                return onEditar(item);
              }}
            />
          );
        }}
      />
    </DataTable>
  );
}
