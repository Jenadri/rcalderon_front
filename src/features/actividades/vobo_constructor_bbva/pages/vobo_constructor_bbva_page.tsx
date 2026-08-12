import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";

import FormActions from "@/shared/components/FormActions";

import VoBoConstructorSection from "../components/VoboConstructorSection";

import type { VoboConstructorBbva } from "../models/vobo_constructor_bbva";

import { useVoboConstructor } from "../hooks/useVoboConstructor";
import { useGuardarVoboConstructor } from "../hooks/useGuardarVoboConstructor";
import { useAvanzarVoboConstructor } from "../hooks/useAvanzarVoboConstructor";
import { useControlesVoboConstructor } from "../hooks/useControlesVoboConstructor";
import { EMPTY_CONTROLES_VOBO_CONSTRUCTOR } from "../models/catalogo";


const ACTIVITY_ID = "BBVA_SUBPROC_REALIZAR_VOBO_CONTRUCTOR_6E6D8717";

const buildInitialForm = (
  id_expediente: number
): VoboConstructorBbva => ({
  id: 0,
  id_expediente,
  id_actividad: ACTIVITY_ID,

  numero_credito_constructor: "",
  dictamen_vobo_constructor: "",
  descripcion_constructor: "",
  observaciones: ""
});

export default function VoboConstructorBbvaPage() {

  const toast = useRef<Toast>(null);

  const navigate = useNavigate();

  const {
    id_expediente: idParam
  } = useParams();

  const id_expediente = Number(idParam ?? 0);

  const [form, setForm] =
    useState<VoboConstructorBbva>(
      buildInitialForm(id_expediente)
    );


  const [isDisabled, setIsDisabled] = useState(false);

  const [canAdvance, setCanAdvance] = useState(false);

  const [isBusy, setIsBusy] = useState(false);
  const { data, isLoading } = useVoboConstructor(id_expediente);

  // Catalogo
  const {
      data: controlesData
  } = useControlesVoboConstructor(id_expediente);

  const controles = controlesData?.detail ?? EMPTY_CONTROLES_VOBO_CONSTRUCTOR;

  const saveMutation = useGuardarVoboConstructor();

  const avanzarMutation = useAvanzarVoboConstructor();

  const hydrated = useRef(false);

  useEffect(() => {

    if (hydrated.current || isLoading) {
      return;
    }

    const registro = data?.detail;

    if (data?.status && registro && Number(registro.id) > 0) {

      setForm({
        ...registro,
        id_expediente,
        id_actividad: ACTIVITY_ID
      });

      setIsDisabled(true);
      setCanAdvance(true);

    }
    else {

      setForm({
        ...buildInitialForm(id_expediente),
        ...(registro ?? {}),
        id: 0,
        id_expediente,
        id_actividad: ACTIVITY_ID
      });

      setIsDisabled(false);
      setCanAdvance(false);
    }

    hydrated.current = true;

  }, [
    data,
    isLoading,
    id_expediente
  ]);

  const updateField = <
    K extends keyof VoboConstructorBbva
  >(
    field: K,
    value: VoboConstructorBbva[K]
  ) => {

    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {

    if (!form.dictamen_vobo_constructor) {
      return "Debe seleccionar el dictamen del VoBo Constructor.";
    }

    if ((form.dictamen_vobo_constructor === "NO_FAVORABLE" || form.dictamen_vobo_constructor === "FAVORABLE_SUBSANABLE") && !form.observaciones?.trim()) {
      return "Las observaciones son obligatorias para este dictamen.";
    }

    return "";
  };

  const handleEditar = () => {
    setIsDisabled(false);
    setCanAdvance(false);
  };

  const handleGuardar = async () => {

    const validation = validateForm();

    if (validation) {

      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: validation,
        life: 3000
      });

      return;
    }

    try {

      setIsBusy(true);

      const response = await saveMutation.mutateAsync(form);

      if (response.status) {

        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "VoBo Constructor guardado correctamente.",
          life: 3000
        });

        setForm(response.detail);
        setIsDisabled(true);
        setCanAdvance(true);
      }
    }
    catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail:
          error?.response?.data?.message ??
          "No fue posible guardar.",
        life: 3000
      });
    }
    finally {
      setIsBusy(false);
    }
  };

  const handleAvanzar = async () => {
    const validation = validateForm();
    if (validation) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: validation,
        life: 3000
      });
      return;
    }

    try {

      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(id_expediente);
      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Actividad avanzada correctamente.",
          life: 2000
        });
        navigate("/home/bandeja");
      }
    }
    catch (error: any) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail:
          error?.response?.data?.message ??
          "No fue posible avanzar.",
        life: 3000
      });
    }
    finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => {
    navigate("/home/bandeja");
  };

  return (
    <>
      <Toast ref={toast} />

      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Realizar VoBo Constructor
      </h2>

      <Accordion
        activeIndex={[0, 1, 3]}
        multiple
      >
        <AccordionTab header="Información General">
          <EncabezadoActividad
            idExpediente={id_expediente}
            activityID={ACTIVITY_ID}
          />
        </AccordionTab>
        <AccordionTab header="Funciones Transversales">
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={ACTIVITY_ID}
          />
        </AccordionTab>
        <AccordionTab header="Información de Escalamiento">
          FALTA HEREDAR COMPONENTE
        </AccordionTab>
        <AccordionTab header="VoBo Constructor">
          <VoBoConstructorSection
            form={form}
            isDisabled={isDisabled}
            onChange={updateField}
            controles={controles}
          />
        </AccordionTab>
      </Accordion>

      {/* Se incorporan las acciones unificadas debajo de todo el grupo de pestañas */}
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
            onAvanzar={handleAvanzar}
            onSalir={handleSalir}
          />
        </div>
      </div>
    </>
  );
}