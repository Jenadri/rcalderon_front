
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";

import type { ConsultaFavorabilidadHistorialItem } from "../models/gestionAvaluos";
import { useConsultaFavorabilidadHistorial } from "../hooks/useConsultaFavorabilidadHistorial";

type Props = {
  idExpediente: number;
};

export default function HistorialConsultaFavorabilidadComponent({ idExpediente }: Props) {
  const { data, isLoading } = useConsultaFavorabilidadHistorial(idExpediente);

  const registros = data?.status ? data.detail ?? [] : [];

  return (
    <div className="mt-4">
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-700 mb-2">
        <i className="pi pi-history" /> Historial de Consultas de Favorabilidad
      </h3>

      <DataTable
        value={registros}
        loading={isLoading}
        emptyMessage="No existen consultas de favorabilidad registradas."
        size="small"
        stripedRows
        paginator
        rows={5}
      >
        <Column
          field="created_date"
          header="Fecha"
          body={(row: ConsultaFavorabilidadHistorialItem) =>
            row.created_date ? new Date(row.created_date).toLocaleString() : "-"
          }
        />
        <Column field="actividad" header="Actividad" />
        <Column field="usuario_ejecutor" header="Usuario Ejecutor" />
        <Column field="concepto_riesgos" header="Concepto de Riesgos" />
        <Column
          field="tipologia_descripcion"
          header="Tipología"
          body={(row: ConsultaFavorabilidadHistorialItem) => row.tipologia_descripcion ?? "-"}
        />
        <Column
          field="casuistica_descripcion"
          header="Casuística"
          body={(row: ConsultaFavorabilidadHistorialItem) => row.casuistica_descripcion ?? "-"}
        />
        <Column field="observaciones_riesgo" header="Observaciones de Riesgo" />
      </DataTable>
    </div>
  );
}


