import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import type { DefinirInmuebleBBVA } from '../models/definir_inmueble';
import type { ControlesValidarInformacion } from '../../validar_informacion/models/catalogo';

type Props = {
  data: DefinirInmuebleBBVA;
  controles: ControlesValidarInformacion;
  invalidFields: Set<string>;
  isDisabled: boolean;
  onChange: (field: keyof DefinirInmuebleBBVA, value: unknown) => void;
};

const esTipoInmuebleNueva = (description?: string | null) =>
  description?.trim().toLowerCase() === 'nueva';

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const [year, month, day] = value.substring(0, 10).split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function toIsoDate(value: Date | null): string | null {
  if (!value) return null;
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function DefinirInmuebleSection({
  data,
  controles,
  invalidFields,
  isDisabled,
  onChange,
}: Props) {
  const inmuebleDefinido = data.cliente_cuenta_inmueble_definido ?? false;
  const inv = (field: string) => invalidFields.has(field);

  const tipoInmuebleSeleccionado = (controles.tipo_inmueble ?? []).find(
    (option) => option.code === data.tipo_inmueble,
  );
  const mostrarCamposProyecto = esTipoInmuebleNueva(tipoInmuebleSeleccionado?.description);

  const proyectosDeConstructora = (controles.proyecto_constructora ?? []).filter(
    (option) => option.parent_code === data.constructora,
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="flex items-center gap-2">
        <Checkbox
          disabled={isDisabled}
          className="calculo-checkbox-visible"
          checked={inmuebleDefinido}
          onChange={(e) =>
            onChange('cliente_cuenta_inmueble_definido', e.checked)}
          inputId="cliente_cuenta_inmueble_definido"
        />
        <label
          htmlFor="cliente_cuenta_inmueble_definido"
          className="text-sm font-medium"
        >
          ¿Cliente tiene Inmueble Definido?
        </label>
      </div>

      {inmuebleDefinido && (
        <>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Tipo Inmueble</label>
            <Dropdown
          disabled={isDisabled}
              value={data.tipo_inmueble}
              options={controles.tipo_inmueble ?? []}
              optionLabel="description"
              optionValue="code"
              filter={(controles.tipo_inmueble ?? []).length > 22}
              onChange={(e) => {
                onChange('tipo_inmueble', e.value);

                const selected = (controles.tipo_inmueble ?? []).find(
                  (option) => option.code === e.value,
                );

                if (!esTipoInmuebleNueva(selected?.description)) {
                  onChange('constructora', null);
                  onChange('codigo_proyecto', null);
                  onChange('descripcion_proyecto', null);
                }
              }}
              placeholder="Seleccionar..."
              className={`w-full${inv('tipo_inmueble') ? ' p-invalid' : ''}`}
              emptyMessage="Sin opciones disponibles"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">
              Fecha Estimada de Entrega
            </label>
            <Calendar
          disabled={isDisabled}
              value={parseDate(data.fecha_estimada_entrega)}
              onChange={(e) =>
                onChange(
                  'fecha_estimada_entrega',
                  toIsoDate(e.value as Date | null),
                )}
              minDate={new Date()}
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

          {mostrarCamposProyecto && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500">Constructora</label>
                <Dropdown
          disabled={isDisabled}
                  value={data.constructora}
                  options={controles.constructora ?? []}
                  optionLabel="description"
                  optionValue="code"
                  filter={(controles.constructora ?? []).length > 22}
                  onChange={(e) => {
                    onChange('constructora', e.value);
                    onChange('codigo_proyecto', null);
                    onChange('descripcion_proyecto', null);
                  }}
                  placeholder="Seleccionar..."
                  className={`w-full${inv('constructora') ? ' p-invalid' : ''}`}
                  emptyMessage="Sin opciones disponibles"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500">Código Proyecto</label>

                <Dropdown
                  value={data.codigo_proyecto}
                  options={proyectosDeConstructora}
                  optionLabel="code"
                  optionValue="code"
                  filter={proyectosDeConstructora.length > 22}
                  disabled={isDisabled || !data.constructora}
                  onChange={(e) => {
                    onChange('codigo_proyecto', e.value);

                    const proyectoSeleccionado = proyectosDeConstructora.find(
                      (option) => option.code === e.value,
                    );

                    onChange(
                      'descripcion_proyecto',
                      proyectoSeleccionado?.description ?? null,
                    );
                  }}
                  placeholder={
                    data.constructora
                      ? 'Seleccionar...'
                      : 'Seleccione primero una Constructora'
                  }
                  className="w-full"
                  emptyMessage="Sin opciones disponibles"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500">Descripción Proyecto</label>

                <InputText
                  value={data.descripcion_proyecto ?? ''}
                  disabled
                  className="w-full"
                />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
