import { Dropdown } from 'primereact/dropdown';
import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';
import ReadOnlyField from './ReadOnlyField';
import type { DatosInmuebleHeredado } from '../models/revisar_documentos_inmueble';

type Props = {
  data: DatosInmuebleHeredado;
  departamento: string | null;
  municipio: string | null;
  departamentoOptions: ControlBaseDTO[];
  municipioOptions: ControlBaseDTO[];
  disabled: boolean;
  invalidDepartamento?: boolean;
  invalidMunicipio?: boolean;
  onChangeDepartamento: (value: string | null) => void;
  onChangeMunicipio: (value: string | null) => void;
};

export default function DatosInmuebleHeredadoSection({
  data,
  departamento,
  municipio,
  departamentoOptions,
  municipioOptions,
  disabled,
  invalidDepartamento = false,
  invalidMunicipio = false,
  onChangeDepartamento,
  onChangeMunicipio,
}: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <ReadOnlyField label="Tipo de Inmueble" value={data.tipo_inmueble} />
      <ReadOnlyField label="Estado del Inmueble" value={data.estado_inmueble} />
      <ReadOnlyField label="Constructora" value={data.constructora} />
      <ReadOnlyField label="Descripción del Proyecto" value={data.descripcion_proyecto} />

      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Departamento</label>
        <Dropdown
          value={departamento}
          options={departamentoOptions ?? []}
          optionLabel="description"
          optionValue="description"
          filter={(departamentoOptions ?? []).length > 22}
          disabled={disabled}
          onChange={(e) => onChangeDepartamento(e.value ?? null)}
          placeholder="Seleccionar..."
          emptyMessage="Sin opciones disponibles"
          className={`w-full${invalidDepartamento ? ' p-invalid' : ''}`}
        />
        {invalidDepartamento && (
          <small className="text-red-600">Campo obligatorio</small>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Municipio</label>
        <Dropdown
          value={municipio}
          options={municipioOptions ?? []}
          optionLabel="description"
          optionValue="description"
          filter={(municipioOptions ?? []).length > 22}
          disabled={disabled}
          onChange={(e) => onChangeMunicipio(e.value ?? null)}
          placeholder="Seleccionar..."
          emptyMessage="Sin opciones disponibles"
          className={`w-full${invalidMunicipio ? ' p-invalid' : ''}`}
        />
        {invalidMunicipio && (
          <small className="text-red-600">Campo obligatorio</small>
        )}
      </div>
    </div>
  );
}
