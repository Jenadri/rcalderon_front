import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import DatosGeneralesGestionCoberturaComponent, {
  type DatosGeneralesGestionCoberturaHandle,
} from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_cobertura/components/DatosGeneralesGestionCoberturaComponent";
import { useAvanzarGestionCobertura } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_cobertura/hooks/useAvanzarGestionCobertura";
import { useEstadoActividadGestionCobertura } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_cobertura/hooks/useEstadoActividadGestionCobertura";
import type { CatalogoOpcionCobertura } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_cobertura/models/gestionCobertura";
import ReservarCoberturaComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/reservar_cobertura/components/ReservarCoberturaComponent";
import MarcarCoberturaComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/marcar_cobertura/components/MarcarCoberturaComponent";
import HistorialBitacoraComponent from "../../components/HistorialBitacoraComponent";
import { useEstadosActividadesSubprocesos } from "../../hooks/useEstadosActividadesSubprocesos";
import {
  buildActivityStateMap,
  isActivityHistoricalReadOnly,
  isAccordionDisabled,
} from "../../utils/activityAccordionState";
import type { EscalamientoArea } from "../../models/validarCumplimientoPoliticas";
import ActivityAccordionContent from "../../components/ActivityAccordionContent";

type Props = {
  areaData: EscalamientoArea | undefined;
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
  idActividadSeleccionada?: string | null;
};

const ACTIVITY_INDEX: Record<string, number> = {
  BBVA_COBERTURA_DATOS_GENERALES: 0,
  BBVA_COBERTURA_RESERVAR_COBERTURA_1C45DB3D: 1,
  BBVA_COBERTURA_MARCAR_COBERTURA_2B4C7B90: 2,
};

export default function GestionCoberturaPanel({
  areaData,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const datosGeneralesRef = useRef<DatosGeneralesGestionCoberturaHandle>(null);
  const [tipoSubsidio, setTipoSubsidio] = useState<string | null>(null);
  const [tiposSubsidioOptions, setTiposSubsidioOptions] =
    useState<CatalogoOpcionCobertura[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [activeAccordionIndex, setActiveAccordionIndex] = useState(
    idActividadSeleccionada ? ACTIVITY_INDEX[idActividadSeleccionada] ?? 0 : 0,
  );

  const avanzarMutation = useAvanzarGestionCobertura();
  const { data: estadoData, isLoading: estadoIsLoading } =
    useEstadoActividadGestionCobertura(idExpediente);
  const actividadActiva = estadoData?.detail?.activa === true;
  const { data: estadosActividadesData } =
    useEstadosActividadesSubprocesos(idExpediente);
  const activityStateMap = buildActivityStateMap(
    estadosActividadesData?.status ? estadosActividadesData.detail : [],
  );
  const escalamientoActivo = areaData?.estado === "Activa";

  useEffect(() => {
    if (!idActividadSeleccionada) return;
    const nextIndex = ACTIVITY_INDEX[idActividadSeleccionada];
    if (nextIndex !== undefined) setActiveAccordionIndex(nextIndex);
  }, [idActividadSeleccionada]);

  const handleEditar = () => {
    if (actividadActiva) setIsEditing(true);
  };

  const handleGuardar = async () => {
    setIsBusy(true);
    try {
      const ok = await datosGeneralesRef.current?.guardar();
      if (ok) setIsEditing(false);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzar = async () => {
    try {
      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(idExpediente);
      if (response.status) {
        setIsEditing(false);
        await onActivityAdvanced();
        setActiveAccordionIndex(1);
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Actividad avanzada correctamente",
          life: 3000,
        });
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo avanzar la actividad.",
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleReservarAdvanced = async () => {
    await onActivityAdvanced();
    setActiveAccordionIndex(2);
  };

  return (
    <>
      <Toast ref={toast} />

      <Accordion
        className="accordion-step-list"
        activeIndex={activeAccordionIndex}
        onTabChange={(event) => setActiveAccordionIndex(event.index as number)}
      >
        <AccordionTab
          headerClassName={
            activeAccordionIndex === 0
              ? "accordion-current-activity"
              : undefined
          } header="Datos Generales Gestión Cobertura">
          <DatosGeneralesGestionCoberturaComponent
            ref={datosGeneralesRef}
            idExpediente={idExpediente}
            readOnly={!actividadActiva || !isEditing}
            onTipoSubsidioChange={(codigo, opciones) => {
              setTipoSubsidio(codigo);
              setTiposSubsidioOptions(opciones);
            }}
          />
          <div className="mt-5">
            <FormActions
              isDisabled={!actividadActiva || !isEditing}
              canAdvance={actividadActiva}
              isBusy={isBusy || estadoIsLoading}
              saveIsPending={isBusy}
              avanzarIsPending={avanzarMutation.isPending}
              onEditar={actividadActiva ? handleEditar : undefined}
              onGuardar={actividadActiva ? handleGuardar : undefined}
              onAvanzar={actividadActiva ? handleAvanzar : undefined}
            />
          </div>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 1
              ? "accordion-current-activity"
              : undefined
          }
          header="Reservar Cobertura"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_COBERTURA_RESERVAR_COBERTURA_1C45DB3D", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_COBERTURA_RESERVAR_COBERTURA_1C45DB3D", escalamientoActivo)}>
            <ReservarCoberturaComponent idExpediente={idExpediente} tipoSubsidio={tipoSubsidio} tiposSubsidioOptions={tiposSubsidioOptions} onAdvanced={handleReservarAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 2
              ? "accordion-current-activity"
              : undefined
          }
          header="Marcar Cobertura"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_COBERTURA_MARCAR_COBERTURA_2B4C7B90", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_COBERTURA_MARCAR_COBERTURA_2B4C7B90", escalamientoActivo)}>
            <MarcarCoberturaComponent idExpediente={idExpediente} onAdvanced={onActivityAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={[
          "BBVA_COBERTURA_DATOS_GENERALES",
          "BBVA_COBERTURA_RESERVAR_COBERTURA_1C45DB3D",
          "BBVA_COBERTURA_MARCAR_COBERTURA_2B4C7B90",
        ]}
        titulo="Historial de Gestión Cobertura"
      />
    </>
  );
}
