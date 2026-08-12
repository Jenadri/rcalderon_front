import { useParams, useSearchParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import GestionEscalamientosSection from "../components/GestionEscalamientosSection";
import { GESTIONAR_ESCALAMIENTOS_ACTIVIDAD_ID } from "../models/gestionar_escalamientos";
import DatosTitularSection from "../../validar_informacion/components/DatosTitularSection";
import { useControlesValidarInformacion } from "../../validar_informacion/hooks/useControlesValidarInformacion";
import { EMPTY_CONTROLES_VALIDAR_INFORMACION } from "../../validar_informacion/models/catalogo";
import { EMPTY_VALIDAR_INFORMACION } from "../../validar_informacion/models/validar_informacion";
import { useValidarInformacion } from "../../validar_informacion/hooks/useValidarInformacion";

const ACTIVIDAD_ID = GESTIONAR_ESCALAMIENTOS_ACTIVIDAD_ID;

export default function GestionarEscalamientosPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const [searchParams] = useSearchParams();
  const idActividadSeleccionada = searchParams.get("id_actividad");
  const id_expediente = Number(idExpedienteParam ?? 0);

  // DATOS DE LA ACTIVIDAD VALIDAR INFORMACION 
  const { data: validarInfoData } = useValidarInformacion(id_expediente);
  const validarInfo = validarInfoData?.detail ?? EMPTY_VALIDAR_INFORMACION(id_expediente);
  const { data: controlesValidarInfoData } = useControlesValidarInformacion(id_expediente);
  const controlesValidarInfo = controlesValidarInfoData?.detail ?? EMPTY_CONTROLES_VALIDAR_INFORMACION;

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Gestionar Escalamientos
      </h2>

      <Accordion activeIndex={[0, 1, 2]} multiple>
        <AccordionTab
          header="Información del Expediente"
          disabled={!id_expediente || id_expediente <= 0}
        >
          <EncabezadoActividad idExpediente={id_expediente} activityID={ACTIVIDAD_ID} />

          <DatosTitularSection
            id_expediente={id_expediente}
            data={validarInfo}
            controles={controlesValidarInfo}
            isEditing={false}
            onChange={() => {}}
            readOnly={true}
            visibleTableOnly={true}
          />
        </AccordionTab>

        <AccordionTab
          header="Funciones Transversales"
          disabled={!id_expediente || id_expediente <= 0}
        >
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={ACTIVIDAD_ID}
            filter_by_activity
            show_bitacora
            show_carta_aprobacion
          />
        </AccordionTab>

        <AccordionTab header="Gestión Actividad">
          <Accordion className="accordion-step-list" activeIndex={[0]} multiple>
            <AccordionTab
              header={
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-blue-500" />
                  Gestión de Escalamientos
                </span>
              }
            >
              <GestionEscalamientosSection
                idExpediente={id_expediente}
                idActividad={ACTIVIDAD_ID}
                idActividadSeleccionada={idActividadSeleccionada}
              />
            </AccordionTab>
          </Accordion>
        </AccordionTab>
      </Accordion>
    </>
  );
}
