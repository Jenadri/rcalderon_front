import { Checkbox } from "primereact/checkbox";
import { InputSwitch } from "primereact/inputswitch";

import type { GestionarEscalamientosFormulario } from "../models/gestionar_escalamientos";

type Props = {
  form: GestionarEscalamientosFormulario;
  invalidFields: Set<string>;
  disabled: boolean;
  continuarEscalamientosLocked: boolean;
  onChange: <K extends keyof GestionarEscalamientosFormulario>(
    field: K,
    value: GestionarEscalamientosFormulario[K],
  ) => void;
};

export default function ControlEscalamientosPanel({
  form,
  invalidFields,
  disabled,
  continuarEscalamientosLocked: _continuarEscalamientosLocked,
  onChange,
}: Props) {
  const isInvalid = (field: string) => invalidFields.has(field);

  const handleTieneInmuebleDefinidoChange = (value: boolean) => {
    onChange("tiene_inmueble_definido", value);

    if (value !== true) {
      onChange("escalar_a_comercial", false);
      onChange("confirmar_areas_gestionadas", false);
    }
  };

  const handleEscalarComercialChange = (value: boolean) => {
    onChange("escalar_a_comercial", value);

    if (value === true) {
      onChange("confirmar_areas_gestionadas", false);
    }
  };

  return (
    <div className="mb-4">
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-700 mb-4">
        <i className="pi pi-sitemap" /> Control de Escalamientos
      </h3>

      <div className="flex items-center justify-between border-b border-slate-200 py-3">
        <label className="font-semibold text-sm">¿Continuar Escalamientos?</label>
        <InputSwitch
          checked={form.continuar_escalamientos === true}
          disabled={disabled}
          onChange={(e) => onChange("continuar_escalamientos", Boolean(e.value))}
        />
      </div>

      {form.continuar_escalamientos === false && (
        <>
          <div className="flex items-center justify-between border-b border-slate-200 py-3">
            <label className="font-semibold text-sm">¿Tiene Inmueble Definido? *</label>
            <InputSwitch
              checked={form.tiene_inmueble_definido === true}
              disabled={disabled}
              onChange={(e) => handleTieneInmuebleDefinidoChange(Boolean(e.value))}
            />
          </div>
          {isInvalid("tiene_inmueble_definido") && (
            <small className="text-red-600">Campo obligatorio</small>
          )}

          <div className="flex items-center justify-between border-b border-slate-200 py-3">
            <label className="font-semibold text-sm">¿Requiere Escalar a Comercial? *</label>
            <InputSwitch
              checked={form.escalar_a_comercial === true}
              disabled={disabled}
              onChange={(e) => handleEscalarComercialChange(Boolean(e.value))}
            />
          </div>
          {isInvalid("escalar_a_comercial") && (
            <small className="text-red-600">Campo obligatorio</small>
          )}

          {form.tiene_inmueble_definido === true && form.escalar_a_comercial === false && (
            <div className="flex items-center gap-2 py-3">
              <Checkbox
                inputId="confirmar_areas_gestionadas"
                className="form-checkbox-presto"
                checked={form.confirmar_areas_gestionadas ?? false}
                disabled={disabled}
                onChange={(e) => onChange("confirmar_areas_gestionadas", Boolean(e.checked))}
              />
              <label htmlFor="confirmar_areas_gestionadas" className="text-sm cursor-pointer">
                Confirmar que todas las áreas han sido gestionadas
              </label>
              {isInvalid("confirmar_areas_gestionadas") && (
                <small className="text-red-600 ml-2">Campo obligatorio</small>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
