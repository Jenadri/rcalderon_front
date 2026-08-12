
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import type { CatalogoOption } from '@/features/actividades/carga_operacion_banco/models/catalogo';
import type { ReservarCoberturaBeneficiario } from '../models/beneficiario';

type Props = {
  beneficiarios: ReservarCoberturaBeneficiario[];
  tipoIdentificacionOptions: CatalogoOption[];
  canEdit: boolean;
  onAdd: () => void;
  onEdit: (row: ReservarCoberturaBeneficiario) => void;
  onRemove: (row: ReservarCoberturaBeneficiario) => void;
};

export default function BeneficiariosTable({
  beneficiarios,
  tipoIdentificacionOptions,
  canEdit,
  onAdd,
  onEdit,
  onRemove,
}: Props) {
  const tipoIdentificacionLabel = (id: number | null) =>
    tipoIdentificacionOptions.find((option) => option.id === id)?.description ?? '';

  const actionBodyTemplate = (rowData: ReservarCoberturaBeneficiario) => (
    <div className="flex justify-center gap-2">
      <Button
        type="button"
        icon="pi pi-pencil"
        severity="info"
        outlined
        size="small"
        tooltip="Editar"
        disabled={!canEdit}
        onClick={() => onEdit(rowData)}
      />
      <Button
        type="button"
        icon="pi pi-trash"
        severity="danger"
        outlined
        size="small"
        tooltip="Eliminar"
        disabled={!canEdit}
        onClick={() => onRemove(rowData)}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[#1973b8]">
          Datos Beneficiario
        </h3>
        <Button
          type="button"
          label="Adicionar Beneficiario"
          icon="pi pi-plus"
          size="small"
          disabled={!canEdit}
          onClick={onAdd}
        />
      </div>

      <DataTable
        value={beneficiarios}
        paginator={beneficiarios.length > 10}
        rows={10}
        size="small"
        stripedRows
        responsiveLayout="scroll"
        emptyMessage="No existen beneficiarios registrados."
        className="datatable-presto"
      >
        <Column
          header="Tipo de Identificación"
          body={(row: ReservarCoberturaBeneficiario) =>
            tipoIdentificacionLabel(row.id_tipo_identificacion)
          }
        />
        <Column field="identificacion" header="Identificación" />
        <Column field="nombre_completo" header="Nombre Completo" />
        <Column header="Acciones" body={actionBodyTemplate} style={{ width: '140px' }} />
      </DataTable>
    </div>
  );
}


