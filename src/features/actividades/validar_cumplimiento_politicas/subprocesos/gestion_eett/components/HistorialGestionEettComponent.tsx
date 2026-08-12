
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";

import type { HistorialGestionEettItem } from "../models/gestionEett";
import { useHistorialGestionEett } from "../hooks/useHistorialGestionEett";

type Props = {
  idExpediente: number;
};

export default function HistorialGestionEettComponent({ idExpediente }: Props) {
  const { data, isLoading } = useHistorialGestionEett(idExpediente);

  const registros = data?.status ? data.detail ?? [] : [];

  return (
    <div className="mt-4">
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-700 mb-2">
        <i className="pi pi-history" /> Historial de Gestión EETT
      </h3>

      <DataTable
        value={registros}
        loading={isLoading}
        emptyMessage="No existen registros de Gestión EETT."
        size="small"
        stripedRows
        paginator
        rows={5}
      >
        <Column
          field="created_date"
          header="Fecha"
          body={(row: HistorialGestionEettItem) =>
            row.created_date ? new Date(row.created_date).toLocaleString() : "-"
          }
        />
        <Column field="actividad" header="Actividad" />
        <Column field="usuario_ejecutor" header="Usuario Ejecutor" />
        <Column field="concepto" header="Concepto" />
        <Column field="observaciones" header="Observaciones" />
      </DataTable>
    </div>
  );
}


