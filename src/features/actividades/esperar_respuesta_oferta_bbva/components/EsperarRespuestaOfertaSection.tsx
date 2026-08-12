import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { Calendar } from "primereact/calendar";

import type { EsperarRespuestaOfertaBbva } from "../models/esperar_respuesta_oferta_bbva";
import type { EsperarRespuestaOfertaControles } from "../models/catalogo";
import { InputSwitch } from "primereact/inputswitch";


interface Props {
  form: EsperarRespuestaOfertaBbva;
  controles: EsperarRespuestaOfertaControles;
  isDisabled: boolean;

  onChange: (
    field: keyof EsperarRespuestaOfertaBbva,
    value: any,
    shouldTouch?: boolean
  ) => void;

  isInvalid: (
    field: keyof EsperarRespuestaOfertaBbva
  ) => boolean;

  getError: (
    field: keyof EsperarRespuestaOfertaBbva
  ) => string;
}


export default function EsperarRespuestaOfertaSection({
  form,
  controles,
  isDisabled,
  onChange,
  isInvalid,
  getError
}: Props) {


  const esNoFavorable =
    form.concepto === "NO_FAVORABLE";


  return (
    <div className="w-full">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">


        {/* Estado radicación */}
        <div className="flex flex-col gap-1">

          <label className="font-semibold text-sm">
            Estado de la radicación *
          </label>

          <Dropdown
            value={form.estado_radicacion}
            filter={controles.estadosRadicacion.length > 22}
            filterPlaceholder="Buscar estado..."
            options={controles.estadosRadicacion}
            optionLabel="description"
            optionValue="code"
            placeholder="Seleccione estado"
            disabled={isDisabled}
            className={`w-full form-dropdown-presto ${isInvalid("estado_radicacion")
              ? "p-invalid"
              : ""
              }`}
            onChange={(e) =>
              onChange(
                "estado_radicacion",
                e.value
              )
            }
          />

          {isInvalid("estado_radicacion") && (
            <small className="p-error">
              {getError("estado_radicacion")}
            </small>
          )}

        </div>




        {/* Fecha tentativa respuesta */}
        <div className="flex flex-col gap-1">

          <label className="font-semibold text-sm">
            Fecha tentativa de respuesta
          </label>

          <Calendar
            value={
              form.fecha_tentativa_respuesta
                ? new Date(form.fecha_tentativa_respuesta)
                : null
            }
            disabled={isDisabled}
            dateFormat="dd/mm/yy"
            className="w-full"
            onChange={(e) =>
              onChange(
                "fecha_tentativa_respuesta",
                e.value
              )
            }
          />

        </div>

        {/* Requiere cargue documental */}
        <div className="flex items-center justify-between py-4">

          <label className="font-semibold text-sm">
            ¿La respuesta requiere cargue documental?
          </label>

          <InputSwitch
            checked={form.requiere_cargue_documental === true}
            disabled={isDisabled}
            onChange={(e) =>
              onChange(
                "requiere_cargue_documental",
                e.value
              )
            }
          />

        </div>

        {/* Concepto */}
        <div className="flex flex-col gap-1">

          <label className="font-semibold text-sm">
            Concepto *
          </label>

          <Dropdown
            value={form.concepto}
            filter={controles.conceptosOfertaVinculante.length > 22}
            options={controles.conceptosOfertaVinculante}
            optionLabel="description"
            optionValue="code"
            placeholder="Seleccione concepto"
            disabled={isDisabled}
            className={`w-full form-dropdown-presto ${isInvalid("concepto")
              ? "p-invalid"
              : ""
              }`}
            onChange={(e) =>
              onChange(
                "concepto",
                e.value
              )
            }
          />

          {isInvalid("concepto") && (
            <small className="p-error">
              {getError("concepto")}
            </small>
          )}

        </div>







        {/* Tipología devolución */}
        {esNoFavorable && (

          <div className="flex flex-col gap-1">

            <label className="font-semibold text-sm">
              Tipología de Devolución *
            </label>

            <Dropdown
              value={form.tipologia_devolucion}
              filter={controles.tipologiasDevolucion.length > 22}
              filterPlaceholder="Buscar tipología..."
              options={controles.tipologiasDevolucion}
              optionLabel="description"
              optionValue="code"
              placeholder="Seleccione tipología"
              disabled={isDisabled}
              className={`w-full form-dropdown-presto ${isInvalid("tipologia_devolucion")
                ? "p-invalid"
                : ""
                }`}
              onChange={(e) =>
                onChange(
                  "tipologia_devolucion",
                  e.value
                )
              }
            />

            {isInvalid("tipologia_devolucion") && (
              <small className="p-error">
                {getError("tipologia_devolucion")}
              </small>
            )}

          </div>

        )}








        {/* Casuística devolución */}
        {esNoFavorable && (

          <div className="flex flex-col gap-1">

            <label className="font-semibold text-sm">
              Casuística de Devolución *
            </label>

            <Dropdown
              value={form.casuistica_devolucion}
              filter={controles.casuisticasDevolucion.length > 22}
              filterPlaceholder="Buscar casuística..."
              options={controles.casuisticasDevolucion}
              optionLabel="description"
              optionValue="code"
              placeholder="Seleccione casuística"
              disabled={isDisabled}
              className={`w-full form-dropdown-presto ${isInvalid("casuistica_devolucion")
                ? "p-invalid"
                : ""
                }`}
              onChange={(e) =>
                onChange(
                  "casuistica_devolucion",
                  e.value
                )
              }
            />

            {isInvalid("casuistica_devolucion") && (
              <small className="p-error">
                {getError("casuistica_devolucion")}
              </small>
            )}

          </div>

        )}









        {/* Observaciones */}
        {esNoFavorable && (

          <div className="flex flex-col gap-1 md:col-span-2">

            <label className="font-semibold text-sm">
              Observaciones *
            </label>

            <InputTextarea
              value={form.observaciones ?? ""}
              rows={4}
              autoResize
              disabled={isDisabled}
              className={`w-full form-textarea-presto ${isInvalid("observaciones")
                ? "p-invalid"
                : ""
                }`}
              onChange={(e) =>
                onChange(
                  "observaciones",
                  e.target.value
                )
              }
            />

            {isInvalid("observaciones") && (
              <small className="p-error">
                {getError("observaciones")}
              </small>
            )}

          </div>

        )}

      </div>

    </div>
  );
}