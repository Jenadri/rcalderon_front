import { Dropdown } from "primereact/dropdown";
import { InputSwitch } from "primereact/inputswitch";
import { InputTextarea } from "primereact/inputtextarea";
import type { ValidarSegurosBbva } from "../models/validar_seguros_bbva";
import type { ValidarSegurosControles } from "../models/catalogo";
import { InputText } from "primereact/inputtext";

interface Props {
  form: ValidarSegurosBbva;
  isDisabled: boolean;
  controles: ValidarSegurosControles;
  onChange: (field: keyof ValidarSegurosBbva, value: any, shouldTouch?: boolean) => void;
  isInvalid: (field: keyof ValidarSegurosBbva) => boolean;
  getError: (field: keyof ValidarSegurosBbva) => string;
  onHabilitarActividad?: () => void;
}

export default function ValidarSegurosSection({ form, isDisabled, controles, onChange, isInvalid, getError, onHabilitarActividad}: Props) {

  const casuisticasDisponibles = controles.casuisticasSeguros.filter(x => x.parent_code === form.tipologia_seguros);
  const esDesfavorable = form.concepto_seguros?.startsWith("DES");
  const conceptosDisponibles = form.es_cliente_endoso
    ? controles.conceptosSeguros.filter(x => x.parent_code === form.producto)
    : controles.conceptosSeguros.filter(x => !x.parent_code);

  return (
    
    <>
      {form.requiere_examenes_medicos === true &&
        form.estado_actividad === "Inhabilitada" && (
          <div className="mb-5 flex justify-end">
            <button
              type="button"
              className="px-4 py-2 rounded bg-blue-700 text-white font-semibold hover:bg-blue-800 disabled:bg-gray-400"
              disabled={form.estado_actividad !== "Inhabilitada"}
              onClick={onHabilitarActividad}
            >
              Habilitar Actividad
            </button>
          </div>
      )}

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Inicio SLA</label>
        <InputText
          value={
            form.fecha_habilitacion_sla
              ? new Date(form.fecha_habilitacion_sla).toLocaleString()
              : "No comenzado"
          }
          className="form-input-presto w-full"
          disabled={isDisabled}
          readOnly
        />
      </div>

      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div className="flex items-center justify-between py-4">
            <label className="font-semibold text-sm">¿Es cliente de Endoso? *</label>
            <InputSwitch
              checked={form.es_cliente_endoso === true}
              disabled // Siempre deshabilitado
              onChange={(e) => {
                onChange("es_cliente_endoso", e.value)
                onChange("producto", "", false);
                onChange("concepto_seguros", "", false);
                onChange("tipologia_seguros", "", false);
                onChange("casuistica_seguros", "", false);
              }}
            />
          </div>

          {form.es_cliente_endoso && (
            <>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Producto *</label>
                <Dropdown
                  value={form.producto}
                  options={controles.productosSeguros}
                  optionLabel="description"
                  optionValue="code"
                  placeholder="Seleccione un producto"
                  disabled={isDisabled}
                  className={`w-full form-dropdown-presto ${isInvalid("producto") && "p-invalid"}`}
                  filter={(controles.productosSeguros ?? []).length > 22}
                  onChange={(e) => {
                    onChange("producto", e.value);
                    onChange("concepto_seguros", "", false); // ◄ Silencioso
                  }}
                />
                {isInvalid("producto") && (
                  <small className="p-error">{getError("producto")}</small>
                )}
              </div>
            </>
          )}

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Concepto Seguros *</label>
            <Dropdown
              value={form.concepto_seguros}
              options={conceptosDisponibles}
              optionLabel="description"
              optionValue="code"
              placeholder="Seleccione un concepto"
              disabled={isDisabled || (form.es_cliente_endoso && !form.producto)}
              className={`w-full form-dropdown-presto ${isInvalid("concepto_seguros") && "p-invalid"}`}
              filter={conceptosDisponibles.length > 22}
              onChange={(e) => {
                onChange("concepto_seguros", e.value);

                // Limpieza automática cuando cambia a favorable
                if (
                  !form.es_cliente_endoso &&
                  e.value?.startsWith("FAV")
                ) {
                  onChange("tipologia_seguros", "", false);
                  onChange("casuistica_seguros", "", false);
                }
              }}
            />
            {isInvalid("concepto_seguros") && (
              <small className="p-error">{getError("concepto_seguros")}</small>
            )}
          </div>

          {!form.es_cliente_endoso && esDesfavorable && (
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">Tipología Seguros {esDesfavorable && !form.es_cliente_endoso && "*"}</label>
              <Dropdown
                value={form.tipologia_seguros}
                options={controles.tipologiasSeguros}
                optionLabel="description"
                optionValue="code"
                placeholder="Seleccione una tipología"
                disabled={isDisabled}
                className={`w-full form-dropdown-presto ${isInvalid("tipologia_seguros") && "p-invalid"}`}
                showClear
                filter={(controles.tipologiasSeguros ?? []).length > 22}
                onChange={(e) => {
                  onChange("tipologia_seguros", e.value);
                  onChange("casuistica_seguros", "", false); // ◄ Silencioso
                }}
              />
            </div>
          )}

          {(!form.es_cliente_endoso && esDesfavorable && form.tipologia_seguros) && (
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">Casuística Seguros *</label>
              <Dropdown
                value={form.casuistica_seguros}
                options={casuisticasDisponibles}
                optionLabel="description"
                optionValue="code"
                placeholder={!form.tipologia_seguros ? "Seleccione primero una tipología" : "Seleccione una casuística"}
                disabled={isDisabled || !form.tipologia_seguros}
                className={`w-full form-dropdown-presto ${isInvalid("casuistica_seguros") && "p-invalid"}`}
                filter={casuisticasDisponibles.length > 22}
                onChange={(e) => onChange("casuistica_seguros", e.value)}
              />
              {isInvalid("casuistica_seguros") && (
                <small className="p-error">{getError("casuistica_seguros")}</small>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="font-semibold text-sm">Observaciones</label>
            <InputTextarea
              value={form.observaciones ?? ""}
              placeholder="Ingrese una observación"
              rows={4}
              autoResize
              disabled={isDisabled}
              className={`w-full form-textarea-presto ${isInvalid("observaciones") && "p-invalid"}`}
              onChange={(e) => onChange("observaciones", e.target.value)}
            />
            {isInvalid("observaciones") && (
              <small className="p-error">{getError("observaciones")}</small>
            )}
          </div>

        </div>
      </div>
    </>
  );
}