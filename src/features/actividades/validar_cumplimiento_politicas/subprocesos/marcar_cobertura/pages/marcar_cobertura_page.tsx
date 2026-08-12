
import { useParams } from 'react-router-dom';
import { Accordion, AccordionTab } from 'primereact/accordion';

import EncabezadoActividad from '@/features/encabezado/pages/EncabezadoActividad';
import FuncionesTransversales from '@/features/funciones_transversales/pages/FuncionesTransversales';
import MarcarCoberturaComponent from '../components/MarcarCoberturaComponent';
import { ID_ACTIVIDAD_MARCAR_COBERTURA } from '../models/marcarCobertura';
import DatosGeneralesGestionCoberturaComponent from '../../gestion_cobertura/components/DatosGeneralesGestionCoberturaComponent';
import HistorialBitacoraComponent from '../../../components/HistorialBitacoraComponent';
import { ID_ACTIVIDAD_RESERVAR_COBERTURA } from '../../reservar_cobertura/models/reservarCobertura';

export default function MarcarCoberturaPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const id_expediente = Number(idExpedienteParam ?? 0);

  return (
    <>
      <h2 className="mb-5 text-xl font-bold leading-tight text-gray-900 sm:mb-6 sm:text-2xl">
        Marcar Cobertura
      </h2>

      <Accordion activeIndex={[0, 1, 2, 3]} multiple>
        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Información General"
        >
          <EncabezadoActividad
            idExpediente={id_expediente}
            activityID={ID_ACTIVIDAD_MARCAR_COBERTURA}
          />
        </AccordionTab>

        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Funciones Transversales"
        >
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={ID_ACTIVIDAD_MARCAR_COBERTURA}
          />
        </AccordionTab>

        <AccordionTab header="Información General de Cobertura">
          <DatosGeneralesGestionCoberturaComponent idExpediente={id_expediente} readOnly />
        </AccordionTab>

        <AccordionTab header="Gestión de Cobertura">
          <MarcarCoberturaComponent idExpediente={id_expediente} />
        </AccordionTab>
      </Accordion>
       <HistorialBitacoraComponent
              idExpediente={id_expediente}
              actividades={[ID_ACTIVIDAD_RESERVAR_COBERTURA,ID_ACTIVIDAD_MARCAR_COBERTURA]}
              titulo="Historial de Gestión Cobertura"
            />
    </>
  );
}


