import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import DatosGeneralesGestionSegurosComponent, {
  type DatosGeneralesGestionSegurosHandle,
} from "@/features/actividades/gestion_seguros/components/DatosGeneralesGestionSegurosComponent";
import { useAvanzarGestionSeguros } from "@/features/actividades/gestion_seguros/hooks/useAvanzarGestionSeguros";
import { useEstadoActividadGestionSeguros } from "@/features/actividades/gestion_seguros/hooks/useEstadoActividadGestionSeguros";
import HistorialBitacoraComponent from "../HistorialBitacoraComponent";
import { useEstadosActividadesSubprocesos } from "../../hooks/useEstadosActividadesSubprocesos";
import {
  buildActivityStateMap,
  isActivityHistoricalReadOnly,
  isAccordionDisabled,
} from "../../utils/activityAccordionState";
import type { EscalamientoArea } from "../../models/gestionar_escalamientos";
import ValidarSegurosComponent from "@/features/actividades/validar_seguros_bbva/components/ValidarSegurosComponent";
import ActivityAccordionContent from "../ActivityAccordionContent";
import { useQueryClient } from "@tanstack/react-query";

type Props = {
  areaData: EscalamientoArea | undefined;
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
  idActividadSeleccionada?: string | null;
};

const ACTIVITY_INDEX: Record<string, number> = {
  BBVA_SEGUROS_DATOS_GENERALES: 0,
  BBVA_SEGUROS_VALIDAR_SEGUROS_24071D13: 1,
};

export default function GestionSegurosPanel({
  areaData,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const datosGeneralesRef = useRef<DatosGeneralesGestionSegurosHandle>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [activeAccordionIndex, setActiveAccordionIndex] = useState(
    idActividadSeleccionada
      ? ACTIVITY_INDEX[idActividadSeleccionada] ?? 0
      : 0,
  );

  const avanzarMutation = useAvanzarGestionSeguros();
  const { data: estadoData, isLoading: estadoIsLoading } =
    useEstadoActividadGestionSeguros(idExpediente);
  const actividadActiva = estadoData?.detail?.activa === true;
  const { data: estadosActividadesData } =
    useEstadosActividadesSubprocesos(idExpediente);
  const activityStateMap = buildActivityStateMap(
    estadosActividadesData?.status ? estadosActividadesData.detail : [],
  );
  const escalamientoActivo = areaData?.estado === "Activa";

  const queryClient = useQueryClient();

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

        const siguienteActividad = response.detail?.[0]?.id_actividad;

        switch (siguienteActividad) {
          case "BBVA_SEGUROS_VALIDAR_SEGUROS_24071D13":
            await queryClient.invalidateQueries({queryKey: ["validar-seguros", idExpediente],});
            setActiveAccordionIndex(1);
            break;

          default:
            setActiveAccordionIndex(0);
            break;
        }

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

  const handleValidarSegurosAdvanced = async () => {
    await onActivityAdvanced();
    setActiveAccordionIndex(0);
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
              Datos Generales Gestión Seguros
            </span>
          }
        >
          <DatosGeneralesGestionSegurosComponent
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
          disabled={isAccordionDisabled(activityStateMap, "BBVA_SEGUROS_VALIDAR_SEGUROS_24071D13", escalamientoActivo)}
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-500" />
              Validar Seguros
            </span>
          }
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_SEGUROS_VALIDAR_SEGUROS_24071D13", escalamientoActivo)}>
            <ValidarSegurosComponent idExpediente={idExpediente} activityID="BBVA_SEGUROS_VALIDAR_SEGUROS_24071D13" onAdvanced={handleValidarSegurosAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={[
          "BBVA_SEGUROS_DATOS_GENERALES",
          "BBVA_SEGUROS_VALIDAR_SEGUROS_24071D13",
        ]}
        titulo="Historial de Gestión Seguros"
      />
    </>
  );
}
