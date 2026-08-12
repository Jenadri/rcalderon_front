import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Checkbox } from 'primereact/checkbox';
import type { ValidarInformacionBBVA } from '../models/validar_informacion';
import type { ControlesValidarInformacion } from '../models/catalogo';

type Props = {
  data: ValidarInformacionBBVA;
  controles: ControlesValidarInformacion;
  isEditing: boolean;
  onChange: (field: keyof ValidarInformacionBBVA, value: unknown) => void;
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

export default function DatosInmuebleSection({
  data, controles, isEditing, onChange,
}: Props) {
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
          className="calculo-checkbox-visible"
          checked={data.inmueble_definido ?? false}
          disabled={!isEditing}
          onChange={(e) => onChange('inmueble_definido', e.checked)}
          inputId="inmueble_definido"
        />
        <label htmlFor="inmueble_definido" className="text-sm font-medium">
          ¿Cliente tiene Inmueble Definido?
        </label>
      </div>

      {data.inmueble_definido && (
        <>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Tipo Inmueble</label>
            <Dropdown
              value={data.tipo_inmueble}
              options={controles.tipo_inmueble ?? []}
              optionLabel="description"
              optionValue="code"
              filter={(controles.tipo_inmueble ?? []).length > 22}
              disabled={!isEditing}
              onChange={(e) => {
                onChange('tipo_inmueble', e.value);

                const selected = (controles.tipo_inmueble ?? []).find(
                  (option) => option.code === e.value,
                );

                if (!esTipoInmuebleNueva(selected?.description)) {
                  onChange('constructora', null);
                  onChange('codigo_proyecto', null);
                  onChange('descripcion_proyecto', null);
                  onChange('es_constructora_vip', false);
                }
              }}
              placeholder="Seleccionar..."
              className="w-full"
              emptyMessage="Sin opciones disponibles"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Fecha Estimada de Entrega</label>
            <Calendar
              value={parseDate(data.fecha_estimada_entrega)}
              onChange={(e) => onChange('fecha_estimada_entrega', toIsoDate(e.value as Date | null))}
              disabled={!isEditing}
              minDate={new Date()}
              showIcon
              dateFormat="dd/mm/yy"
              className="w-full"
              inputClassName="w-full"
            />
          </div>
          {mostrarCamposProyecto && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-gray-500">Constructora</label>
                <Dropdown
                  value={data.constructora}
                  options={controles.constructora ?? []}
                  optionLabel="description"
                  optionValue="code"
                  filter={(controles.constructora ?? []).length > 22}
                  disabled={!isEditing}
                  onChange={(e) => {
                    onChange('constructora', e.value);
                    onChange('codigo_proyecto', null);
                    onChange('descripcion_proyecto', null);

                    const constructoraSeleccionada = (controles.constructora ?? []).find(
                      (option) => option.code === e.value,
                    );
                    onChange(
                      'es_constructora_vip',
                      constructoraSeleccionada?.description?.includes('(VIP)') ?? false,
                    );
                  }}
                  placeholder="Seleccionar..."
                  className="w-full"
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
                  disabled={!isEditing || !data.constructora}
                  onChange={(e) => {
                    onChange('codigo_proyecto', e.value);

                    const proyectoSeleccionado = proyectosDeConstructora.find(
                      (option) => option.code === e.value,
                    );
                    onChange('descripcion_proyecto', proyectoSeleccionado?.description ?? null);
                  }}
                  placeholder={data.constructora ? 'Seleccionar...' : 'Seleccione primero una Constructora'}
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
