import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import DatosGeneralesGestionEettComponent, {
  type DatosGeneralesGestionEettHandle,
} from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_eett/components/DatosGeneralesGestionEettComponent";
import { useAvanzarGestionEett } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_eett/hooks/useAvanzarGestionEett";
import { useEstadoActividadGestionEett } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_eett/hooks/useEstadoActividadGestionEett";
import type { EscalamientoArea } from "../../models/validarCumplimientoPoliticas";
import ElaborarEettComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/elaborar_eett/components/ElaborarEettComponent";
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
  BBVA_EETT_DATOS_GENERALES: 0,
  BBVA_EETT_ELABORAR_EETT_CA093855: 1,
};

export default function GestionEettPanel({
  areaData,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const datosGeneralesRef = useRef<DatosGeneralesGestionEettHandle>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [activeAccordionIndex, setActiveAccordionIndex] = useState(
    idActividadSeleccionada
      ? ACTIVITY_INDEX[idActividadSeleccionada] ?? 0
      : 0,
  );

  const avanzarMutation = useAvanzarGestionEett();
  const { data: estadoData, isLoading: estadoIsLoading } =
    useEstadoActividadGestionEett(idExpediente);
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

  const handleElaborarEettAdvanced = async () => {
    await onActivityAdvanced();
    setActiveAccordionIndex(1);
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
              Datos Generales Gestión EETT
            </span>
          }
        >
          <DatosGeneralesGestionEettComponent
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
          disabled={isAccordionDisabled(activityStateMap, "BBVA_EETT_ELABORAR_EETT_CA093855", escalamientoActivo)}
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-500" />
              Elaborar EETT
            </span>
          }
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_EETT_ELABORAR_EETT_CA093855", escalamientoActivo)}>
            <ElaborarEettComponent idExpediente={idExpediente} onAdvanced={handleElaborarEettAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={[
          "BBVA_EETT_DATOS_GENERALES",
          "BBVA_EETT_ELABORAR_EETT_CA093855",
        ]}
        titulo="Historial de Gestión EETT"
      />
    </>
  );
}
