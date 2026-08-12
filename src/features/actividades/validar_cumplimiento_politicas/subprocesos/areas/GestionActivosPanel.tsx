import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import EmitirVbInmueblesSection from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/emitir_vb_inmuebles/components/EmitirVbInmueblesSection";
import { useAvanzarGestionActivos } from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/gestion_activos/hooks/useAvanzarGestionActivos";
import type { EscalamientoArea } from "../../models/validarCumplimientoPoliticas";
import HistorialBitacoraComponent from "../../components/HistorialBitacoraComponent";

type Props = {
  areaData: EscalamientoArea | undefined;
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
};

export default function GestionActivosPanel({
  idExpediente,
  onActivityAdvanced,
}: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const [isBusy, setIsBusy] = useState(false);

  const avanzarMutation = useAvanzarGestionActivos();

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

      <Accordion className="accordion-step-list" activeIndex={[0]} multiple>
        <AccordionTab
          headerClassName="accordion-current-activity"
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-500" />
              Emitir VB Inmuebles
            </span>
          }
        >
          <EmitirVbInmueblesSection idExpediente={idExpediente} />
        </AccordionTab>
      </Accordion>
      <HistorialBitacoraComponent
        idExpediente={idExpediente}
        actividades={["BBVA_ACTIVOS_EMITIR_VB_INMUEBLES_3471CEEE"]}
        titulo="Historial de Gestión Activos"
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
    </>
  );
}
