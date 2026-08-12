import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";

import FormActions from "@/shared/components/FormActions";
import { useFormValidation } from "@/shared/hooks/useFormValidation";

import EsperarRespuestaOfertaSection from "./EsperarRespuestaOfertaSection";
import type { EsperarRespuestaOfertaBbva } from "../models/esperar_respuesta_oferta_bbva";

import { useEsperarRespuestaOfertaBbva } from "../hooks/useEsperarRespuestaOfertaBbva";
import { useGuardarEsperarRespuestaOfertaBbva } from "../hooks/useGuardarEsperarRespuestaOfertaBbva";
import { useAvanzarEsperarRespuestaOfertaBbva } from "../hooks/useAvanzarEsperarRespuestaOfertaBbva";

import { EMPTY_CONTROLES_ESPERAR_RESPUESTA_OFERTA } from "../models/catalogo";
import { useControlesEsperarRespuestaOfertaBbva } from "../hooks/useControlesEsperarRespuestaOfertaBbva";
import { useQueryClient } from "@tanstack/react-query";

interface Props {
  idExpediente: number;
  activityID: string;
  showActions?: boolean;
  onSaved?: (model: EsperarRespuestaOfertaBbva) => void;
  onAdvanced?: () => void | Promise<void>;
  onEdit?: () => void;
}

// INICIALIZACION FORMULARIO
const buildInitialForm = (id_expediente: number, activityID: string): EsperarRespuestaOfertaBbva => ({
  id: 0,
  id_expediente,
  id_actividad: activityID,
  estado_radicacion: "",
  fecha_tentativa_respuesta: null,
  requiere_cargue_documental: false,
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
const validateRespuestaOfertaForm = (model: EsperarRespuestaOfertaBbva) => {
  const errors: any = {};

  if (!model.estado_radicacion) {
    errors.estado_radicacion = { touched: false, errors: ["El estado de radicación es obligatorio."] };
  }

  if (model.requiere_cargue_documental === null) {
    errors.requiere_cargue_documental = { touched: false, errors: ["Debe indicar si requiere cargue documental."] };
  }

  if (!model.concepto) {
    errors.concepto = { touched: false, errors: ["El concepto es obligatorio."] };
  }

  if (model.concepto === "NO_FAVORABLE" && !model.tipologia_devolucion) {
    errors.tipologia_devolucion = { touched: false, errors: ["La tipología de devolución es obligatoria para concepto no favorable."] };
  }

  if (model.concepto === "NO_FAVORABLE" && !model.casuistica_devolucion) {
    errors.casuistica_devolucion = { touched: false, errors: ["La casuística de devolución es obligatoria para concepto no favorable."] };
  }

  if (model.concepto === "NO_FAVORABLE" && !model.observaciones) {
    errors.observaciones = { touched: false, errors: ["Las observaciones son obligatorias para concepto no favorable."] };
  }

  return errors;
};

export default function EsperarRespuestaOfertaComponent({ idExpediente, activityID, showActions = true, onSaved, onAdvanced, onEdit }: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hydrated = useRef(false);
  const queryClient = useQueryClient();

  const [isDisabled, setIsDisabled] = useState(false);
  const [canAdvance, setCanAdvance] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const { form, setForm, updateField, isInvalid, getError, markAllAsTouched, clearValidation } = useFormValidation(
    buildInitialForm(idExpediente, activityID),
    validateRespuestaOfertaForm
  );

  const { data, isLoading } = useEsperarRespuestaOfertaBbva(idExpediente);
  const { data: controlesData } = useControlesEsperarRespuestaOfertaBbva();

  const controles = controlesData?.detail ?? EMPTY_CONTROLES_ESPERAR_RESPUESTA_OFERTA;

  const saveMutation = useGuardarEsperarRespuestaOfertaBbva();
  const avanzarMutation = useAvanzarEsperarRespuestaOfertaBbva();

  useEffect(() => {
    if (hydrated.current || isLoading) return;

    const registro = data?.detail;

    if (data?.status && registro) {
      setForm(registro);

      if (Number(registro.id) > 0) {
        setIsDisabled(true);
        setCanAdvance(true);
      }
    }

    hydrated.current = true;
  }, [data, isLoading, setForm]);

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
        toast.current?.show({ severity: "warn", summary: "Error", detail: response.message ?? "No fue posible guardar.", life: 4000 });
      }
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
          default:
            await queryClient.invalidateQueries({queryKey: ["gestion_compra_cartera_datos_generales", idExpediente,],});
            break;
        }

        toast.current?.show({ severity: "success", summary: "Éxito", detail: "Actividad avanzada correctamente.", life: 2000 });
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
      toast.current?.show({ severity: "error", summary: "Error en Solicitud", detail: error?.response?.data?.message ?? "Ocurrió un error inesperado al avanzar.", life: 4000 });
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

      <EsperarRespuestaOfertaSection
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