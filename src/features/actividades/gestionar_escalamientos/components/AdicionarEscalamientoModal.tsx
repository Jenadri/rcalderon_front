import { useEffect, useState } from "react";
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
} from "../models/gestionar_escalamientos";

type Props = {
  visible: boolean;
  areas: EscalamientoArea[];
  aplicabilidad: AreaEscalamientoControl[];
  isSubmitting: boolean;
  onHide: () => void;
  onSubmit: (payload: AdicionarEscalamientoRequest) => Promise<string | null>;
};

const ESTADOS_TERMINALES = new Set([
  "COMPLETADA",
  "COMPLETED",
  "CANCELADA",
  "CANCELED",
]);

function normalizarEstado(estado: string | null | undefined): string {
  return (estado ?? "").trim().toUpperCase();
}

function esInstanciaActiva(area: EscalamientoArea): boolean {
  // Un registro sin estado todavía representa una instancia creada.
  // Solo Completed/Completada y Canceled/Cancelada liberan el tipo de SubFlow.
  return !ESTADOS_TERMINALES.has(normalizarEstado(area.estado));
}

export default function AdicionarEscalamientoModal({
  visible,
  areas,
  aplicabilidad,
  isSubmitting,
  onHide,
  onSubmit,
}: Props) {
  const [areaSeleccionada, setAreaSeleccionada] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (visible) {
      setAreaSeleccionada(null);
      setMotivo("");
      setErrorMessage("");
    }
  }, [visible]);

  const areasDisponibles = AREAS_ESCALAMIENTO.filter(({ key }) => {
    const yaExiste = areas.some(
      (area) => area.area === key && esInstanciaActiva(area),
    );

    return !yaExiste && getAreaAplicabilidad(key, aplicabilidad) !== 'No Aplica';
  });

  const handleGuardar = async () => {
    setErrorMessage("");

    if (!areaSeleccionada) {
      setErrorMessage("Debe seleccionar el área a escalar.");
      return;
    }

    if (!motivo.trim()) {
      setErrorMessage("Debe ingresar el motivo de escalamiento u observaciones.");
      return;
    }

    const errorFromSubmit = await onSubmit({ area: areaSeleccionada, datos_iniciales: motivo.trim() });

    if (errorFromSubmit === null) {
      onHide();
    } else {
      setErrorMessage(errorFromSubmit);
    }
  };

  const footer = (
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
        onClick={handleGuardar}
        disabled={isSubmitting}
      />
    </div>
  );

  return (
    <Dialog
      header="Adicionar Escalamiento"
      visible={visible}
      onHide={onHide}
      modal
      dismissableMask={false}
      draggable={false}
      resizable={false}
      className="w-full md:w-8/12 lg:w-6/12"
      footer={footer}
    >
      <div className="flex flex-col gap-4">
        {errorMessage && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Área a Escalar *</label>
          <Dropdown
            value={areaSeleccionada}
            options={areasDisponibles}
            optionLabel="label"
            optionValue="key"
            onChange={(e) => setAreaSeleccionada(e.value)}
            placeholder="Seleccione el área..."
            className="w-full form-dropdown-presto"
            filter={areasDisponibles.length > 22}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Motivo de Escalamiento / Observaciones *</label>
          <InputTextarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            rows={5}
            autoResize
            className="form-textarea-presto w-full"
            placeholder="Detalle la necesidad de intervención del área..."
          />
        </div>
      </div>
    </Dialog>
  );
}
