import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import { RealizarVbRemodelacionesSection } from "@/features/actividades/realizar_vb_remodelaciones";
import DatosGeneralesGestionRemodelacionesComponent, {
  type DatosGeneralesGestionRemodelacionesHandle,
} from "@/features/actividades/gestion_remodelaciones/components/DatosGeneralesGestionRemodelacionesComponent";
import { useAvanzarDatosGeneralesGestionRemodelaciones } from "@/features/actividades/gestion_remodelaciones/hooks/useAvanzarDatosGeneralesGestionRemodelaciones";
import { useEstadoDatosGeneralesGestionRemodelaciones } from "@/features/actividades/gestion_remodelaciones/hooks/useEstadoDatosGeneralesGestionRemodelaciones";
import type { EscalamientoArea } from "../../models/gestionar_escalamientos";
import HistorialBitacoraComponent from "../HistorialBitacoraComponent";
import { useEstadosActividadesSubprocesos } from "../../hooks/useEstadosActividadesSubprocesos";
import {
  buildActivityStateMap,
  isActivityHistoricalReadOnly,
  isAccordionDisabled,
} from "../../utils/activityAccordionState";
import ActivityAccordionContent from "../ActivityAccordionContent";

type Props = {
  areaData: EscalamientoArea | undefined;
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
  idActividadSeleccionada?: string | null;
};

const ACTIVITY_INDEX: Record<string, number> = {
  BBVA_REMODELACIONES_DATOS_GENERALES: 0,
  BBVA_REMODEL_REALIZAR_VB_REMODELACIONES_4FB2AC9F: 1,
};

export default function GestionRemodelacionesPanel({
  areaData,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const datosGeneralesRef =
    useRef<DatosGeneralesGestionRemodelacionesHandle>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [activeAccordionIndex, setActiveAccordionIndex] = useState(
    idActividadSeleccionada
      ? ACTIVITY_INDEX[idActividadSeleccionada] ?? 0
      : 0,
  );

  const avanzarDatosGeneralesMutation =
    useAvanzarDatosGeneralesGestionRemodelaciones();
  const { data: estadoData, isLoading: estadoIsLoading } =
    useEstadoDatosGeneralesGestionRemodelaciones(idExpediente);
  const actividadDatosGeneralesActiva = estadoData?.detail?.activa === true;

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

  const handleGuardar = async () => {
    setIsBusy(true);
    try {
      const ok = await datosGeneralesRef.current?.guardar();
      if (ok) setIsEditing(false);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzarDatosGenerales = async () => {
    if (datosGeneralesRef.current?.puedeAvanzar() !== true) {
      toast.current?.show({
        severity: "warn",
        summary: "Atención",
        detail:
          "No se marcó la opción Confirmar Escalamiento Área. No se puede avanzar.",
        life: 4000,
      });
      return;
    }

    try {
      setIsBusy(true);
      const response =
        await avanzarDatosGeneralesMutation.mutateAsync(idExpediente);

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
              <span className="inline-block w-2 h-2 rounded-full bg-blue-500" />
              Datos Generales Gestión Remodelaciones
            </span>
          }
        >
        
          <DatosGeneralesGestionRemodelacionesComponent
            ref={datosGeneralesRef}
            idExpediente={idExpediente}
            readOnly={!actividadDatosGeneralesActiva || !isEditing}
          />

          <div className="mt-5">
            <FormActions
              isDisabled={!actividadDatosGeneralesActiva || !isEditing}
              canAdvance={actividadDatosGeneralesActiva}
              isBusy={isBusy || estadoIsLoading}
              saveIsPending={isBusy}
              avanzarIsPending={avanzarDatosGeneralesMutation.isPending}
              onEditar={
                actividadDatosGeneralesActiva
                  ? () => setIsEditing(true)
                  : undefined
              }
              onGuardar={
                actividadDatosGeneralesActiva ? handleGuardar : undefined
              }
              onAvanzar={
                actividadDatosGeneralesActiva
                  ? handleAvanzarDatosGenerales
                  : undefined
              }
            />
          </div>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 1
              ? "accordion-current-activity"
              : undefined
          }
          header="Realizar VB Remodelaciones"
          disabled={isAccordionDisabled(
            activityStateMap,
            "BBVA_REMODEL_REALIZAR_VB_REMODELACIONES_4FB2AC9F",
            escalamientoActivo,
          )}
        >
          <ActivityAccordionContent
            readOnly={isActivityHistoricalReadOnly(
              activityStateMap,
              "BBVA_REMODEL_REALIZAR_VB_REMODELACIONES_4FB2AC9F",
              escalamientoActivo,
            )}
          >
            <RealizarVbRemodelacionesSection
              idExpediente={idExpediente}
              embedded
              onAdvanced={onActivityAdvanced}
            />
          </ActivityAccordionContent>

        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={[
          "BBVA_REMODELACIONES_DATOS_GENERALES",
          "BBVA_REMODEL_REALIZAR_VB_REMODELACIONES_4FB2AC9F",
        ]}
        titulo="Historial de Gestión Remodelaciones"
      />
    </>
  );
}
