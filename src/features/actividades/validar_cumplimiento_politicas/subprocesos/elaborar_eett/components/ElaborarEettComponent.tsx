
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import ElaboracionEettSection from "./ElaboracionEettSection";
import {
  buildInitialElaboracionEett,
  normalizeElaboracionEett,
  validateAvanzarElaboracionEett,
  requiereTipologiaEett,
  type ElaboracionEett,
} from "../models/elaborar_eett";
import { useElaborarEett } from "../hooks/useElaborarEett";
import { useUpsertElaborarEett } from "../hooks/useUpsertElaborarEett";
import { useAvanzarElaborarEett } from "../hooks/useAvanzarElaborarEett";
import { useCasuisticaEett, useControlesElaborarEett } from "../hooks/useCatalogosElaborarEett";

type Props = {
  idExpediente: number;
  onAdvanced?: () => void | Promise<void>;
};

export default function ElaborarEettComponent({ idExpediente, onAdvanced }: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hasHydratedRef = useRef(false);

  const [form, setForm] = useState<ElaboracionEett>(buildInitialElaboracionEett(idExpediente));
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [isDisabled, setIsDisabled] = useState(true);
  const [isBusy, setIsBusy] = useState(false);

  const { data } = useElaborarEett(idExpediente);
  const guardarMutation = useUpsertElaborarEett();
  const avanzarMutation = useAvanzarElaborarEett();

  const showTipologia = requiereTipologiaEett(form.id_concepto_estudio_titulos);
  const showCasuistica = showTipologia && !!form.id_tipologia;

  const { data: controlesData, isLoading: isLoadingControles } = useControlesElaborarEett();
  const { data: casuisticaData, isLoading: isLoadingCasuistica } = useCasuisticaEett(
    form.id_tipologia,
    showCasuistica,
  );

  const controles = controlesData?.status ? controlesData.detail : null;
  const conceptoOptions = controles?.conceptosEstudioTitulos ?? [];
  const tipologiaOptions = controles?.tipologiasEett ?? [];
  const casuisticaOptions = casuisticaData?.status ? casuisticaData.detail ?? [] : [];

  useEffect(() => {
    if (hasHydratedRef.current) return;
    if (!data) return;

    if (data.status && data.detail && Number(data.detail.id) > 0) {
      setForm(normalizeElaboracionEett(data.detail, idExpediente));
      setIsDisabled(true);
    } else {
      setForm(buildInitialElaboracionEett(idExpediente));
      setIsDisabled(false);
    }
    hasHydratedRef.current = true;
  }, [data, idExpediente]);

  const clearInvalid = (field: string) => {
    setInvalidFields((prev) => {
      if (!prev.has(field)) return prev;
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };

  const handleConceptoChange = (value: string) => {
    clearInvalid("id_concepto_estudio_titulos");
    setForm((prev) => {
      if (requiereTipologiaEett(value)) {
        return { ...prev, id_concepto_estudio_titulos: value };
      }
      return {
        ...prev,
        id_concepto_estudio_titulos: value,
        id_tipologia: null,
        id_casuistica: null,
      };
    });
  };

  const handleTipologiaChange = (value: string | null) => {
    clearInvalid("id_tipologia");
    setForm((prev) => ({ ...prev, id_tipologia: value, id_casuistica: null }));
  };

  const handleCasuisticaChange = (value: string | null) => {
    clearInvalid("id_casuistica");
    setForm((prev) => ({ ...prev, id_casuistica: value }));
  };

  const handleObservacionesChange = (value: string) => {
    setForm((prev) => ({ ...prev, observaciones: value }));
  };

  const handleEditar = () => {
    setInvalidFields(new Set());
    setIsDisabled(false);
  };

  const handleGuardar = async () => {
    try {
      setIsBusy(true);
      const response = await guardarMutation.mutateAsync({ ...form, id_expediente: idExpediente });

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: response.message || "Progreso guardado",
          life: 3000,
        });
        setForm(normalizeElaboracionEett(response.detail ?? form, idExpediente));
        setIsDisabled(true);
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo guardar la Elaboración de EETT.",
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
    const missing = validateAvanzarElaboracionEett(form);
    if (form.id <= 0 || missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail:
          form.id <= 0
            ? "Debe guardar la Elaboración de EETT antes de avanzar."
            : "Datos Obligatorios Faltantes",
        life: 4000,
      });
      return;
    }

    setInvalidFields(new Set());

    try {
      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (response.status) {
        await onAdvanced?.();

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
        Elaborar EETT
      </h3>

      <ElaboracionEettSection
        value={form}
        disabled={isDisabled || isBusy}
        conceptoOptions={conceptoOptions}
        tipologiaOptions={tipologiaOptions}
        casuisticaOptions={casuisticaOptions}
        showTipologia={showTipologia}
        loadingConcepto={isLoadingControles}
        loadingTipologia={isLoadingControles}
        loadingCasuistica={isLoadingCasuistica}
        invalidFields={invalidFields}
        onConceptoChange={handleConceptoChange}
        onTipologiaChange={handleTipologiaChange}
        onCasuisticaChange={handleCasuisticaChange}
        onObservacionesChange={handleObservacionesChange}
      />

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


