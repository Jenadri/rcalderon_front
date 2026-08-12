import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import type { ValidarOfertaVinculanteBbva } from "../models/validar_oferta_vinculante_bbva";
import type { ValidarOfertaVinculanteControles } from "../models/catalogo";

interface Props {
  form: ValidarOfertaVinculanteBbva;
  isDisabled: boolean;
  controles: ValidarOfertaVinculanteControles;
  onChange: (field: keyof ValidarOfertaVinculanteBbva, value: any, shouldTouch?: boolean) => void; // ◄ Soportando el tercer parámetro
  isInvalid: (field: keyof ValidarOfertaVinculanteBbva) => boolean;
  getError: (field: keyof ValidarOfertaVinculanteBbva) => string;
}

export default function ValidarOfertaVinculanteSection({ form, isDisabled, controles, onChange, isInvalid, getError }: Props) {
  const esNoFavorable = form.concepto === "NO_FAVORABLE";
  const casuisticasDisponibles = controles.casuisticasDevolucion.filter(x => x.parent_code === form.tipologia_devolucion);

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Concepto *</label>
          <Dropdown
            value={form.concepto}
            options={controles.conceptosOfertaVinculante}
            optionLabel="description"
            optionValue="code"
            filter={(controles.conceptosOfertaVinculante ?? []).length > 22}
            placeholder="Seleccione un concepto"
            disabled={isDisabled}
            className={`w-full form-dropdown-presto ${isInvalid("concepto") && "p-invalid"}`}
            onChange={(e) => {
              onChange("concepto", e.value);
              if (e.value !== "NO_FAVORABLE") {
                onChange("tipologia_devolucion", "", false);
                onChange("casuistica_devolucion", "", false);
              }
            }}
          />

          {isInvalid("concepto") && (
            <small className="p-error">{getError("concepto")}</small>
          )}
        </div>

        {esNoFavorable && (
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Tipología de Devolución *</label>
            <Dropdown
              value={form.tipologia_devolucion}
              options={controles.tipologiasDevolucion}
              optionLabel="description"
              optionValue="code"
              filter={(controles.tipologiasDevolucion ?? []).length > 22}
              placeholder="Seleccione una tipología"
              disabled={isDisabled}
              className={`w-full form-dropdown-presto ${isInvalid("tipologia_devolucion") && "p-invalid"}`}
              onChange={(e) => {
                onChange("tipologia_devolucion", e.value);
                onChange("casuistica_devolucion", "", false); // ◄ Limpieza silenciosa
              }}
            />
            {isInvalid("tipologia_devolucion") && (
              <small className="p-error">{getError("tipologia_devolucion")}</small>
            )}
          </div>
        )}

        {esNoFavorable && (
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Casuística de Devolución *</label>
            <Dropdown
              value={form.casuistica_devolucion}
              options={casuisticasDisponibles}
              optionLabel="description"
              optionValue="code"
              filter={casuisticasDisponibles.length > 22}
              placeholder={!form.tipologia_devolucion ? "Seleccione primero una tipología" : "Seleccione una casuística"}
              disabled={isDisabled || !form.tipologia_devolucion}
              className={`w-full form-dropdown-presto ${isInvalid("casuistica_devolucion") && "p-invalid"}`}
              onChange={(e) => onChange("casuistica_devolucion", e.value)}
            />
            {isInvalid("casuistica_devolucion") && (
              <small className="p-error">{getError("casuistica_devolucion")}</small>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="font-semibold text-sm">Observaciones</label>
          <InputTextarea
            value={form.observaciones ?? ""}
            rows={4}
            autoResize
            disabled={isDisabled}
            className={`w-full form-textarea-presto ${isInvalid("observaciones") && "p-invalid"}`}
            placeholder="Ingrese una observación"
            onChange={(e) => onChange("observaciones", e.target.value)}
          />
          {isInvalid("observaciones") && (
            <small className="p-error">{getError("observaciones")}</small>
          )}
        </div>

      </div>
    </div>
  );
}