
import { useParams } from 'react-router-dom';
import { Accordion, AccordionTab } from 'primereact/accordion';

import EncabezadoActividad from '@/features/encabezado/pages/EncabezadoActividad';
import FuncionesTransversales from '@/features/funciones_transversales/pages/FuncionesTransversales';
import ConsultaFavorabilidadComponent from '../components/ConsultaFavorabilidadComponent';
import { ID_ACTIVIDAD_CONSULTA_FAVORABILIDAD } from '../models/consultaFavorabilidad';
import DatosGeneralesGestionAvaluosComponent from '../../gestion_avaluos/components/DatosGeneralesGestionAvaluosComponent';
import HistorialBitacoraComponent from '../../../components/HistorialBitacoraComponent';

export default function RealizarConsultaFavorabilidadPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const id_expediente = Number(idExpedienteParam ?? 0);

  return (
    <>
      <h2 className="mb-5 text-xl font-bold leading-tight text-gray-900 sm:mb-6 sm:text-2xl">
        Realizar Consulta de Favorabilidad
      </h2>

      <Accordion activeIndex={[0, 1, 2, 3]} multiple>
        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Información General"
        >
          <EncabezadoActividad
            idExpediente={id_expediente}
            activityID={ID_ACTIVIDAD_CONSULTA_FAVORABILIDAD}
          />
        </AccordionTab>

        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Funciones Transversales"
        >
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={ID_ACTIVIDAD_CONSULTA_FAVORABILIDAD}
          />
        </AccordionTab>

        <AccordionTab header="Información General de Avalúos">
          <DatosGeneralesGestionAvaluosComponent idExpediente={id_expediente} readOnly />
        </AccordionTab>

        <AccordionTab header="Consulta de Favorabilidad">
          <ConsultaFavorabilidadComponent idExpediente={id_expediente} />
        </AccordionTab>
      </Accordion>
      <HistorialBitacoraComponent
              idExpediente={id_expediente}
              actividades={["BBVA_AVALUOS_ASIGNAR_PERITO", "BBVA_AVALUOS_PROGRAMAR_VISITA_9696C017", "BBVA_AVALUOS_GENERAR_INFORME_PERITO", "BBVA_AVALUOS_GENERAR_INFORME_FIRMA", "BBVA_AVALUOS_REALIZAR_CONSULTA_DE_FAVORABILIDAD_065E3ABB"]}
              titulo="Historial de Gestión Avaluos"
            />
    </>
  );
}


