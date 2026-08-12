import { useMemo, useState } from 'react';
import { Card } from 'primereact/card';
import type { DataTablePageEvent } from 'primereact/datatable';

import { EditarParametrizacionDocumentalDialog } from '../components/EditarParametrizacionDocumentalDialog';
// import { DocumentosSinActividad } from '../components/DocumentosSinActividad';
import { ParametrizacionDocumentalFiltros } from '../components/ParametrizacionDocumentalFiltros';
import { ParametrizacionDocumentalTable } from '../components/ParametrizacionDocumentalTable';
import {
  useControlesParametrizacionDocumental,
  useParametrizacionDocumental,
} from '../hooks/useParametrizacionDocumental';
import type {
  ParametrizacionDocumentalFiltros as Filtros,
  ParametrizacionDocumentalItem,
} from '../models/parametrizacionDocumental';

const filtrosIniciales: Filtros = { estado: 'Todos' };

export default function ParametrizacionDocumentalPage() {
  const [filtros, setFiltros] = useState<Filtros>(filtrosIniciales);
  const [filtrosAplicados, setFiltrosAplicados] = useState<Filtros>(filtrosIniciales);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(5);
  const [seleccionado, setSeleccionado] = useState<ParametrizacionDocumentalItem | null>(null);

  const consultaQuery = useParametrizacionDocumental(filtrosAplicados);
  const controlesQuery = useControlesParametrizacionDocumental(filtros.tipoCreditoCodigo);
  const controles = controlesQuery.data?.status ? controlesQuery.data.detail : undefined;
  const items = consultaQuery.data?.status ? consultaQuery.data.detail ?? [] : [];

  const tiposCredito = useMemo(
    () => {
      return (controles?.tiposCredito ?? [])
        .filter((item) => {
          return Boolean(item.code);
        })
        .map((item) => {
          return { value: item.code as string, label: item.description || item.code as string };
        })
        .sort((a, b) => {
          return a.label.localeCompare(b.label, 'es');
        });
    },
    [controles],
  );
  const categorias = useMemo(
    () => {
      return Array.from(new Set(controles?.categorias ?? []))
        .sort((a, b) => {
          return a.localeCompare(b, 'es');
        })
        .map((value) => {
          return { label: value, value };
        });
    },
    [controles],
  );
  const documentos = useMemo(
    () => {
      return Array.from(new Map((controles?.documentos ?? []).map((item) => {
        return [item.idDocumento, {
          value: item.idDocumento,
          label: item.documento,
        }];
      })).values()).sort((a, b) => {
        return a.label.localeCompare(b.label, 'es');
      });
    },
    [controles],
  );

  const buscar = () => {
    setFirst(0);
    setFiltrosAplicados({ ...filtros });
  };
  const limpiar = () => {
    setFiltros(filtrosIniciales);
    setFiltrosAplicados(filtrosIniciales);
    setFirst(0);
  };
  const onPage = (event: DataTablePageEvent) => {
    setFirst(event.first);
    setRows(event.rows);
  };

  const error = controlesQuery.isError || consultaQuery.isError ||
    controlesQuery.data?.status === false || consultaQuery.data?.status === false;

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold text-blue-700">Expediente Digital</h1>
      <p className="mb-6 text-gray-600">Consulte y gestione las parametrizaciones y roles documentales del sistema.</p>

      <Card className="w-full shadow-md card-presto-form">
        <div className="mb-6 border-b border-gray-200">
          <span className="inline-block border-b-2 border-blue-600 px-4 py-3 font-semibold">
            Parametrización Documental
          </span>
          <span className="inline-block px-4 py-3 text-gray-400" aria-disabled="true">
            Administración de Roles y Permisos Documentales
          </span>
        </div>
        <h2 className="mb-1 text-xl font-semibold text-blue-700">Parametrización documental</h2>
        <p className="mb-6 text-sm text-gray-600">Consulte las parametrizaciones documentales asociadas a cada tipo de crédito.</p>

        <ParametrizacionDocumentalFiltros
          filtros={filtros}
          tiposCredito={tiposCredito}
          categorias={categorias}
          documentos={documentos}
          loading={consultaQuery.isFetching || controlesQuery.isFetching}
          onChange={setFiltros}
          onBuscar={buscar}
          onLimpiar={limpiar}
        />

        {error && (
          <div className="my-5 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
            No fue posible consultar la información. Intente nuevamente.
          </div>
        )}

        <div className="mt-7">
          <ParametrizacionDocumentalTable
            items={error ? [] : items}
            loading={consultaQuery.isLoading || consultaQuery.isFetching}
            first={first}
            rows={rows}
            onPage={onPage}
            onEditar={setSeleccionado}
          />
        </div>

        {/* <DocumentosSinActividad /> */}
      </Card>

      <EditarParametrizacionDocumentalDialog
        item={seleccionado}
        visible={seleccionado !== null}
        onHide={() => {
          return setSeleccionado(null);
        }}
      />
    </>
  );
}
