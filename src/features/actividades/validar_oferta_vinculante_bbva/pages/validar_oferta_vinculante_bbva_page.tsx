import { useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";
import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import ValidarOfertaVinculanteComponent from "../components/ValidarOfertaVinculanteComponent";
import ValidarOfertaVinculanteCumplimientoComponent from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/validar_oferta_vinculante_bbva/components/ValidarOfertaVinculanteComponent";
import { useOrigenSubprocesoCumplimiento } from "@/features/actividades/validar_cumplimiento_politicas/hooks/useValidarCumplimientoPoliticas";

import { useValidarInformacionConEncabezado } from "../../validar_informacion/hooks/useValidarInformacionConEncabezado";
import { useControlesValidarInformacion } from "../../validar_informacion/hooks/useControlesValidarInformacion";

import { EMPTY_CONTROLES_VALIDAR_INFORMACION } from "../../validar_informacion/models/catalogo";
import { EMPTY_VALIDAR_INFORMACION } from "../../validar_informacion/models/validar_informacion";

import DatosTitularSection from "../../validar_informacion/components/DatosTitularSection";

const ACTIVITY_ID = "BBVA_CARTERA_VALIDAR_OFERTA_VINCULANTE_AAAED38F";

export default function ValidarOfertaVinculanteBbvaPage() {

  const { id_expediente: idParam } = useParams();
  const id_expediente = Number(idParam ?? 0);
  const { data: origenData } = useOrigenSubprocesoCumplimiento(id_expediente);
  const ActivityComponent = origenData?.status === true && origenData.detail?.es_cumplimiento === true ? ValidarOfertaVinculanteCumplimientoComponent : ValidarOfertaVinculanteComponent;

  const { data: validarInformacionData } =
    useValidarInformacionConEncabezado(id_expediente);

  const validarInformacion =
    validarInformacionData?.detail?.formulario ??
    EMPTY_VALIDAR_INFORMACION(id_expediente);


  const { data: controlesData } =
    useControlesValidarInformacion(id_expediente);

  const controles =
    controlesData?.detail ??
    EMPTY_CONTROLES_VALIDAR_INFORMACION;


  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Validar Oferta Vinculante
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


        <AccordionTab header="Gestión Compra de Cartera">
          <div className="grid grid-cols-1 gap-5">

            <div>
              <h4 className="text-blue-800 font-bold text-corp-primary tracking-wider mb-3 border-b pb-1">
                Datos del Titular
              </h4>

              <DatosTitularSection
                id_expediente={id_expediente}
                data={validarInformacion}
                controles={controles}
                isEditing={false}
                onChange={() => undefined}
                invalidFields={new Set()}
              />

            </div>

          </div>
        </AccordionTab>


        <AccordionTab header="Validar Oferta Vinculante">
          <ActivityComponent
            idExpediente={id_expediente}
            activityID={ACTIVITY_ID}
          />
        </AccordionTab>


      </Accordion>
    </>
  );
}
