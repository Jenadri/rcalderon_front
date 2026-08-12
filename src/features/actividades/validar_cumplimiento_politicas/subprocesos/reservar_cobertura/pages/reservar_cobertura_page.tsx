
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Accordion, AccordionTab } from 'primereact/accordion';

import EncabezadoActividad from '@/features/encabezado/pages/EncabezadoActividad';
import FuncionesTransversales from '@/features/funciones_transversales/pages/FuncionesTransversales';
import ReservarCoberturaComponent from '../components/ReservarCoberturaComponent';
import { ID_ACTIVIDAD_RESERVAR_COBERTURA } from '../models/reservarCobertura';
import DatosGeneralesGestionCoberturaComponent from '../../gestion_cobertura/components/DatosGeneralesGestionCoberturaComponent';
import type { CatalogoOpcionCobertura } from '../../gestion_cobertura/models/gestionCobertura';
import HistorialBitacoraComponent from '../../../components/HistorialBitacoraComponent';
import { ID_ACTIVIDAD_MARCAR_COBERTURA } from '../../marcar_cobertura/models/marcarCobertura';

export default function ReservarCoberturaPage() {
  const { id_expediente: idExpedienteParam } = useParams();
  const id_expediente = Number(idExpedienteParam ?? 0);

  const [tipoSubsidio, setTipoSubsidio] = useState<string | null>(null);
  const [tiposSubsidioOptions, setTiposSubsidioOptions] = useState<CatalogoOpcionCobertura[]>([]);

  return (
    <>
      <h2 className="mb-5 text-xl font-bold leading-tight text-gray-900 sm:mb-6 sm:text-2xl">
        Reservar Cobertura
      </h2>

      <Accordion activeIndex={[0, 1, 2]} multiple>
        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Informacion General"
        >
          <EncabezadoActividad
            idExpediente={id_expediente}
            activityID={ID_ACTIVIDAD_RESERVAR_COBERTURA}
          />
        </AccordionTab>

        <AccordionTab
          disabled={!id_expediente || id_expediente <= 0}
          header="Funciones Transversales"
        >
          <FuncionesTransversales
            idExpediente={id_expediente}
            idActividad={ID_ACTIVIDAD_RESERVAR_COBERTURA}
          />
        </AccordionTab>

        <AccordionTab header="Informacion General de Cobertura">
          <DatosGeneralesGestionCoberturaComponent
            readOnly
            idExpediente={id_expediente}
            onTipoSubsidioChange={(codigo, opciones) => {
              setTipoSubsidio(codigo);
              setTiposSubsidioOptions(opciones);
            }}
          />
        </AccordionTab>

        <AccordionTab header="Reservar Cobertura">
          <ReservarCoberturaComponent
            idExpediente={id_expediente}
            tipoSubsidio={tipoSubsidio}
            tiposSubsidioOptions={tiposSubsidioOptions}
          />
        </AccordionTab>
      </Accordion>

      <HistorialBitacoraComponent
        idExpediente={id_expediente}
        actividades={[ID_ACTIVIDAD_RESERVAR_COBERTURA, ID_ACTIVIDAD_MARCAR_COBERTURA]}
        titulo="Historial de Gestión Cobertura"
      />
    </>
  );
}


