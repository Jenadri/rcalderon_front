
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Toast } from 'primereact/toast';
import { getErrorMessage } from '@/core/errors/getErrorMessage';
import FormActions from '@/shared/components/FormActions';
import { DictamenSection } from './DictamenSection';
import { EstatusGeneralSection } from './EstatusGeneralSection';
import { FormularioNhiaSection } from './FormularioNhiaSection';
import { LineasNegocioSection } from './LineasNegocioSection';
import { RegistroTemporalidadSection } from './RegistroTemporalidadSection';
import {
  useAvanzarGenerarInforme,
  useConfiguracionNhia,
  useDescargarCertificacionNhia,
  useGenerarInformeAvaluo,
  useGenerarInformeControles,
  useGuardarGenerarInforme,
} from '../hooks/useGenerarInformeAvaluo';
import {
  EMPTY_GENERAR_INFORME,
  GENERAR_INFORME_FIRMA_ACTIVITY_ID,
  type GenerarInformeAvaluo,
  type NhiaFieldDefinition,
  type NhiaValue,
} from '../models/generarInformeAvaluo';

function parseNhiaData(value: string | null | undefined): Record<string, NhiaValue> {
  if (!value) {
    return {};
  }
  try {
    return JSON.parse(value) as Record<string, NhiaValue>;
  } catch {
    return {};
  }
}

function getNhiaSnapshot(form: GenerarInformeAvaluo, nhiaData: Record<string, NhiaValue>): string {
  return JSON.stringify({
    requiere_gestion_nhia: form.requiere_gestion_nhia,
    id_tipo_inmueble_nhia_parametrica: form.id_tipo_inmueble_nhia_parametrica,
    datos_nhia: nhiaData,
  });
}

async function getBlobErrorMessage(error: unknown): Promise<string> {
  if (!(error instanceof AxiosError) || !(error.response?.data instanceof Blob)) {
    return 'No fue posible generar la certificación. Intente nuevamente.';
  }
  try {
    const payload = JSON.parse(await error.response.data.text()) as { message?: string; detail?: string; title?: string };
    return payload.message ?? payload.detail ?? payload.title ?? 'No fue posible generar la certificación. Intente nuevamente.';
  } catch {
    return 'No fue posible generar la certificación. Intente nuevamente.';
  }
}

export interface GenerarInformeAvaluoSectionProps {
  idExpediente: number;
  onAdvanced?: (nextActivityId?: string | null) => void | Promise<void>;
}

export function GenerarInformeAvaluoSection({ idExpediente, onAdvanced }: GenerarInformeAvaluoSectionProps) {
  const navigate = useNavigate();
  const toast = useRef<Toast>(null);
  const [form, setForm] = useState<GenerarInformeAvaluo>({
    ...EMPTY_GENERAR_INFORME,
    id_expediente: idExpediente,
  });
  const [nhiaData, setNhiaData] = useState<Record<string, NhiaValue>>({});
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [editable, setEditable] = useState(true);
  const [persistedNhiaSnapshot, setPersistedNhiaSnapshot] = useState('');
  const [persistedConcept, setPersistedConcept] = useState('');

  const formQuery = useGenerarInformeAvaluo(idExpediente);
  const controlsQuery = useGenerarInformeControles(idExpediente);
  const saveMutation = useGuardarGenerarInforme(idExpediente);
  const advanceMutation = useAvanzarGenerarInforme(idExpediente);
  const downloadMutation = useDescargarCertificacionNhia(idExpediente);
  const activityId = formQuery.data?.detail?.id_actividad ?? form.id_actividad;
  const isFirmaValuadora = activityId === GENERAR_INFORME_FIRMA_ACTIVITY_ID;

  const controls = controlsQuery.data?.detail;
  const configuracionNhiaQuery = useConfiguracionNhia(idExpediente, form.id_tipo_inmueble_nhia_parametrica);
  const nhiaFields = useMemo<NhiaFieldDefinition[]>(() => {
    return (configuracionNhiaQuery.data?.detail ?? [])
      .slice()
      .sort((left, right) => left.orden_bloque - right.orden_bloque || left.orden_campo - right.orden_campo)
      .map((field) => {
        return {
          key: field.codigo_campo,
          label: field.etiqueta,
          section: field.nombre_bloque,
          control: field.tipo_control,
          required: false,
          readOnly: field.solo_lectura,
          inheritedValue: field.valor_heredado,
          options: field.opciones.map((option) => ({ label: option, value: option })),
        };
      });
  }, [configuracionNhiaQuery.data]);
  const nhiaSections = useMemo(
    () => Array.from(new Set(nhiaFields.map((field) => field.section))),
    [nhiaFields],
  );

  const effectiveNhiaData = useMemo<Record<string, NhiaValue>>(() => {
    const next = { ...nhiaData };
    nhiaFields.forEach((field) => {
      if (field.readOnly && (next[field.key] === null || next[field.key] === undefined || next[field.key] === '') && field.inheritedValue) {
        next[field.key] = field.inheritedValue;
      }
    });
    return next;
  }, [nhiaData, nhiaFields]);

  useEffect(() => {
    const loaded = formQuery.data?.detail;
    if (!loaded) {
      return;
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) {
        return;
      }
      const loadedForm = {
        ...EMPTY_GENERAR_INFORME,
        ...loaded,
        id_expediente: idExpediente,
        id_actividad: loaded.id_actividad,
      };
      const loadedNhiaData = parseNhiaData(loaded?.datos_nhia);
      setForm(loadedForm);
      setNhiaData(loadedNhiaData);
      setPersistedNhiaSnapshot(getNhiaSnapshot(loadedForm, loadedNhiaData));
      setPersistedConcept(loadedForm.concepto_firma_valuadora);
      setEditable(!loaded?.id);
    });
    return () => {
      cancelled = true;
    };
  }, [formQuery.data, idExpediente]);

  const updateField = <K extends keyof GenerarInformeAvaluo>(
    field: K,
    value: GenerarInformeAvaluo[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setInvalidFields((current) => {
      if (!current.has(field)) {
        return current;
      }
      const next = new Set(current);
      next.delete(field);
      return next;
    });
  };

  const handlePropertyTypeChange = (value: number | null) => {
    updateField('id_tipo_inmueble_nhia_parametrica', value);
    setNhiaData({});
  };

  const updateNhiaField = (key: string, value: NhiaValue) => {
    setNhiaData((current) => ({ ...current, [key]: value }));
    setInvalidFields((current) => {
      if (!current.has(key)) {
        return current;
      }
      const next = new Set(current);
      next.delete(key);
      return next;
    });
  };

  const collectInvalidFields = (includeAdvance: boolean): Set<string> => {
    const invalid = new Set<string>();
    if (!(form.causal_registro ?? '').trim()) {
      invalid.add('causal_registro');
    }
    if (!form.fecha_temporalidad) {
      invalid.add('fecha_temporalidad');
    }
    if (!(form.observaciones_temporales ?? '').trim()) {
      invalid.add('observaciones_temporales');
    }
    if (form.requiere_gestion_nhia === null) {
      invalid.add('requiere_gestion_nhia');
    }
    if (form.requiere_gestion_nhia && !form.id_tipo_inmueble_nhia_parametrica) {
      invalid.add('id_tipo_inmueble_nhia_parametrica');
    }
    if (form.concepto_firma_valuadora === 'No Cumple') {
      if (!form.id_tipologia_parametrica) invalid.add('id_tipologia_parametrica');
      if (!form.id_casuistica_parametrica) invalid.add('id_casuistica_parametrica');
    }
    if (includeAdvance && !isFirmaValuadora && form.requiere_escalamiento_riesgos === null) {
      invalid.add('requiere_escalamiento_riesgos');
    }
    return invalid;
  };

  const handleSave = async () => {
    setInvalidFields(new Set());
    try {
      const response = await saveMutation.mutateAsync({
        ...form,
        datos_nhia: form.requiere_gestion_nhia ? JSON.stringify(effectiveNhiaData) : null,
      });
      const savedForm = { ...EMPTY_GENERAR_INFORME, ...response.detail };
      const savedNhiaData = parseNhiaData(savedForm.datos_nhia);
      setForm(savedForm);
      setNhiaData(savedNhiaData);
      setPersistedNhiaSnapshot(getNhiaSnapshot(savedForm, savedNhiaData));
      setPersistedConcept(savedForm.concepto_firma_valuadora);
      setInvalidFields(new Set());
      setEditable(false);
      toast.current?.show({ severity: 'success', summary: 'Guardado', detail: response.message });
    } catch {
      toast.current?.show({
        severity: 'error',
        summary: 'No fue posible guardar',
        detail: 'Revise la información e intente nuevamente.',
      });
    }
  };

  const handleDownload = async (): Promise<void> => {
    if (!form.id) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Información sin guardar',
        detail: 'Debe guardar el formulario antes de descargar la certificación de favorabilidad.',
      });
      return;
    }
    if (getNhiaSnapshot(form, effectiveNhiaData) !== persistedNhiaSnapshot) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Cambios sin guardar',
        detail: 'Debe guardar los cambios del formulario NHIA antes de descargar.',
      });
      return;
    }
    if (persistedConcept !== 'Cumple') {
      toast.current?.show({
        severity: 'warn',
        summary: 'Concepto requerido',
        detail: 'Debe seleccionar el concepto Favorable y guardar los cambios antes de descargar.',
      });
      return;
    }
    try {
      const download = await downloadMutation.mutateAsync();
      const url = URL.createObjectURL(download.blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = download.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'No fue posible descargar',
        detail: await getBlobErrorMessage(error),
      });
    }
  };

  const executeAdvance = async (): Promise<void> => {
    try {
      const response = await advanceMutation.mutateAsync();
      toast.current?.show({
        severity: 'success',
        summary: 'Actividad avanzada',
        detail: response.message,
      });
      const detail = response.detail;
      const nextActivityId =
        Array.isArray(detail) && detail.length > 0
          ? (
              detail[0] as {
                id_actividad?: string | null;
              }
            ).id_actividad ?? null
          : null;

      if (onAdvanced) {
        await onAdvanced(nextActivityId);
      } else {
        setTimeout(() => navigate('/home/bandeja'), 800);
      }
    } catch {
      toast.current?.show({
        severity: 'error',
        summary: 'No fue posible avanzar',
        detail: 'La actividad permanece disponible.',
      });
    }
  };

  const handleAdvance = () => {
    const invalid = collectInvalidFields(true);
    setInvalidFields(invalid);
    if (invalid.size > 0) {
      const detail = invalid.has('requiere_gestion_nhia')
        ? 'Debe indicar si requiere Gestión NHIA.'
        : 'Debe diligenciar los campos requeridos antes de avanzar.';
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail,
      });
      return;
    }
    confirmDialog({
      message: isFirmaValuadora
        ? 'La gestión de la Firma Valuadora será finalizada.'
        : form.requiere_escalamiento_riesgos
        ? 'El informe será enviado a Riesgos.'
        : 'El subproceso de avalúos será finalizado.',
      header: 'Confirmar avance',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Avanzar',
      rejectLabel: 'Cancelar',
      accept: executeAdvance,
    });
  };

  if (!idExpediente || idExpediente <= 0) {
    return <div className="p-6 text-red-700">El expediente indicado no es válido.</div>;
  }

  if (formQuery.isError) {
    return <div className="p-6 text-red-700">{getErrorMessage(formQuery.error)}</div>;
  }

  return (
    <div>
      <Toast ref={toast} />
      <ConfirmDialog />

      <Accordion multiple>
        <AccordionTab header="Registro de Temporalidad">
          <RegistroTemporalidadSection form={form} editable={editable} invalidFields={invalidFields} onChange={updateField} />
        </AccordionTab>

        <AccordionTab header="Dictamen">
          <DictamenSection form={form} editable={editable} invalidFields={invalidFields} onChange={updateField}
            controls={controls} />
        </AccordionTab>

        <AccordionTab header="Líneas de Negocio">
          <LineasNegocioSection form={form} editable={editable} invalidFields={invalidFields} onChange={updateField} />
        </AccordionTab>

        <AccordionTab header="Formulario NHIA">
          <FormularioNhiaSection form={form} editable={editable} invalidFields={invalidFields} onChange={updateField}
            controls={controls} fields={nhiaFields} sections={nhiaSections} nhiaData={effectiveNhiaData}
            onNhiaFieldChange={updateNhiaField} onPropertyTypeChange={handlePropertyTypeChange}
            onDisableNhia={() => { updateField('id_tipo_inmueble_nhia_parametrica', null); setNhiaData({}); }}
            downloadPending={downloadMutation.isPending} onDownload={() => { void handleDownload(); }} />
        </AccordionTab>

        <AccordionTab header="Estatus General">
          <EstatusGeneralSection form={form} editable={editable} invalidFields={invalidFields}
            onChange={updateField} showRiskDecision={!isFirmaValuadora} />
        </AccordionTab>
      </Accordion>

      <div className="flex justify-end border-t pt-4 mt-4">
        <FormActions
          isDisabled={!editable}
          canAdvance={Boolean(form.id) && !editable}
          isBusy={saveMutation.isPending || advanceMutation.isPending}
          saveIsPending={saveMutation.isPending}
          avanzarIsPending={advanceMutation.isPending}
          onEditar={() => setEditable(true)}
          onGuardar={() => { void handleSave(); }}
          onAvanzar={handleAdvance}
          onSalir={() => navigate('/home/bandeja')}
        />
      </div>
    </div>
  );
}


