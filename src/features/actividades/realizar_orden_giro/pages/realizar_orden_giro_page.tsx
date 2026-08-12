import { useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import RealizarOrdenGiroSection from "../components/RealizarOrdenGiroSection";
import RealizarOrdenGiroCumplimientoSection from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/realizar_orden_giro/components/RealizarOrdenGiroSection";
import { useOrigenSubprocesoCumplimiento } from "@/features/actividades/validar_cumplimiento_politicas/hooks/useValidarCumplimientoPoliticas";
import { ACT_REALIZAR_ORDEN_GIRO } from "../models/realizar_orden_giro";

export default function RealizarOrdenGiroPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const id_expediente = Number(idExpedienteParam ?? 0);
  const { data: origenData } = useOrigenSubprocesoCumplimiento(id_expediente);
  const esCumplimiento =
    origenData?.status === true && origenData.detail?.es_cumplimiento === true;
  const ActivitySection = esCumplimiento
    ? RealizarOrdenGiroCumplimientoSection
    : RealizarOrdenGiroSection;

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Realizar Orden de Giro
      </h2>

      <Accordion activeIndex={[0, 2]} multiple>
        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Informacion del Expediente"
        >
          <EncabezadoActividad
            idExpediente={id_expediente}
            activityID={ACT_REALIZAR_ORDEN_GIRO}
          />
        </AccordionTab>

        <AccordionTab
          header="Funciones Transversales"
          disabled={!id_expediente || id_expediente <= 0}
        >
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={ACT_REALIZAR_ORDEN_GIRO}
          />
        </AccordionTab>

        <AccordionTab header="Realizar Orden de Giro">
          <ActivitySection idExpediente={id_expediente} />
        </AccordionTab>
      </Accordion>
    </>
  );
}
