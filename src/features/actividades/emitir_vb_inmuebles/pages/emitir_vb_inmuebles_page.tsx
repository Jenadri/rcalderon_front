import { useParams } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";

import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import FuncionesTransversales from "@/features/funciones_transversales/pages/FuncionesTransversales";
import EmitirVbInmueblesSection from "../components/EmitirVbInmueblesSection";
import EmitirVbInmueblesCumplimientoSection from "@/features/actividades/validar_cumplimiento_politicas/subprocesos/emitir_vb_inmuebles/components/EmitirVbInmueblesSection";
import { useOrigenSubprocesoCumplimiento } from "@/features/actividades/validar_cumplimiento_politicas/hooks/useValidarCumplimientoPoliticas";
import { EMITIR_VB_INMUEBLES_ACTIVITY_ID } from "../models/emitir_vb_inmuebles";

export default function EmitirVbInmueblesPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const id_expediente = Number(idExpedienteParam ?? 0);
  const { data: origenData, isLoading: isLoadingOrigen } = useOrigenSubprocesoCumplimiento(id_expediente);
  const esCumplimiento = origenData?.status === true && origenData.detail?.es_cumplimiento === true;
  const ActivitySection = esCumplimiento ? EmitirVbInmueblesCumplimientoSection : EmitirVbInmueblesSection;

  return (
    <>
      <h2 className="mb-5 text-xl font-bold leading-tight text-gray-900 sm:mb-6 sm:text-2xl">
        Emitir VB Inmuebles
      </h2>

      <Accordion activeIndex={[0, 1, 2]} multiple>
        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Informacion General"
        >
          <EncabezadoActividad
            idExpediente={id_expediente}
            activityID={EMITIR_VB_INMUEBLES_ACTIVITY_ID}
          />
        </AccordionTab>

        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Funciones Transversales"
        >
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={EMITIR_VB_INMUEBLES_ACTIVITY_ID}
          />
        </AccordionTab>

        <AccordionTab header="Emitir VB Inmuebles" disabled={isLoadingOrigen}>
          <ActivitySection idExpediente={id_expediente} />
        </AccordionTab>
      </Accordion>
    </>
  );
}
