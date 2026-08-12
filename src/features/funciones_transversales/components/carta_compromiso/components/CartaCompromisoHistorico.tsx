import { useState } from "react";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";

import type { CartaCompromiso, CartaCompromisoHistorico } from "../models/carta_compromiso";

type Props = {
  registros: CartaCompromisoHistorico[];
  onDescargar: (id_carta_compromiso: number, nombre_archivo?: string) => void;
  loading?: boolean;
};

export default function CartaCompromisoHistorico({
  registros,
  onDescargar,
  loading = false,
}: Props) {
  const [first, setFirst] = useState(0);


  const fechaBodyTemplate = (
    rowData: CartaCompromisoHistorico
  ) => {

    if (!rowData.fecha_hora) {
      return "-";
    }

    const fecha = new Date(rowData.fecha_hora);

    return fecha.toLocaleDateString("es-CO");
  };


  const horaBodyTemplate = (
    rowData: CartaCompromisoHistorico
  ) => {

    if (!rowData.fecha_hora) {
      return "-";
    }

    const fecha = new Date(rowData.fecha_hora);

    return fecha.toLocaleTimeString("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };


  const emitidaBodyTemplate = (
    rowData: CartaCompromisoHistorico
  ) => (

    <span
      className={
        rowData.carta_emitida
          ? "text-green-700 font-semibold"
          : "text-red-700 font-semibold"
      }
    >
      {rowData.carta_emitida ? "Sí" : "No"}
    </span>

  );


  const estadoBodyTemplate = (
    rowData: CartaCompromisoHistorico
  ) => (

    <span className="text-sm">
      {rowData.estado_proceso || "-"}
    </span>

  );


  const descargarBodyTemplate = (
    rowData: CartaCompromisoHistorico
  ) => {

    if (!rowData.carta_emitida) {
      return (
        <Button
          icon="pi pi-download"
          disabled
          text
          severity="secondary"
          tooltip="No existe carta emitida"
        />
      );
    }

    return (
      <Button
        icon="pi pi-download"
        text
        severity="info"
        tooltip="Descargar PDF"
        loading={loading}
        onClick={() =>
          onDescargar(rowData.id_carta_compromiso, rowData.ruta_pdf)
        }
      />
    );
  };


  return (
    <Card className="w-full shadow-md">

      <div className="flex items-center justify-between mb-3">

        <h3 className="font-semibold text-gray-800 text-base m-0">
          Histórico de Cartas de Compromiso
        </h3>


        <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-medium">
          {registros.length}{" "}
          {registros.length === 1
            ? "Registro"
            : "Registros"}
        </span>

      </div>


      <DataTable
        value={registros}
        className="text-sm"
        emptyMessage="No hay registros generados en el historial."
        size="small"
        paginator
        rows={5}
        first={first}
        onPage={(e) => setFirst(e.first)}
        rowsPerPageOptions={[5, 10, 20, 50]}
      >

        <Column
          header="Fecha"
          body={fechaBodyTemplate}
        />


        <Column
          header="Hora"
          body={horaBodyTemplate}
        />


        <Column
          field="usuario_o_proceso_ejecutor"
          header="Usuario / Proceso"
        />


        <Column
          header="Estado"
          body={estadoBodyTemplate}
        />


        <Column
          header="Carta Emitida"
          body={emitidaBodyTemplate}
        />


        <Column
          field="motivo_rechazo"
          header="Motivo Rechazo"
        />


        <Column
          header="Acción"
          body={descargarBodyTemplate}
        />

      </DataTable>

    </Card>
  );
}