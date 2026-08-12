
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Calendar } from "primereact/calendar";

import type { RadicarOfertaVinculanteBbva } from "../models/radicar_oferta_vinculante_bbva";
import { RadicarOfertaVinculanteControles } from "../models/catalogo";
import { EncabezadoDTO } from "@/features/encabezado/models/encabezado";

interface Props {
  form: RadicarOfertaVinculanteBbva;
  encabezado?: EncabezadoDTO | null;
  controles: RadicarOfertaVinculanteControles;
  isDisabled: boolean;
  onChange: (
    field: keyof RadicarOfertaVinculanteBbva,
    value: any,
    shouldTouch?: boolean
  ) => void;
  isInvalid: (field: keyof RadicarOfertaVinculanteBbva) => boolean;
  getError: (field: keyof RadicarOfertaVinculanteBbva) => string;
}

export default function RadicarOfertaVinculanteSection({
  form,
  encabezado,
  controles,
  isDisabled,
  onChange,
  isInvalid,
  getError
}: Props) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Saldo */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Saldo *</label>
          <InputNumber
            value={form.saldo}
            disabled={isDisabled}
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="w-full"
            inputClassName={`w-full form-input-presto ${isInvalid("saldo") ? "p-invalid" : ""}`} // Clases aplicadas directamente al <input>
            onValueChange={(e) => onChange("saldo", e.value)}
          />
          {isInvalid("saldo") && (
            <small className="p-error">{getError("saldo")}</small>
          )}
        </div>

        {/* Scoring */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Scoring</label>
          <InputText
            value={encabezado?.id_scoring ?? ""}
            disabled={isDisabled}
            readOnly
            className="w-full form-input-presto"
          />

        </div>

        {/* Subproducto */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Subproducto</label>
          <InputText
            value={encabezado?.id_tipo_sub_producto ?? ""}
            disabled={isDisabled}
            readOnly
            className="w-full form-input-presto"
          />

        </div>

        {/* Canal */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Canal</label>
          <InputText
            value={encabezado?.canal_originacion ?? ""}
            disabled={isDisabled}
            readOnly
            className="w-full form-input-presto"
          />

        </div>

        {/* Oficina */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Oficina</label>
          <InputText
            value={[
              encabezado?.codigo_oficina_bbva,
              encabezado?.descripcion_oficina_bbva
            ].filter(Boolean).join(" - ")}
            disabled={isDisabled}
            readOnly
            className="w-full form-input-presto"
          />
        </div>


        {/* Regional */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Regional *</label>
          <Dropdown
            value={form.regional}
            filter
            filterPlaceholder="Buscar regional..."
            options={controles.regionales}
            optionLabel="description"
            optionValue="code"
            placeholder="Seleccione una regional"
            disabled={isDisabled}
            className={`w-full form-dropdown-presto ${isInvalid("regional") && "p-invalid"}`}
            onChange={(e) => onChange("regional", e.value)}
          />
          {isInvalid("regional") && (
            <small className="p-error">{getError("regional")}</small>
          )}
        </div>

        {/* Fecha de Radicación */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Fecha de Radicación *</label>
          <Calendar
            value={form.fecha_radicacion ? new Date(form.fecha_radicacion) : null}
            disabled={isDisabled}
            dateFormat="dd/mm/yy"
            className={`w-full ${isInvalid("fecha_radicacion") && "p-invalid"}`}
            onChange={(e) => onChange("fecha_radicacion", e.value)}
          />
          {isInvalid("fecha_radicacion") && (
            <small className="p-error">{getError("fecha_radicacion")}</small>
          )}
        </div>

        {/* Entidad */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Entidad *</label>
          <Dropdown
            value={form.entidad}
            filter
            filterPlaceholder="Buscar entidad..."
            options={controles.entidad_bancaria}
            optionLabel="description"
            optionValue="code"
            placeholder="Seleccione entidad"
            disabled={isDisabled}
            className={`w-full form-dropdown-presto ${isInvalid("entidad") && "p-invalid"}`}
            onChange={(e) => onChange("entidad", e.value)}
          />
          {isInvalid("entidad") && (
            <small className="p-error">{getError("entidad")}</small>
          )}
        </div>

        {/* Observaciones Radicación */}
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="font-semibold text-sm">Observaciones Radicación</label>
          <InputTextarea
            value={form.observaciones_radicacion ?? ""}
            rows={4}
            autoResize
            disabled={isDisabled}
            className="w-full form-textarea-presto"
            onChange={(e) => onChange("observaciones_radicacion", e.target.value)}
          />
        </div>

      </div>
    </div>
  );
}

