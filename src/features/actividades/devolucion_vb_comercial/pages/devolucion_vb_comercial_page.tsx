import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";
import { InputTextarea } from "primereact/inputtextarea";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import DevolucionVbComercialForm from "../components/DevolucionVbComercialForm";
import type { DevolucionVbComercialForm as DevolucionVbComercialFormModel } from "../models/devolucion_vb_comercial";
import {
  buildInitialDevolucionVbComercial,
  DEVOLUCION_VB_COMERCIAL_ACTIVITY_ID,
  normalizeDevolucionVbComercial,
  toDevolucionVbComercialSavePayload,
} from "../models/devolucion_vb_comercial.form";
import { getErrorMessage } from "@/core/errors/getErrorMessage";
import { useDevolucionVbComercial } from "../hooks/useDevolucionVbComercial";
import { useUpsertDevolucionVbComercial } from "../hooks/useUpsertDevolucionVbComercial";
import { useAvanzarDevolucionVbComercial } from "../hooks/useAvanzarDevolucionVbComercial";
import FormActions from "@/shared/components/FormActions";
import { useControlesDevolucionVbComercial } from "../hooks/useControlesDevolucionVbComercial";
import { DevolucionVbComercialFormControles, EMPTY_CONTROLES_DEVOLUCION_VB_COMERCIAL } from "../models/catalogos";
import DatosTitularSection from "../../validar_informacion/components/DatosTitularSection";
import DatosCreditoSection from "../../validar_informacion/components/DatosCreditoSection";
import { useValidarInformacion } from "../../validar_informacion/hooks/useValidarInformacion";
import { useControlesValidarInformacion } from "../../validar_informacion/hooks/useControlesValidarInformacion";
import { EMPTY_VALIDAR_INFORMACION } from "../../validar_informacion/models/validar_informacion";
import { EMPTY_CONTROLES_VALIDAR_INFORMACION } from "../../validar_informacion/models/catalogo";
import { mapEncabezadoValidarInformacion } from "../../validar_informacion/models/encabezado_validar_informacion";
import { useEncabezado } from "@/features/encabezado/hooks/useEncabezado";

const ACTIVITY_ID = DEVOLUCION_VB_COMERCIAL_ACTIVITY_ID;

export default function DevolucionVbComercialPage() {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const { id_expediente: id_expedienteParam } = useParams();
  const id_expediente = Number(id_expedienteParam ?? 0);

  const [form, setForm] = useState<DevolucionVbComercialFormModel>(buildInitialDevolucionVbComercial(id_expediente));
  const [errorMessage, setErrorMessage] = useState("");
  const [isDisabled, setIsDisabled] = useState(true);
  const [canAdvance, setCanAdvance] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const hasHydratedRef = useRef(false);
  const currentExpedienteRef = useRef<number>(id_expediente);

  const { data, isLoading } = useDevolucionVbComercial(id_expediente);

  const { data: controlesData } = useControlesDevolucionVbComercial();
  const controles = controlesData?.detail ?? EMPTY_CONTROLES_DEVOLUCION_VB_COMERCIAL;

  const controlesDevolucionForm: DevolucionVbComercialFormControles = {
    motivo_cierre: controles.motivo_cierre ?? []
  };

  const { data: validarInfoData } = useValidarInformacion(id_expediente);
  const validarInfo = validarInfoData?.detail ?? EMPTY_VALIDAR_INFORMACION(id_expediente);

  const { data: controlesValidarInfoData } = useControlesValidarInformacion(id_expediente);
  const controlesValidarInfo = controlesValidarInfoData?.detail ?? EMPTY_CONTROLES_VALIDAR_INFORMACION;

  const { data: encabezadoData } = useEncabezado(id_expediente, ACTIVITY_ID);
  const encabezadoValidarInfo = mapEncabezadoValidarInformacion(encabezadoData?.detail);

  const saveMutation = useUpsertDevolucionVbComercial();
  const avanzarMutation = useAvanzarDevolucionVbComercial();

  useEffect(() => {
    if (currentExpedienteRef.current !== id_expediente) {
      currentExpedienteRef.current = id_expediente;
      hasHydratedRef.current = false;
      setForm(buildInitialDevolucionVbComercial(id_expediente));
      setErrorMessage("");
      setIsDisabled(true);
      setCanAdvance(false);
    }
  }, [id_expediente]);

  useEffect(() => {
    if (hasHydratedRef.current || isLoading) return;

    // Existe registro en BD
    if (data?.status && data.detail) {
      const loadedEntity = normalizeDevolucionVbComercial(
        data.detail,
        id_expediente
      );

      setForm(loadedEntity);
      setIsDisabled(true);
      setCanAdvance(false);
    } else {
      // No existe registro en BD
      setForm(buildInitialDevolucionVbComercial(id_expediente));
      setIsDisabled(true);
      setCanAdvance(false);
    }

    hasHydratedRef.current = true;
  }, [data, id_expediente, isLoading]);

  // El motivo de devolución se muestra de solo lectura y siempre viene del
  // Encabezado, no del propio registro de Devolución VB Comercial.
  useEffect(() => {
    const motivoDevolucion = encabezadoData?.detail?.motivo_devolucion ?? "";
    setForm((prev) => ({
      ...prev,
      actividad: { ...prev.actividad, motivo_devolucion: motivoDevolucion },
    }));
  }, [encabezadoData]);

  const updateFormCoreField = <K extends keyof typeof form.actividad>(
    field: K,
    value: (typeof form.actividad)[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      actividad: {
        ...prev.actividad,
        [field]: value,
        ...(field === "cliente_desiste" && value === false ? { motivo_cierre: "" } : {})
      }
    }));
  };


  const handleEditar = () => {
    setErrorMessage("");
    setIsDisabled(false);
    setCanAdvance(false);
  };

  const validateForm = () => {
    const core = form.actividad;
    if (!core.id_expediente || core.id_expediente <= 0) {
      return "No existe un id_expediente válido.";
    }
    if (core.cliente_desiste === null) {
      return "Debe seleccionar si el cliente desiste o no.";
    }
    if (core.cliente_desiste === true && !core.motivo_cierre) {
      return "El motivo de cierre es requerido cuando el cliente desiste.";
    }
    if (!core.observaciones || core.observaciones.trim() === "") {
      return "Las observaciones son obligatorias.";
    }
    return "";
  };

  const handleGuardar = async () => {
    setErrorMessage("");

    const validationMessage = validateForm();

    if (validationMessage) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: validationMessage,
        life: 3000
      });
      return;
    }

    try {
      setIsBusy(true);

      const savePayload = toDevolucionVbComercialSavePayload(form, id_expediente);

      const response = await saveMutation.mutateAsync(savePayload);

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Devolución comercial guardada correctamente.",
          life: 3000
        });

        const savedEntity = normalizeDevolucionVbComercial(
          { ...savePayload, id: response.detail?.id ?? savePayload.id },
          id_expediente
        );

        setForm(savedEntity);
        setIsDisabled(true);
        setCanAdvance(true);
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo guardar",
          life: 3000
        });
      }
    } catch {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "Ocurrió un error al guardar",
        life: 3000
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzarProceso = async (confirmar_cierre: boolean) => {
    try {
      setIsBusy(true);
      const res = await avanzarMutation.mutateAsync({
        id_expediente,
        confirmar_cierre,
      });
      if (res.status) {
        toast.current?.show({ severity: "success", summary: "Éxito", detail: "Actividad avanzada correctamente", life: 2000 });
        navigate("/home/bandeja");
      } else {
        setErrorMessage(res.message || "No se pudo avanzar la actividad.");
      }
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzarClick = () => {
    setErrorMessage("");
    const validationMessage = validateForm();
    if (validationMessage) {
      setErrorMessage(validationMessage);
      return;
    }

    if (form.actividad.cliente_desiste === true) {
      confirmDialog({
        group: "devolucion-vb-comercial",
        message: `¿Estás seguro de dar cierre al Folio [${id_expediente}]? Ten en cuenta que el avance del Folio no podrá ser recuperado.`,
        header: 'Confirmación de Cierre Irreversible',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: 'SÍ',
        rejectLabel: 'NO',
        rejectClassName: 'p-button-text mr-3',
        acceptClassName: 'ml-2',
        accept: () => handleAvanzarProceso(true),
        reject: () => { }
      });
    } else {
      handleAvanzarProceso(false);
    }
  };

  const handleSalir = () => {
    navigate("/home/bandeja");
  };

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog group="devolucion-vb-comercial"/>

      {isLoading && (
        <div className="text-sm text-blue-600 mb-2">Cargando información...</div>
      )}

      {errorMessage && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 mb-2">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <div>
          <Accordion multiple activeIndex={[0]}>
            <AccordionTab header="Información General">
              <EncabezadoActividad idExpediente={id_expediente} activityID={ACTIVITY_ID} />
            </AccordionTab>

            <AccordionTab header="Funciones Transversales">
              <FuncionesTransversales idExpediente={id_expediente} idActividad={ACTIVITY_ID} />
            </AccordionTab>

            <AccordionTab header="Datos Titular">
              <DatosTitularSection
                id_expediente={id_expediente}
                data={validarInfo}
                controles={controlesValidarInfo}
                isEditing={false}
                onChange={() => undefined}
              />
            </AccordionTab>

            <AccordionTab header="Datos Crédito">
              <DatosCreditoSection
                data={validarInfo}
                encabezado={encabezadoValidarInfo}
                controles={controlesValidarInfo}
                isEditing={false}
                onChange={() => undefined}
              />
            </AccordionTab>

            {/* Sección Dumb inyectada en la última pestaña unificada */}
            <AccordionTab header="Realizar Devolución Pendiente VB Comercial">
              <DevolucionVbComercialForm
                form={form.actividad}
                isDisabled={isDisabled}
                updateField={updateFormCoreField}
                controles={controlesDevolucionForm}
              />
            </AccordionTab>
          </Accordion>

          {/* Acciones unificadas inferiores de formulario */}
          <div className="p-card shadow-none border-none border-0 bg-transparent">
            <div className="p-card-body p-0">
              <FormActions
                isDisabled={isDisabled}
                canAdvance={canAdvance}
                isBusy={isBusy}
                saveIsPending={saveMutation.isPending}
                avanzarIsPending={avanzarMutation.isPending}
                onEditar={handleEditar}
                onGuardar={handleGuardar}
                onAvanzar={handleAvanzarClick}
                onSalir={handleSalir}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}