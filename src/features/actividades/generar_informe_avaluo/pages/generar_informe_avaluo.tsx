import { useParams } from 'react-router-dom';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { getErrorMessage } from '@/core/errors/getErrorMessage';
import EncabezadoActividad from '@/features/encabezado/pages/EncabezadoActividad';
import FuncionesTransversales from '@/features/funciones_transversales/pages/FuncionesTransversales';
import { GenerarInformeAvaluoSection } from '../components/GenerarInformeAvaluoSection';
import { GenerarInformeAvaluoSection as GenerarInformeAvaluoCumplimientoSection } from '@/features/actividades/validar_cumplimiento_politicas/subprocesos/generar_informe_avaluo/components/GenerarInformeAvaluoSection';
import { useOrigenSubprocesoCumplimiento } from '@/features/actividades/validar_cumplimiento_politicas/hooks/useValidarCumplimientoPoliticas';
import { useGenerarInformeAvaluo } from '../hooks/useGenerarInformeAvaluo';
import {
  GENERAR_INFORME_FIRMA_ACTIVITY_ID,
} from '../models/generarInformeAvaluo';

/** @returns Página de ruta que valida el expediente y compone la actividad. */
export default function GenerarInforme() {
  const { id_expediente: expedienteParam } = useParams();
  const idExpediente = Number(expedienteParam ?? 0);
  const { data: origenData } = useOrigenSubprocesoCumplimiento(idExpediente);
  const ActivitySection = origenData?.status === true && origenData.detail?.es_cumplimiento === true ? GenerarInformeAvaluoCumplimientoSection : GenerarInformeAvaluoSection;
  const formQuery = useGenerarInformeAvaluo(idExpediente);
  const activityId = formQuery.data?.detail?.id_actividad ?? '';
  const isFirmaValuadora = activityId === GENERAR_INFORME_FIRMA_ACTIVITY_ID;

  if (!idExpediente || idExpediente <= 0) {
    return <div className="p-6 text-red-700">El expediente indicado no es válido.</div>;
  }

  if (formQuery.isError) {
    return <div className="p-6 text-red-700">{getErrorMessage(formQuery.error)}</div>;
  }

  if (!activityId) {
    return <div className="p-6 text-slate-700">Cargando actividad Generar Informe...</div>;
  }

  return (
    <div className="mx-auto w-full max-w-[1480px] p-4 pb-0">
      <header className="mb-4 border-b border-slate-300 pb-3">
        <h1 className="text-2xl font-semibold text-slate-900">
          {isFirmaValuadora ? 'Generar Informe - Firma Valuadora' : 'Generar Informe de Avalúo'}
        </h1>
      </header>
      <Accordion multiple activeIndex={[0]}>
        <AccordionTab header="Información del Expediente">
          <EncabezadoActividad idExpediente={idExpediente} activityID={activityId} />
        </AccordionTab>
        <AccordionTab header="Funciones Transversales">
          <FuncionesTransversales idExpediente={idExpediente} idActividad={activityId} />
        </AccordionTab>
      </Accordion>
      <ActivitySection idExpediente={idExpediente} />
    </div>
  );
}
