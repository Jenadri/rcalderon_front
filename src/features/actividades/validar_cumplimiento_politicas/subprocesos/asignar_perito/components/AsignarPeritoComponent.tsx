
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import {
  buildInitialAsignarPerito,
  normalizeAsignarPerito,
  validateGuardarAsignarPerito,
  requierePerito,
  ES_RECONSIDERACION_OPCIONES,
  ACCION_REQUERIDA_OPCIONES,
  type AsignarPerito,
} from "../models/AsignarPerito";
import {
  useAsignarPerito,
  useGuardarAsignarPerito,
  useAvanzarAsignarPerito,
} from "../hooks/useAsignarPerito";

type Props = {
  idExpediente: number;
  onAdvanced?: (nextActivityId?: string | null) => void | Promise<void>;
};

export default function AsignarPeritoComponent({ idExpediente, onAdvanced }: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hasHydratedRef = useRef(false);

  const [form, setForm] = useState<AsignarPerito>(buildInitialAsignarPerito(idExpediente));
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [isDisabled, setIsDisabled] = useState(true);
  const [isBusy, setIsBusy] = useState(false);

  const { data } = useAsignarPerito(idExpediente);
  const guardarMutation = useGuardarAsignarPerito();
  const avanzarMutation = useAvanzarAsignarPerito();

  useEffect(() => {
    if (hasHydratedRef.current) return;
    if (!data) return;

    if (data.status && data.detail && Number(data.detail.id) > 0) {
      setForm(normalizeAsignarPerito(data.detail, idExpediente));
      setIsDisabled(true);
    } else {
      setForm(buildInitialAsignarPerito(idExpediente));
      setIsDisabled(false);
    }
    hasHydratedRef.current = true;
  }, [data, idExpediente]);

  const updateField = <K extends keyof AsignarPerito>(field: K, value: AsignarPerito[K]) => {
    setInvalidFields((prev) => {
      if (!prev.has(field as string)) return prev;
      const next = new Set(prev);
      next.delete(field as string);
      return next;
    });
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const peritoRequerido = requierePerito(form);

  const handleEditar = () => {
    setInvalidFields(new Set());
    setIsDisabled(false);
  };

  const handleGuardar = async () => {
    const missing = validateGuardarAsignarPerito(form);
    if (missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "Datos Obligatorios Faltantes",
        life: 4000,
      });
      return;
    }

    setInvalidFields(new Set());

    try {
      setIsBusy(true);
      const response = await guardarMutation.mutateAsync(form);

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Asignación de Perito guardada correctamente",
          life: 3000,
        });
        setForm(normalizeAsignarPerito(response.detail ?? form, idExpediente));
        setIsDisabled(true);
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo guardar la Asignación de Perito.",
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzar = async () => {
    const missing = validateGuardarAsignarPerito(form);
    if (form.id <= 0 || missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "Debe guardar la Asignación de Perito antes de avanzar.",
        life: 4000,
      });
      return;
    }

    try {
      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (response.status) {
        const nextActivityId =
          Array.isArray(response.detail) && response.detail.length > 0
            ? response.detail[0]?.id_actividad ?? null
            : null;

        await onAdvanced?.(nextActivityId);

        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Actividad avanzada correctamente",
          life: 3000,
        });
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo avanzar la actividad.",
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => {
    navigate("/home/bandeja");
  };

  return (
    <div className="flex flex-col gap-4 py-2">
      <Toast ref={toast} />

      <h3 className="text-sm font-bold uppercase tracking-wide text-blue-700">
        Asignar Perito
      </h3>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Es Reconsideración *</label>
          <Dropdown
            className={`w-full form-dropdown-presto${
              invalidFields.has("es_reconsideracion") ? " p-invalid" : ""
            }`}
            value={form.es_reconsideracion}
            options={ES_RECONSIDERACION_OPCIONES}
            optionLabel="label"
            optionValue="value"
            disabled={isDisabled || isBusy}
            placeholder="Seleccione"
            onChange={(e) => updateField("es_reconsideracion", e.value ?? null)}
          />
          {invalidFields.has("es_reconsideracion") && (
            <small className="text-red-600">Campo obligatorio</small>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Acción Requerida *</label>
          <Dropdown
            className={`w-full form-dropdown-presto${
              invalidFields.has("accion_requerida") ? " p-invalid" : ""
            }`}
            value={form.accion_requerida}
            options={ACCION_REQUERIDA_OPCIONES}
            optionLabel="label"
            optionValue="value"
            disabled={isDisabled || isBusy}
            placeholder="Seleccione"
            onChange={(e) => updateField("accion_requerida", e.value ?? null)}
          />
          {invalidFields.has("accion_requerida") && (
            <small className="text-red-600">Campo obligatorio</small>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Nombre del Perito{peritoRequerido ? " *" : ""}
          </label>
          <InputText
            className={`form-input-presto w-full${
              invalidFields.has("nombre_perito") ? " p-invalid" : ""
            }`}
            value={form.nombre_perito ?? ""}
            disabled={isDisabled || isBusy}
            onChange={(e) => updateField("nombre_perito", e.target.value)}
          />
          {invalidFields.has("nombre_perito") && (
            <small className="text-red-600">Campo obligatorio</small>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">
            Correo del Perito{peritoRequerido ? " *" : ""}
          </label>
          <InputText
            className={`form-input-presto w-full${
              invalidFields.has("correo_perito") ? " p-invalid" : ""
            }`}
            value={form.correo_perito ?? ""}
            disabled={isDisabled || isBusy}
            onChange={(e) => updateField("correo_perito", e.target.value)}
          />
          {invalidFields.has("correo_perito") && (
            <small className="text-red-600">Campo obligatorio</small>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Teléfono del Perito</label>
          <InputText
            className="form-input-presto w-full"
            value={form.telefono_perito ?? ""}
            disabled={isDisabled || isBusy}
            onChange={(e) => updateField("telefono_perito", e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Observaciones</label>
        <InputTextarea
          className="form-textarea-presto w-full"
          value={form.observaciones ?? ""}
          rows={4}
          autoResize
          disabled={isDisabled || isBusy}
          onChange={(e) => updateField("observaciones", e.target.value)}
        />
      </div>

      <FormActions
        isDisabled={isDisabled}
        canAdvance={form.id > 0}
        isBusy={isBusy}
        saveIsPending={guardarMutation.isPending}
        avanzarIsPending={avanzarMutation.isPending}
        onEditar={handleEditar}
        onGuardar={handleGuardar}
        onAvanzar={handleAvanzar}
        onSalir={handleSalir}
      />
    </div>
  );
}


