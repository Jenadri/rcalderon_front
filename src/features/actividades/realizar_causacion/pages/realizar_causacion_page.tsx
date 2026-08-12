import { useParams } from 'react-router-dom';
import { Accordion, AccordionTab } from 'primereact/accordion';

import EncabezadoActividad from '@/features/encabezado/pages/EncabezadoActividad';
import FuncionesTransversales from '@/features/funciones_transversales/pages/FuncionesTransversales';
import RealizarCausacionSection from '../components/RealizarCausacionSection';
import RealizarCausacionCumplimientoSection from '@/features/actividades/validar_cumplimiento_politicas/subprocesos/realizar_causacion/components/RealizarCausacionSection';
import { useOrigenSubprocesoCumplimiento } from '@/features/actividades/validar_cumplimiento_politicas/hooks/useValidarCumplimientoPoliticas';
import { REALIZAR_CAUSACION_ACTIVITY_ID } from '../models/realizar_causacion.form';
import DatosTitularSection from '../../validar_informacion/components/DatosTitularSection';
import DatosCreditoSection from '../../validar_informacion/components/DatosCreditoSection';
import { useValidarInformacion } from '../../validar_informacion/hooks/useValidarInformacion';
import { useControlesValidarInformacion } from '../../validar_informacion/hooks/useControlesValidarInformacion';
import { EMPTY_VALIDAR_INFORMACION } from '../../validar_informacion/models/validar_informacion';
import { EMPTY_CONTROLES_VALIDAR_INFORMACION } from '../../validar_informacion/models/catalogo';
import { mapEncabezadoValidarInformacion } from '../../validar_informacion/models/encabezado_validar_informacion';
import { useEncabezado } from '@/features/encabezado/hooks/useEncabezado';

const ACTIVITY_ID = REALIZAR_CAUSACION_ACTIVITY_ID;

export default function RealizarCausacionPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const id_expediente = Number(idExpedienteParam ?? 0);

  const { data: validarInfoData } = useValidarInformacion(id_expediente);
  const validarInfo = validarInfoData?.detail ?? EMPTY_VALIDAR_INFORMACION(id_expediente);

  const { data: controlesValidarInfoData } = useControlesValidarInformacion(id_expediente);
  const controlesValidarInfo = controlesValidarInfoData?.detail ?? EMPTY_CONTROLES_VALIDAR_INFORMACION;

  const { data: encabezadoData } = useEncabezado(id_expediente, ACTIVITY_ID);
  const encabezadoValidarInfo = mapEncabezadoValidarInformacion(encabezadoData?.detail);

  const { data: origenData } = useOrigenSubprocesoCumplimiento(id_expediente);
  const esCumplimiento =
    origenData?.status === true && origenData.detail?.es_cumplimiento === true;
  const ActivitySection = esCumplimiento
    ? RealizarCausacionCumplimientoSection
    : RealizarCausacionSection;

  return (
    <div className="grid grid-cols-1 gap-4">
      <div>
        <Accordion multiple activeIndex={[0]}>
          <AccordionTab header="Información General">
            <EncabezadoActividad idExpediente={id_expediente} activityID={ACTIVITY_ID} />
          </AccordionTab>

          <AccordionTab header="Funciones Transversales">
            <FuncionesTransversales idExpediente={id_expediente} idActividad={ACTIVITY_ID} />
          </AccordionTab>

          <AccordionTab header="Datos Titular">
            <DatosTitularSection
              id_expediente={id_expediente}
              data={validarInfo}
              controles={controlesValidarInfo}
              isEditing={false}
              onChange={() => undefined}
            />
          </AccordionTab>

          <AccordionTab header="Datos Crédito">
            <DatosCreditoSection
              data={validarInfo}
              encabezado={encabezadoValidarInfo}
              controles={controlesValidarInfo}
              isEditing={false}
              onChange={() => undefined}
            />
          </AccordionTab>

          <AccordionTab header="Realizar Causación">
            <ActivitySection idExpediente={id_expediente} standalone />
          </AccordionTab>
        </Accordion>
      </div>
    </div>
  );
}
