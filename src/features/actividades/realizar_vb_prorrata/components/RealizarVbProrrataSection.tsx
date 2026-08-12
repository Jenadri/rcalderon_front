import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { RadioButton } from 'primereact/radiobutton';
import { Toast } from 'primereact/toast';
import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';
import {
  EMPTY_CONTROLES_REALIZAR_VB_PRORRATA,
  buildInitialRealizarVbProrrata,
  normalizeRealizarVbProrrata,
  type RealizarVbProrrata,
} from '../models/realizar_vb_prorrata';
import {
  useAvanzarRealizarVbProrrata,
  useControlesRealizarVbProrrata,
  useGuardarRealizarVbProrrata,
  useRealizarVbProrrata,
} from '../hooks/useRealizarVbProrrata';

type Props = {
  idExpediente: number;
  scoringHeredado?: string | null;
  montoOtorgado?: number | null;
  disabled?: boolean;
  showActions?: boolean;
  onSaved?: (value: RealizarVbProrrata) => void;
  onAdvanced?: () => void;
};

const requiredTextFields: Array<keyof RealizarVbProrrata> = [
  'proyecto',
  'codigo_proyecto',
  'unidad',
  'centro_costo',
  'tipo_vivienda',
];

// Respaldo temporal para pruebas mientras el encabezado no suministre id_scoring.
const SCORING_DUMMY = '001301419600257816';

const normalizeOptions = (options: ControlBaseDTO[]): ControlBaseDTO[] =>
  options
    .map((option) => ({
      ...option,
      code: option.code ?? String(option.idBig ?? option.id ?? ''),
    }))
    .filter((option) => Boolean(option.code));

const mergeInheritedValues = (
  form: RealizarVbProrrata,
  scoringHeredado?: string | null,
  montoOtorgado?: number | null,
): RealizarVbProrrata => {
  const scoring = scoringHeredado?.trim() || form.scoring || SCORING_DUMMY;
  let montoSolicitado = form.monto_solicitado;

  if (montoOtorgado !== null && montoOtorgado !== undefined) {
    if (montoSolicitado === null || montoSolicitado > montoOtorgado) {
      montoSolicitado = montoOtorgado;
    }
  }

  return {
    ...form,
    scoring,
    monto_solicitado: montoSolicitado,
  };
};

const validate = (
  form: RealizarVbProrrata,
  montoOtorgado?: number | null,
): Set<keyof RealizarVbProrrata> => {
  const invalid = new Set<keyof RealizarVbProrrata>();

  requiredTextFields.forEach((field) => {
    const value = form[field];
    if (typeof value !== 'string' || !value.trim()) invalid.add(field);
  });

  if (!form.scoring?.trim()) invalid.add('scoring');
  if (form.monto_solicitado === null || form.monto_solicitado === undefined) {
    invalid.add('monto_solicitado');
  } else if (
    montoOtorgado !== null &&
    montoOtorgado !== undefined &&
    form.monto_solicitado > montoOtorgado
  ) {
    invalid.add('monto_solicitado');
  }
  if (form.escritura_publica_conforme === null) {
    invalid.add('escritura_publica_conforme');
  }

  if (form.escritura_publica_conforme === false) {
    if (!form.tipologia?.trim()) invalid.add('tipologia');
    if (!form.casuistica?.trim()) invalid.add('casuistica');
    if (!form.observaciones?.trim()) invalid.add('observaciones');
  }

  return invalid;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as {
      message?: string;
      detail?: string;
      title?: string;
    } | undefined;

    return data?.message || data?.detail || data?.title || error.message || fallback;
  }

  return error instanceof Error ? error.message || fallback : fallback;
};

export default function RealizarVbProrrataSection({
  idExpediente,
  scoringHeredado,
  montoOtorgado,
  disabled = false,
  showActions = true,
  onSaved,
  onAdvanced,
}: Props) {
  const toast = useRef<Toast>(null);
  const [form, setForm] = useState<RealizarVbProrrata>(
    buildInitialRealizarVbProrrata(idExpediente),
  );
  const [invalidFields, setInvalidFields] = useState<Set<keyof RealizarVbProrrata>>(
    new Set(),
  );
  const [canAdvance, setCanAdvance] = useState(false);

  const formularioQuery = useRealizarVbProrrata(idExpediente);
  const controlesQuery = useControlesRealizarVbProrrata();
  const guardarMutation = useGuardarRealizarVbProrrata();
  const avanzarMutation = useAvanzarRealizarVbProrrata();

  const controles = controlesQuery.data?.status
    ? controlesQuery.data.detail
    : EMPTY_CONTROLES_REALIZAR_VB_PRORRATA;

  const proyectoOptions = useMemo(
    () => normalizeOptions(controles.proyectos),
    [controles.proyectos],
  );
  const tipoViviendaOptions = useMemo(
    () => normalizeOptions(controles.tipos_vivienda),
    [controles.tipos_vivienda],
  );
  const tipologiaOptions = useMemo(
    () => normalizeOptions(controles.tipologias),
    [controles.tipologias],
  );
  const casuisticaOptions = useMemo(() => {
    const options = normalizeOptions(controles.casuisticas);
    if (!form.tipologia) return options;

    const dependentOptions = options.filter(
      (option) => !option.parent_code || option.parent_code === form.tipologia,
    );
    return dependentOptions.length > 0 ? dependentOptions : options;
  }, [controles.casuisticas, form.tipologia]);

  const canEdit = !disabled && idExpediente > 0;
  const showNovedades = form.escritura_publica_conforme === false;
  const isPending = guardarMutation.isPending || avanzarMutation.isPending;
  const inv = (field: keyof RealizarVbProrrata) => invalidFields.has(field);

  useEffect(() => {
    setForm(buildInitialRealizarVbProrrata(idExpediente));
    setInvalidFields(new Set());
    setCanAdvance(false);
  }, [idExpediente]);

  useEffect(() => {
    if (!formularioQuery.data?.status) return;

    const normalized = normalizeRealizarVbProrrata(
      formularioQuery.data.detail,
      idExpediente,
    );
    const withInheritedValues = mergeInheritedValues(
      normalized,
      scoringHeredado,
      montoOtorgado,
    );
    const inheritedValuesChanged =
      withInheritedValues.scoring !== normalized.scoring ||
      withInheritedValues.monto_solicitado !== normalized.monto_solicitado;

    setForm(withInheritedValues);
    setCanAdvance(normalized.id > 0 && !inheritedValuesChanged);
  }, [
    formularioQuery.data,
    idExpediente,
    montoOtorgado,
    scoringHeredado,
  ]);

  const updateForm = <K extends keyof RealizarVbProrrata>(
    field: K,
    value: RealizarVbProrrata[K],
  ) => {
    if (!canEdit) return;

    setInvalidFields((current) => {
      const next = new Set(current);
      next.delete(field);
      return next;
    });
    setCanAdvance(false);
    setForm((current) => {
      const next = {
        ...current,
        [field]: value,
        token_generado: null,
      };

      if (field === 'escritura_publica_conforme' && value === true) {
        next.tipologia = null;
        next.casuistica = null;
        next.observaciones = null;
      }
      if (field === 'tipologia') next.casuistica = null;

      return next;
    });
  };

  const updateProyecto = (codigoProyecto: string | null) => {
    if (!canEdit) return;

    setInvalidFields((current) => {
      const next = new Set(current);
      next.delete('proyecto');
      next.delete('codigo_proyecto');
      return next;
    });
    setCanAdvance(false);
    setForm((current) => ({
      ...current,
      proyecto: codigoProyecto,
      codigo_proyecto: codigoProyecto,
      token_generado: null,
    }));
  };

  const validateForm = () => {
    const invalid = validate(form, montoOtorgado);
    setInvalidFields(invalid);

    if (invalid.size > 0) {
      const montoSuperaMaximo =
        form.monto_solicitado !== null &&
        montoOtorgado !== null &&
        montoOtorgado !== undefined &&
        form.monto_solicitado > montoOtorgado;

      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: montoSuperaMaximo
          ? 'El monto solicitado no puede ser mayor al monto otorgado.'
          : 'Complete los campos obligatorios antes de continuar.',
        life: 3500,
      });
      return false;
    }

    return true;
  };

  const handleGuardar = async () => {
    if (!validateForm()) return;

    try {
      const response = await guardarMutation.mutateAsync({
        ...form,
        id_expediente: idExpediente,
      });

      if (!response.status) {
        throw new Error(response.message || 'No fue posible guardar el registro.');
      }

      const normalized = normalizeRealizarVbProrrata(response.detail, idExpediente);
      setForm(normalized);
      setCanAdvance(true);
      onSaved?.(normalized);
      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Registro guardado correctamente.',
        life: 3000,
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error, 'Ocurrió un error al guardar el registro.'),
        life: 6000,
      });
    }
  };

  const handleAvanzar = async () => {
    if (!validateForm()) return;

    if (!canAdvance) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe guardar los cambios antes de avanzar.',
        life: 3500,
      });
      return;
    }

    try {
      const response = await avanzarMutation.mutateAsync(idExpediente);
      if (!response.status) {
        throw new Error(response.message || 'No fue posible avanzar la actividad.');
      }

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Actividad avanzada correctamente.',
        life: 2500,
      });
      setCanAdvance(false);
      onAdvanced?.();
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error, 'Ocurrió un error al avanzar la actividad.'),
        life: 6000,
      });
    }
  };

  return (
    <div className="w-full">
      <Toast ref={toast} />

      <Accordion className="accordion-step-list" activeIndex={[0]} multiple>
        <AccordionTab
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
              Realizar VB Prorrata
            </span>
          }
        >
          <div className="rounded border border-slate-200 bg-white p-4">
            {formularioQuery.isLoading && (
              <div className="mb-4 text-sm text-blue-600">Cargando información...</div>
            )}
            {formularioQuery.isError && (
              <div className="mb-4 text-sm text-red-600">
                No fue posible consultar la información de la prorrata.
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Proyecto *
                </label>
                <Dropdown
                  value={form.proyecto}
                  options={proyectoOptions}
                  optionLabel="description"
                  optionValue="code"
                  placeholder="Seleccione el proyecto"
                  emptyMessage="Sin resultados"
                  loading={controlesQuery.isLoading}
                  disabled={!canEdit}
                  filter={proyectoOptions.length > 22}
                  showClear
                  className={`form-dropdown-presto w-full${inv('proyecto') ? ' p-invalid' : ''}`}
                  onChange={(event) => updateProyecto(event.value ?? null)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Código del proyecto *
                </label>
                <InputText
                  value={form.codigo_proyecto ?? ''}
                  maxLength={50}
                  disabled={!canEdit}
                  placeholder="Código del proyecto..."
                  className={`form-input-presto w-full${inv('codigo_proyecto') ? ' p-invalid' : ''}`}
                  onChange={(event) => updateForm('codigo_proyecto', event.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Unidad (detalle) *
                </label>
                <InputText
                  value={form.unidad ?? ''}
                  maxLength={100}
                  disabled={!canEdit}
                  placeholder="Unidad (detalle)..."
                  className={`form-input-presto w-full${inv('unidad') ? ' p-invalid' : ''}`}
                  onChange={(event) => updateForm('unidad', event.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Centro de costo *
                </label>
                <InputText
                  value={form.centro_costo ?? ''}
                  maxLength={50}
                  disabled={!canEdit}
                  placeholder="Centro de costo..."
                  className={`form-input-presto w-full${inv('centro_costo') ? ' p-invalid' : ''}`}
                  onChange={(event) => updateForm('centro_costo', event.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Scoring *
                </label>
                <InputText
                  value={form.scoring ?? ''}
                  readOnly
                  placeholder="Scoring..."
                  className={`form-input-presto w-full bg-slate-50${
                    inv('scoring') ? ' p-invalid' : ''
                  }`}
                />
                <small className="text-xs text-slate-400">
                  Heredado de Informacion General.
                </small>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Monto solicitado *
                </label>
                <InputNumber
                  value={form.monto_solicitado}
                  mode="currency"
                  currency="COP"
                  locale="es-CO"
                  minFractionDigits={0}
                  maxFractionDigits={2}
                  max={montoOtorgado ?? undefined}
                  disabled={!canEdit}
                  placeholder="Monto solicitado..."
                  inputClassName={inv('monto_solicitado') ? 'p-invalid' : ''}
                  className="w-full"
                  onValueChange={(event) =>
                    updateForm('monto_solicitado', event.value ?? null)
                  }
                />
                {montoOtorgado !== null && montoOtorgado !== undefined && (
                  <small className="text-xs text-slate-400">
                    Maximo permitido:{' '}
                    {new Intl.NumberFormat('es-CO', {
                      style: 'currency',
                      currency: 'COP',
                      maximumFractionDigits: 2,
                    }).format(montoOtorgado)}
                  </small>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Tipo de vivienda *
                </label>
                <Dropdown
                  value={form.tipo_vivienda}
                  options={tipoViviendaOptions}
                  optionLabel="description"
                  optionValue="code"
                  placeholder="Seleccione el tipo de vivienda"
                  emptyMessage="Sin resultados"
                  loading={controlesQuery.isLoading}
                  disabled={!canEdit}
                  filter={tipoViviendaOptions.length > 22}
                  showClear
                  className={`form-dropdown-presto w-full${inv('tipo_vivienda') ? ' p-invalid' : ''}`}
                  onChange={(event) => updateForm('tipo_vivienda', event.value ?? null)}
                />
              </div>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <fieldset>
                <legend className="text-sm font-semibold text-slate-700">
                  ¿Escritura Pública Conforme? *
                </legend>
                <div
                  className={`mt-3 flex flex-wrap gap-6 rounded px-1 py-2${
                    inv('escritura_publica_conforme') ? ' border border-red-400' : ''
                  }`}
                >
                  {[true, false].map((value) => (
                    <div className="flex items-center gap-2" key={String(value)}>
                      <RadioButton
                        inputId={`prorrata-conforme-${value}`}
                        name="escritura_publica_conforme"
                        value={value}
                        checked={form.escritura_publica_conforme === value}
                        disabled={!canEdit}
                        className="form-radio-presto"
                        onChange={() => updateForm('escritura_publica_conforme', value)}
                      />
                      <label htmlFor={`prorrata-conforme-${value}`}>
                        {value ? 'Sí' : 'No'}
                      </label>
                    </div>
                  ))}
                </div>
              </fieldset>
            </div>

            {showNovedades && (
              <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 md:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold uppercase text-slate-500">
                    Tipología *
                  </label>
                  <Dropdown
                    value={form.tipologia}
                    options={tipologiaOptions}
                    optionLabel="description"
                    optionValue="code"
                    placeholder="Seleccione la tipología"
                    emptyMessage="Sin resultados"
                    loading={controlesQuery.isLoading}
                    disabled={!canEdit}
                    filter={tipologiaOptions.length > 22}
                    showClear
                    className={`form-dropdown-presto w-full${inv('tipologia') ? ' p-invalid' : ''}`}
                    onChange={(event) => updateForm('tipologia', event.value ?? null)}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold uppercase text-slate-500">
                    Casuística *
                  </label>
                  <Dropdown
                    value={form.casuistica}
                    options={casuisticaOptions}
                    optionLabel="description"
                    optionValue="code"
                    placeholder="Seleccione la casuística"
                    emptyMessage="Sin resultados"
                    loading={controlesQuery.isLoading}
                    disabled={!canEdit || !form.tipologia}
                    filter={casuisticaOptions.length > 22}
                    showClear
                    className={`form-dropdown-presto w-full${inv('casuistica') ? ' p-invalid' : ''}`}
                    onChange={(event) => updateForm('casuistica', event.value ?? null)}
                  />
                </div>

                <div className="flex flex-col gap-1 md:col-span-2">
                  <label className="text-xs font-semibold uppercase text-slate-500">
                    Observaciones *
                  </label>
                  <InputTextarea
                    value={form.observaciones ?? ''}
                    rows={4}
                    maxLength={1000}
                    autoResize
                    disabled={!canEdit}
                    placeholder="Detalle el error documental..."
                    className={`form-textarea-presto w-full${inv('observaciones') ? ' p-invalid' : ''}`}
                    onChange={(event) => updateForm('observaciones', event.target.value)}
                  />
                </div>
              </div>
            )}

            {showActions && (
              <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
                <Button
                  type="button"
                  label={guardarMutation.isPending ? 'Guardando...' : 'Guardar'}
                  icon="pi pi-save"
                  outlined
                  severity="secondary"
                  disabled={!canEdit || isPending}
                  onClick={handleGuardar}
                />
                <Button
                  type="button"
                  label={avanzarMutation.isPending ? 'Avanzando...' : 'Avanzar'}
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  disabled={!canEdit || !canAdvance || isPending}
                  onClick={handleAvanzar}
                />
              </div>
            )}
          </div>
        </AccordionTab>
      </Accordion>
    </div>
  );
}
