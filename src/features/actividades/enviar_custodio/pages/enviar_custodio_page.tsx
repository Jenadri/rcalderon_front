import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Card } from "primereact/card";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Toast } from "primereact/toast";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import type { EnviarCustodio } from "../models/enviar_custodio";
import { useAvanzarEnviarCustodio } from "../hooks/useAvanzarEnviarCustodio";
import { useEnviarCustodio } from "../hooks/useEnviarCustodio";
import { useUpsertEnviarCustodio } from "../hooks/useUpsertEnviarCustodio";

const ACTIVITY_ID = "BBVA_GARANTIAS_ENVIAR_A_CUSTODIO_PENDIENTE";

const buildInitialState = (id_expediente: number): EnviarCustodio => ({
  id: 0,
  id_expediente,
  id_actividad: ACTIVITY_ID,
  fecha_envio: new Date().toISOString(),
  guia: "",
  sello: "",
  observaciones: "",
  is_active: true,
  row_status: true,
  created_by: 0,
  created_date: new Date().toISOString(),
  modified_by: null,
  modified_date: null,
});

const normalizeEnviarCustodio = (
  source: Partial<EnviarCustodio> | null | undefined,
  id_expediente_fallback: number,
): EnviarCustodio => {
  return {
    id: Number(source?.id ?? 0),
    id_expediente: Number(source?.id_expediente ?? id_expediente_fallback ?? 0),
    id_actividad: source?.id_actividad ?? ACTIVITY_ID,
    fecha_envio: source?.fecha_envio ?? new Date().toISOString(),
    guia: source?.guia ?? "",
    sello: source?.sello ?? "",
    observaciones: source?.observaciones ?? "",
    is_active: source?.is_active ?? true,
    row_status: source?.row_status ?? true,
    created_by: Number(source?.created_by ?? 0),
    created_date: source?.created_date ?? new Date().toISOString(),
    modified_by: source?.modified_by ?? null,
    modified_date: source?.modified_date ?? null,
  };
};

export default function EnviarCustodioPage() {
  const toast = useRef<Toast>(null);

  const navigate = useNavigate();
  const { id_expediente: idExpedienteParam } = useParams();

  const id_expediente = Number(idExpedienteParam ?? 0);

  const [form, setForm] = useState<EnviarCustodio>(buildInitialState(id_expediente));
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isDisabled, setIsDisabled] = useState(true);
  const [canAdvance, setCanAdvance] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const hasHydratedRef = useRef(false);
  const currentExpedienteRef = useRef<number>(id_expediente);

  const { data, isLoading } = useEnviarCustodio(id_expediente);
  const saveMutation = useUpsertEnviarCustodio();
  const avanzarMutation = useAvanzarEnviarCustodio();

  useEffect(() => {
    if (currentExpedienteRef.current !== id_expediente) {
      currentExpedienteRef.current = id_expediente;
      hasHydratedRef.current = false;

      setForm(buildInitialState(id_expediente));
      setErrorMessage("");
      setSuccessMessage("");
      setIsDisabled(true);
      setCanAdvance(false);
    }
  }, [id_expediente]);

  useEffect(() => {
    if (hasHydratedRef.current) return;

    if (data?.status && data.detail) {
      const loadedEntity = normalizeEnviarCustodio(data.detail, id_expediente);

      setForm(loadedEntity);
      setIsDisabled(Number(data.detail.id) > 0);
      setCanAdvance(false);
      hasHydratedRef.current = true;
      return;
    }

    if (!id_expediente || id_expediente <= 0) {
      setForm(buildInitialState(0));
      setIsDisabled(false);
      setCanAdvance(false);
      hasHydratedRef.current = true;
      return;
    }

    if (data) {
      setForm((prev) => normalizeEnviarCustodio({ ...prev, id_expediente }, id_expediente));
      setIsDisabled(true);
      setCanAdvance(false);
      hasHydratedRef.current = true;
    }
  }, [data, id_expediente]);

  const updateField = <K extends keyof EnviarCustodio>(field: K, value: EnviarCustodio[K]) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleEditar = () => {
    setErrorMessage("");
    setSuccessMessage("");
    setIsDisabled(false);
    setCanAdvance(false);
  };

  const validateForm = () => {
    if (!form.id_expediente || form.id_expediente <= 0) {
      return "No existe un id_expediente válido.";
    }

    if (!form.fecha_envio) {
      return "La fecha de envío es obligatoria.";
    }

    if (!form.guia?.trim()) {
      return "La guía es obligatoria.";
    }

    if (!form.sello?.trim()) {
      return "El sello es obligatorio.";
    }

    return "";
  };

  const handleGuardar = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    const validationMessage = validateForm();
    if (validationMessage) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: validationMessage,
        life: 3000,
      });
      return;
    }

    try {
      setIsBusy(true);

      const payload: EnviarCustodio = normalizeEnviarCustodio(
        {
          ...form,
          id: Number(form.id ?? 0),
          id_expediente: Number(form.id_expediente || id_expediente || 0),
        },
        id_expediente,
      );

      const response = await saveMutation.mutateAsync(payload);

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Actividad Enviar a Custodio guardada correctamente",
          life: 3000,
        });

        const savedEntity = normalizeEnviarCustodio(response.detail ?? payload, payload.id_expediente);

        setForm(savedEntity);
        setIsDisabled(true);
        setCanAdvance(true);
        hasHydratedRef.current = true;
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo guardar",
          life: 3000,
        });
      }
    } catch (error) {
      console.error("ERROR GUARDAR Enviar a Custodio", error);

      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "Ocurrió un error al guardar",
        life: 3000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzar = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    const validationMessage = validateForm();
    if (validationMessage) {
      setErrorMessage(validationMessage);
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: validationMessage,
        life: 3000,
      });
      return;
    }

    try {
      setIsBusy(true);

      const response = await avanzarMutation.mutateAsync(Number(form.id_expediente));

      if (response.status) {
        if (response.detail.workflow_ejecutado) {
          toast.current?.show({
            severity: "success",
            summary: "Éxito",
            detail: "Actividad avanzada correctamente",
            life: 2000,
          });

          navigate("/home/bandeja");
        } else {
          setSuccessMessage(response.detail.mensaje_workflow);

          toast.current?.show({
            severity: "info",
            summary: "Información",
            detail: response.detail.mensaje_workflow,
            life: 6000,
          });
        }
      } else {
        const msg = response.message || "No se pudo avanzar la actividad.";

        setErrorMessage(msg);
        setSuccessMessage("");

        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: msg,
          life: 3000,
        });
      }
    } catch (error) {
      console.error("ERROR AVANZAR Enviar a Custodio", error);
      const msg = "Ocurrió un error al avanzar.";

      setErrorMessage(msg);
      setSuccessMessage("");

      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: msg,
        life: 3000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => {
    navigate("/home/bandeja");
  };

  const fecha_as_date = form.fecha_envio ? new Date(form.fecha_envio) : new Date();

  return (
    <>
      <Toast ref={toast} />

      <h2 className="text-2xl font-bold text-gray-900 mb-6">Enviar a Custodio</h2>

      <Accordion activeIndex={[0, 2]} multiple>
        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Información del Expediente"
        >
          <EncabezadoActividad
            idExpediente={Number(form.id_expediente || id_expediente || 0)}
            activityID={ACTIVITY_ID}
          />
        </AccordionTab>

        <AccordionTab
          header="Funciones Transversales"
          disabled={!id_expediente || id_expediente <= 0}
        >
          <FuncionesTransversales
            idExpediente={Number(form.id_expediente || id_expediente || 0)}
            idActividad={ACTIVITY_ID}
          />
        </AccordionTab>

        <AccordionTab header="Enviar a Custodio">
          <Card className="w-full shadow-md card-presto-form mb-6">
            {isLoading && id_expediente > 0 && (
              <div className="mb-4 text-sm text-blue-600">Cargando información...</div>
            )}

            {errorMessage && (
              <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {successMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Expediente</label>
                <InputNumber
                  value={form.id_expediente}
                  className="form-input-presto w-full"
                  useGrouping={false}
                  disabled
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">
                  Fecha Envío <span className="text-red-500">*</span>
                </label>
                <Calendar
                  value={fecha_as_date}
                  onChange={(e) => {
                    const val = e.value as Date | null;
                    updateField("fecha_envio", val ? val.toISOString() : new Date().toISOString());
                  }}
                  dateFormat="dd/mm/yy"
                  disabled={isDisabled}
                  className="form-input-presto w-full"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">
                  Guía <span className="text-red-500">*</span>
                </label>
                <InputText
                  value={form.guia ?? ""}
                  onChange={(e) => updateField("guia", e.target.value)}
                  className="form-input-presto w-full"
                  disabled={isDisabled}
                  placeholder="Ingrese número de guía"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">
                  Sello <span className="text-red-500">*</span>
                </label>
                <InputText
                  value={form.sello ?? ""}
                  onChange={(e) => updateField("sello", e.target.value)}
                  className="form-input-presto w-full"
                  disabled={isDisabled}
                  placeholder="Ingrese sello"
                />
              </div>

              <div className="flex flex-col gap-1 md:col-span-3">
                <label className="font-semibold text-sm">Observaciones</label>
                <InputTextarea
                  value={form.observaciones ?? ""}
                  onChange={(e) => updateField("observaciones", e.target.value)}
                  rows={5}
                  autoResize
                  className="form-textarea-presto w-full"
                  disabled={isDisabled}
                  placeholder="Ingrese observaciones (opcional)"
                />
              </div>
            </div>

            <div className="form-actions">
              <Button
                type="button"
                label="Editar"
                icon="pi pi-pencil"
                severity="info"
                outlined
                onClick={handleEditar}
                disabled={isBusy || !isDisabled}
                className="btn-responsive"
              />

              <Button
                type="button"
                label={saveMutation.isPending ? "Guardando..." : "Guardar"}
                icon="pi pi-save"
                severity="success"
                onClick={handleGuardar}
                disabled={isBusy || isDisabled}
                className="btn-responsive"
              />

              <Button
                type="button"
                label={avanzarMutation.isPending ? "Avanzando..." : "Avanzar"}
                icon="pi pi-arrow-right"
                severity="warning"
                onClick={handleAvanzar}
                disabled={isBusy || !canAdvance}
                className="btn-responsive"
              />

              <Button
                type="button"
                label="Salir"
                icon="pi pi-sign-out"
                severity="secondary"
                outlined
                onClick={handleSalir}
                disabled={isBusy}
                className="btn-responsive"
              />
            </div>
          </Card>
        </AccordionTab>
      </Accordion>
    </>
  );
}
