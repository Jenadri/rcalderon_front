
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import {
  buildInitialDatosGeneralesCompraCartera,
  normalizeDatosGeneralesCompraCartera,
  MATRICULAS_MIN,
  MATRICULAS_MAX,
  type DatosGeneralesCompraCartera,
} from "../models/gestionCompraCartera";
import { useDatosGeneralesGestionCompraCartera } from "../hooks/useDatosGeneralesGestionCompraCartera";
import { useGuardarDatosGeneralesGestionCompraCartera } from "../hooks/useGuardarDatosGeneralesGestionCompraCartera";

type Props = {
  idExpediente: number;
  readOnly?: boolean;
};

export type DatosGeneralesGestionCompraCarteraHandle = {
  guardar: () => Promise<boolean>;
};

const DatosGeneralesGestionCompraCarteraComponent = forwardRef<
  DatosGeneralesGestionCompraCarteraHandle,
  Props
>(function DatosGeneralesGestionCompraCarteraComponent({ idExpediente, readOnly = false }, ref) {
  const toast = useRef<Toast>(null);
  const hasHydratedRef = useRef(false);

  const [form, setForm] = useState<DatosGeneralesCompraCartera>(
    buildInitialDatosGeneralesCompraCartera(idExpediente),
  );
  const [isBusy, setIsBusy] = useState(false);

  const { data } = useDatosGeneralesGestionCompraCartera(idExpediente);
  const guardarMutation = useGuardarDatosGeneralesGestionCompraCartera();
  const effectiveDisabled = readOnly || isBusy;

  useEffect(() => {
    if (hasHydratedRef.current) return;

    if (data?.status && data.detail) {
      setForm(normalizeDatosGeneralesCompraCartera(data.detail, idExpediente));
      hasHydratedRef.current = true;
    } else if (data) {
      setForm(buildInitialDatosGeneralesCompraCartera(idExpediente));
      hasHydratedRef.current = true;
    }
  }, [data, idExpediente]);

  const updateField = <K extends keyof DatosGeneralesCompraCartera>(
    field: K,
    value: DatosGeneralesCompraCartera[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateMatricula = (index: number, value: string) => {
    setForm((prev) => ({
      ...prev,
      matriculas_inmobiliarias: prev.matriculas_inmobiliarias.map((m, i) =>
        i === index ? value : m,
      ),
    }));
  };

  const agregarMatricula = () => {
    setForm((prev) =>
      prev.matriculas_inmobiliarias.length >= MATRICULAS_MAX
        ? prev
        : { ...prev, matriculas_inmobiliarias: [...prev.matriculas_inmobiliarias, ""] },
    );
  };

  const eliminarMatricula = (index: number) => {
    setForm((prev) =>
      prev.matriculas_inmobiliarias.length <= MATRICULAS_MIN
        ? prev
        : {
            ...prev,
            matriculas_inmobiliarias: prev.matriculas_inmobiliarias.filter((_, i) => i !== index),
          },
    );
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
          detail: "Datos Generales de Gestión Compra de Cartera guardados correctamente",
          life: 3000,
        });
        setForm(normalizeDatosGeneralesCompraCartera(response.detail ?? form, idExpediente));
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
        <i className="pi pi-map-marker" /> Datos Generales - Gestión Compra de Cartera
      </h3>

      <div className="flex flex-col gap-1 md:w-1/2">
        <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Nro. Obligación a Comprar
        </label>
        <InputText
          className="w-full form-input-presto"
          value={form.nro_obligacion_comprar}
          disabled={effectiveDisabled}
          onChange={(e) => updateField("nro_obligacion_comprar", e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Matrícula Inmobiliaria{" "}
          <span className="normal-case font-normal text-gray-400">
            (mínimo {MATRICULAS_MIN}, máximo {MATRICULAS_MAX})
          </span>
        </label>

        {form.matriculas_inmobiliarias.map((matricula, index) => (
          <div key={index} className="flex items-center gap-2 md:w-1/2">
            <InputText
              className="w-full form-input-presto"
              value={matricula}
              disabled={effectiveDisabled}
              onChange={(e) => updateMatricula(index, e.target.value)}
            />
            <Button
              type="button"
              icon="pi pi-trash"
              severity="danger"
              text
              disabled={effectiveDisabled || form.matriculas_inmobiliarias.length <= MATRICULAS_MIN}
              onClick={() => eliminarMatricula(index)}
            />
          </div>
        ))}

        <div>
          <Button
            type="button"
            label="Agregar Matrícula"
            icon="pi pi-plus"
            severity="info"
            text
            disabled={effectiveDisabled || form.matriculas_inmobiliarias.length >= MATRICULAS_MAX}
            onClick={agregarMatricula}
          />
        </div>
      </div>
    </div>
  );
});

export default DatosGeneralesGestionCompraCarteraComponent;


