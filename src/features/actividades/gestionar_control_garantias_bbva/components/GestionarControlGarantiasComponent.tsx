import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";

import FormActions from "@/shared/components/FormActions";
import GestionarControlGarantiasSection from "./GestionarControlGarantiasSection";
import { useFormValidation } from "@/shared/hooks/useFormValidation";

import type { GestionarControlGarantiasBbva } from "../models/gestionar_control_garantias_bbva";
import { EMPTY_CONTROLES_GESTIONAR_CONTROL_GARANTIAS } from "../models/catalogo";

import { useGestionarControlGarantiasBbva } from "../hooks/useGestionarControlGarantiasBbva";
import { useGuardarGestionarControlGarantiasBbva } from "../hooks/useGuardarGestionarControlGarantiasBbva";
import { useAvanzarGestionarControlGarantiasBbva } from "../hooks/useAvanzarGestionarControlGarantiasBbva";
import { useControlesGestionarControlGarantiasBbva } from "../hooks/useControlesGestionarControlGarantiasBbva";

interface Props {
  idExpediente: number;
  activityID: string;
  showActions?: boolean;
  readOnly?: boolean;
  onSaved?: (model: GestionarControlGarantiasBbva) => void;
  onAdvanced?: () => void;
  onEdit?: () => void;
}

const buildInitialForm = (
  id_expediente: number,
  activityID: string
): GestionarControlGarantiasBbva => ({
  id: 0,
  id_expediente,
  id_actividad: activityID,
  numero_wizard: "",
  requiere_correccion_registro: undefined as any,
  tipologia_devolucion_abogado: "",
  requiere_gestion_avaluo: undefined,
  pendiente: "",
  observaciones: ""
});

const validateGestionarControlGarantiasForm = (
  model: GestionarControlGarantiasBbva
) => {
  const errors: any = {};

  if (
    model.requiere_correccion_registro === undefined ||
    model.requiere_correccion_registro === null
  ) {
    errors.requiere_correccion_registro = {
      touched: false,
      errors: ["Debe indicar si requiere corrección de registro."]
    };
  }

  if (
    model.requiere_correccion_registro === true &&
    !model.tipologia_devolucion_abogado
  ) {
    errors.tipologia_devolucion_abogado = {
      touched: false,
      errors: ["Debe seleccionar la tipología de devolución al abogado."]
    };
  }

  if (
    model.requiere_correccion_registro === false &&
    (
      model.requiere_gestion_avaluo === undefined ||
      model.requiere_gestion_avaluo === null
    )
  ) {
    errors.requiere_gestion_avaluo = {
      touched: false,
      errors: ["Debe indicar si requiere gestión de avalúo."]
    };
  }

  if (!model.numero_wizard?.trim()) {
    errors.numero_wizard = {
      touched: false,
      errors: ["Debe ingresar el número wizard."]
    };
  }
  return errors;
};

export default function GestionarControlGarantiasComponent({
  idExpediente,
  activityID,
  onSaved,
  showActions = true,
  readOnly = false,
  onAdvanced,
  onEdit
}: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hydrated = useRef(false);

  const [isDisabled, setIsDisabled] = useState(false);
  const [canAdvance, setCanAdvance] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const {
    form,
    setForm,
    updateField,
    isInvalid,
    getError,
    markAllAsTouched
  } = useFormValidation(
    buildInitialForm(idExpediente, activityID),
    validateGestionarControlGarantiasForm
  );

  const { data, isLoading } = useGestionarControlGarantiasBbva(idExpediente);
  const { data: controlesData } = useControlesGestionarControlGarantiasBbva(idExpediente);

  const controles =
    controlesData?.detail ?? EMPTY_CONTROLES_GESTIONAR_CONTROL_GARANTIAS;

  const saveMutation = useGuardarGestionarControlGarantiasBbva();
  const avanzarMutation = useAvanzarGestionarControlGarantiasBbva();

  useEffect(() => {
    if (hydrated.current || isLoading) return;

    const registro = data?.detail;

    if (data?.status && registro) {
      setForm({
        ...registro,
        id_expediente: idExpediente,
        id_actividad: activityID
      });

      const existeRegistro = Number(registro.id) > 0;

      setIsDisabled(readOnly || existeRegistro);
      setCanAdvance(!readOnly && existeRegistro);
    } else {
      setForm(buildInitialForm(idExpediente, activityID));
      setIsDisabled(readOnly);
      setCanAdvance(false);
    }

    hydrated.current = true;
  }, [data, isLoading, idExpediente, activityID, setForm, readOnly]);

  const handleGuardar = async () => {
    const hasErrors = markAllAsTouched();

    if (hasErrors) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "Revise los campos obligatorios.",
        life: 3000
      });
      return;
    }

    try {
      setIsBusy(true);

      const response = await saveMutation.mutateAsync({
        ...form,
        id_expediente: idExpediente,
        id_actividad: activityID
      });

      if (response.status) {
        setForm(response.detail);
        setIsDisabled(true);
        setCanAdvance(true);

        onSaved?.(response.detail);

        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Información guardada correctamente.",
          life: 3000
        });
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Error de negocio",
          detail: response.message ?? "No fue posible guardar.",
          life: 4000
        });
      }
    } catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Error de Red",
        detail:
          error?.response?.data?.message ??
          "No fue posible conectar con el servidor.",
        life: 3000
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleEditar = () => {
    setIsDisabled(false);
    setCanAdvance(false);
    onEdit?.();
  };

  const handleAvanzar = async () => {
    const hasErrors = markAllAsTouched();

    if (hasErrors) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "Revise los campos obligatorios.",
        life: 3000
      });
      return;
    }

    try {
      setIsBusy(true);

      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Actividad avanzada correctamente.",
          life: 2000
        });

        onAdvanced?.();
        navigate("/home/bandeja");
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Error al Avanzar",
          detail: response.message ?? "No fue posible avanzar.",
          life: 4000
        });
      }
    } catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Error en Solicitud",
        detail:
          error?.response?.data?.message ??
          "Ocurrió un error inesperado.",
        life: 4000
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => navigate("/home/bandeja");

  return (
    <>
      <Toast ref={toast} />

      <GestionarControlGarantiasSection
        form={form}
        controles={controles}
        isDisabled={isDisabled}
        onChange={updateField}
        isInvalid={isInvalid}
        getError={getError}
      />

      {showActions && (
        <FormActions
          isDisabled={isDisabled}
          canAdvance={canAdvance}
          isBusy={isBusy}
          saveIsPending={saveMutation.isPending}
          avanzarIsPending={avanzarMutation.isPending}
          onEditar={handleEditar}
          onGuardar={handleGuardar}
          onAvanzar={handleAvanzar}
          onSalir={handleSalir}
        />
      )}
    </>
  );
}