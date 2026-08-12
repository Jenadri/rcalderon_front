import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { InputText } from "primereact/inputtext";

import type { VoboConstructorBbva } from "../models/vobo_constructor_bbva";
import { VoboConstructorControles } from "../models/catalogo";

interface Props {
  form: VoboConstructorBbva;
  isDisabled: boolean;
  onChange: (
    field: keyof VoboConstructorBbva,
    value: any
  ) => void;
  controles: VoboConstructorControles;
}

export default function VoBoConstructorSection({
  form,
  isDisabled,
  onChange,
  controles
}: Props) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Dictamen */}
        <div className="flex flex-col gap-1 md:col-span-3">

          <label className="font-semibold text-sm">
            Dictamen VoBo Constructor *
          </label>

          <Dropdown
            value={form.dictamen_vobo_constructor}
            options={controles.dictamen_banco}
            optionLabel="description"
            optionValue="code"
            disabled={isDisabled}
            placeholder="Seleccione un dictamen"
            className="w-full form-dropdown-presto"
            onChange={(e) =>
              onChange(
                "dictamen_vobo_constructor",
                e.value
              )
            }
            filter={(controles.dictamen_banco ?? []).length > 22}
          />
        </div>

        {/* Número Crédito Constructor */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Número crédito constructor
          </label>
          <InputText
            value={
              form.numero_credito_constructor ?? ""
            }
            disabled={isDisabled}
            className="w-full form-input-presto"
            onChange={(e) =>
              onChange(
                "numero_credito_constructor",
                e.target.value
              )
            }
          />
        </div>

        {/* Descripción Constructor */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Descripción Constructor
          </label>
          <InputText
            value={
              form.descripcion_constructor ?? ""
            }
            maxLength={150}
            disabled={isDisabled}
            className="w-full form-input-presto"
            onChange={(e) =>
              onChange(
                "descripcion_constructor",
                e.target.value
              )
            }
          />
        </div>

        {/* Observaciones */}
        <div className="flex flex-col gap-1 md:col-span-3">
          <label className="font-semibold text-sm">
            Observaciones
          </label>
          <InputTextarea
            value={form.observaciones ?? ""}
            disabled={isDisabled}
            rows={4}
            autoResize
            className="form-textarea-presto w-full"
            onChange={(e) =>
              onChange(
                "observaciones",
                e.target.value
              )
            }
            placeholder="Escriba las observaciones del dictamen..."
          />
        </div>
      </div>
    </div>
  );
}