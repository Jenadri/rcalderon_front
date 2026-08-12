import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";

import FormActions from "@/shared/components/FormActions";
import ValidarOfertaVinculanteSection from "./ValidarOfertaVinculanteSection";
import { useFormValidation } from "@/shared/hooks/useFormValidation";

import type { ValidarOfertaVinculanteBbva } from "../models/validar_oferta_vinculante_bbva";
import { EMPTY_CONTROLES_VALIDAR_OFERTA_VINCULANTE } from "../models/catalogo";
import { useValidarOfertaVinculanteBbva } from "../hooks/useValidarOfertaVinculanteBbva";
import { useGuardarValidarOfertaVinculanteBbva } from "../hooks/useGuardarValidarOfertaVinculanteBbva";
import { useAvanzarValidarOfertaVinculanteBbva } from "../hooks/useAvanzarValidarOfertaVinculanteBbva";
import { useControlesValidarOfertaVinculanteBbva } from "../hooks/useControlesValidarOfertaVinculanteBbva";
import { useQueryClient } from "@tanstack/react-query";

interface Props {
  idExpediente: number;
  activityID: string;
  showActions?: boolean;
  onSaved?: (model: ValidarOfertaVinculanteBbva) => void;
  onAdvanced?: () => void | Promise<void>;
  onEdit?: () => void;
}

// INICIALIZACION FORMULARIO
const buildInitialForm = (id_expediente: number, activityID: string): ValidarOfertaVinculanteBbva => ({
  id: 0, 
  id_expediente,
  id_actividad: activityID,
  concepto: "", 
  tipologia_devolucion: "", 
  casuistica_devolucion: "", 
  observaciones: "",
  
  is_active: true,
  row_status: true,
  created_by: 0,
  created_date: undefined,
  modified_by: undefined,
  modified_date: undefined
});

// VALIDACION FORMULARIO
const validateOfertaForm = (model: ValidarOfertaVinculanteBbva) => {
  const errors: any = {};
  if (!model.concepto) errors.concepto = { touched: false, errors: ["Debe seleccionar el concepto."] };
  
  if (model.concepto === "NO_FAVORABLE") {
    if (!model.tipologia_devolucion) errors.tipologia_devolucion = { touched: false, errors: ["Debe seleccionar la tipología de devolución."] };
    if (!model.casuistica_devolucion) errors.casuistica_devolucion = { touched: false, errors: ["Debe seleccionar la casuística de devolución."] };
    if (!model.observaciones?.trim()) errors.observaciones = { touched: false, errors: ["Debe registrar observaciones."] };
  }
  return errors;
};

export default function ValidarOfertaVinculanteComponent({ idExpediente, activityID, onSaved, showActions = true, onAdvanced, onEdit }: Props) {

  // HOOKS
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hydrated = useRef(false);
  const queryClient = useQueryClient();

  // CICLO DE VIDA
  const [isDisabled, setIsDisabled] = useState(false);
  const [canAdvance, setCanAdvance] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  // FORMULARIO
  const { form, setForm, updateField, isInvalid, getError, markAllAsTouched, clearValidation } = useFormValidation(
    buildInitialForm(idExpediente, activityID), 
    validateOfertaForm
  );

  // DATA
  const { data, isLoading } = useValidarOfertaVinculanteBbva(idExpediente);
  const { data: controlesData } = useControlesValidarOfertaVinculanteBbva(idExpediente);
  const controles = controlesData?.detail ?? EMPTY_CONTROLES_VALIDAR_OFERTA_VINCULANTE;

  // MUTACIONES
  const saveMutation = useGuardarValidarOfertaVinculanteBbva();
  const avanzarMutation = useAvanzarValidarOfertaVinculanteBbva();

  // INICIALIZACION
  useEffect(() => {
    if (hydrated.current || isLoading) return;

    const registro = data?.detail;

    if (data?.status && registro) {
      setForm(registro);

      const existsInDb = Number(registro.id) > 0;

      if (existsInDb) {
        setIsDisabled(true);
        setCanAdvance(true);
      }
    }

    hydrated.current = true;
  }, [data, isLoading, setForm]);

  // ACCIONES
  const handleGuardar = async () => {

    try {
      setIsBusy(true);
      const response = await saveMutation.mutateAsync({ ...form, id_expediente: idExpediente, id_actividad: activityID });

      if (response.status) {
        setForm(response.detail);
        setIsDisabled(true);
        setCanAdvance(true);
        onSaved?.(response.detail);
        toast.current?.show({ severity: "success", summary: "Éxito", detail: "Información guardada correctamente.", life: 3000 });
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Error de Negocio",
          detail: response.message ?? "No fue posible guardar.",
          life: 4000
        });
      }
    } catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Error de Red",
        detail: error?.response?.data?.message ?? "No fue posible conectar con el servidor.",
        life: 3000
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleEditar = () => {
    clearValidation();
    setIsDisabled(false);
    setCanAdvance(false);
    onEdit?.();
  };

  const handleAvanzar = async () => {

    const hasErrors = markAllAsTouched();
    if (hasErrors) {
      toast.current?.show({ severity: "warn", summary: "Validación", detail: "Revise los campos obligatorios.", life: 3000 });
      return;
    }

    try {
      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (response.status) {

        // Invalidamos el query actual de actividad destino para que vuelva a cargar
        const siguienteActividad = response.detail?.[0]?.id_actividad;

        switch (siguienteActividad) {
          case "BBVA_CARTERA_RADICAR_OFERTA_VINCULANTE_158E6960":
            await queryClient.invalidateQueries({queryKey: ["radicar-oferta-vinculante", idExpediente],});
            break;

          default:
            await queryClient.invalidateQueries({queryKey: [ "gestion_compra_cartera_datos_generales", idExpediente,],});
            break;
        }

        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Actividad avanzada correctamente.",
          life: 2000
        });

        if (onAdvanced) {
          await onAdvanced();
        } else {
          navigate("/home/bandeja");
        }
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "No se puede avanzar",
          content: (
            <div style={{ whiteSpace: "pre-line" }}>
              {response.message ?? "No fue posible avanzar la actividad."}
            </div>
          ),
          life: 7000,
        });
      }
    } catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Error en Solicitud",
        detail: "Ocurrió un error inesperado al avanzar.",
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

      <ValidarOfertaVinculanteSection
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