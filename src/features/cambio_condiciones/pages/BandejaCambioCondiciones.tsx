import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useCambioCondicionesDashboard } from "../hooks/useCambioCondicionesDashboard";
import type { CambioCondicionesDTO } from "../models/CambioCondicionesDTO";

export default function BandejaCambioCondiciones() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useCambioCondicionesDashboard();

  const casos = useMemo<CambioCondicionesDTO[]>(() => {
    if (!data?.status || !data.detail) return [];
    return data.detail;
  }, [data]);

  const formatFecha = (value?: string | null) => {
    if (!value) return "";

    const [year, month, day] = value.split("-");
    if (!year || !month || !day) return value;

    return `${day}/${month}/${year}`;
  };

  const renderResponsiveCell = (value: React.ReactNode, titulo: string) => {
    return <div data-titulo={titulo}>{value ?? ""}</div>;
  };

  const irADetalle = (id_expediente: number) => {
    navigate(`/home/cambio_condiciones/${id_expediente}`);
  };

  const folioNuevoBodyTemplate = (rowData: CambioCondicionesDTO) =>
    renderResponsiveCell(
      <button
        type="button"
        className="font-semibold text-blue-700 hover:underline"
        onClick={() => irADetalle(rowData.id_folio_nuevo)}
      >
        {rowData.id_folio_nuevo}
      </button>,
      "ID Folio Nuevo: "
    );

  const cedulaBodyTemplate = (rowData: CambioCondicionesDTO) =>
    renderResponsiveCell(rowData.cedula_titular, "Cédula Titular: ");

  const clienteBodyTemplate = (rowData: CambioCondicionesDTO) =>
    renderResponsiveCell(rowData.nombre_cliente, "Cliente: ");

  const matchBodyTemplate = (rowData: CambioCondicionesDTO) =>
    renderResponsiveCell(
      <button
        type="button"
        className="font-semibold text-blue-700 hover:underline"
        onClick={() => irADetalle(rowData.id_folio_nuevo)}
      >
        {rowData.id_folio_activo}
      </button>,
      "Match con Expediente: "
    );

  const estatusBodyTemplate = (rowData: CambioCondicionesDTO) =>
    renderResponsiveCell(
      <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
        {rowData.estatus}
      </span>,
      "Estatus: "
    );

  const fechaBodyTemplate = (rowData: CambioCondicionesDTO) =>
    renderResponsiveCell(
      formatFecha(rowData.fecha_ingreso),
      "Fecha Ingreso: "
    );

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">
        <i className="pi pi-trophy mr-2 text-blue-900" />
        Bandeja - Cambio de Condiciones
      </h2>
      <p className="text-sm text-gray-600 mb-6">
        Nuevos créditos aprobados que coinciden con un expediente activo.
      </p>

      {isError && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Ocurrió un error al cargar la bandeja de cambio de condiciones.
        </div>
      )}

      {casos.length > 0 && (
        <div className="mb-4 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm font-semibold text-yellow-800">
          <i className="pi pi-exclamation-triangle mr-2" />
          Match de Cédula Detectado
        </div>
      )}

      <div className="w-full overflow-x-auto rounded-md border border-gray-200">
        <DataTable
          value={casos}
          paginator
          rows={5}
          rowsPerPageOptions={[5, 10, 20]}
          className="text-sm"
          size="small"
          loading={isLoading}
          emptyMessage="No se encontraron casos de cambio de condiciones."
        >
          <Column
            field="id_folio_nuevo"
            header="ID Folio Nuevo"
            body={folioNuevoBodyTemplate}
          />
          <Column
            field="cedula_titular"
            header="Cédula Titular"
            body={cedulaBodyTemplate}
          />
          <Column
            field="nombre_cliente"
            header="Cliente"
            body={clienteBodyTemplate}
          />
          <Column
            field="id_folio_activo"
            header="Match con Expediente"
            body={matchBodyTemplate}
          />
          <Column
            field="estatus"
            header="Estatus"
            body={estatusBodyTemplate}
          />
          <Column
            field="fecha_ingreso"
            header="Fecha Ingreso"
            body={fechaBodyTemplate}
          />
        </DataTable>
      </div>
    </>
  );
}
