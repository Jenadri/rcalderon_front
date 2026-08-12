import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";

import type { HistorialBitacoraItem } from "../models/bitacoraHistorial";
import { useHistorialBitacora } from "../hooks/useHistorialBitacora";

type Props = {
  idExpediente: number;
  actividades: string[] | string;
  titulo: string;
};

/**
 * Tabla de historial de bitacora propia de BBV-104. Conserva el comportamiento
 * visible del componente equivalente de BBV-57, pero consume el hook y el
 * service propios de Cumplimiento.
 */
export default function HistorialBitacoraComponent({ idExpediente, actividades, titulo }: Props) {
  const actividadesArray = Array.isArray(actividades) ? actividades : [actividades];
  const { data, isLoading } = useHistorialBitacora(idExpediente, actividadesArray);

  const registros = data?.status ? data.detail ?? [] : [];

  const nroEscalamientoPorId = new Map<number, number>();
  [...registros]
    .sort((a, b) => new Date(a.created_date).getTime() - new Date(b.created_date).getTime())
    .forEach((registro, index) => nroEscalamientoPorId.set(registro.id, index + 1));

  return (
    <div className="mt-4">
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-700 mb-2">
        <i className="pi pi-history" /> {titulo}
      </h3>

      <DataTable
        value={registros}
        loading={isLoading}
        emptyMessage={`No existen registros de ${titulo}.`}
        size="small"
        stripedRows
        paginator
        rows={5}
      >
        <Column
          header="Nro. Escalamiento"
          body={(row: HistorialBitacoraItem) => nroEscalamientoPorId.get(row.id) ?? "-"}
        />
        <Column
          field="created_date"
          header="Fecha"
          body={(row: HistorialBitacoraItem) =>
            row.created_date ? new Date(row.created_date).toLocaleString() : "-"
          }
        />
        <Column field="actividad" header="Actividad" />
        <Column field="usuario_ejecutor" header="Usuario Ejecutor" />
        <Column field="decision" header="Decisión Tomada" />
        <Column field="motivo_devolucion" header="Motivo de Devolución" />
        <Column field="observaciones" header="Observaciones" />
      </DataTable>
    </div>
  );
}
