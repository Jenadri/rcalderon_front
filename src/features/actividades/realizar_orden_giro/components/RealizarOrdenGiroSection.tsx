import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "primereact/card";
import { Toast } from "primereact/toast";

import FormActions from "@/shared/components/FormActions";
import OrdenGiroLecturaSection from "./OrdenGiroLecturaSection";
import RealizarOrdenGiroForm from "./RealizarOrdenGiroForm";
import {
  ACT_REALIZAR_ORDEN_GIRO,
  buildInitialState,
  getValidationMessage,
  normalizeRealizarOrdenGiro,
  validateRealizarOrdenGiroFields,
  validateRealizarOrdenGiroFieldsForAdvance,
  type RealizarOrdenGiroConEncabezado,
} from "../models/realizar_orden_giro";
import {
  EMPTY_CONTROLES_REALIZAR_ORDEN_GIRO,
  CONTRATO_CONTROLES_REALIZAR_ORDEN_GIRO,
  type RealizarOrdenGiroCatalogos,
} from "../models/catalogos";
import { useRealizarOrdenGiro } from "../hooks/useRealizarOrdenGiro";
import { useControlesRealizarOrdenGiro } from "../hooks/useControlesRealizarOrdenGiro";
import { useUpsertRealizarOrdenGiro } from "../hooks/useUpsertRealizarOrdenGiro";
import { useAvanzarRealizarOrdenGiro } from "../hooks/useAvanzarRealizarOrdenGiro";

type Props = {
  idExpediente: number;
  onAdvanced?: () => void | Promise<void>;
};

export default function RealizarOrdenGiroSection({ idExpediente, onAdvanced }: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const id_expediente = idExpediente;

  const [form, setForm] = useState<RealizarOrdenGiroConEncabezado>(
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

  const actividadQuery = useRealizarOrdenGiro(id_expediente);
  const controlesQuery = useControlesRealizarOrdenGiro();
  const { data, isLoading } = actividadQuery;
  const { data: controlesData } = controlesQuery;
  const saveMutation = useUpsertRealizarOrdenGiro();
  const avanzarMutation = useAvanzarRealizarOrdenGiro();
  const loadFailed = actividadQuery.isError || controlesQuery.isError;

  const isFunctionalAdvanceMessage = (
    status: number | undefined,
    message: string,
  ) => {
    const normalizedMessage = message.toLowerCase();
    return (
      status === 400 &&
      (normalizedMessage.includes("flujo esperado hu bbv-68") ||
        normalizedMessage.includes("debe guardar la actividad antes de avanzar"))
    );
  };

  const hydrateActividad = (detail: unknown) => {
    const loadedEntity = normalizeRealizarOrdenGiro(detail, id_expediente);
    setForm(loadedEntity);
    return loadedEntity;
  };

  const apiControles: RealizarOrdenGiroCatalogos =
    controlesData?.status && controlesData.detail
      ? controlesData.detail
      : EMPTY_CONTROLES_REALIZAR_ORDEN_GIRO;

  const controles: RealizarOrdenGiroCatalogos = {
    concepto:
      apiControles.concepto.length > 0
        ? apiControles.concepto
        : CONTRATO_CONTROLES_REALIZAR_ORDEN_GIRO.concepto,
    requiere_devolucion:
      apiControles.requiere_devolucion.length > 0
        ? apiControles.requiere_devolucion
        : CONTRATO_CONTROLES_REALIZAR_ORDEN_GIRO.requiere_devolucion,
    tipologia_devolucion: apiControles.tipologia_devolucion,
    causistica_devolucion: apiControles.causistica_devolucion,
    pendiente_catalogos_reales: apiControles.pendiente_catalogos_reales,
  };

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
      const hasSavedRecord = loadedEntity.realizarOrdenGiroData.id > 0;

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

  const updateFormCoreField = <
    K extends keyof RealizarOrdenGiroConEncabezado["realizarOrdenGiroData"],
  >(
    field: K,
    value: RealizarOrdenGiroConEncabezado["realizarOrdenGiroData"][K],
  ) => {
    clearInvalidField(field as string);

    if (field === "concepto") {
      setInvalidFields((prev) => {
        const next = new Set(prev);
        next.delete("requiereDevolucion");
        next.delete("tipologiaDevolucion");
        next.delete("causisticaDevolucion");
        next.delete("observacionesControl");
        return next;
      });
    }

    if (field === "tipologiaDevolucion") {
      clearInvalidField("causisticaDevolucion");
    }

    setForm((prev) => {
      const nextCore = {
        ...prev.realizarOrdenGiroData,
        [field]: value,
      };

      if (field === "concepto" && value !== "No Favorable") {
        nextCore.requiereDevolucion = null;
        nextCore.tipologiaDevolucion = null;
        nextCore.causisticaDevolucion = null;
        nextCore.observacionesControl = null;
      }

      if (field === "tipologiaDevolucion") {
        nextCore.causisticaDevolucion = null;
      }

      return {
        ...prev,
        realizarOrdenGiroData: nextCore,
      };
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

  const validateCurrentForm = () => {
    const missing = validateRealizarOrdenGiroFields(form.realizarOrdenGiroData);
    setInvalidFields(missing);
    return missing;
  };

  const validateFormForAdvance = () => {
    const missing = validateRealizarOrdenGiroFieldsForAdvance(
      form.realizarOrdenGiroData,
    );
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

      const payload = {
        id: form.realizarOrdenGiroData.id,
        id_expediente: id_expediente,
        id_actividad:
          form.realizarOrdenGiroData.idActividad || ACT_REALIZAR_ORDEN_GIRO,
        concepto: form.realizarOrdenGiroData.concepto,
        requiere_devolucion: form.realizarOrdenGiroData.requiereDevolucion,
        tipologia_devolucion: form.realizarOrdenGiroData.tipologiaDevolucion,
        causistica_devolucion: form.realizarOrdenGiroData.causisticaDevolucion,
        observaciones_control: form.realizarOrdenGiroData.observacionesControl,
        mes_ok_caus: form.realizarOrdenGiroData.mesOkCaus,
        dia_ok_caus: form.realizarOrdenGiroData.diaOkCaus,
        sem_ok_caus: form.realizarOrdenGiroData.semOkCaus,
        tiempo_ok_caus: form.realizarOrdenGiroData.tiempoOkCaus,
        status_ok_caus: form.realizarOrdenGiroData.statusOkCaus,
        fecha_solicitud_giro: form.realizarOrdenGiroData.fechaSolicitudGiro,
        instruccion: form.realizarOrdenGiroData.instruccion,
        forma_pago_1: form.realizarOrdenGiroData.formaPago1,
        valor_pago_1: form.realizarOrdenGiroData.valorPago1,
        forma_pago_2: form.realizarOrdenGiroData.formaPago2,
        valor_pago_2: form.realizarOrdenGiroData.valorPago2,
        fecha_hora_indicador_giro: form.realizarOrdenGiroData.fechaHoraIndicadorGiro,
        fecha_hora_autorizacion_pago_devolucion:
          form.realizarOrdenGiroData.fechaHoraAutorizacionPagoDevolucion,
        revisado_por: form.realizarOrdenGiroData.revisadoPor,
        aprobada: form.realizarOrdenGiroData.aprobada,
        vr_colocacion: form.realizarOrdenGiroData.vrColocacion,
        cuatro_por_mil: form.realizarOrdenGiroData.cuatroPorMil,
        estado_actual: form.realizarOrdenGiroData.estadoActual,
        rop: form.realizarOrdenGiroData.rop,
        no_rop: form.realizarOrdenGiroData.noRop,
        fecha_pago_rop: form.realizarOrdenGiroData.fechaPagoRop,
        observaciones: form.realizarOrdenGiroData.observaciones,
      };

      const response = await saveMutation.mutateAsync(payload);

      if (response.status) {
        const refreshed = await actividadQuery.refetch();

        if (refreshed.data?.status && refreshed.data.detail) {
          hydrateActividad(refreshed.data.detail);
        } else if (response.detail) {
          hydrateActividad({
            formulario: response.detail,
            encabezado: form.encabezado,
            datos_heredados: form.datosOrdenGiroLectura,
          });
        }

        setIsDisabled(true);
        setCanAdvance(true);
        setInvalidFields(new Set());
        toast.current?.show({
          severity: "success",
          summary: "Exito",
          detail: "Orden de giro guardada correctamente.",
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
        "No fue posible guardar la Orden de Giro.";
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

    const missing = validateFormForAdvance();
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
        if (onAdvanced) {
          await onAdvanced();
        } else {
          navigate("/home/bandeja");
        }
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
    } catch (error: any) {
      const status = error?.response?.status;
      const message =
        error?.response?.data?.message ||
        "No fue posible avanzar la Orden de Giro.";
      const functionalMessage = isFunctionalAdvanceMessage(status, message);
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

      <Card className="w-full shadow-md card-presto-form mb-6">
      {isLoading && id_expediente > 0 && (
        <div className="mb-4 text-sm text-blue-600">
          Cargando informacion...
        </div>
      )}

      {loadFailed && (
        <div className="mb-4 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
          No fue posible cargar toda la informacion actual de la actividad. El
          frontend queda operativo, pero conviene reintentar para refrescar
          datos y catalogos desde el backend real.
        </div>
      )}

      {errorMessage && <div className={messageClassName}>{errorMessage}</div>}

      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-4">Informacion General</h3>
        <OrdenGiroLecturaSection
          data={form.datosOrdenGiroLectura}
          form={form.realizarOrdenGiroData}
          isDisabled={isDisabled}
          updateField={updateFormCoreField}
        />
      </div>

      <div className="border-t border-gray-200 pt-6">
        <h3 className="text-lg font-semibold mb-4">Gestion de Orden de Giro</h3>
        <RealizarOrdenGiroForm
          form={form.realizarOrdenGiroData}
          controles={controles}
          isDisabled={isDisabled}
          invalidFields={invalidFields}
          updateField={updateFormCoreField}
        />
      </div>

      <div className="pt-6">
        <FormActions
          isDisabled={isDisabled}
          canAdvance={canAdvance}
          isBusy={isBusy}
          saveIsPending={saveMutation.isPending}
          avanzarIsPending={avanzarMutation.isPending}
          onEditar={handleEditar}
          onGuardar={handleGuardar}
          onAvanzar={handleAvanzar}
          onSalir={onAdvanced ? undefined : handleSalir}
        />
      </div>
      </Card>
    </>
  );
}
