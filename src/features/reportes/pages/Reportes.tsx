import { useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
// import { DataTable } from 'primereact/datatable';
// import { Column } from 'primereact/column';

import { useReportes } from '../hooks/useReportes';
import { useReportFiltros } from '../hooks/useReportFiltros';
import { generarReporte } from '../api/reportesService';
// import { ReporteDTO } from '../models/reporte';
import ReportViewerPage from './ReportViewerPage';

export default function ReportesPage() {
  /* =========================================================================
     VISTA ANTERIOR (tabla de reportes: Nombre, Descripción, Acción)
     Comentada temporalmente para dar paso a la nueva pantalla de generación
     de reportes. No eliminar.

  const { data, isLoading, isError } = useReportes();
  const reportes = data?.detail ?? [];
  const [reporteSeleccionado, setReporteSeleccionado] = useState<ReporteDTO | null>(null);
  const [mostrarVisor, setMostrarVisor] = useState(false);

  const renderResponsiveCell = (value: React.ReactNode, titulo: string) => {
    return <div data-titulo={titulo}>{value ?? ''}</div>;
  };

  const nombreBodyTemplate = (rowData: ReporteDTO) =>
    renderResponsiveCell(rowData.nombre, 'Nombre: ');

  const descripcionBodyTemplate = (rowData: ReporteDTO) =>
    renderResponsiveCell(rowData.descripcion ?? '', 'Descripción: ');

  const accionBodyTemplate = (rowData: ReporteDTO) => {
    return (
      <div data-titulo="Acción: ">
        <button
          type="button"
          onClick={() => {
            setReporteSeleccionado(rowData);
            setMostrarVisor(true);
          }}
          className="flex items-center justify-center
                     bg-[#03298e] text-white
                     w-9 h-9 rounded-lg
                     hover:bg-[#1d46cc] transition-all"
          title="Ver reporte"
        >
          <i className="pi pi-eye text-sm"></i>
        </button>
      </div>
    );
  };

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Reportes</h2>

      <div className="w-full overflow-hidden rounded-md border border-gray-200">
        <DataTable
          value={reportes}
          paginator
          rows={5}
          rowsPerPageOptions={[5, 10, 20]}
          className="w-full"
          size="small"
          emptyMessage="No se encontraron reportes."
          responsiveLayout="scroll"
        >
          <Column field="nombre" header="Nombre" body={nombreBodyTemplate} />
          <Column field="descripcion" header="Descripción" body={descripcionBodyTemplate} />
          <Column
            header="Acción"
            body={accionBodyTemplate}
            style={{ width: '120px' }}
          />
        </DataTable>
      </div>

      <Dialog
        header={reporteSeleccionado?.nombre ?? 'Reporte'}
        visible={mostrarVisor}
        maximizable
        modal
        style={{ width: '95vw' }}
        contentStyle={{ height: 'calc(100vh - 150px)', padding: 0 }}
        onHide={() => setMostrarVisor(false)}
      >
        {reporteSeleccionado && (
          <ReportViewerPage report_path={reporteSeleccionado.report_path} />
        )}
      </Dialog>
    </>
  );
  ========================================================================= */

  // ===== Nueva vista: generación de reportes =====
  const toast = useRef<Toast>(null);

  const { data: reportesData } = useReportes();
  const reportes = reportesData?.detail ?? [];

  const tiposReporteOptions = useMemo(
    () => reportes.map((r) => ({ label: r.nombre, value: r.id_reporte })),
    [reportes],
  );

  const [tipoReporte, setTipoReporte] = useState<number | null>(null);
  const [filtroValores, setFiltroValores] = useState<Record<string, string>>({});
  const [isGenerando, setIsGenerando] = useState(false);
  const [visorConfig, setVisorConfig] = useState<{
    report_path: string;
    parameters: { name: string; values: string[] }[];
  } | null>(null);

  const { data: filtrosData, isFetching: isLoadingFiltros } = useReportFiltros(tipoReporte);
  const filtros = filtrosData?.detail ?? [];

  const handleTipoReporteChange = (value: number | null) => {
    setTipoReporte(value);
    setFiltroValores({});
  };

  const handleFiltroChange = (codigo_filtro: string, valor: string) => {
    setFiltroValores((prev) => ({ ...prev, [codigo_filtro]: valor }));
  };

  const handleGenerarReporte = async () => {
    if (!tipoReporte) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'Seleccione el tipo de reporte que desea extraer.',
        life: 3000,
      });
      return;
    }

    setIsGenerando(true);

    try {
      const response = await generarReporte({
        id_reporte: tipoReporte,
        filtros: filtros.map((filtro) => ({
          codigo_filtro: filtro.codigo_filtro,
          valor: filtroValores[filtro.codigo_filtro] ?? '',
        })),
      });

      const resuelto = response.detail;

      setVisorConfig({
        report_path: resuelto.report_path,
        parameters: resuelto.parametros.map((parametro) => ({
          name: parametro.parametro_sp.replace(/^p_/, ''),
          values: [parametro.valor ?? ''],
        })),
      });
    } catch (error) {
      const mensaje = axios.isAxiosError(error)
        ? (error.response?.data as { message?: string } | undefined)?.message
        : undefined;

      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: mensaje ?? 'No se pudo generar el reporte.',
        life: 4000,
      });
    } finally {
      setIsGenerando(false);
    }
  };

  return (
    <>
      <Toast ref={toast} />

      <h2 className="text-2xl font-bold text-gray-900 mb-1">Reportes</h2>
      <p className="text-sm text-gray-500 mb-6">
        Seleccione el tipo de reporte y el rango de fechas para la extracción de información.
      </p>

      <Card className="card-reportes w-full border border-gray-200 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-600">
              Tipo de Reporte
            </label>
            <Dropdown
              value={tipoReporte}
              options={tiposReporteOptions}
              optionLabel="label"
              optionValue="value"
              onChange={(e) => handleTipoReporteChange(e.value ?? null)}
              placeholder="Seleccione un reporte..."
              className="form-dropdown-presto w-full"
              emptyMessage="Sin reportes disponibles"
              filter={tiposReporteOptions.length > 22}
              showClear
            />
          </div>

          {/* Los filtros no se muestran hasta que se selecciona un Tipo de Reporte;
              cada reporte define sus propios filtros (fecha, u otros a futuro) en
              report_filtros, así que este bloque es completamente dinámico. */}
          {tipoReporte != null &&
            filtros.map((filtro) => (
              <div key={filtro.codigo_filtro} className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                  {filtro.etiqueta}
                  {filtro.es_requerido ? ' *' : ''}
                </label>
                {filtro.tipo_dato === 'DATE' ? (
                  <Calendar
                    value={
                      filtroValores[filtro.codigo_filtro]
                        ? new Date(filtroValores[filtro.codigo_filtro])
                        : null
                    }
                    onChange={(e) =>
                      handleFiltroChange(
                        filtro.codigo_filtro,
                        e.value instanceof Date ? e.value.toISOString().slice(0, 10) : '',
                      )
                    }
                    showIcon
                    dateFormat="dd/mm/yy"
                    placeholder="dd/mm/aaaa"
                    className="form-input-presto w-full"
                  />
                ) : (
                  <InputText
                    value={filtroValores[filtro.codigo_filtro] ?? ''}
                    onChange={(e) => handleFiltroChange(filtro.codigo_filtro, e.target.value)}
                    placeholder={filtro.etiqueta}
                    className="form-input-presto w-full"
                  />
                )}
              </div>
            ))}
        </div>

        <div className="flex justify-end border-t border-gray-200 mt-5 pt-5">
          <Button
            label="Generar Reporte"
            icon="pi pi-file-export"
            onClick={handleGenerarReporte}
            loading={isGenerando || isLoadingFiltros}
            className="btn-generar-reporte"
          />
        </div>
      </Card>

      <Dialog
        header="Reporte generado"
        visible={visorConfig != null}
        maximizable
        modal
        appendTo="self"
        style={{ width: '95vw' }}
        contentStyle={{ height: 'calc(100vh - 150px)', padding: 0 }}
        onHide={() => setVisorConfig(null)}
      >
        {visorConfig && (
          <ReportViewerPage
            report_path={visorConfig.report_path}
            parameters={visorConfig.parameters}
          />
        )}
      </Dialog>
    </>
  );
}
