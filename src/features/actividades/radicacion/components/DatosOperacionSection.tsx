import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';

import type { ControlesDatosOperacion } from '../models/catalogo';
import type { RadicacionDatosOperacion } from '../models/radicacion';

interface DatosOperacionSectionProps {
  value: RadicacionDatosOperacion;
  disabled: boolean;
  catalogos: ControlesDatosOperacion;
  loadingCatalogos?: boolean;
  onChange: <K extends keyof RadicacionDatosOperacion>(
    field: K,
    value: RadicacionDatosOperacion[K],
  ) => void;
}

const emptyMessage = 'Sin resultados';

export function CanalOriginacionField({
  value,
  disabled,
  catalogos,
  loadingCatalogos = false,
  onChange,
}: DatosOperacionSectionProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500">Canal de Originación</label>
      <Dropdown
        value={value.canal_originacion ?? null}
        options={catalogos.canal_originacion}
        optionLabel="description"
        optionValue="code"
        onChange={(e) => onChange('canal_originacion', e.value ?? null)}
        className="form-dropdown-presto w-full"
        disabled={disabled}
        loading={loadingCatalogos}
        placeholder="Seleccione"
        emptyMessage={emptyMessage}
        showClear
        filter={catalogos.canal_originacion.length > 22}
      />
    </div>
  );
}

const esTipoInmuebleNueva = (description?: string | null) =>
  description?.trim().toLowerCase() === 'nueva';

export function ProyectoInmuebleFields({
  value,
  disabled,
  catalogos,
  loadingCatalogos = false,
  onChange,
}: DatosOperacionSectionProps) {
  const tipoInmuebleSeleccionado = catalogos.tipo_inmueble.find(
    (option) => option.code === value.tipo_inmueble,
  );
  const mostrarCamposProyecto = esTipoInmuebleNueva(
    tipoInmuebleSeleccionado?.description,
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Tipo Inmueble (Opcional)</label>
        <Dropdown
          value={value.tipo_inmueble ?? null}
          options={catalogos.tipo_inmueble}
          optionLabel="description"
          optionValue="code"
          onChange={(e) => {
            onChange('tipo_inmueble', e.value ?? null);

            const selected = catalogos.tipo_inmueble.find(
              (option) => option.code === e.value,
            );

            if (!esTipoInmuebleNueva(selected?.description)) {
              onChange('codigo_proyecto', null);
              onChange('descripcion_proyecto', null);
            }
          }}
          className="form-dropdown-presto w-full"
          disabled={disabled}
          loading={loadingCatalogos}
          placeholder="Seleccione"
          emptyMessage={emptyMessage}
          showClear
          filter={catalogos.tipo_inmueble.length > 22}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Estado Inmueble (Opcional)</label>
        <Dropdown
          value={value.estado_inmueble ?? null}
          options={catalogos.estado_inmueble}
          optionLabel="description"
          optionValue="code"
          onChange={(e) => onChange('estado_inmueble', e.value ?? null)}
          className="form-dropdown-presto w-full"
          disabled={disabled}
          loading={loadingCatalogos}
          placeholder="Seleccione"
          emptyMessage={emptyMessage}
          showClear
          filter={catalogos.estado_inmueble.length > 22}
        />
      </div>

      {mostrarCamposProyecto && (
        <>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Código Proyecto</label>
            <InputText
              value={value.codigo_proyecto ?? ''}
              onChange={(e) => onChange('codigo_proyecto', e.target.value)}
              className="w-full"
              disabled={disabled}
              placeholder="Ingrese código de proyecto"
            />
          </div>

          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-xs text-gray-500">Descripción Proyecto</label>
            <InputText
              value={value.descripcion_proyecto ?? ''}
              onChange={(e) => onChange('descripcion_proyecto', e.target.value)}
              className="form-input-presto w-full"
              disabled={disabled}
              placeholder="Ingrese descripción de proyecto"
            />
          </div>
        </>
      )}

      <div className="flex flex-col gap-1 md:col-span-2">
        <label className="text-xs text-gray-500">Descripción Estado Inmueble</label>
        <InputText
          value={value.descripcion_estado_inmueble ?? ''}
          onChange={(e) => onChange('descripcion_estado_inmueble', e.target.value)}
          className="form-input-presto w-full"
          disabled={disabled}
          placeholder="Ingrese descripción del estado del inmueble"
        />
      </div>
    </div>
  );
}

export function OficinaAsesorFields({
  value,
  disabled,
  catalogos,
  loadingCatalogos = false,
  onChange,
}: DatosOperacionSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Código Oficina</label>
        <Dropdown
          value={value.codigo_oficina ?? null}
          options={catalogos.codigo_oficina}
          optionLabel="code"
          optionValue="code"
          onChange={(e) => {
            onChange('codigo_oficina', e.value ?? null);
            const selected = catalogos.codigo_oficina.find(
              (option) => option.code === e.value,
            );
            onChange('descripcion_oficina', selected?.description ?? null);
          }}
          className="form-dropdown-presto w-full"
          disabled={disabled}
          loading={loadingCatalogos}
          placeholder="Seleccione"
          emptyMessage={emptyMessage}
          showClear
          filter={catalogos.codigo_oficina.length > 22}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Código Asesor</label>
        <InputText
          value={value.codigo_asesor ?? ''}
          className="form-input-presto w-full"
          disabled
          placeholder="Se completa automáticamente con el usuario de la sesión"
        />
      </div>

      <div className="flex flex-col gap-1 md:col-span-2">
        <label className="text-xs text-gray-500">Descripción Oficina</label>
        <InputText
          value={value.descripcion_oficina ?? ''}
          className="form-input-presto w-full"
          disabled
          placeholder="Se completa automáticamente al seleccionar el Código Oficina"
        />
      </div>
    </div>
  );
}
