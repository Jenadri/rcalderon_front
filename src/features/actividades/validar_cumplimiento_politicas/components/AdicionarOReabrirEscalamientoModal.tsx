import { useState } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import {
  AREAS_ESCALAMIENTO,
  getAreaAplicabilidad,
  type AdicionarEscalamientoRequest,
  type AreaEscalamientoControl,
  type EscalamientoArea,
} from "../models/validarCumplimientoPoliticas";

interface Props {
  visible: boolean;
  areas: EscalamientoArea[];
  aplicabilidad: AreaEscalamientoControl[];
  isSubmitting: boolean;
  onHide: () => void;
  onSubmit: (payload: AdicionarEscalamientoRequest) => Promise<string | null>;
}

export default function AdicionarOReabrirEscalamientoModal({
  visible,
  areas,
  aplicabilidad,
  isSubmitting,
  onHide,
  onSubmit,
}: Props) {
  const [area, setArea] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");

  const options = AREAS_ESCALAMIENTO.filter(({ key }) => {
    if (getAreaAplicabilidad(key, aplicabilidad) === "No Aplica") return false;
    const tieneEscalamientoActivo = areas.some(
      (item) =>
        item.area === key &&
        item.estado?.trim().toLocaleLowerCase() === "activa",
    );
    return !tieneEscalamientoActivo;
  }).map((option) => ({
    ...option,
    label: areas.some((item) => item.area === option.key)
      ? `${option.label} (Reabrir)`
      : option.label,
  }));
  const handleSubmit = async (): Promise<void> => {
    if (!area || !motivo.trim()) {
      setError("Debe seleccionar un área e ingresar el motivo.");
      return;
    }
    const submitError = await onSubmit({
      area,
      datos_iniciales: motivo.trim(),
    });
    if (submitError) {
      setError(submitError);
      return;
    }
    onHide();
  };
  const handleShow = (): void => {
    setArea(null);
    setMotivo("");
    setError("");
  };

  return (
    <Dialog
      header="Adicionar o Reabrir Escalamiento"
      visible={visible}
      onShow={handleShow}
      onHide={onHide}
      modal
      className="w-full md:w-8/12 lg:w-6/12"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            label="Cancelar"
            icon="pi pi-times"
            severity="secondary"
            outlined
            onClick={onHide}
          />
          <Button
            type="button"
            label={isSubmitting ? "Guardando..." : "Guardar"}
            icon="pi pi-save"
            severity="success"
            onClick={handleSubmit}
            disabled={isSubmitting}
          />
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Área *
          <Dropdown
            value={area}
            options={options}
            optionLabel="label"
            optionValue="key"
            onChange={(event) => setArea(event.value)}
            placeholder="Seleccione el área..."
            className="form-dropdown-presto w-full"
            filter={options.length > 22}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Motivo / Observaciones *
          <InputTextarea
            value={motivo}
            onChange={(event) => setMotivo(event.target.value)}
            rows={5}
            autoResize
            className="form-textarea-presto w-full"
            placeholder={
              "Detalle la necesidad de intervenci\u00f3n del \u00e1rea..."
            }
          />
        </label>
      </div>
    </Dialog>
  );
}
