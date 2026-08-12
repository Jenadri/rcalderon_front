import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";
import { Accordion, AccordionTab } from "primereact/accordion";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import { RealizarVbRemodelacionesSection } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/realizar_vb_remodelaciones";
import { useAvanzarGestionRemodelaciones } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_remodelaciones/hooks/useAvanzarGestionRemodelaciones";
import type { EscalamientoArea } from "../../models/validarCumplimientoPoliticas";
import HistorialBitacoraComponent from "../../components/HistorialBitacoraComponent";

type Props = {
  areaData: EscalamientoArea | undefined;
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
};

export default function GestionRemodelacionesPanel({
  idExpediente,
  onActivityAdvanced,
}: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const [isBusy, setIsBusy] = useState(false);

  const avanzarMutation = useAvanzarGestionRemodelaciones();

  const handleAvanzar = async () => {
    try {
      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(idExpediente);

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

  const handleSalir = () => navigate("/home/bandeja");

  return (
    <>
      <Toast ref={toast} />

      <Accordion
        className="accordion-step-list"
        activeIndex={0}
      >
        <AccordionTab
          headerClassName="accordion-current-activity"
          header="Realizar VB Remodelaciones"
        >
          <RealizarVbRemodelacionesSection idExpediente={idExpediente} />

          <HistorialBitacoraComponent
            idExpediente={idExpediente}
            actividades={["BBVA_REMODEL_REALIZAR_VB_REMODELACIONES_4FB2AC9F"]}
            titulo="Historial de Gestión Remodelaciones"
          />

          <FormActions
            isDisabled
            canAdvance
            isBusy={isBusy}
            avanzarIsPending={avanzarMutation.isPending}
            onAvanzar={handleAvanzar}
            onSalir={handleSalir}
            showEditar={false}
            showGuardar={false}
          />
        </AccordionTab>
      </Accordion>
    </>
  );
}
