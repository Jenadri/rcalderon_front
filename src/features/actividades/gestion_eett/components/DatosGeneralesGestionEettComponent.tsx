import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import {
  buildInitialGestionEett,
  normalizeGestionEett,
  type GestionEett,
} from "../models/gestionEett";
import { useDatosGeneralesGestionEett } from "../hooks/useDatosGeneralesGestionEett";
import { useGuardarGestionEett } from "../hooks/useGuardarGestionEett";

type Props = {
  idExpediente: number;
  readOnly?: boolean;
};

export type DatosGeneralesGestionEettHandle = {
  guardar: () => Promise<boolean>;
};

const mostrar = (value: string | null | undefined): string =>
  value === null || value === undefined || value === "" ? "—" : value;

const DatosGeneralesGestionEettComponent = forwardRef<DatosGeneralesGestionEettHandle, Props>(
  function DatosGeneralesGestionEettComponent({ idExpediente, readOnly = false }, ref) {
    const toast = useRef<Toast>(null);
    const hasHydratedRef = useRef(false);

    const [form, setForm] = useState<GestionEett>(buildInitialGestionEett(idExpediente));
    const [isBusy, setIsBusy] = useState(false);

    const { data } = useDatosGeneralesGestionEett(idExpediente);
    const guardarMutation = useGuardarGestionEett();

    const effectiveDisabled = readOnly || isBusy;

    useEffect(() => {
      if (hasHydratedRef.current) return;

      if (data?.status && data.detail) {
        setForm(normalizeGestionEett(data.detail, idExpediente));
        hasHydratedRef.current = true;
      } else if (data) {
        setForm(buildInitialGestionEett(idExpediente));
        hasHydratedRef.current = true;
      }
    }, [data, idExpediente]);

    const updateField = <K extends keyof GestionEett>(field: K, value: GestionEett[K]) => {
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

      if (
        form.monto_solicitado !== null && form.monto_otorgado !== null &&
        form.monto_solicitado > form.monto_otorgado
      ) {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: "El monto solicitado no puede ser superior al monto otorgado.",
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
            detail: "Datos Generales de Gestión EETT guardados correctamente",
            life: 3000,
          });
          setForm((prev) => {
            const saved = normalizeGestionEett(response.detail ?? prev, idExpediente);
            return {
              ...saved,
              canal: saved.canal ?? prev.canal,
              legalizacion_coh: saved.legalizacion_coh ?? prev.legalizacion_coh,
              abogado_asignado: saved.abogado_asignado ?? prev.abogado_asignado,
              monto_otorgado: saved.monto_otorgado ?? prev.monto_otorgado,
            };
          });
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
          <i className="pi pi-map-marker" /> Datos Generales - Gestión EETT
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Canal</label>
            <InputText
              className="w-full form-input-presto"
              value={mostrar(form.canal)}
              disabled
              placeholder="Heredado de Información General"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Legalización COH
            </label>
            <InputText
              className="w-full form-input-presto"
              value={mostrar(form.legalizacion_coh)}
              disabled
              placeholder="Calculado por oficina (L57)"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Valor del Inmueble
            </label>
            <InputNumber
              className="w-full"
              inputClassName="w-full form-input-presto"
              value={form.valor_inmueble}
              disabled={effectiveDisabled}
              mode="decimal"
              minFractionDigits={0}
              placeholder="Ingrese el valor..."
              onValueChange={(e) => updateField("valor_inmueble", e.value ?? null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Monto Otorgado
            </label>
             <InputNumber
              className="w-full"
              inputClassName="w-full form-input-presto"
              value={form.monto_solicitado ?? form.monto_otorgado}
              disabled={effectiveDisabled}
              mode="decimal"
              minFractionDigits={0}
              max={form.monto_otorgado ?? 0}
              placeholder="Ingrese el monto..."
              onValueChange={(e) =>
                updateField("monto_solicitado", e.value ?? null)
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Abogado Asignado
            </label>
            <InputText
              className="w-full form-input-presto"
              value={mostrar(form.abogado_asignado)}
              disabled
              placeholder="Heredado del Asignador de Abogado"
            />
          </div>
        </div>
      </div>
    );
  },
);

export default DatosGeneralesGestionEettComponent;
