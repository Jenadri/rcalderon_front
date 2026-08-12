
import { useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";
import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import ValidarSegurosComponent from "../components/ValidarSegurosComponent";

const ACTIVITY_ID = "BBVA_SEGUROS_VALIDAR_SEGUROS_24071D13";

type Props = {
  es_gestionar_escalamiento?: boolean;
  id_expediente?: number;
};

export default function ValidarSegurosBbvaPage({ es_gestionar_escalamiento = false, id_expediente: id_expediente_prop }: Props) {
  const { id_expediente: idParam } = useParams();
  const id_expediente = es_gestionar_escalamiento ? (id_expediente_prop ?? 0) : Number(idParam ?? 0);

  if (es_gestionar_escalamiento) {
    return (
      <>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Validar Seguros</h2>

        <ValidarSegurosComponent
          idExpediente={id_expediente}
          activityID={ACTIVITY_ID}
        />
      </>
    );
  }

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Validar Seguros
      </h2>

      <Accordion activeIndex={[0, 3]} multiple>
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

        <AccordionTab header="Información de Escalamiento">
          <div className="p-3 text-gray-500 italic">
            FALTA HEREDAR COMPONENTE
          </div>
        </AccordionTab>

        <AccordionTab header="Validación Seguros">
          <ValidarSegurosComponent 
            idExpediente={id_expediente} 
            activityID={ACTIVITY_ID} 
          />
        </AccordionTab>
      </Accordion>
    </>
  );
}

