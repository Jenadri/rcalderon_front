import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";

import FormActions from "@/shared/components/FormActions";
import { useFormValidation } from "@/shared/hooks/useFormValidation";
import RadicarOfertaVinculanteSection from "./RadicarOfertaVinculanteSection";

import type { RadicarOfertaVinculanteBbva } from "../models/radicar_oferta_vinculante_bbva";

import { useRadicarOfertaVinculanteBbva } from "../hooks/useRadicarOfertaVinculanteBbva";
import { useGuardarRadicarOfertaVinculanteBbva } from "../hooks/useGuardarRadicarOfertaVinculanteBbva";
import { useAvanzarRadicarOfertaVinculanteBbva } from "../hooks/useAvanzarRadicarOfertaVinculanteBbva";
import { EMPTY_CONTROLES_RADICAR_OFERTA_VINCULANTE } from "../models/catalogo";
import { useControlesRadicarOfertaVinculanteBbva } from "../hooks/useControlesRadicarOfertaVinculanteBbva";
import { useEncabezado } from "@/features/encabezado/hooks/useEncabezado";
import { useQueryClient } from "@tanstack/react-query";

interface Props {
  idExpediente: number;
  activityID: string;
  showActions?: boolean;
  readOnly?: boolean;
  onSaved?: (model: RadicarOfertaVinculanteBbva) => void;
  onAdvanced?: () => void | Promise<void>;
  onEdit?: () => void;
}

// INICIALIZACION FORMULARIO
const buildInitialForm = (id_expediente: number, activityID: string): RadicarOfertaVinculanteBbva => ({
  id: 0,
  id_expediente,
  id_actividad: activityID,
  saldo: null,
  scoring: "",
  subproducto: "",
  canal: "",
  oficina: "",
  regional: "",
  fecha_radicacion: null,
  entidad: "",
  observaciones_radicacion: "",
  is_active: true,
  row_status: true,
  created_by: 0,
  created_date: undefined,
  modified_by: undefined,
  modified_date: undefined
});

// VALIDACION FORMULARIO
const validateRadicacionForm = (model: RadicarOfertaVinculanteBbva) => {
  const errors: any = {};

  if (!model.saldo) errors.saldo = { touched: false, errors: ["El saldo es obligatorio."] };
  if (!model.regional) errors.regional = { touched: false, errors: ["La regional es obligatoria."] };
  if (!model.fecha_radicacion) errors.fecha_radicacion = { touched: false, errors: ["La fecha de radicación es obligatoria."] };
  if (!model.entidad) errors.entidad = { touched: false, errors: ["La entidad es obligatoria."] };

  return errors;
};

export default function RadicarOfertaVinculanteComponent({
  idExpediente,
  activityID,
  showActions = true,
  readOnly = false,
  onSaved,
  onAdvanced,
  onEdit
}: Props) {

  // HOOKS
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hydrated = useRef(false);
  const queryClient = useQueryClient();

  // CICLO DE VIDA
  const [isDisabled, setIsDisabled] = useState(readOnly);
  const [canAdvance, setCanAdvance] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  // FORMULARIO
  const { form, setForm, updateField, isInvalid, getError, markAllAsTouched, clearValidation } = useFormValidation(
    buildInitialForm(idExpediente, activityID),
    validateRadicacionForm
  );

  // DATA
  const { data, isLoading } = useRadicarOfertaVinculanteBbva(idExpediente);
  const { data: controlesData } = useControlesRadicarOfertaVinculanteBbva();
  const { data: encabezadoData, isLoading: encabezadoIsLoading, isError } = useEncabezado(idExpediente, activityID);


  const controles = controlesData?.detail ?? EMPTY_CONTROLES_RADICAR_OFERTA_VINCULANTE;
  const encabezado = encabezadoData?.detail;

  // MUTACIONES
  const saveMutation = useGuardarRadicarOfertaVinculanteBbva();
  const avanzarMutation = useAvanzarRadicarOfertaVinculanteBbva();

  // HIDRATACION
  useEffect(() => {
    if (hydrated.current || isLoading) return;

    const registro = data?.detail;

    if (data?.status && registro) {
      setForm(registro);

      const existsInDb = Number(registro.id) > 0;
      
      setIsDisabled(readOnly || existsInDb);
      setCanAdvance(!readOnly && existsInDb);
    }

    hydrated.current = true;
  }, [data, isLoading, readOnly, setForm]);

  // ACCIONES
  const handleGuardar = async () => {

    if (readOnly) return;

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
          summary: "Error",
          detail: response.message ?? "No fue posible guardar.",
          life: 4000
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleEditar = () => {

    if (readOnly) return;

    clearValidation();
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

        // Invalidamos el query actual de actividad destino para que vuelva a cargar
        const siguienteActividad = response.detail?.[0]?.id_actividad;

        switch (siguienteActividad) {
          case "BBVA_CARTERA_ESPERAR_RESPUESTA_DE_OFERTA_28FB0AD8":
            await queryClient.invalidateQueries({queryKey: ["esperar-respuesta-oferta", idExpediente],});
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
          summary: "Error al Avanzar",
          detail: response.message ?? "No fue posible avanzar la actividad.",
          life: 4000
        });
      }

    } catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Error en Solicitud",
        detail: error?.response?.data?.message ?? "Ocurrió un error inesperado al avanzar.",
        life: 4000
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => {
    navigate("/home/bandeja");
  };

  return (
    <>
      <Toast ref={toast} />

      <RadicarOfertaVinculanteSection
        form={form}
        controles={controles}
        encabezado={encabezado}
        isDisabled={isDisabled}
        onChange={updateField}
        isInvalid={isInvalid}
        getError={getError}
      />

      {showActions && !readOnly && (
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