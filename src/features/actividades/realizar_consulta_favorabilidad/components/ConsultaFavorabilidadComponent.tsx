import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import {
  buildInitialConsultaFavorabilidad,
  normalizeConsultaFavorabilidad,
  validateGuardarConsultaFavorabilidad,
  CONCEPTO_RIESGOS_FAVORABLE,
  type ConsultaFavorabilidad,
} from "../models/consultaFavorabilidad";
import { useConsultaFavorabilidad } from "../hooks/useConsultaFavorabilidad";
import { useConsultaFavorabilidadControles } from "../hooks/useConsultaFavorabilidadControles";
import { useGuardarConsultaFavorabilidad } from "../hooks/useGuardarConsultaFavorabilidad";
import { useAvanzarConsultaFavorabilidad } from "../hooks/useAvanzarConsultaFavorabilidad";

type Props = {
  idExpediente: number;
  onAdvanced?: (nextActivityId?: string | null) => void | Promise<void>;
};

export default function ConsultaFavorabilidadComponent({ idExpediente, onAdvanced }: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hasHydratedRef = useRef(false);

  const [form, setForm] = useState<ConsultaFavorabilidad>(
    buildInitialConsultaFavorabilidad(idExpediente),
  );
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [isDisabled, setIsDisabled] = useState(true);
  const [isBusy, setIsBusy] = useState(false);

  const { data } = useConsultaFavorabilidad(idExpediente);
  const { data: controlesData } = useConsultaFavorabilidadControles(idExpediente);
  const guardarMutation = useGuardarConsultaFavorabilidad();
  const avanzarMutation = useAvanzarConsultaFavorabilidad();

  const controles = controlesData?.status ? controlesData.detail : null;
  const conceptos = controles?.conceptos_riesgos ?? [];
  const tipologias = controles?.tipologias ?? [];
  const casuisticas = controles?.casuisticas ?? [];

  useEffect(() => {
    if (hasHydratedRef.current) return;

    if (data?.status && data.detail) {
      setForm(normalizeConsultaFavorabilidad(data.detail, idExpediente));
      setIsDisabled(true);
      hasHydratedRef.current = true;
    } else if (data) {
      setForm(buildInitialConsultaFavorabilidad(idExpediente));
      setIsDisabled(false);
      hasHydratedRef.current = true;
    }
  }, [data, idExpediente]);

  const updateField = <K extends keyof ConsultaFavorabilidad>(
    field: K,
    value: ConsultaFavorabilidad[K],
  ) => {
    setInvalidFields((prev) => {
      if (!prev.has(field as string)) return prev;
      const next = new Set(prev);
      next.delete(field as string);
      return next;
    });
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const selectedTipologia = tipologias.find((t) => t.id === form.id_tipologia_parametrica);
  const casuisticasFiltradas = selectedTipologia
    ? casuisticas.filter((c) => !c.parent_code || c.parent_code === selectedTipologia.code)
    : casuisticas;

  const esFavorable =
    (form.concepto_riesgos ?? "").toLowerCase() === CONCEPTO_RIESGOS_FAVORABLE.toLowerCase();

  const handleConceptoChange = (value: string | null) => {
    const esFavorableNuevo = (value ?? "").toLowerCase() === CONCEPTO_RIESGOS_FAVORABLE.toLowerCase();

    setInvalidFields((prev) => {
      if (prev.size === 0) return prev;
      const next = new Set(prev);
      next.delete("concepto_riesgos");
      if (esFavorableNuevo) {
        next.delete("id_tipologia_parametrica");
        next.delete("id_casuistica_parametrica");
        next.delete("observaciones_riesgo");
      }
      return next;
    });

    setForm((prev) => ({
      ...prev,
      concepto_riesgos: value,
      ...(esFavorableNuevo
        ? { id_tipologia_parametrica: null, id_casuistica_parametrica: null, observaciones_riesgo: null }
        : {}),
    }));
  };

  const handleEditar = () => {
    setInvalidFields(new Set());
    setIsDisabled(false);
  };

  const handleGuardar = async () => {
    const missing = validateGuardarConsultaFavorabilidad(form);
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
          detail: "Concepto de Riesgos guardado correctamente",
          life: 3000,
        });
        setForm(normalizeConsultaFavorabilidad(response.detail ?? form, idExpediente));
        setIsDisabled(true);
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo guardar el Concepto de Riesgos.",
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
    const missing = validateGuardarConsultaFavorabilidad(form);
    if (form.id <= 0 || missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "Debe guardar el Concepto de Riesgos antes de avanzar.",
        life: 4000,
      });
      return;
    }

    try {
      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (response.status) {
        const detail = response.detail;
        const nextActivityId =
          Array.isArray(detail) && detail.length > 0
            ? (
                detail[0] as {
                  id_actividad?: string | null;
                }
              ).id_actividad ?? null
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
        Concepto de Riesgos
      </h3>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Concepto Riesgos *</label>
        <Dropdown
          className={`w-full form-dropdown-presto${
            invalidFields.has("concepto_riesgos") ? " p-invalid" : ""
          }`}
          value={form.concepto_riesgos}
          options={conceptos}
          optionLabel="description"
          optionValue="code"
          filter={conceptos.length > 22}
          disabled={isDisabled || isBusy}
          placeholder="Seleccione"
          onChange={(e) => handleConceptoChange(e.value ?? null)}
        />
        {invalidFields.has("concepto_riesgos") && (
          <small className="text-red-600">Campo obligatorio</small>
        )}
      </div>

      {!esFavorable && (
        <>
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Tipología</label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_tipologia_parametrica}
              options={tipologias}
              optionLabel="description"
              optionValue="id"
              filter={tipologias.length > 22}
              disabled={isDisabled || isBusy}
              placeholder="Seleccione"
              onChange={(e) => {
                updateField("id_tipologia_parametrica", e.value ?? null);
                updateField("id_casuistica_parametrica", null);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Casuística</label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_casuistica_parametrica}
              options={casuisticasFiltradas}
              optionLabel="description"
              optionValue="id"
              filter={casuisticasFiltradas.length > 22}
              disabled={isDisabled || isBusy || !form.id_tipologia_parametrica}
              placeholder="Seleccione"
              onChange={(e) => updateField("id_casuistica_parametrica", e.value ?? null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Observaciones de Riesgo *</label>
            <InputTextarea
              className={`form-textarea-presto w-full${
                invalidFields.has("observaciones_riesgo") ? " p-invalid" : ""
              }`}
              value={form.observaciones_riesgo ?? ""}
              rows={4}
              autoResize
              disabled={isDisabled || isBusy}
              onChange={(e) => updateField("observaciones_riesgo", e.target.value)}
            />
            {invalidFields.has("observaciones_riesgo") && (
              <small className="text-red-600">Campo obligatorio</small>
            )}
          </div>
        </>
      )}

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
