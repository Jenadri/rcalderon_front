import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';
import { InputSwitch } from 'primereact/inputswitch';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';

import { getErrorMessage } from '@/core/errors/getErrorMessage';
import FormActions from '@/shared/components/FormActions';
import {
  buildInitialMarcarCobertura,
  normalizeMarcarCobertura,
  validateMarcarCobertura,
  CONCEPTO_MARCAR_COBERTURA_FAVORABLE,
  ESTADO_TAREA_INHABILITADO_EN_ESPERA,
  type MarcarCobertura,
} from '../models/marcarCobertura';
import { EMPTY_CONTROLES_MARCAR_COBERTURA } from '../models/catalogo';
import { useMarcarCobertura } from '../hooks/useMarcarCobertura';
import { useMarcarCoberturaControles } from '../hooks/useMarcarCoberturaControles';
import { useGuardarMarcarCobertura } from '../hooks/useGuardarMarcarCobertura';
import { useAvanzarMarcarCobertura } from '../hooks/useAvanzarMarcarCobertura';
import { useHabilitarActividadMarcarCobertura } from '../hooks/useHabilitarActividadMarcarCobertura';
import ModalHabilitarActividad from './ModalHabilitarActividad';

type Props = {
  idExpediente: number;
  onAdvanced?: () => void | Promise<void>;
};

export default function MarcarCoberturaComponent({ idExpediente, onAdvanced }: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const hasHydratedRef = useRef(false);

  const [form, setForm] = useState<MarcarCobertura>(buildInitialMarcarCobertura(idExpediente));
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [isDisabled, setIsDisabled] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [modalHabilitarVisible, setModalHabilitarVisible] = useState(false);

  const { data, isError: isErrorDatos, error: errorDatos } = useMarcarCobertura(idExpediente);
  const { data: controlesData, isError: isErrorControles, error: errorControles } =
    useMarcarCoberturaControles(idExpediente);

  const guardarMutation = useGuardarMarcarCobertura();
  const avanzarMutation = useAvanzarMarcarCobertura();
  const habilitarMutation = useHabilitarActividadMarcarCobertura();

  const controles = controlesData?.status && controlesData.detail
    ? controlesData.detail
    : EMPTY_CONTROLES_MARCAR_COBERTURA;

  useEffect(() => {
    if (hasHydratedRef.current) return;

    if (data?.status && data.detail) {
      setForm(normalizeMarcarCobertura(data.detail, idExpediente));
      setIsDisabled(true);
      hasHydratedRef.current = true;
    } else if (data) {
      setForm(buildInitialMarcarCobertura(idExpediente));
      setIsDisabled(false);
      hasHydratedRef.current = true;
    }
  }, [data, idExpediente]);

  const inhabilitado = form.estado_interno_tarea === ESTADO_TAREA_INHABILITADO_EN_ESPERA;
  const bloqueado = form.read_only || inhabilitado;

  const sinAcceso = isErrorDatos || isErrorControles;
  const mensajeSinAcceso = getErrorMessage(errorDatos ?? errorControles);

  const updateField = <K extends keyof MarcarCobertura>(field: K, value: MarcarCobertura[K]) => {
    setInvalidFields((prev) => {
      if (!prev.has(field as string)) return prev;
      const next = new Set(prev);
      next.delete(field as string);
      return next;
    });
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const conceptoOptions = controles.concepto.filter((option) => option.id !== 2059);
  const selectedConcepto = conceptoOptions.find(
    (option) => option.id === form.id_concepto,
  );
  const esFavorable = form.id_concepto
    ? (selectedConcepto?.code ?? '').toLowerCase() === CONCEPTO_MARCAR_COBERTURA_FAVORABLE.toLowerCase()
    : null;
  const esNoFavorable = form.id_concepto ? esFavorable === false : false;

  const selectedTipologia = controles.tipologia_devolucion.find(
    (option) => option.id === form.id_tipologia_devolucion,
  );
  const casuisticaOptions = selectedTipologia
    ? controles.casuistica_devolucion.filter(
        (option) => !option.parent_code || option.parent_code === selectedTipologia.code,
      )
    : controles.casuistica_devolucion;

  const handleEditar = () => {
    setInvalidFields(new Set());
    setIsDisabled(false);
  };

  const handleGuardar = async () => {
    const missing = validateMarcarCobertura(form, esFavorable);
    if (missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Datos Obligatorios Faltantes',
        life: 4000,
      });
      return;
    }

    setInvalidFields(new Set());

    try {
      setIsBusy(true);
      const response = await guardarMutation.mutateAsync({ ...form, id_expediente: idExpediente });

      if (response.status) {
        toast.current?.show({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Marcar Cobertura guardado correctamente',
          life: 3000,
        });
        setForm(normalizeMarcarCobertura(response.detail ?? form, idExpediente));
        setIsDisabled(true);
      } else {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message || 'No se pudo guardar Marcar Cobertura.',
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleAvanzar = async () => {
    const missing = validateMarcarCobertura(form, esFavorable);
    if (form.id <= 0 || missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe guardar Marcar Cobertura antes de avanzar.',
        life: 4000,
      });
      return;
    }

    try {
      setIsBusy(true);
      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (response.status) {
        await onAdvanced?.();

        toast.current?.show({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Actividad avanzada correctamente',
          life: 3000,
        });
      } else {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message || 'No se pudo avanzar la actividad.',
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => {
    navigate('/home/bandeja');
  };

  const handleConfirmarHabilitar = async () => {
    try {
      const response = await habilitarMutation.mutateAsync(idExpediente);

      if (response.status) {
        setForm(normalizeMarcarCobertura(response.detail ?? form, idExpediente));
        setModalHabilitarVisible(false);
        toast.current?.show({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Actividad habilitada correctamente',
          life: 3000,
        });
      } else {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message || 'No se pudo habilitar la actividad.',
          life: 4000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error),
        life: 4000,
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 py-2">
      <Toast ref={toast} />

      {sinAcceso && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {mensajeSinAcceso}
        </div>
      )}

      {inhabilitado && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3">
          <span className="text-sm font-semibold text-amber-800">
            Actividad Inhabilitada / En Espera — SLA Pausado
          </span>
          <Button
            label="Habilitar Actividad"
            icon="pi pi-lock-open"
            severity="warning"
            onClick={() => setModalHabilitarVisible(true)}
          />
        </div>
      )}

      <ModalHabilitarActividad
        visible={modalHabilitarVisible}
        isSaving={habilitarMutation.isPending}
        onConfirm={handleConfirmarHabilitar}
        onHide={() => setModalHabilitarVisible(false)}
      />

      {!sinAcceso && (
      <div className="border-t border-gray-200 pt-5 sm:pt-6">
        <h3 className="mb-3 text-base font-semibold sm:mb-4 sm:text-lg">Marcación de Cobertura</h3>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Concepto *</label>
            <Dropdown
              value={form.id_concepto}
              options={conceptoOptions}
              optionLabel="description"
              optionValue="id"
              filter={conceptoOptions.length > 22}
              placeholder="Seleccione"
              disabled={isDisabled || bloqueado}
              className={`form-dropdown-presto w-full${
                invalidFields.has('id_concepto') ? ' p-invalid' : ''
              }`}
              onChange={(e) => {
                updateField('id_concepto', e.value ?? null);
                updateField('id_tipologia_devolucion', null);
                updateField('id_casuistica_devolucion', null);
                updateField('observaciones', null);
                updateField('requiere_espera_tiempos', null);
              }}
            />
          </div>

          {esFavorable && (
            <div className="flex items-center gap-3 border-b border-slate-200 py-2">
              <label className="font-semibold text-sm">¿Requiere espera de tiempos?</label>
              <InputSwitch
                checked={form.requiere_espera_tiempos === true}
                disabled={isDisabled || bloqueado}
                onChange={(e) => updateField('requiere_espera_tiempos', Boolean(e.value))}
              />
            </div>
          )}

          {esNoFavorable && (
            <>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Tipología de Devolución *</label>
                <Dropdown
                  value={form.id_tipologia_devolucion}
                  options={controles.tipologia_devolucion}
                  optionLabel="description"
                  optionValue="id"
                  filter={controles.tipologia_devolucion.length > 22}
                  placeholder="Seleccione"
                  disabled={isDisabled || bloqueado}
                  className={`form-dropdown-presto w-full${
                    invalidFields.has('id_tipologia_devolucion') ? ' p-invalid' : ''
                  }`}
                  onChange={(e) => {
                    updateField('id_tipologia_devolucion', e.value ?? null);
                    updateField('id_casuistica_devolucion', null);
                  }}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Casuística de Devolución *</label>
                <Dropdown
                  value={form.id_casuistica_devolucion}
                  options={casuisticaOptions}
                  optionLabel="description"
                  optionValue="id"
                  filter={casuisticaOptions.length > 22}
                  placeholder="Seleccione"
                  disabled={isDisabled || bloqueado || !form.id_tipologia_devolucion}
                  className={`form-dropdown-presto w-full${
                    invalidFields.has('id_casuistica_devolucion') ? ' p-invalid' : ''
                  }`}
                  onChange={(e) => updateField('id_casuistica_devolucion', e.value ?? null)}
                />
              </div>

              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="font-semibold text-sm">Observaciones *</label>
                <InputTextarea
                  value={form.observaciones ?? ''}
                  disabled={isDisabled || bloqueado}
                  rows={3}
                  className={`form-input-presto w-full${
                    invalidFields.has('observaciones') ? ' p-invalid' : ''
                  }`}
                  onChange={(e) => updateField('observaciones', e.target.value)}
                />
              </div>
            </>
          )}
        </div>
      </div>
      )}

      {!sinAcceso && (
        <FormActions
          isDisabled={isDisabled}
          canAdvance={form.id > 0}
          isBusy={isBusy}
          saveIsPending={guardarMutation.isPending}
          avanzarIsPending={avanzarMutation.isPending}
          onEditar={handleEditar}
          onGuardar={handleGuardar}
          onAvanzar={handleAvanzar}
          onSalir={handleSalir}
          showEditar={!bloqueado}
          showGuardar={!bloqueado}
          showAvanzar={!bloqueado}
        />
      )}
    </div>
  );
}
