
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import {
  buildInitialDatosGeneralesLeasing,
  normalizeDatosGeneralesLeasing,
  type DatosGeneralesLeasing,
} from "../models/gestionLeasing";
import { useDatosGeneralesGestionLeasing } from "../hooks/useDatosGeneralesGestionLeasing";
import { useGuardarDatosGeneralesGestionLeasing } from "../hooks/useGuardarDatosGeneralesGestionLeasing";
import ProveedoresLeasingSection from "./ProveedoresLeasingSection";

type Props = {
  idExpediente: number;
  readOnly?: boolean;
};

export type DatosGeneralesGestionLeasingHandle = {
  guardar: () => Promise<boolean>;
};

const DatosGeneralesGestionLeasingComponent = forwardRef<DatosGeneralesGestionLeasingHandle, Props>(
  function DatosGeneralesGestionLeasingComponent({ idExpediente, readOnly = false }, ref) {
    const toast = useRef<Toast>(null);
    const hasHydratedRef = useRef(false);

    const [form, setForm] = useState<DatosGeneralesLeasing>(
      buildInitialDatosGeneralesLeasing(idExpediente),
    );
    const [isBusy, setIsBusy] = useState(false);

    const { data } = useDatosGeneralesGestionLeasing(idExpediente);
    const guardarMutation = useGuardarDatosGeneralesGestionLeasing();

    const effectiveDisabled = readOnly || isBusy;

    useEffect(() => {
      if (hasHydratedRef.current) return;

      if (data?.status && data.detail) {
        setForm(normalizeDatosGeneralesLeasing(data.detail, idExpediente));
        hasHydratedRef.current = true;
      } else if (data) {
        setForm(buildInitialDatosGeneralesLeasing(idExpediente));
        hasHydratedRef.current = true;
      }
    }, [data, idExpediente]);

    const updateField = <K extends keyof DatosGeneralesLeasing>(
      field: K,
      value: DatosGeneralesLeasing[K],
    ) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    };

    const guardar = async (): Promise<boolean> => {
      if (!idExpediente || idExpediente <= 0) {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: "El expediente es obligatorio.",
          life: 4000,
        });
        return false;
      }

      try {
        setIsBusy(true);
        const response = await guardarMutation.mutateAsync({ ...form, id_expediente: idExpediente });

        if (response.status) {
          toast.current?.show({
            severity: "success",
            summary: "Éxito",
            detail: "Datos Generales de Gestión Leasing guardados correctamente",
            life: 3000,
          });
          setForm(normalizeDatosGeneralesLeasing(response.detail ?? form, idExpediente));
          return true;
        }

        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo guardar la información.",
          life: 4000,
        });
        return false;
      } catch (error) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: getErrorMessage(error),
          life: 4000,
        });
        return false;
      } finally {
        setIsBusy(false);
      }
    };

    useImperativeHandle(ref, () => ({ guardar }));

    return (
      <div className="flex flex-col gap-4 py-2">
        <Toast ref={toast} />

        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-700">
          <i className="pi pi-map-marker" /> Datos Generales - Gestión Leasing
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              No. Radicado
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.no_radicado}
              disabled={effectiveDisabled}
              placeholder="No. Radicado..."
              onChange={(e) => updateField("no_radicado", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Marca Temporal
            </label>
            <input
              type="datetime-local"
              className="w-full form-input-presto"
              value={form.marca_temporal ?? ""}
              disabled={effectiveDisabled}
              onChange={(e) => updateField("marca_temporal", e.target.value || null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Dirección de Correo Electrónico
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.correo_electronico}
              disabled={effectiveDisabled}
              placeholder="correo@ejemplo.com"
              onChange={(e) => updateField("correo_electronico", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Línea</label>
            <InputText
              className="w-full form-input-presto"
              value={form.linea}
              disabled={effectiveDisabled}
              placeholder="Línea..."
              onChange={(e) => updateField("linea", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Scoring</label>
            <InputText
              className="w-full form-input-presto"
              value={form.scoring}
              disabled
              placeholder="Heredado de Información General"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Centro Hipotecario
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.centro_hipotecario}
              disabled={effectiveDisabled}
              placeholder="Centro Hipotecario..."
              onChange={(e) => updateField("centro_hipotecario", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Territorial
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.territorial}
              disabled={effectiveDisabled}
              placeholder="Territorial..."
              onChange={(e) => updateField("territorial", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Banca</label>
            <InputText
              className="w-full form-input-presto"
              value={form.banca}
              disabled={effectiveDisabled}
              placeholder="Banca..."
              onChange={(e) => updateField("banca", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Centro Causación
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.centro_causacion}
              disabled={effectiveDisabled}
              placeholder="Centro Causación..."
              onChange={(e) => updateField("centro_causacion", e.target.value)}
            />
          </div>
        </div>

        <div className="mt-5">
          <ProveedoresLeasingSection idExpediente={idExpediente} readOnly={effectiveDisabled} />
        </div>
      </div>
    );
  },
);

export default DatosGeneralesGestionLeasingComponent;


