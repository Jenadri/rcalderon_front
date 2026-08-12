import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { SelectButton } from "primereact/selectbutton";
import type { RealizarOrdenGiroData } from "../models/realizar_orden_giro";
import {
  causisticasDeTipologia,
  type RealizarOrdenGiroCatalogos,
} from "../models/catalogos";

interface RealizarOrdenGiroFormProps {
  form: RealizarOrdenGiroData;
  controles: RealizarOrdenGiroCatalogos;
  isDisabled: boolean;
  invalidFields?: Set<string>;
  updateField: <K extends keyof RealizarOrdenGiroData>(
    field: K,
    value: RealizarOrdenGiroData[K],
  ) => void;
}

export default function RealizarOrdenGiroForm({
  form,
  controles,
  isDisabled,
  invalidFields,
  updateField,
}: RealizarOrdenGiroFormProps) {
  const isInvalid = (field: string) => invalidFields?.has(field) ?? false;
  const mostrarDevolucion = form.concepto === "No Favorable";
  const causisticasFiltradas = causisticasDeTipologia(
    controles.causistica_devolucion,
    form.tipologiaDevolucion,
  );

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="font-semibold text-sm">Concepto *</label>
          <SelectButton
            value={form.concepto}
            options={controles.concepto}
            onChange={(e) => updateField("concepto", e.value)}
            disabled={isDisabled}
            className={`w-full realizar-orden-giro-select${
              isInvalid("concepto") ? " p-invalid" : ""
            }`}
          />
          {isInvalid("concepto") && (
            <small className="p-error">Debe seleccionar el concepto.</small>
          )}
        </div>

        {mostrarDevolucion && (
          <>
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">
                Requiere Devolucion *
              </label>
              <Dropdown
                value={form.requiereDevolucion}
                options={controles.requiere_devolucion}
                filter={controles.requiere_devolucion.length > 22}
                onChange={(e) => updateField("requiereDevolucion", e.value)}
                placeholder="Seleccione un destino"
                disabled={isDisabled}
                className={`w-full form-dropdown-presto${
                  isInvalid("requiereDevolucion") ? " p-invalid" : ""
                }`}
              />
              {isInvalid("requiereDevolucion") && (
                <small className="p-error">
                  Debe seleccionar el destino de devolucion.
                </small>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">
                Tipologia de Devolucion *
              </label>
              <Dropdown
                value={form.tipologiaDevolucion}
                options={controles.tipologia_devolucion}
                optionLabel="description"
                optionValue="code"
                filter={controles.tipologia_devolucion.length > 22}
                onChange={(e) => {
                  updateField("tipologiaDevolucion", e.value);
                  updateField("causisticaDevolucion", null);
                }}
                placeholder="Seleccione una tipologia"
                disabled={isDisabled}
                className={`w-full form-dropdown-presto${
                  isInvalid("tipologiaDevolucion") ? " p-invalid" : ""
                }`}
              />
              {isInvalid("tipologiaDevolucion") && (
                <small className="p-error">
                  Debe seleccionar la tipologia de devolucion.
                </small>
              )}
            </div>

            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="font-semibold text-sm">
                Causistica de Devolucion *
              </label>
              <Dropdown
                value={form.causisticaDevolucion}
                options={causisticasFiltradas}
                optionLabel="description"
                optionValue="code"
                filter={causisticasFiltradas.length > 22}
                onChange={(e) => updateField("causisticaDevolucion", e.value)}
                placeholder="Seleccione una causistica"
                disabled={isDisabled || !form.tipologiaDevolucion}
                className={`w-full form-dropdown-presto${
                  isInvalid("causisticaDevolucion") ? " p-invalid" : ""
                }`}
              />
              {isInvalid("causisticaDevolucion") && (
                <small className="p-error">
                  Debe seleccionar la causistica de devolucion.
                </small>
              )}
            </div>

            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="font-semibold text-sm">
                Observaciones Control *
              </label>
              <InputTextarea
                value={form.observacionesControl ?? ""}
                onChange={(e) =>
                  updateField("observacionesControl", e.target.value)
                }
                rows={4}
                autoResize
                disabled={isDisabled}
                className={`w-full form-textarea-presto${
                  isInvalid("observacionesControl") ? " p-invalid" : ""
                }`}
                placeholder="Registre las observaciones de control..."
              />
              {isInvalid("observacionesControl") && (
                <small className="p-error">
                  Las observaciones de control son obligatorias.
                </small>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
