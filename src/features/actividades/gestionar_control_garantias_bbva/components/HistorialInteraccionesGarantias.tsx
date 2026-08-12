import { useHistorialInteraccionesGarantias } from "../hooks/useHistorialInteraccionesGarantias";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";


interface Props {
  id_expediente?: number;
}


export default function HistorialInteraccionesGarantias({
  id_expediente,
}: Props) {

  const {
    data = [],
    isLoading,
  } = useHistorialInteraccionesGarantias(
    id_expediente
  );


  const formatFecha = (value?: string) => {

    if (!value) return "";

    return new Date(value).toLocaleString(
      "es-PE",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }
    );
  };


  return (
    <div className="mt-6">

      <h3 className="font-semibold text-base mb-3">
        Historial de Interacciones Garantías
      </h3>


      <DataTable
        value={data}
        paginator
        rows={5}
        loading={isLoading}
        emptyMessage="No existen interacciones registradas."
        size="small"
        className="text-sm"
      >

        <Column
          field="nro_iteracion"
          header="Nro. Iteración"
        />


        <Column
          field="fecha"
          header="Fecha"
          body={(row) =>
            formatFecha(row.fecha)
          }
        />


        <Column
          field="actividad"
          header="Actividad"
        />


        <Column
          field="usuario_ejecutor"
          header="Usuario Ejecutor"
        />


        <Column
          field="decision_tomada"
          header="Decisión tomada"
        />


        <Column
          field="motivo_devolucion"
          header="Motivo de Devolución"
        />


        <Column
          field="observaciones"
          header="Observaciones"
        />

      </DataTable>

    </div>
  );
}