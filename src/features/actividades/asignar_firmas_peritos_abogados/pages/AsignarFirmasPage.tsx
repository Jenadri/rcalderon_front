import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { RadioButton } from 'primereact/radiobutton';
import { Toast } from 'primereact/toast';
import type { Toast as ToastRef } from 'primereact/toast';
import { getErrorMessage } from '@/core/errors/getErrorMessage';
import FuncionesTransversales from '@/features/funciones_transversales/pages/FuncionesTransversales';
import EncabezadoActividad from '@/features/encabezado/pages/EncabezadoActividad';
import DatosTitularSection from '../../validar_informacion/components/DatosTitularSection';
import DatosInmuebleSection from '../../validar_informacion/components/DatosInmuebleSection';
import DatosCreditoSection from '../../validar_informacion/components/DatosCreditoSection';
import CondicionesFinancierasSection from '../../validar_informacion/components/CondicionesFinancierasSection';
import { EMPTY_CONTROLES_VALIDAR_INFORMACION } from '../../validar_informacion/models/catalogo';
import { EMPTY_ENCABEZADO_VALIDAR_INFORMACION } from '../../validar_informacion/models/encabezado_validar_informacion';
import {
  EMPTY_VALIDAR_INFORMACION,
  type ValidarInformacionBBVA,
} from '../../validar_informacion/models/validar_informacion';
import {
  useAsignarFirmas,
  useAvanzarAsignarFirmas,
  useCalcularAsignacion,
  useControlesAsignarFirmas,
  useGuardarAsignarFirmas,
} from '../hooks/useAsignarFirmas';
import {
  EMPTY_ASIGNAR_FIRMAS,
  RECALC_TRIGGER_FIELDS,
  RESULTADO_FIELDS,
  type AsignarFirmasForm,
  type DatosFolioAsignacion,
} from '../models/asignarFirmas';

const ACTIVIDAD_ID = 'ACT_ASIGNAR_FIRMAS';
const MANUAL_FIELDS: (keyof AsignarFirmasForm)[] = [
  'tipo_cliente', 'codigo_ejecutivo_solicitante', 'oficina_solicitante',
  'tipo_solicitud_avaluo', 'tipo_tramite_eett',
];
const inputClass = 'form-input-presto w-full';
const textareaClass = 'form-textarea-presto w-full';

const folioLabels: [keyof DatosFolioAsignacion, string][] = [
  ['fecha_asignacion', 'Fecha de Asignación'],
  ['tipo_inmueble', 'Tipo de Inmueble'],
  ['constructora', 'Constructora'],
  ['proyecto', 'Proyecto'],
  ['identificacion_cliente', 'Identificación Cliente'],
  ['nombre_cliente', 'Nombre Cliente'],
  ['departamento_predio', 'Departamento del Predio'],
  ['ciudad_predio', 'Ciudad del Predio'],
  ['usuario_solicitante', 'Usuario Solicitante'],
];

const resultGroups: { title: string; fields: [keyof AsignarFirmasForm, string, boolean?][] }[] = [
  {
    title: 'Firma / Perito',
    fields: [
      ['nombre_firma_supervisor', 'Nombre Firma / Supervisor'], ['telefono_firma', 'Teléfono'],
      ['celular_firma', 'Celular'], ['email_firma', 'Email'],
      ['valor_avaluo', 'Valor Avalúo', true], ['valor_viatico', 'Valor Viático', true],
      ['valor_total_consignar', 'Valor Total a Consignar', true],
      ['opciones_recaudo', 'Opciones de Recaudo'], ['numero_recaudo', 'Número de Recaudo'],
      ['banco', 'Banco'],
    ],
  },
  {
    title: 'Abogado',
    fields: [
      ['nombre_abogado', 'Nombre Abogado'], ['telefono_abogado', 'Teléfono'],
      ['email_abogado', 'Email'],
      ['valor_estudio_titulos', 'Valor Estudio de Títulos', true],
      ['tipo_cuenta_abogado', 'Tipo de Cuenta'], ['numero_cuenta_abogado', 'Número de Cuenta'],
    ],
  },
];

function displayValue(value: unknown, key: keyof DatosFolioAsignacion) {
  if (value === null || value === undefined || value === '') return '—';
  if (key === 'valor_comercial_predio' && typeof value === 'number') {
    return value.toLocaleString('es-CO', { style: 'currency', currency: 'COP' });
  }
  if (key === 'fecha_asignacion') return new Date(String(value)).toLocaleDateString('es-CO');
  return String(value);
}

export default function AsignarFirmasPage() {
  const { id_expediente: param } = useParams();
  const id = Number(param ?? 0);
  const toast = useRef<ToastRef>(null);
  const [form, setForm] = useState<AsignarFirmasForm>(EMPTY_ASIGNAR_FIRMAS(id));
  const [dirty, setDirty] = useState(false);
  const [invalid, setInvalid] = useState<Set<string>>(new Set());
  const [accessLink, setAccessLink] = useState<string | null>(null);
  const { data, isLoading, error } = useAsignarFirmas(id);
  const { data: controlesData } = useControlesAsignarFirmas();
  const guardar = useGuardarAsignarFirmas();
  const calcular = useCalcularAsignacion(id);
  const avanzar = useAvanzarAsignarFirmas();

  const hasHydratedRef = useRef(false);
  const currentExpedienteRef = useRef<number>(id);

  const detail = data?.detail;
  const heredados = detail?.datos_heredados ?? EMPTY_VALIDAR_INFORMACION(id);
  const encabezado = detail?.encabezado ?? EMPTY_ENCABEZADO_VALIDAR_INFORMACION;
  const controles = controlesData?.detail ?? {
    ...EMPTY_CONTROLES_VALIDAR_INFORMACION,
    documentos_solicitar: [],
    tipo_predio: [],
  };

  useEffect(() => {
    if (currentExpedienteRef.current !== id) {
      currentExpedienteRef.current = id;
      hasHydratedRef.current = false;
    }
  }, [id]);

  useEffect(() => {
    if (hasHydratedRef.current) return;
    if (!detail) return;
    const incoming = detail.formulario ?? EMPTY_ASIGNAR_FIRMAS(id);
    setForm({
      ...incoming,
      checklist_documentos_solicitar: incoming.checklist_documentos_solicitar ?? [],
      codigo_ejecutivo_solicitante:
        incoming.codigo_ejecutivo_solicitante || detail.encabezado?.codigo_asesor || '',
      oficina_solicitante:
        incoming.oficina_solicitante || detail.encabezado?.codigo_oficina || '',
      tipo_solicitud_avaluo:
        incoming.tipo_solicitud_avaluo || detail.datos_heredados?.tipo_credito || '',
      tipo_tramite_eett:
        incoming.tipo_tramite_eett || detail.datos_heredados?.tipo_credito || '',
      // Estos 3 vienen inicialmente heredados del folio, pero ahora son editables:
      // se siembran una sola vez y de ahí en adelante manda lo que el usuario guarde.
      tipo_predio:
        incoming.tipo_predio || detail.datos_folio?.tipo_predio || null,
      ubicacion_predio:
        incoming.ubicacion_predio || detail.datos_folio?.ubicacion_predio || null,
      valor_comercial_predio:
        incoming.valor_comercial_predio ?? detail.datos_folio?.valor_comercial_predio ?? null,
    });
    setDirty(false);
    hasHydratedRef.current = true;
  }, [detail, id]);

  const hasResults = useMemo(
    () => Boolean(
      form.nombre_firma_supervisor
      && (form.asignar_abogado === false || Boolean(form.nombre_abogado)),
    ),
    [form.nombre_firma_supervisor, form.nombre_abogado, form.asignar_abogado],
  );
  const canCalculate = MANUAL_FIELDS.every((field) => String(form[field] ?? '').trim());

  const update = (field: keyof AsignarFirmasForm, value: unknown) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (
        RECALC_TRIGGER_FIELDS.includes(field)
        && RESULTADO_FIELDS.some((key) => current[key] != null)
      ) {
        RESULTADO_FIELDS.forEach((key) => { next[key] = null; });
      }
      if (field === 'requiere_envio_notificacion' && value === false) {
        next.checklist_documentos_solicitar = [];
      }
      return next;
    });
    setDirty(true);
    setInvalid((current) => {
      const next = new Set(current);
      next.delete(String(field));
      return next;
    });
  };

  const showError = (summary: string, caught: unknown) => toast.current?.show({
    severity: 'error', summary, detail: getErrorMessage(caught), life: 5000,
  });

  const handleCalcular = () => {
    const datosFolio = detail?.datos_folio;

    calcular.mutate({
      id_expediente: id,
      tipo_cliente: form.tipo_cliente!,
      codigo_ejecutivo: form.codigo_ejecutivo_solicitante!,
      oficina: form.oficina_solicitante!,
      tipo_solicitud_avaluo: form.tipo_solicitud_avaluo!,
      tipo_tramite_eett: form.tipo_tramite_eett!,

      numero_identificacion_cliente:
        datosFolio?.identificacion_cliente || heredados.numero_id_t1 || '',
      tipo_predio: form.tipo_predio ?? null,

      tipo_vivienda: datosFolio?.tipo_inmueble || heredados.tipo_inmueble || null,
      constructora: datosFolio?.constructora || heredados.constructora || null,
      codigo_proyecto: heredados.codigo_proyecto ?? null,
      departamento_predio:
        datosFolio?.departamento_predio || heredados.departamento_inmueble || '',
      ciudad_predio: datosFolio?.ciudad_predio || heredados.municipio_inmueble || '',
      ubicacion_predio: form.ubicacion_predio ?? null,
      // Alimenta el control de duplicados del motor (CA-01) cuando no hay código de proyecto.
      direccion_predio: form.direccion_predio ?? null,
      valor_comercial_predio: form.valor_comercial_predio ?? 0,

      homologacion: form.homologacion ?? false,
      requiere_actualizacion_avaluo: form.requiere_actualizacion_avaluo ?? false,
      firma_avaluo_anterior: form.firma_avaluo_anterior ?? null,

      asignar_abogado: form.asignar_abogado ?? true,
    }, {
      onSuccess: (response) => {
        setForm((current) => ({ ...current, ...response.detail }));
        setDirty(true);
      },
      onError: (caught) => showError('Error al calcular asignación', caught),
    });
  };

  const handleGuardar = () => guardar.mutate({ ...form, id_expediente: id }, {
    onSuccess: (response) => {
      setForm((current) => ({ ...current, id: response.detail?.id ?? current.id }));
      setDirty(false);
      toast.current?.show({ severity: 'success', summary: 'Guardado', detail: 'Información guardada correctamente', life: 3000 });
    },
    onError: (caught) => showError('Error al guardar', caught),
  });

  const handleAvanzar = () => {
    const missing = new Set<string>();
    MANUAL_FIELDS.forEach((field) => { if (!String(form[field] ?? '').trim()) missing.add(String(field)); });
    if (!hasResults) missing.add('resultado_asignacion');
    if (form.requiere_envio_notificacion === null || form.requiere_envio_notificacion === undefined) {
      missing.add('requiere_envio_notificacion');
    }
    if (!form.observaciones?.trim()) missing.add('observaciones');
    if (missing.size) {
      setInvalid(missing);
      toast.current?.show({ severity: 'warn', summary: 'Datos Obligatorios Faltantes', detail: !hasResults ? 'Debe calcular la asignación antes de avanzar.' : 'Complete los campos resaltados.', life: 5000 });
      return;
    }
    avanzar.mutate(id, {
      onSuccess: (response) => {
        const temporalUrl = response.detail?.acceso_temporal?.url;
        toast.current?.show({
          severity: 'success',
          summary: 'Grabado correctamente',
          detail: 'La actividad avanzó correctamente.',
          life: 3000,
        });
        if (temporalUrl) setAccessLink(temporalUrl);
      },
      onError: (caught) => showError('Error al avanzar', caught),
    });
  };

  const handleCopyAccessLink = async () => {
    if (!accessLink) return;

    try {
      await navigator.clipboard.writeText(accessLink);
      toast.current?.show({
        severity: 'success',
        summary: 'Link copiado',
        detail: 'El link de acceso temporal fue copiado.',
        life: 3000,
      });
    } catch {
      toast.current?.show({
        severity: 'warn',
        summary: 'No fue posible copiar',
        detail: 'Selecciona el link y copialo manualmente.',
        life: 5000,
      });
    }
  };

  if (isLoading) return <div className="p-4">Cargando...</div>;
  if (error) return <div className="p-4 text-red-600">No fue posible cargar la actividad: {error.message}</div>;

  return (
    <div className="flex flex-col gap-4 p-4">
      <Toast ref={toast} />

      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Asignar Firmas, Peritos y Abogados
      </h2>

      <Dialog
        header="Link de acceso temporal"
        visible={Boolean(accessLink)}
        modal
        className="w-[92vw] max-w-2xl"
        onHide={() => setAccessLink(null)}
        footer={(
          <div className="flex justify-end gap-2">
            <Button
              label="Copiar link"
              icon="pi pi-copy"
              onClick={handleCopyAccessLink}
            />
            <Button
              label="Cerrar"
              icon="pi pi-times"
              severity="secondary"
              onClick={() => setAccessLink(null)}
            />
          </div>
        )}
      >
        <div className="flex flex-col gap-3">
          <p className="m-0 text-sm text-gray-700">
            Este es el link de acceso temporal, compartelo con el usuario externo
            para proceder con la carga de documentos y continuar con el proceso.
          </p>
          <InputText
            value={accessLink ?? ''}
            readOnly
            className="w-full"
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      </Dialog>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <Accordion multiple activeIndex={[0]}>
            <AccordionTab header="Información General">
              <EncabezadoActividad idExpediente={id} activityID={ACTIVIDAD_ID} />
            </AccordionTab>
            <AccordionTab header="Funciones Transversales">
              <FuncionesTransversales idExpediente={id} idActividad={ACTIVIDAD_ID} />
            </AccordionTab>
            <AccordionTab header="Datos Titular">
              <DatosTitularSection data={heredados} controles={controles} isEditing={false} onChange={() => undefined} />
            </AccordionTab>
            <AccordionTab header="Datos Inmueble">
              <DatosInmuebleSection data={heredados} controles={controles} isEditing={false} onChange={() => undefined} />
            </AccordionTab>
            <AccordionTab header="Datos Crédito">
              <DatosCreditoSection data={heredados} encabezado={encabezado} controles={controles} isEditing={false} onChange={() => undefined} />
            </AccordionTab>
            <AccordionTab header="Condiciones Financieras">
              <CondicionesFinancierasSection data={heredados} encabezado={encabezado} isEditing={false} onChange={() => undefined} />
            </AccordionTab>
            <AccordionTab header="Asignar Firmas, Peritos y Abogados">
              <section className="space-y-6">
                <fieldset className="border border-gray-200 rounded-md p-4">
                  <legend className="px-2 text-sm font-semibold text-gray-700">
                    DATOS DEL FOLIO
                  </legend>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {folioLabels.map(([key, label]) => (
                      <div key={key} className="rounded border bg-gray-50 px-3 py-2">
                        <div className="text-xs text-gray-500">{label}</div>
                        <div className="text-sm font-medium">{displayValue(detail?.datos_folio?.[key], key)}</div>
                      </div>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="border border-gray-200 rounded-md p-4">
                  <legend className="px-2 text-sm font-semibold text-gray-700">
                    DATOS PARA EL MOTOR ASIGNADOR
                  </legend>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {([
                      ['tipo_cliente', 'Tipo de Cliente'], ['codigo_ejecutivo_solicitante', 'Código Ejecutivo Solicitante'],
                      ['oficina_solicitante', 'Oficina Solicitante'], ['tipo_solicitud_avaluo', 'Tipo de Solicitud Avalúo'],
                      ['tipo_tramite_eett', 'Tipo de Trámite EETT'],
                    ] as [keyof AsignarFirmasForm, string][]).map(([field, label]) => (
                      <div key={field} className="flex flex-col gap-1">
                        <label className="font-semibold text-sm">{label} *</label>
                        <InputText
                          value={String(form[field] ?? '')}
                          onChange={(e) => update(field, e.target.value)}
                          className={`${inputClass} ${invalid.has(String(field)) ? 'p-invalid' : ''}`}
                        />
                      </div>
                    ))}

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-sm">Tipo Predio</label>
                      <Dropdown
                        value={form.tipo_predio ?? null}
                        options={controles.tipo_predio ?? []}
                        optionLabel="description"
                        optionValue="code"
                        filter={(controles.tipo_predio ?? []).length > 22}
                        onChange={(e) => {
                          update('tipo_predio', e.value ?? null);
                          if (e.value !== 'DIFERENTE_VIVIENDA') {
                            update('ubicacion_predio', null);
                          }
                        }}
                        placeholder="Seleccionar..."
                        emptyMessage="Sin opciones disponibles"
                        className="form-dropdown-presto w-full"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-sm">Dirección del Predio</label>
                      <InputText
                        value={form.direccion_predio ?? ''}
                        onChange={(e) => update('direccion_predio', e.target.value)}
                        className={inputClass}
                        placeholder="Dirección..."
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-sm">Barrio del Predio</label>
                      <InputText
                        value={form.barrio_predio ?? ''}
                        onChange={(e) => update('barrio_predio', e.target.value)}
                        className={inputClass}
                        placeholder="Barrio..."
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-sm">Valor Comercial del Predio</label>
                      <InputNumber
                        value={form.valor_comercial_predio ?? null}
                        onValueChange={(e) => update('valor_comercial_predio', e.value ?? null)}
                        mode="currency"
                        currency="COP"
                        locale="es-CO"
                        className="w-full"
                        inputClassName={inputClass}
                        min={0}
                      />
                    </div>

                    {form.tipo_predio === 'DIFERENTE_VIVIENDA' && (
                      <div className="flex flex-col gap-1">
                        <label className="font-semibold text-sm">Ubicación del Predio</label>
                        <div className="flex gap-5 mt-1">
                          {['URBANO', 'RURAL'].map((optionValue) => (
                            <div key={optionValue} className="flex items-center gap-2">
                              <RadioButton
                                className="form-radio-presto"
                                inputId={`ubicacion_predio-${optionValue}`}
                                checked={form.ubicacion_predio === optionValue}
                                onChange={() => update('ubicacion_predio', optionValue)}
                              />
                              <label htmlFor={`ubicacion_predio-${optionValue}`}>{optionValue}</label>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {([
                      ['homologacion', '¿Homologación?'],
                      ['requiere_actualizacion_avaluo', '¿Requiere Actualización de Avalúo?'],
                      ['asignar_abogado', '¿Asignar Abogado?'],
                    ] as [keyof AsignarFirmasForm, string][]).map(([field, label]) => (
                      <div key={field} className="flex flex-col gap-1">
                        <label className="font-semibold text-sm">{label}</label>
                        <div className="flex gap-5 mt-1">
                          {[true, false].map((optionValue) => (
                            <div key={String(optionValue)} className="flex items-center gap-2">
                              <RadioButton
                                className="form-radio-presto"
                                inputId={`${field}-${optionValue}`}
                                checked={form[field] === optionValue}
                                onChange={() => update(field, optionValue)}
                              />
                              <label htmlFor={`${field}-${optionValue}`}>
                                {optionValue ? 'Sí' : 'No'}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="flex flex-col gap-1">
                      <label className="font-semibold text-sm">Firma Avalúo Anterior</label>
                      <InputText
                        value={form.firma_avaluo_anterior ?? ''}
                        onChange={(e) => update('firma_avaluo_anterior', e.target.value)}
                        className={inputClass}
                        placeholder="Solo informativo, no altera el cálculo"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end mt-4">
                    <Button label="Calcular Asignación" icon="pi pi-calculator" disabled={!canCalculate} loading={calcular.isPending} onClick={handleCalcular} />
                  </div>
                </fieldset>
                {(form.advertencias?.length
                  || form.reutilizado_por_duplicado
                  || form.asignacion_por_proyecto_parametrizado) ? (
                  <div className="flex flex-col gap-2">
                    {form.reutilizado_por_duplicado && (
                      <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
                        Se reutilizó una asignación vigente para este cliente/inmueble; no se recalculó.
                      </div>
                    )}
                    {form.asignacion_por_proyecto_parametrizado && (
                      <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
                        La firma y el abogado se asignaron según el proyecto parametrizado.
                      </div>
                    )}
                    {form.advertencias?.map((advertencia) => (
                      <div
                        key={advertencia}
                        className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800"
                      >
                        {advertencia}
                      </div>
                    ))}
                  </div>
                ) : null}
                {resultGroups.map((group) => (
                  <fieldset key={group.title} className={`border rounded-md p-4 ${invalid.has('resultado_asignacion') ? 'border-red-500' : 'border-gray-200'}`}>
                    <legend className="px-2 text-sm font-semibold text-gray-700">
                      {group.title.toUpperCase()}
                    </legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {group.fields.map(([field, label, currency]) => (
                        <div key={field} className="flex flex-col gap-1">
                          <label className="font-semibold text-sm">{label}</label>
                          {currency ? (
                            <InputNumber
                              value={(form[field] as number | null) ?? null}
                              mode="currency"
                              currency="COP"
                              locale="es-CO"
                              disabled
                              className="w-full"
                              inputClassName={inputClass}
                            />
                          ) : (
                            <InputText value={String(form[field] ?? '')} disabled className={inputClass} />
                          )}
                        </div>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </section>
            </AccordionTab>
            <AccordionTab header="Estatus General">
              <div className="space-y-5">
                <fieldset className={`border rounded-md p-4 ${invalid.has('requiere_envio_notificacion') ? 'border-red-500' : 'border-gray-200'}`}>
                  <legend className="px-2 text-sm font-semibold text-gray-700">
                    ESTATUS GENERAL
                  </legend>
                  <label className="text-sm font-medium">¿Requiere Envío de Notificación? *</label>
                  <div className="flex gap-5 mt-2">
                    {[true, false].map((value) => <div key={String(value)} className="flex items-center gap-2"><RadioButton className="form-radio-presto" inputId={`notifica-${value}`} checked={form.requiere_envio_notificacion === value} onChange={() => update('requiere_envio_notificacion', value)} /><label htmlFor={`notifica-${value}`}>{value ? 'Sí' : 'No'}</label></div>)}
                  </div>
                </fieldset>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-sm">Observaciones *</label>
                  <InputTextarea rows={4} value={form.observaciones ?? ''} onChange={(e) => update('observaciones', e.target.value)} className={`${textareaClass} ${invalid.has('observaciones') ? 'p-invalid' : ''}`} />
                </div>
              </div>
            </AccordionTab>
          </Accordion>
          <div className="form-actions pt-4 border-t">
            <Button label="Guardar" icon="pi pi-save" severity="secondary" loading={guardar.isPending} disabled={!dirty} onClick={handleGuardar} className="btn-responsive" />
            <Button label="Avanzar" icon="pi pi-arrow-right" loading={avanzar.isPending} disabled={dirty} onClick={handleAvanzar} className="btn-responsive" />
          </div>
        </div>
      </div>
    </div>
  );
}
