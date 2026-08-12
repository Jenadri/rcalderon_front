import { useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Card } from "primereact/card";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";

import ElaborarEettComponent from "../components/ElaborarEettComponent";
import ElaborarEettCumplimientoComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/elaborar_eett/components/ElaborarEettComponent";
import { useOrigenSubprocesoCumplimiento } from "@/features/actividades/validar_cumplimiento_politicas/hooks/useValidarCumplimientoPoliticas";
import { ID_ACTIVIDAD_ELABORAR_EETT } from "../models/elaborar_eett";

export default function ElaborarEettPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const id_expediente = Number(idExpedienteParam ?? 0);
  const has_valid_expediente = id_expediente > 0;
  const { data: origenData, isLoading: isLoadingOrigen } = useOrigenSubprocesoCumplimiento(id_expediente);
  const esCumplimiento = origenData?.status === true && origenData.detail?.es_cumplimiento === true;
  const ActivityComponent = esCumplimiento ? ElaborarEettCumplimientoComponent : ElaborarEettComponent;

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Elaborar Estudio de Títulos (EETT)
      </h2>

      <Accordion activeIndex={[0, 2]} multiple>
        <AccordionTab
          disabled={!has_valid_expediente}
          header="Información del Expediente"
        >
          <EncabezadoActividad idExpediente={id_expediente} activityID={ID_ACTIVIDAD_ELABORAR_EETT} />
        </AccordionTab>

        <AccordionTab
          header="Funciones Transversales"
          disabled={!has_valid_expediente}
        >
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={ID_ACTIVIDAD_ELABORAR_EETT}
            filter_by_activity
            show_bitacora={false}
            show_carta_aprobacion={false}
            show_carta_compromiso={false}
          />
        </AccordionTab>

        <AccordionTab header="Elaborar EETT" disabled={isLoadingOrigen}>
          <Card className="w-full shadow-md card-presto-form mb-6">
            <ActivityComponent idExpediente={id_expediente} />
          </Card>
        </AccordionTab>
      </Accordion>
    </>
  );
}
