import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { SelectButton } from "primereact/selectbutton";
import type {
  CatalogoTipologiaOption,
  EmitirVbInmueblesFormControles,
} from "../models/catalogos";
import type { EmitirVbInmueblesFormulario } from "../models/emitir_vb_inmuebles";

interface EmitirVbInmueblesFormProps {
  form: EmitirVbInmueblesFormulario;
  controles: EmitirVbInmueblesFormControles;
  isDisabled: boolean;
  invalidFields: Set<string>;
  updateField: <K extends keyof EmitirVbInmueblesFormulario>(
    field: K,
    value: EmitirVbInmueblesFormulario[K],
  ) => void;
}

const conceptOptions = (options: string[]) =>
  options.map((option) => ({
    label: option,
    value: option,
  }));

const renderTipologiaValue = (option?: CatalogoTipologiaOption) =>
  option ? (
    <span>{option.description}</span>
  ) : (
    <span className="text-gray-400">Seleccione una tipologia</span>
  );

export default function EmitirVbInmueblesForm({
  form,
  controles,
  isDisabled,
  invalidFields,
  updateField,
}: EmitirVbInmueblesFormProps) {
  const isNoFavorable = form.concepto === "No Favorable";
  const hasTipologias = controles.tipologia_devolucion.length > 0;

  const renderError = (field: string, message: string) =>
    invalidFields.has(field) ? (
      <small className="text-red-600">{message}</small>
    ) : null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
      <div className="flex flex-col gap-2 md:col-span-2">
        <label className="font-semibold text-sm">Concepto *</label>
        <SelectButton
          value={form.concepto}
          options={conceptOptions(controles.concepto)}
          optionLabel="label"
          optionValue="value"
          disabled={isDisabled}
          className={`w-full emitir-vb-inmuebles-select${
            invalidFields.has("concepto") ? " p-invalid" : ""
          }`}
          onChange={(event) => updateField("concepto", event.value)}
        />
        {renderError("concepto", "Debe seleccionar el concepto.")}
      </div>

      {isNoFavorable && (
        <>
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">
              Tipologia de Devolucion *
            </label>
            <Dropdown
              value={form.tipologia_devolucion}
              filter={controles.tipologia_devolucion.length > 22}
              options={controles.tipologia_devolucion}
              optionLabel="description"
              optionValue="code"
              disabled={isDisabled || !hasTipologias}
              placeholder={
                hasTipologias
                  ? "Seleccione una tipologia"
                  : "Catalogo pendiente"
              }
              valueTemplate={renderTipologiaValue}
              itemTemplate={renderTipologiaValue}
              className={`w-full form-dropdown-presto${
                invalidFields.has("tipologia_devolucion") ? " p-invalid" : ""
              }`}
              onChange={(event) =>
                updateField("tipologia_devolucion", event.value)
              }
            />
            {renderError(
              "tipologia_devolucion",
              "Debe seleccionar la tipologia de devolucion.",
            )}
          </div>
        </>
      )}

      <div className="flex flex-col gap-1 md:col-span-2">
        <label className="font-semibold text-sm">
          Observaciones{isNoFavorable ? " *" : ""}
        </label>
        <InputTextarea
          value={form.observaciones ?? ""}
          disabled={isDisabled}
          rows={4}
          autoResize
          className={`w-full form-textarea-presto${
            invalidFields.has("observaciones") ? " p-invalid" : ""
          }`}
          placeholder="Registre las observaciones de la actividad."
          onChange={(event) => updateField("observaciones", event.target.value)}
        />
        {renderError(
          "observaciones",
          "Las observaciones son obligatorias cuando el concepto es No Favorable.",
        )}
      </div>
    </div>
  );
}
