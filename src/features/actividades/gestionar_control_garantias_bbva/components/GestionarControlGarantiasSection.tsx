import { Dropdown } from "primereact/dropdown";
import { InputSwitch } from "primereact/inputswitch";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";

import type { GestionarControlGarantiasBbva } from "../models/gestionar_control_garantias_bbva";
import type { GestionarControlGarantiasControles } from "../models/catalogo";
import HistorialInteraccionesGarantias from "./HistorialInteraccionesGarantias";

interface Props {
  form: GestionarControlGarantiasBbva;
  isDisabled: boolean;
  controles: GestionarControlGarantiasControles;
  onChange: (field: keyof GestionarControlGarantiasBbva, value: any, shouldTouch?: boolean) => void;
  isInvalid: (field: keyof GestionarControlGarantiasBbva) => boolean;
  getError: (field: keyof GestionarControlGarantiasBbva) => string;
}

export default function GestionarControlGarantiasSection({
  form,
  isDisabled,
  controles,
  onChange,
  isInvalid,
  getError
}: Props) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Número Wizard *
          </label>
          <InputText
            value={form.numero_wizard ?? ""}
            disabled={isDisabled}
            className={`form-input-presto w-full ${
              isInvalid("numero_wizard") && "p-invalid"
            }`}
            onChange={(e) =>
              onChange(
                "numero_wizard",
                e.target.value
              )
            }
          />
          {isInvalid("numero_wizard") && (
            <small className="p-error">
              {getError("numero_wizard")}
            </small>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            CE / Canal / COH / Centro *
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Scoring *
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Fecha de Desembolso / Valor *
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Titular / CC Titular *
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            CO Oficina / Nombre Oficina *
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Zona / Territorial *
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Tipo de Crédito / Tipo de Desembolso *
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Proyecto / Constructora
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Director / Ejecutivo / Responsabilidad *
          </label>
          <InputText
            value=""
            disabled
            className="form-input-presto w-full bg-gray-100"
          />
        </div>

        <div className="flex items-center justify-between py-4">
          <label className="font-semibold text-sm">
            ¿Requiere Corrección de Registro? *
          </label>
          <InputSwitch
            checked={
              form.requiere_correccion_registro === true
            }
            disabled={isDisabled}
            onChange={(e) => {
              onChange(
                "requiere_correccion_registro",
                e.value
              );

              if (e.value) {
                onChange(
                  "requiere_gestion_avaluo",
                  undefined,
                  false
                );
              } else {
                onChange(
                  "tipologia_devolucion_abogado",
                  "",
                  false
                );
                onChange(
                  "pendiente",
                  "",
                  false
                );
              }
            }}
          />
        </div>

        <div />

        {form.requiere_correccion_registro && (
          <>
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">
                Tipología Pendiente Garantías *
              </label>

              <Dropdown
                value={form.tipologia_devolucion_abogado}
                options={controles.tipificacionDevolucionEscrituraAbogado}
                optionLabel="description"
                optionValue="code"
                filter={controles.tipificacionDevolucionEscrituraAbogado.length > 22}
                placeholder="Seleccione una tipología"
                disabled={isDisabled}
                className={`w-full form-dropdown-presto ${
                  isInvalid("tipologia_devolucion_abogado") && "p-invalid"
                }`}
                onChange={(e) =>
                  onChange(
                    "tipologia_devolucion_abogado",
                    e.value
                  )
                }
              />

              {isInvalid("tipologia_devolucion_abogado") && (
                <small className="p-error">
                  {getError("tipologia_devolucion_abogado")}
                </small>
              )}
            </div>


            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">
                Pendiente *
              </label>

              <Dropdown
                filter={controles.pendienteGarantias.length > 22}
                filterPlaceholder="Buscar pendiente..."
                value={form.pendiente}
                options={controles.pendienteGarantias}
                optionLabel="description"
                optionValue="code"
                placeholder="Seleccione un pendiente"
                disabled={isDisabled}
                className="w-full form-dropdown-presto"
                onChange={(e) =>
                  onChange(
                    "pendiente",
                    e.value
                  )
                }
              />
            </div>


            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">
                Responsable
              </label>

              <InputText
                value={
                  form.pendiente
                    ? form.pendiente.split("-")[0]
                    : ""
                }
                disabled
                className="form-input-presto w-full bg-gray-100"
              />
            </div>
          </>
        )}

        {form.requiere_correccion_registro === false && (
          <>
            <div className="flex items-center justify-between py-4">
              <label className="font-semibold text-sm">
                ¿Requiere Gestión de Avalúo? *
              </label>
              <InputSwitch
                checked={
                  form.requiere_gestion_avaluo === true
                }
                disabled={isDisabled}
                onChange={(e) =>
                  onChange(
                    "requiere_gestion_avaluo",
                    e.value
                  )
                }
              />
            </div>

            <div />
          </>
        )}

        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="font-semibold text-sm">
            Observaciones
          </label>
          <InputTextarea
            value={
              form.observaciones ?? ""
            }
            rows={4}
            autoResize
            disabled={isDisabled}
            className="form-textarea-presto w-full"
            onChange={(e) =>
              onChange(
                "observaciones",
                e.target.value
              )
            }
          />
        </div>
      </div>
      <HistorialInteraccionesGarantias  id_expediente={form.id_expediente} />
    </>
  );
}