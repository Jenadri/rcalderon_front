import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import AsignarPeritoComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/asignar_perito/components/AsignarPeritoComponent";
import ConsultaFavorabilidadComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/realizar_consulta_favorabilidad/components/ConsultaFavorabilidadComponent";
import DatosGeneralesGestionAvaluosComponent, {
  type DatosGeneralesGestionAvaluosHandle,
} from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_avaluos/components/DatosGeneralesGestionAvaluosComponent";
import { useAvanzarGestionAvaluos } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_avaluos/hooks/useAvanzarGestionAvaluos";
import { useEstadoActividadGestionAvaluos } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_avaluos/hooks/useEstadoActividadGestionAvaluos";
import type { EscalamientoArea } from "../../models/validarCumplimientoPoliticas";
import { GenerarInformeAvaluoSection } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/generar_informe_avaluo/components/GenerarInformeAvaluoSection";
import { ProgramarVisitaComponent } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/programar_visita";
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

export default function GestionAvaluosPanel({
  areaData,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const datosGeneralesRef = useRef<DatosGeneralesGestionAvaluosHandle>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const ACTIVITY_INDEX: Record<string, number> = {
    BBVA_AVALUOS_DATOS_GENERALES: 0,
    BBVA_AVALUOS_ASIGNAR_PERITO: 1,
    BBVA_AVALUOS_PROGRAMAR_VISITA_9696C017: 2,
    BBVA_AVALUOS_GENERAR_INFORME_PERITO: 3,
    BBVA_AVALUOS_GENERAR_INFORME_FIRMA: 4,
    BBVA_AVALUOS_REALIZAR_CONSULTA_DE_FAVORABILIDAD_065E3ABB: 5,
  };

  const [activeAccordionIndex, setActiveAccordionIndex] = useState<number | null>(
    idActividadSeleccionada
      ? ACTIVITY_INDEX[idActividadSeleccionada] ?? 0
      : 0,
  );

  const avanzarMutation = useAvanzarGestionAvaluos();
  const { data: estadoData, isLoading: estadoIsLoading } =
    useEstadoActividadGestionAvaluos(idExpediente);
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

  const handleEmbeddedActivityAdvanced = async (
    nextActivityId?: string | null,
  ) => {
    await onActivityAdvanced();

    if (!nextActivityId) {
      setActiveAccordionIndex(null);
      return;
    }

    const nextIndex = ACTIVITY_INDEX[nextActivityId];
    setActiveAccordionIndex(nextIndex ?? null);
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

  return (
    <>
      <Toast ref={toast} />

      <Accordion
        className="accordion-step-list"
        activeIndex={activeAccordionIndex}
        onTabChange={(event) => setActiveAccordionIndex(event.index as number | null)}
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
              Datos Generales Gestión de Avalúos
            </span>
          }
        >
          <DatosGeneralesGestionAvaluosComponent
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
          header="Asignar Perito"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_AVALUOS_ASIGNAR_PERITO", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_AVALUOS_ASIGNAR_PERITO", escalamientoActivo)}>
            <AsignarPeritoComponent idExpediente={idExpediente} onAdvanced={handleEmbeddedActivityAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 2
              ? "accordion-current-activity"
              : undefined
          }
          header="Programar Visita"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_AVALUOS_PROGRAMAR_VISITA_9696C017", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_AVALUOS_PROGRAMAR_VISITA_9696C017", escalamientoActivo)}>
            <ProgramarVisitaComponent idExpediente={idExpediente} onAdvanced={handleEmbeddedActivityAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 3
              ? "accordion-current-activity"
              : undefined
          }
          header="Generar Informe Perito"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_AVALUOS_GENERAR_INFORME_PERITO", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_AVALUOS_GENERAR_INFORME_PERITO", escalamientoActivo)}>
            <GenerarInformeAvaluoSection idExpediente={idExpediente} onAdvanced={handleEmbeddedActivityAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 4
              ? "accordion-current-activity"
              : undefined
          }
          header="Generar Informe Firma"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_AVALUOS_GENERAR_INFORME_FIRMA", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_AVALUOS_GENERAR_INFORME_FIRMA", escalamientoActivo)}>
            <GenerarInformeAvaluoSection idExpediente={idExpediente} onAdvanced={handleEmbeddedActivityAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 5
              ? "accordion-current-activity"
              : undefined
          }
          header="Realizar Consulta de Favorabilidad"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_AVALUOS_REALIZAR_CONSULTA_DE_FAVORABILIDAD_065E3ABB", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_AVALUOS_REALIZAR_CONSULTA_DE_FAVORABILIDAD_065E3ABB", escalamientoActivo)}>
            <ConsultaFavorabilidadComponent idExpediente={idExpediente} onAdvanced={handleEmbeddedActivityAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={["BBVA_AVALUOS_DATOS_GENERALES", "BBVA_AVALUOS_ASIGNAR_PERITO", "BBVA_AVALUOS_PROGRAMAR_VISITA_9696C017", "BBVA_AVALUOS_GENERAR_INFORME_PERITO", "BBVA_AVALUOS_GENERAR_INFORME_FIRMA", "BBVA_AVALUOS_REALIZAR_CONSULTA_DE_FAVORABILIDAD_065E3ABB"]}
        titulo="Historial de Gestión Avaluos"
      />

    </>
  );
}
