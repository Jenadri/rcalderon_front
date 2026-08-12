import { Accordion, AccordionTab } from "primereact/accordion";
import { useState } from "react";
import { useParams } from "react-router-dom";
import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import ValidarCumplimientoPoliticasSection from "../components/ValidarCumplimientoPoliticasSection";
import { VALIDAR_CUMPLIMIENTO_POLITICAS_ACTIVIDAD_ID } from "../models/validarCumplimientoPoliticas";
export default function ValidarCumplimientoPoliticasPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const idExpediente = Number(idExpedienteParam ?? 0);
  const [hasExpiredOrExpiringDocuments, setHasExpiredOrExpiringDocuments] = useState(false);

  return (
    <>
      <h2 className="mb-6 text-2xl font-bold text-gray-900">
        Validar Cumplimiento de Políticas
      </h2>
      <Accordion activeIndex={[0]} multiple>
        <AccordionTab
          header="Información del Expediente"
          disabled={idExpediente <= 0}
        >
          <EncabezadoActividad
            idExpediente={idExpediente}
            activityID={VALIDAR_CUMPLIMIENTO_POLITICAS_ACTIVIDAD_ID}
          />
        </AccordionTab>
        <AccordionTab
          header="Funciones Transversales"
          disabled={idExpediente <= 0}
        >
          <FuncionesTransversales
            idExpediente={idExpediente}
            idActividad={VALIDAR_CUMPLIMIENTO_POLITICAS_ACTIVIDAD_ID}
            filter_by_activity
            show_bitacora
            show_carta_aprobacion
            onDocumentExpirationChange={setHasExpiredOrExpiringDocuments}
          />
        </AccordionTab>
        <AccordionTab header="Validar Cumplimiento de Políticas">
          <ValidarCumplimientoPoliticasSection
            idExpediente={idExpediente}
            hasExpiredOrExpiringDocuments={hasExpiredOrExpiringDocuments}
          />
        </AccordionTab>
      </Accordion>
    </>
  );
}
