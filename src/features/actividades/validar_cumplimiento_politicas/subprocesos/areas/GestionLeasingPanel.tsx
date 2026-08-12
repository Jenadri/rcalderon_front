import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import DatosGeneralesGestionLeasingComponent, {
  type DatosGeneralesGestionLeasingHandle,
} from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_leasing/components/DatosGeneralesGestionLeasingComponent";
import { useAvanzarGestionLeasing } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_leasing/hooks/useAvanzarGestionLeasing";
import { useEstadoActividadGestionLeasing } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_leasing/hooks/useEstadoActividadGestionLeasing";
import RealizarCausacionSection from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/realizar_causacion/components/RealizarCausacionSection";
import RealizarOrdenGiroSection from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/realizar_orden_giro/components/RealizarOrdenGiroSection";
import type { EscalamientoArea } from "../../models/validarCumplimientoPoliticas";
import HistorialBitacoraComponent from "../../components/HistorialBitacoraComponent";
import { useEstadosActividadesSubprocesos } from "../../hooks/useEstadosActividadesSubprocesos";
import {
  buildActivityStateMap,
  isActivityHistoricalReadOnly,
  isAccordionDisabled,
} from "../../utils/activityAccordionState";
import ActivityAccordionContent from "../../components/ActivityAccordionContent";

type Props = {
  areaData: EscalamientoArea | undefined;
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
  idActividadSeleccionada?: string | null;
};

const ACTIVITY_INDEX: Record<string, number> = {
  BBVA_LEASING_DATOS_GENERALES: 0,
  BBVA_LEASING_REALIZAR_CAUSACION_11245039: 1,
  BBVA_LEASING_REALIZAR_ORDEN_DE_GIRO_1CE85DD6: 2,
};

export default function GestionLeasingPanel({
  areaData,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const datosGeneralesRef = useRef<DatosGeneralesGestionLeasingHandle>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [activeAccordionIndex, setActiveAccordionIndex] = useState(
    idActividadSeleccionada
      ? ACTIVITY_INDEX[idActividadSeleccionada] ?? 0
      : 0,
  );

  const avanzarMutation = useAvanzarGestionLeasing();
  const {
    data: estadoData,
    isLoading: estadoIsLoading,
    refetch: refetchEstadoActividad,
  } = useEstadoActividadGestionLeasing(idExpediente);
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
    if (nextIndex !== undefined) {
      setActiveAccordionIndex(nextIndex);
    }
  }, [idActividadSeleccionada]);

  const handleEditar = async () => {
    try {
      setIsBusy(true);

      const estadoActual = await refetchEstadoActividad();
      const activa = estadoActual.data?.detail?.activa === true;

      if (!activa) {
        toast.current?.show({
          severity: "warn",
          summary: "Actividad no disponible",
          detail:
            "Datos Generales de Gestión Leasing todavía no se encuentra activa en Workflow.",
          life: 4000,
        });
        return;
      }

      setIsEditing(true);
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

  const handleGuardar = async () => {
    setIsBusy(true);
    try {
      const ok = await datosGeneralesRef.current?.guardar();
      if (ok) {
        setIsEditing(false);
      }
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

  const handleCausacionAdvanced = async () => {
    await onActivityAdvanced();
    setActiveAccordionIndex(2);
  };

  const handleOrdenGiroAdvanced = async () => {
    await onActivityAdvanced();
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
          }
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
              Datos Generales Gestión Leasing
            </span>
          }
        >
          <DatosGeneralesGestionLeasingComponent
            ref={datosGeneralesRef}
            idExpediente={idExpediente}
            readOnly={!actividadActiva || !isEditing}
          />

          <div className="mt-5">
            <FormActions
              isDisabled={!actividadActiva || !isEditing}
              canAdvance={actividadActiva}
              isBusy={isBusy || estadoIsLoading}
              saveIsPending={isBusy}
              avanzarIsPending={avanzarMutation.isPending}
              onEditar={() => void handleEditar()}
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
          disabled={isAccordionDisabled(activityStateMap, "BBVA_LEASING_REALIZAR_CAUSACION_11245039", escalamientoActivo)}
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
              Realizar Causación
            </span>
          }
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_LEASING_REALIZAR_CAUSACION_11245039", escalamientoActivo)}>
            <RealizarCausacionSection idExpediente={idExpediente} standalone onAdvanced={handleCausacionAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 2
              ? "accordion-current-activity"
              : undefined
          }
          disabled={isAccordionDisabled(activityStateMap, "BBVA_LEASING_REALIZAR_ORDEN_DE_GIRO_1CE85DD6", escalamientoActivo)}
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
              Realizar Orden de Giro
            </span>
          }
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_LEASING_REALIZAR_ORDEN_DE_GIRO_1CE85DD6", escalamientoActivo)}>
            <RealizarOrdenGiroSection idExpediente={idExpediente} onAdvanced={handleOrdenGiroAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={[
          "BBVA_LEASING_DATOS_GENERALES",
          "BBVA_LEASING_REALIZAR_CAUSACION_11245039",
          "BBVA_LEASING_REALIZAR_ORDEN_DE_GIRO_1CE85DD6",
        ]}
        titulo="Historial de Gestión Leasing"
      />
    </>
  );
}
