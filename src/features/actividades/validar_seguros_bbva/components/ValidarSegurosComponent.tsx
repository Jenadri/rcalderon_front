import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";

import FormActions from "@/shared/components/FormActions";
import ValidarSegurosSection from "./ValidarSegurosSection";
import { useFormValidation } from "@/shared/hooks/useFormValidation";

import type { ValidarSegurosBbva } from "../models/validar_seguros_bbva";
import { EMPTY_CONTROLES_VALIDAR_SEGUROS } from "../models/catalogo";
import { useValidarSegurosBbva } from "../hooks/useValidarSegurosBbva";
import { useGuardarValidarSegurosBbva } from "../hooks/useGuardarValidarSegurosBbva";
import { useAvanzarValidarSegurosBbva } from "../hooks/useAvanzarValidarSegurosBbva";
import { useControlesValidarSegurosBbva } from "../hooks/useControlesValidarSegurosBbva";
import { useHabilitarActividadValidarSegurosBbva } from "../hooks/useHabilitarActividadValidarSegurosBbva";
import { useQueryClient } from "@tanstack/react-query";

interface Props {
  idExpediente: number;
  activityID: string;
  showActions?: boolean;
  readOnly?: boolean;
  onSaved?: (model: ValidarSegurosBbva) => void;
  onAdvanced?: () => void | Promise<void>;
  onEdit?: () => void;
}

// INICIALIZACION FORMULARIO
const buildInitialForm = (id_expediente: number, activityID: string): ValidarSegurosBbva => ({
  id: 0, 
  id_expediente, 
  id_actividad: activityID,
  producto: "", 
  concepto_seguros: "", 
  tipologia_seguros: "", 
  casuistica_seguros: "", 
  observaciones: "",
  es_cliente_endoso: false,
  requiere_examenes_medicos: false,
  estado_actividad: "Activa",
  sla_pausado: false,

  is_active: true,
  row_status: true,
  created_by: 0,
  created_date: undefined,
  modified_by: undefined,
  modified_date: undefined
});

// VALIDAR FORMULARIO
const validateSegurosForm = (model: ValidarSegurosBbva) => {
  const errors: any = {};

  if (model.es_cliente_endoso === undefined || model.es_cliente_endoso === null) {
    errors.es_cliente_endoso = {
      touched: false,
      errors: ["Debe indicar si el cliente es de Endoso."]
    };
  }

  if (!model.concepto_seguros) {
    errors.concepto_seguros = {
      touched: false,
      errors: ["Debe seleccionar el concepto de seguros."]
    };
  }

  const esDesfavorable = model.concepto_seguros?.startsWith("DES");

  if (!model.es_cliente_endoso && esDesfavorable) {

    if (!model.tipologia_seguros) {
      errors.tipologia_seguros = {
        touched: false,
        errors: ["Debe seleccionar la tipología de seguros."]
      };
    }

    if (!model.casuistica_seguros) {
      errors.casuistica_seguros = {
        touched: false,
        errors: ["Debe seleccionar la casuística de seguros."]
      };
    }
  }

  if (model.es_cliente_endoso === true && !model.producto) {
    errors.producto = {
      touched: false,
      errors: ["Debe seleccionar el producto."]
    };
  }

  if (esDesfavorable && !model.observaciones?.trim()) {
    errors.observaciones = {
      touched: false,
      errors: ["Las observaciones son obligatorias para conceptos desfavorables."]
    };
  }

  return errors;
};

export default function ValidarSegurosComponent({ idExpediente, activityID, onSaved, showActions = true, readOnly = false, onAdvanced, onEdit }: Props) {

  // HOOKS
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hydrated = useRef(false);

  // CICLO DE VIDA
  const [isDisabled, setIsDisabled] = useState(false);
  const [canAdvance, setCanAdvance] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [actividadInhabilitada, setActividadInhabilitada] = useState(false);

  // FORMULARIO
  const { form, setForm, updateField, isInvalid, getError, markAllAsTouched, clearValidation } = useFormValidation(
    buildInitialForm(idExpediente, activityID),
    validateSegurosForm
  );

  // DATA
  const { data, isLoading } = useValidarSegurosBbva(idExpediente);
  const { data: controlesData } = useControlesValidarSegurosBbva(idExpediente);
  const controles = controlesData?.detail ?? EMPTY_CONTROLES_VALIDAR_SEGUROS;

  // MUTACIONES
  const saveMutation = useGuardarValidarSegurosBbva();
  const avanzarMutation = useAvanzarValidarSegurosBbva();
  const habilitarMutation = useHabilitarActividadValidarSegurosBbva();

  const queryClient = useQueryClient();

  // INICIALIZACION
  useEffect(() => {
    if (hydrated.current || isLoading) return;

    const registro = data?.detail;

    if (data?.status && registro) {
      setForm(registro);

      const estaInhabilitada = registro.estado_actividad === "Inhabilitada";
      const yaExisteRegistro = Number(registro.id) > 0;

      setActividadInhabilitada(estaInhabilitada);
      setIsDisabled(readOnly || estaInhabilitada || yaExisteRegistro);
      setCanAdvance(!readOnly && !estaInhabilitada && yaExisteRegistro);
    }

    hydrated.current = true;
  }, [data, isLoading, idExpediente, activityID, setForm, readOnly]);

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

  const handleHabilitarActividad = async () => {
    try {
      setIsBusy(true);

      const response = await habilitarMutation.mutateAsync(idExpediente);

      if (response?.status && response?.detail) {

        queryClient.setQueryData(["validar-seguros", idExpediente], (old: any) => ({...old, detail: response.detail }));

        const { id, estado_actividad, sla_pausado, fecha_habilitacion_sla, is_active, row_status, created_by, created_date, modified_by, modified_date } = response.detail;

        setForm(prev => ({
          ...prev,
          id,
          estado_actividad,
          sla_pausado,
          fecha_habilitacion_sla,
          is_active,
          row_status,
          created_by,
          created_date,
          modified_by,
          modified_date,
        }));

        // Estado de interfaz
        setActividadInhabilitada(false);
        setIsDisabled(true);
        setCanAdvance(true);

        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: response.message ?? "Actividad habilitada correctamente.",
          life: 3000
        });
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response?.message ?? "No se pudo habilitar la actividad.",
          life: 4000
        });
      }
    } catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Error de Red",
        detail: error?.response?.data?.message ?? "Ocurrió un error al habilitar la actividad.",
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
          default:
            await queryClient.invalidateQueries({queryKey: ["gestion_seguros_datos_generales", idExpediente],});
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

      {form.estado_actividad === "Inhabilitada" && (
        <div className="p-3 mb-4 bg-yellow-100 text-yellow-800 rounded">
          Actividad en espera por exámenes médicos.
        </div>
      )}

      <ValidarSegurosSection
        form={form}
        controles={controles}
        isDisabled={isDisabled}
        onChange={updateField}
        isInvalid={isInvalid}
        getError={getError}
        onHabilitarActividad={handleHabilitarActividad}
      />

      {showActions && (
        <FormActions
          isDisabled={isDisabled}
          canAdvance={canAdvance}
          isBusy={isBusy}
          saveIsPending={saveMutation.isPending}
          avanzarIsPending={avanzarMutation.isPending}
          disableActions={actividadInhabilitada}
          onEditar={handleEditar}
          onGuardar={handleGuardar}
          onAvanzar={handleAvanzar}
          onSalir={handleSalir}
        />
      )}
    </>
  );
}