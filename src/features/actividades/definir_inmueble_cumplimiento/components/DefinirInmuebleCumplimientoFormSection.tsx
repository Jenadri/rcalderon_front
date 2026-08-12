import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { Dropdown } from 'primereact/dropdown';
import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';
import type { DefinirInmuebleCumplimientoBBVA } from
  '../models/definir_inmueble_cumplimiento';

type Props = {
  data: DefinirInmuebleCumplimientoBBVA;
  invalidFields: Set<string>;
  constructoraOptions: ControlBaseDTO[];
  onChange: (
    field: keyof DefinirInmuebleCumplimientoBBVA,
    value: unknown,
  ) => void;
};

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const [year, month, day] = value.substring(0, 10).split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function toIsoDateTime(value: Date | null): string | null {
  if (!value) return null;
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00:00`;
}

function constructoraTemplate(option?: ControlBaseDTO) {
  if (!option) return null;
  return (
    <div className="flex flex-col">
      <span>{option.description ?? option.code}</span>
      {option.code && (
        <small className="text-xs text-gray-500">{option.code}</small>
      )}
    </div>
  );
}

export default function DefinirInmuebleCumplimientoFormSection({
  data,
  invalidFields,
  constructoraOptions,
  onChange,
}: Props) {
  const inmuebleDefinido = data.cliente_cuenta_inmueble_definido ?? false;
  const inv = (field: string) => invalidFields.has(field);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="flex items-center gap-2 md:col-span-2">
        <Checkbox
          checked={inmuebleDefinido}
          inputId="cliente_cuenta_inmueble_definido"
          onChange={(e) =>
            onChange('cliente_cuenta_inmueble_definido', e.checked)}
        />
        <label
          htmlFor="cliente_cuenta_inmueble_definido"
          className="text-sm font-medium"
        >
          Cliente tiene Inmueble Definido?
        </label>
      </div>

      {inmuebleDefinido && (
        <>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Constructora</label>
            <Dropdown
              value={data.constructora ?? null}
              options={constructoraOptions}
              optionLabel="description"
              optionValue="code"
              filter
              filterBy="description,code"
              showClear
              itemTemplate={constructoraTemplate}
              valueTemplate={constructoraTemplate}
              onChange={(e) => onChange('constructora', e.value ?? '')}
              placeholder="Buscar constructora..."
              className={`w-full${inv('constructora') ? ' p-invalid' : ''}`}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">
              Fecha estimada de entrega
            </label>
            <Calendar
              value={parseDate(data.fecha_estimada_entrega)}
              onChange={(e) =>
                onChange(
                  'fecha_estimada_entrega',
                  toIsoDateTime(e.value as Date | null),
                )}
              showIcon
              dateFormat="dd/mm/yy"
              className={`w-full${
                inv('fecha_estimada_entrega') ? ' p-invalid' : ''
              }`}
              inputClassName={`w-full${
                inv('fecha_estimada_entrega') ? ' p-invalid' : ''
              }`}
            />
          </div>
        </>
      )}
    </div>
  );
}
