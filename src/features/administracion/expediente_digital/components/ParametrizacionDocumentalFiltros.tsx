import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';

import type {
  EstadoParametrizacion,
  ParametrizacionDocumentalFiltros as Filtros,
  SelectOption,
} from '../models/parametrizacionDocumental';

interface Props {
  filtros: Filtros;
  tiposCredito: SelectOption<string>[];
  categorias: SelectOption<string>[];
  documentos: SelectOption<number>[];
  loading: boolean;
  onChange: (filtros: Filtros) => void;
  onBuscar: () => void;
  onLimpiar: () => void;
}

const estados: SelectOption<EstadoParametrizacion>[] = [
  { label: 'Todos', value: 'Todos' },
  { label: 'Activo', value: 'Activo' },
  { label: 'Inactivo', value: 'Inactivo' },
];

export function ParametrizacionDocumentalFiltros({
  filtros,
  tiposCredito,
  categorias,
  documentos,
  loading,
  onChange,
  onBuscar,
  onLimpiar,
}: Props) {
  const field = <K extends keyof Filtros>(name: K, value: Filtros[K]) => {
    return onChange({ ...filtros, [name]: value });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onBuscar();
      }}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Tipo de crédito
          <Dropdown
            value={filtros.tipoCreditoCodigo}
            options={tiposCredito}
            onChange={(event) => {
              return onChange({
                ...filtros,
                tipoCreditoCodigo: event.value,
                categoriaFuncional: undefined,
                documentoId: undefined,
              });
            }}
            placeholder="Seleccione"
            className="form-dropdown-presto w-full"
            showClear
            filter
            loading={loading}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Categoría funcional
          <Dropdown
            value={filtros.categoriaFuncional}
            options={categorias}
            onChange={(event) => {
              return field('categoriaFuncional', event.value);
            }}
            placeholder="Seleccione"
            className="form-dropdown-presto w-full"
            showClear
            filter
            loading={loading}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Estado
          <Dropdown
            value={filtros.estado ?? 'Todos'}
            options={estados}
            onChange={(event) => {
              return field('estado', event.value);
            }}
            className="form-dropdown-presto w-full"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Documento
          <Dropdown
            value={filtros.documentoId}
            options={documentos}
            onChange={(event) => {
              return field('documentoId', event.value);
            }}
            placeholder="Seleccione"
            className="form-dropdown-presto w-full"
            showClear
            filter
          />
        </label>
      </div>
      <div className="mt-5 flex justify-end gap-3">
        <Button
          type="button"
          label="Limpiar"
          severity="secondary"
          outlined
          disabled={loading}
          onClick={onLimpiar}
        />
        <Button type="submit" label="Buscar" icon="pi pi-search" loading={loading} />
      </div>
    </form>
  );
}
