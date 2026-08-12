import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Accordion, AccordionTab } from 'primereact/accordion';
import FormActions from '@/shared/components/FormActions';
import { Card } from 'primereact/card';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';
import { Toast } from 'primereact/toast';

import EncabezadoActividad from '@/features/encabezado/pages/EncabezadoActividad';
import FuncionesTransversales from '@/features/funciones_transversales/pages/FuncionesTransversales';
import { EMPTY_CONTROLES_FIRMAR_ESCRITURA_CLIENTE } from '../models/catalogo';
import type {
  FirmarEscrituraCliente,
  FirmarEscrituraClienteContacto,
} from '../models/firmar_escritura_cliente';
import { buildInitialFirmarEscrituraCliente } from '../models/firmar_escritura_cliente';
import {
  useAvanzarFirmarEscrituraCliente,
  useContactosFirmarEscrituraCliente,
  useControlesFirmarEscrituraCliente,
  useCrearContactoFirmarEscrituraCliente,
  useFirmarEscrituraCliente,
  useUpsertFirmarEscrituraCliente,
} from '../hooks/useFirmarEscrituraCliente';
import RegistroContactoModal, {
  type RegistroContactoModalValues,
} from '@/features/funciones_transversales/components/registro_contacto/components/RegistroContactoModal';
import ContactosFirmarEscrituraTable from '../components/ContactosFirmarEscrituraTable';
import FirmarEscrituraClienteForm from '../components/FirmarEscrituraClienteForm';
import {
  ACTIVITY_ID,
  normalizeFirmarEscrituraCliente,
  toApiDate,
  validateFirmarEscrituraCliente,
} from '../utils/firmarEscrituraClienteUtils';

const AREA_CONTACTADA_OPTIONS = [
  { id: 1, idBig: 1, code: 'NOTARIA', description: 'Notaria' },
  { id: 2, idBig: 2, code: 'CONSTRUCTORA', description: 'Constructora' },
  { id: 3, idBig: 3, code: 'CLIENTE', description: 'Cliente' },
];

export default function FirmarEscrituraClientePage() {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const { id_expediente: idExpedienteParam } = useParams();
  const idExpediente = Number(idExpedienteParam ?? 0);

  const [form, setForm] = useState<FirmarEscrituraCliente>(buildInitialFirmarEscrituraCliente(idExpediente));
  const [isDisabled, setIsDisabled] = useState(true);
  const [canAdvance, setCanAdvance] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contactForm, setContactForm] = useState<RegistroContactoModalValues>({
    resultado_contacto: null,
    detalle_contacto: null,
    area_contactada: '',
    inmueble_definido: null,
    observaciones: '',
  });

  const { data, isLoading } = useFirmarEscrituraCliente(idExpediente);
  const controlesQuery = useControlesFirmarEscrituraCliente(idExpediente);
  const contactosQuery = useContactosFirmarEscrituraCliente(idExpediente);
  const guardarMutation = useUpsertFirmarEscrituraCliente();
  const avanzarMutation = useAvanzarFirmarEscrituraCliente();
  const crearContactoMutation = useCrearContactoFirmarEscrituraCliente(idExpediente);

  const controles = controlesQuery.data?.status
    ? controlesQuery.data.detail
    : EMPTY_CONTROLES_FIRMAR_ESCRITURA_CLIENTE;

  useEffect(() => {
    if (data?.status && data.detail) {
      setForm(normalizeFirmarEscrituraCliente(data.detail, idExpediente));
      setIsDisabled(true);
      setCanAdvance(false);
    }
  }, [data, idExpediente]);

  useEffect(() => {
    if (!controles.es_leasing) {
      setForm((prev) => ({ ...prev, requiere_causar: false }));
    }
  }, [controles.es_leasing]);

  const updateField = <K extends keyof FirmarEscrituraCliente>(
    field: K,
    value: FirmarEscrituraCliente[K],
  ) => {
    setCanAdvance(false);
    setForm((prev) => {
      const next = { ...prev, [field]: value };

      if (field === 'requiere_escalamiento_comercial' && value !== true) {
        next.tipologia = null;
      }

      if (!controles.es_leasing) {
        next.requiere_causar = false;
      }

      return next;
    });
  };

  const handleEditar = () => {
    setIsDisabled(false);
    setCanAdvance(false);
  };

  const handleSalir = () => navigate('/home/bandeja');

  const handleGuardar = async () => {
    const validationMessage = validateFirmarEscrituraCliente(form);
    if (validationMessage) {
      toast.current?.show({ severity: 'warn', summary: 'Validacion', detail: validationMessage, life: 3000 });
      return;
    }

    const persist = async () => {
      const response = await guardarMutation.mutateAsync({
        ...form,
        fecha_escritura: toApiDate(form.fecha_escritura),
      });

      if (!response.status) {
        toast.current?.show({ severity: 'warn', summary: 'Atencion', detail: response.message, life: 3000 });
        return;
      }

      setForm(normalizeFirmarEscrituraCliente(response.detail, idExpediente));
      setIsDisabled(true);
      setCanAdvance(true);
      toast.current?.show({ severity: 'success', summary: 'Exito', detail: 'Registro guardado correctamente', life: 3000 });
    };

    if (form.requiere_causar) {
      confirmDialog({
        header: 'Confirmar causacion',
        message: 'El flujo generara la actividad Realizar Causacion al avanzar. Desea continuar?',
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: 'Continuar',
        rejectLabel: 'Cancelar',
        accept: persist,
      });
      return;
    }

    await persist();
  };

  const handleAvanzar = async () => {
    const validationMessage = validateFirmarEscrituraCliente(form);
    if (validationMessage) {
      toast.current?.show({ severity: 'warn', summary: 'Validacion', detail: validationMessage, life: 3000 });
      return;
    }

    const response = await avanzarMutation.mutateAsync(idExpediente);
    if (response.status) {
      toast.current?.show({ severity: 'success', summary: 'Exito', detail: 'Actividad avanzada correctamente', life: 2000 });
      navigate('/home/bandeja');
      return;
    }

    toast.current?.show({ severity: 'warn', summary: 'Atencion', detail: response.message, life: 3000 });
  };

  const contactos = contactosQuery.data?.status ? contactosQuery.data.detail ?? [] : [];
  const siguienteContacto = contactos.length > 0
    ? Math.max(...contactos.map((contacto) => contacto.numero_contacto ?? 0)) + 1
    : 1;

  const handleAbrirContacto = () => {
    setContactForm({
      nro_contacto: siguienteContacto,
      fecha_contacto: new Date().toISOString(),
      resultado_contacto: null,
      detalle_contacto: null,
      area_contactada: null,
      inmueble_definido: null,
      observaciones: '',
    });
    setContactModalVisible(true);
  };

  const handleCrearContacto = async (payload: RegistroContactoModalValues) => {
    const request: Partial<FirmarEscrituraClienteContacto> = {
      id_expediente: idExpediente,
      numero_contacto: payload.nro_contacto,
      fecha_contacto: payload.fecha_contacto,
      resultado_contacto: payload.resultado_contacto,
      detalle: payload.detalle_contacto,
      inmueble_definido: payload.inmueble_definido,
      area_contactada: payload.area_contactada,
      observaciones: payload.observaciones,
    };

    const response = await crearContactoMutation.mutateAsync(request);
    if (response.status) {
      setContactModalVisible(false);
      toast.current?.show({ severity: 'success', summary: 'Exito', detail: 'Contacto registrado', life: 3000 });
      return;
    }

    toast.current?.show({ severity: 'warn', summary: 'Atencion', detail: response.message, life: 3000 });
  };

  const registroContactoTransversal = (
    <ContactosFirmarEscrituraTable
      contactos={contactos}
      controles={controles}
      canAdd={idExpediente > 0 && controles.formulario_habilitado}
      onAdd={handleAbrirContacto}
    />
  );

  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog />
      <RegistroContactoModal
        visible={contactModalVisible}
        header="Agregar Contacto"
        value={contactForm}
        controles={controles}
        loading={crearContactoMutation.isPending}
        onHide={() => setContactModalVisible(false)}
        onChange={setContactForm}
        onSave={handleCrearContacto}
        showNumeroFecha
        showAreaContactada
        areaContactadaOptions={AREA_CONTACTADA_OPTIONS}
      />

      <div className="min-h-full bg-[#f4f6f9] px-4 py-6 md:px-8">
        <div className="mx-auto max-w-[1480px]">
          <button
            type="button"
            className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#1973b8] hover:text-[#0f5f9f]"
            onClick={() => navigate('/home/bandeja')}
          >
            <i className="pi pi-arrow-left text-xs" />
            Volver a Bandeja de Asignadas
          </button>

          <div className="mb-7">
            <h1 className="text-2xl font-bold text-[#1973b8]">
              Gestión de Expediente: <span className="text-[#2f7df6]">{idExpediente || ''}</span>
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Complete la revisión, validación documental y actividades correspondientes al folio asignado.
            </p>
          </div>

          <Accordion activeIndex={[0, 1, 2]} multiple>
            <AccordionTab header="Información General" disabled={!idExpediente || idExpediente <= 0}>
          <EncabezadoActividad idExpediente={idExpediente} activityID={ACTIVITY_ID} />
            </AccordionTab>

            <AccordionTab header="Funciones Transversales" disabled={!idExpediente || idExpediente <= 0}>
              <FuncionesTransversales
                idExpediente={idExpediente}
                idActividad={ACTIVITY_ID}
                filter_by_activity
                show_bitacora
                show_registro_contacto
                registro_contacto_content={registroContactoTransversal}
                show_carta_aprobacion
              />
            </AccordionTab>

            <AccordionTab header="Gestión Actividad">
              <Accordion className="accordion-step-list" activeIndex={[0]} multiple>
                <AccordionTab
                  header={
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
                      Firmar Escritura del Cliente
                    </span>
                  }
                >
                  <Card className="w-full shadow-md card-presto-form mb-6">
                    {isLoading && <div className="mb-4 text-sm text-blue-600">Cargando información...</div>}
                    {!controles.formulario_habilitado && (
                      <div className="mb-4 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                        El tipo de crédito actual no requiere escrituración.
                      </div>
                    )}

                    {controles.formulario_habilitado && (
                      <>
                        <FirmarEscrituraClienteForm
                          form={form}
                          controles={controles}
                          isDisabled={isDisabled}
                          onChange={updateField}
                        />
                      </>
                    )}
                  </Card>
                </AccordionTab>
              </Accordion>
            </AccordionTab>
          </Accordion>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <FormActions
              isDisabled={isDisabled}
              canAdvance={canAdvance && controles.formulario_habilitado}
              isBusy={guardarMutation.isPending || avanzarMutation.isPending}
              saveIsPending={guardarMutation.isPending}
              avanzarIsPending={avanzarMutation.isPending}
              disableActions={!controles.formulario_habilitado}
              onEditar={handleEditar}
              onGuardar={handleGuardar}
              onAvanzar={handleAvanzar}
              onSalir={handleSalir}
            />
          </div>
        </div>
      </div>
    </>
  );
}
