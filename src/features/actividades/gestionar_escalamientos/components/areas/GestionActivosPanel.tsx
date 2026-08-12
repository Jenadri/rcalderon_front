import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import EmitirVbInmueblesSection from "@/features/actividades/emitir_vb_inmuebles/components/EmitirVbInmueblesSection";
import DatosGeneralesGestionActivosComponent, {
  type DatosGeneralesGestionActivosHandle,
} from "@/features/actividades/gestion_activos/components/DatosGeneralesGestionActivosComponent";
import { useAvanzarDatosGeneralesGestionActivos } from "@/features/actividades/gestion_activos/hooks/useAvanzarDatosGeneralesGestionActivos";
import { useEstadoDatosGeneralesGestionActivos } from "@/features/actividades/gestion_activos/hooks/useEstadoDatosGeneralesGestionActivos";
import { useAvanzarGestionActivos } from "@/features/actividades/gestion_activos/hooks/useAvanzarGestionActivos";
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
  BBVA_ACTIVOS_DATOS_GENERALES: 0,
  BBVA_ACTIVOS_EMITIR_VB_INMUEBLES_3471CEEE: 1,
};

export default function GestionActivosPanel({
  areaData,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const datosGeneralesRef = useRef<DatosGeneralesGestionActivosHandle>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [activeAccordionIndex, setActiveAccordionIndex] = useState(
    idActividadSeleccionada
      ? ACTIVITY_INDEX[idActividadSeleccionada] ?? 0
      : 0,
  );

  const avanzarDatosGeneralesMutation = useAvanzarDatosGeneralesGestionActivos();
  const avanzarEmitirVbMutation = useAvanzarGestionActivos();
  const { data: estadoData, isLoading: estadoIsLoading } =
    useEstadoDatosGeneralesGestionActivos(idExpediente);
  const actividadDatosGeneralesActiva = estadoData?.detail?.activa === true;

  const { data: estadosActividadesData } =
    useEstadosActividadesSubprocesos(idExpediente);
  const activityStateMap = buildActivityStateMap(
    estadosActividadesData?.status ? estadosActividadesData.detail : [],
  );
  const escalamientoActivo = areaData?.estado === "Activa";
  const emitirVbActivo =
    activityStateMap["BBVA_ACTIVOS_EMITIR_VB_INMUEBLES_3471CEEE"]?.activa === true;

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

  const handleAvanzarEmitirVb = async () => {
    try {
      setIsBusy(true);
      const response = await avanzarEmitirVbMutation.mutateAsync(idExpediente);

      if (response.status) {
        await onActivityAdvanced();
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
              Datos Generales Gestión Activos
            </span>
          }
        >
          <DatosGeneralesGestionActivosComponent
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
          header="Emitir VB Inmuebles"
          disabled={isAccordionDisabled(
            activityStateMap,
            "BBVA_ACTIVOS_EMITIR_VB_INMUEBLES_3471CEEE",
            escalamientoActivo,
          )}
        >
          <ActivityAccordionContent
            readOnly={isActivityHistoricalReadOnly(
              activityStateMap,
              "BBVA_ACTIVOS_EMITIR_VB_INMUEBLES_3471CEEE",
              escalamientoActivo,
            )}
          >
            <EmitirVbInmueblesSection
              idExpediente={idExpediente}
              onAdvanced={onActivityAdvanced}
            />
          </ActivityAccordionContent>

          <div className="mt-5">
            <FormActions
              isDisabled
              canAdvance={emitirVbActivo}
              isBusy={isBusy}
              avanzarIsPending={avanzarEmitirVbMutation.isPending}
              onAvanzar={emitirVbActivo ? handleAvanzarEmitirVb : undefined}
              showEditar={false}
              showGuardar={false}
            />
          </div>
        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={[
          "BBVA_ACTIVOS_DATOS_GENERALES",
          "BBVA_ACTIVOS_EMITIR_VB_INMUEBLES_3471CEEE",
        ]}
        titulo="Historial de Gestión Activos"
      />
    </>
  );
}
