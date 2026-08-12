import { useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import GestionarControlGarantiasComponent from "../components/GestionarControlGarantiasComponent";

const ACTIVITY_ID = "BBVA_GARANTIAS_GESTIONAR_CONTROL_GARANTIAS";

type Props = {
  es_gestionar_escalamiento?: boolean;
  id_expediente?: number;
};

export default function GestionarControlGarantiasBbvaPage({
  es_gestionar_escalamiento = false,
  id_expediente: id_expediente_prop
}: Props) {
  const { id_expediente: idParam } = useParams();

  const id_expediente = es_gestionar_escalamiento
    ? (id_expediente_prop ?? 0)
    : Number(idParam ?? 0);

  if (es_gestionar_escalamiento) {
    return (
      <>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Gestionar Control de Garantías
        </h2>
        <GestionarControlGarantiasComponent
          idExpediente={id_expediente}
          activityID={ACTIVITY_ID}
        />
      </>
    );
  }

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Gestionar Control de Garantías
      </h2>

      <Accordion activeIndex={[0, 2, 3]} multiple>
        <AccordionTab header="Información General">
          <EncabezadoActividad
            idExpediente={id_expediente}
            activityID={ACTIVITY_ID}
          />
        </AccordionTab>

        <AccordionTab header="Funciones Transversales">
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={ACTIVITY_ID}
          />
        </AccordionTab>

        <AccordionTab header="Gestionar Control de Garantías">
          <GestionarControlGarantiasComponent
            idExpediente={id_expediente}
            activityID={ACTIVITY_ID}
          />
        </AccordionTab>

      </Accordion>
    </>
  );
}