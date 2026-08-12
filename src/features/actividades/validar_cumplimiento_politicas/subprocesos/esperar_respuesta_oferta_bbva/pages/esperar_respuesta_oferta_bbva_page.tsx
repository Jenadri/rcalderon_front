
import { useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";

import EsperarRespuestaOfertaComponent from "../components/EsperarRespuestaOfertaComponent";

import RadicarOfertaVinculanteComponent from "../../radicar_oferta_vinculante_bbva/components/RadicarOfertaVinculanteComponent";

import DatosTitularSection from "../../../../validar_informacion/components/DatosTitularSection";

import { useValidarInformacionConEncabezado } from "../../../../validar_informacion/hooks/useValidarInformacionConEncabezado";
import { useControlesValidarInformacion } from "../../../../validar_informacion/hooks/useControlesValidarInformacion";

import {
  EMPTY_VALIDAR_INFORMACION
} from "../../../../validar_informacion/models/validar_informacion";

import {
  EMPTY_CONTROLES_VALIDAR_INFORMACION
} from "../../../../validar_informacion/models/catalogo";


const ACTIVITY_ID = "BBVA_CARTERA_ESPERAR_RESPUESTA_DE_OFERTA_28FB0AD8";


export default function EsperarRespuestaOfertaPage() {

  const { id_expediente: idParam } = useParams();
  const id_expediente = Number(idParam ?? 0);
  
  const { data: validarInformacionData } = useValidarInformacionConEncabezado(id_expediente);
  const validarInformacion = validarInformacionData?.detail?.formulario ?? EMPTY_VALIDAR_INFORMACION(id_expediente);

  const { data: controlesData } = useControlesValidarInformacion(id_expediente);
  const controles = controlesData?.detail ?? EMPTY_CONTROLES_VALIDAR_INFORMACION;

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Esperar Respuesta de Oferta
      </h2>
      <Accordion activeIndex={[0, 3, 4]} multiple>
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
        <AccordionTab header="Información de Compra de Cartera">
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
        <AccordionTab header="Radicación de Oferta Vinculante">
          <RadicarOfertaVinculanteComponent
            idExpediente={id_expediente}
            activityID="BBVA_CARTERA_RADICAR_OFERTA_VINCULANTE_158E6960"
            showActions={false}
            readOnly
          />
        </AccordionTab>
        <AccordionTab header="Esperar Respuesta Oferta">
          <EsperarRespuestaOfertaComponent
            idExpediente={id_expediente}
            activityID={ACTIVITY_ID}
          />
        </AccordionTab>
      </Accordion>

    </>
  );
}

