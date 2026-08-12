import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";

import FormActions from "@/shared/components/FormActions";
import EmitirVbInmueblesForm from "./EmitirVbInmueblesForm";
import EmitirVbInmueblesLecturaSection from "./EmitirVbInmueblesLecturaSection";
import {
  EMITIR_VB_INMUEBLES_ACTIVITY_ID,
  buildInitialState,
  getValidationMessage,
  normalizeEmitirVbInmuebles,
  validateEmitirVbInmueblesFields,
  type EmitirVbInmueblesConEncabezado,
} from "../models/emitir_vb_inmuebles";
import {
  EMPTY_CONTROLES_EMITIR_VB_INMUEBLES,
  normalizeTipologiaOptions,
  type EmitirVbInmueblesFormControles,
} from "../models/catalogos";
import { useEmitirVbInmuebles } from "../hooks/useEmitirVbInmuebles";
import { useControlesEmitirVbInmuebles } from "../hooks/useControlesEmitirVbInmuebles";
import { useUpsertEmitirVbInmuebles } from "../hooks/useUpsertEmitirVbInmuebles";
import { useAvanzarEmitirVbInmuebles } from "../hooks/useAvanzarEmitirVbInmuebles";

type Props = {
  idExpediente: number;
  disabled?: boolean;
  onAdvanced?: () => void;
};

export default function EmitirVbInmueblesSection({ idExpediente, disabled = false, onAdvanced }: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const id_expediente = idExpediente;

  const [form, setForm] = useState<EmitirVbInmueblesConEncabezado>(
    buildInitialState(id_expediente),
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [messageSeverity, setMessageSeverity] = useState<"warn" | "error">(
    "error",
  );
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [isDisabled, setIsDisabled] = useState(true);
  const [canAdvance, setCanAdvance] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const hasHydratedRef = useRef(false);
  const currentExpedienteRef = useRef<number>(id_expediente);

  const actividadQuery = useEmitirVbInmuebles(id_expediente);
  const controlesQuery = useControlesEmitirVbInmuebles();
  const saveMutation = useUpsertEmitirVbInmuebles();
  const avanzarMutation = useAvanzarEmitirVbInmuebles();

  const { data, isLoading } = actividadQuery;
  const { data: controlesData } = controlesQuery;

  const hydrateActividad = (detail: unknown) => {
    const nextState = normalizeEmitirVbInmuebles(detail, id_expediente);
    setForm(nextState);
    return nextState;
  };

  const apiControles =
    controlesData?.status && controlesData.detail
      ? controlesData.detail
      : EMPTY_CONTROLES_EMITIR_VB_INMUEBLES;

  const tipologiaOptions = normalizeTipologiaOptions(
    apiControles.tipologia_devolucion,
  );

  const controles: EmitirVbInmueblesFormControles = {
    concepto: Array.isArray(apiControles.concepto) ? apiControles.concepto : [],
    tipologia_devolucion: tipologiaOptions,
  };

  const isFunctionalAdvanceMessage = (status: number | undefined) =>
    status === 400;

  useEffect(() => {
    if (currentExpedienteRef.current !== id_expediente) {
      currentExpedienteRef.current = id_expediente;
      hasHydratedRef.current = false;
      setForm(buildInitialState(id_expediente));
      setErrorMessage("");
      setMessageSeverity("error");
      setInvalidFields(new Set());
      setIsDisabled(true);
      setCanAdvance(false);
    }
  }, [id_expediente]);

  useEffect(() => {
    if (hasHydratedRef.current || isLoading) {
      return;
    }

    if (data?.status && data.detail) {
      const loadedEntity = hydrateActividad(data.detail);
      const hasSavedRecord = Number(loadedEntity.formulario.id) > 0;
      setIsDisabled(hasSavedRecord);
      setCanAdvance(hasSavedRecord);
    } else {
      setForm(buildInitialState(id_expediente));
      setIsDisabled(false);
      setCanAdvance(false);
    }

    hasHydratedRef.current = true;
  }, [data, id_expediente, isLoading]);

  const clearInvalidField = (field: string) => {
    setInvalidFields((prev) => {
      if (!prev.has(field)) {
        return prev;
      }

      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };

  const updateField = <K extends keyof EmitirVbInmueblesConEncabezado["formulario"]>(
    field: K,
    value: EmitirVbInmueblesConEncabezado["formulario"][K],
  ) => {
    clearInvalidField(field as string);

    if (field === "concepto") {
      setInvalidFields((prev) => {
        const next = new Set(prev);
        next.delete("tipologia_devolucion");
        next.delete("observaciones");
        return next;
      });
    }

    setForm((prev) => {
      const nextFormulario = {
        ...prev.formulario,
        [field]: value,
      };

      if (field === "concepto" && value !== "No Favorable") {
        nextFormulario.tipologia_devolucion = null;
        nextFormulario.casuistica_devolucion = null;
      }

      return {
        ...prev,
        formulario: nextFormulario,
      };
    });
  };

  const validateCurrentForm = () => {
    const missing = validateEmitirVbInmueblesFields(form.formulario);
    setInvalidFields(missing);
    return missing;
  };

  const showValidationError = (missing: Set<string>) => {
    const detail = getValidationMessage(missing);
    setErrorMessage(detail);
    setMessageSeverity("warn");
    toast.current?.show({
      severity: "warn",
      summary: "Validacion",
      detail,
      life: 4000,
    });
  };

  const handleEditar = async () => {
    setErrorMessage("");
    setMessageSeverity("error");
    setInvalidFields(new Set());

    if (id_expediente > 0) {
      const refreshed = await actividadQuery.refetch();

      if (refreshed.data?.status && refreshed.data.detail) {
        hydrateActividad(refreshed.data.detail);
      }
    }

    setIsDisabled(false);
    setCanAdvance(false);
  };

  const handleGuardar = async () => {
    setErrorMessage("");
    setMessageSeverity("error");

    const missing = validateCurrentForm();
    if (missing.size > 0) {
      showValidationError(missing);
      return;
    }

    try {
      setIsBusy(true);

      const response = await saveMutation.mutateAsync({
        ...form.formulario,
        id_expediente,
        id_actividad:
          form.formulario.id_actividad || EMITIR_VB_INMUEBLES_ACTIVITY_ID,
      });

      if (response.status) {
        const refreshed = await actividadQuery.refetch();

        if (refreshed.data?.status && refreshed.data.detail) {
          hydrateActividad(refreshed.data.detail);
        } else if (response.detail) {
          hydrateActividad({
            formulario: response.detail,
            encabezado: form.encabezado,
            datos_heredados: form.datos_heredados,
            pendiente_datos_heredados: form.pendiente_datos_heredados,
          });
        }

        setIsDisabled(true);
        setCanAdvance(true);
        setInvalidFields(new Set());
        toast.current?.show({
          severity: "success",
          summary: "Exito",
          detail: "Emitir VB Inmuebles guardado correctamente.",
          life: 3000,
        });
      } else {
        const message = response.message || "No se pudo guardar la actividad.";
        setErrorMessage(message);
        setMessageSeverity("warn");
        toast.current?.show({
          severity: "warn",
          summary: "Atencion",
          detail: message,
          life: 4000,
        });
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "No fue posible guardar Emitir VB Inmuebles.";
      setErrorMessage(message);
      setMessageSeverity("error");
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: message,
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzar = async () => {
    setErrorMessage("");
    setMessageSeverity("error");

    const missing = validateCurrentForm();
    if (missing.size > 0) {
      showValidationError(missing);
      return;
    }

    try {
      setIsBusy(true);

      const response = await avanzarMutation.mutateAsync(id_expediente);

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Exito",
          detail: "Actividad avanzada correctamente.",
          life: 2500,
        });
        } else {
        const message = response.message || "No se pudo avanzar la actividad.";
        setErrorMessage(message);
        setMessageSeverity("warn");
        toast.current?.show({
          severity: "warn",
          summary: "Atencion",
          detail: message,
          life: 4000,
        });
      }
          await onAdvanced?.();
} catch (error: any) {
      const status = error?.response?.status;
      const message =
        error?.response?.data?.message ||
        "No fue posible avanzar Emitir VB Inmuebles.";
      const functionalMessage = isFunctionalAdvanceMessage(status);
      setErrorMessage(message);
      setMessageSeverity(functionalMessage ? "warn" : "error");
      toast.current?.show({
        severity: functionalMessage ? "warn" : "error",
        summary: functionalMessage ? "Flujo pendiente" : "Error",
        detail: message,
        life: functionalMessage ? 5000 : 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => {
    navigate("/home/bandeja");
  };

  const messageClassName =
    messageSeverity === "warn"
      ? "mb-4 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800"
      : "mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700";

  return (
    <>
      <Toast ref={toast} />

      <Card className="mb-6 w-full shadow-md card-presto-form emitir-vb-inmuebles-card">
        {isLoading && id_expediente > 0 && (
          <div className="mb-4 text-sm text-blue-600">
            Cargando informacion de la actividad...
          </div>
        )}

        {errorMessage && <div className={`${messageClassName} break-words`}>{errorMessage}</div>}

        {apiControles.pendiente_catalogos_reales && (
          <div className="mb-4 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800 break-words">
            La tipologia de devolucion sigue pendiente de ajustes finales de
            catalogo en backend. El frontend refleja ese estado sin
            hardcodear opciones fuera del contrato real.
          </div>
        )}

        <div className="mb-6">
          <h3 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Informacion General</h3>
          <EmitirVbInmueblesLecturaSection data={form.datos_heredados} />
        </div>

        <div className="border-t border-gray-200 pt-5 sm:pt-6">
          <h3 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Decision de la actividad</h3>
          <EmitirVbInmueblesForm
            form={form.formulario}
            controles={controles}
            isDisabled={isDisabled || disabled}
            invalidFields={invalidFields}
            updateField={updateField}
          />
        </div>

        <div className="pt-5 sm:pt-6">
          <FormActions
            isDisabled={isDisabled}
            canAdvance={canAdvance}
            isBusy={isBusy}
            disableActions={disabled}
            saveIsPending={saveMutation.isPending}
            avanzarIsPending={avanzarMutation.isPending}
            onEditar={handleEditar}
            onGuardar={handleGuardar}
            onAvanzar={handleAvanzar}
            onSalir={handleSalir}
          />
        </div>
      </Card>
    </>
  );
}
