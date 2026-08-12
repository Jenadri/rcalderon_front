import { useEffect, useRef, useState } from "react";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import DatosGeneralesGestionCompraCarteraComponent, {
  type DatosGeneralesGestionCompraCarteraHandle,
} from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_compra_cartera/components/DatosGeneralesGestionCompraCarteraComponent";
import { useAvanzarGestionCompraCartera } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_compra_cartera/hooks/useAvanzarGestionCompraCartera";
import { useEstadoActividadGestionCompraCartera } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_compra_cartera/hooks/useEstadoActividadGestionCompraCartera";
import ValidarOfertaVinculanteComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/validar_oferta_vinculante_bbva/components/ValidarOfertaVinculanteComponent";
import RadicarOfertaVinculanteComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/radicar_oferta_vinculante_bbva/components/RadicarOfertaVinculanteComponent";
import EsperarRespuestaOfertaComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/esperar_respuesta_oferta_bbva/components/EsperarRespuestaOfertaComponent";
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
  BBVA_CARTERA_DATOS_GENERALES: 0,
  BBVA_CARTERA_VALIDAR_OFERTA_VINCULANTE_AAAED38F: 1,
  BBVA_CARTERA_RADICAR_OFERTA_VINCULANTE_158E6960: 2,
  BBVA_CARTERA_ESPERAR_RESPUESTA_DE_OFERTA_28FB0AD8: 3,
};

export default function GestionCompraCarteraPanel({
  areaData,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const datosGeneralesRef = useRef<DatosGeneralesGestionCompraCarteraHandle>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [activeAccordionIndex, setActiveAccordionIndex] = useState(
    idActividadSeleccionada ? ACTIVITY_INDEX[idActividadSeleccionada] ?? 0 : 0,
  );

  const avanzarMutation = useAvanzarGestionCompraCartera();
  const { data: estadoData, isLoading: estadoIsLoading } =
    useEstadoActividadGestionCompraCartera(idExpediente);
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

  const avanzarA = async (index: number) => {
    await onActivityAdvanced();
    setActiveAccordionIndex(index);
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
          } header="Datos Generales Gestión Compra de Cartera">
          <DatosGeneralesGestionCompraCarteraComponent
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
          header="Validar Oferta Vinculante"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_CARTERA_VALIDAR_OFERTA_VINCULANTE_AAAED38F", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_CARTERA_VALIDAR_OFERTA_VINCULANTE_AAAED38F", escalamientoActivo)}>
            <ValidarOfertaVinculanteComponent idExpediente={idExpediente} activityID="BBVA_CARTERA_VALIDAR_OFERTA_VINCULANTE_AAAED38F" onAdvanced={() => { avanzarA(2); }} />
          </ActivityAccordionContent>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 2
              ? "accordion-current-activity"
              : undefined
          }
          header="Radicar Oferta Vinculante"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_CARTERA_RADICAR_OFERTA_VINCULANTE_158E6960", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_CARTERA_RADICAR_OFERTA_VINCULANTE_158E6960", escalamientoActivo)}>
            <RadicarOfertaVinculanteComponent idExpediente={idExpediente} activityID="BBVA_CARTERA_RADICAR_OFERTA_VINCULANTE_158E6960" onAdvanced={() => { avanzarA(3); }} />
          </ActivityAccordionContent>
        </AccordionTab>

        <AccordionTab
          headerClassName={
            activeAccordionIndex === 3
              ? "accordion-current-activity"
              : undefined
          }
          header="Esperar Respuesta de Oferta"
          disabled={isAccordionDisabled(activityStateMap, "BBVA_CARTERA_ESPERAR_RESPUESTA_DE_OFERTA_28FB0AD8", escalamientoActivo)}
        >
          <ActivityAccordionContent readOnly={isActivityHistoricalReadOnly(activityStateMap, "BBVA_CARTERA_ESPERAR_RESPUESTA_DE_OFERTA_28FB0AD8", escalamientoActivo)}>
            <EsperarRespuestaOfertaComponent idExpediente={idExpediente} activityID="BBVA_CARTERA_ESPERAR_RESPUESTA_DE_OFERTA_28FB0AD8" onAdvanced={onActivityAdvanced} />
          </ActivityAccordionContent>
        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={[
          "BBVA_CARTERA_DATOS_GENERALES",
          "BBVA_CARTERA_VALIDAR_OFERTA_VINCULANTE_AAAED38F",
          "BBVA_CARTERA_RADICAR_OFERTA_VINCULANTE_158E6960",
          "BBVA_CARTERA_ESPERAR_RESPUESTA_DE_OFERTA_28FB0AD8",
        ]}
        titulo="Historial de Gestión Compra de Cartera"
      />
    </>
  );
}
