import { useEffect, useMemo, useRef, useState } from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputSwitch } from 'primereact/inputswitch';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';
import { getErrorMessage } from '@/core/errors/getErrorMessage';
import { formatDate } from '@/shared/utils/dateUtils';
import {
  buildInitialGestionarCreditoCxi,
  EMPTY_GESTIONAR_CREDITO_CXI_CONTROLES,
  type ActividadParalelaCxi,
  type GestionarCreditoCxiFormulario,
} from '../models/gestionar_credito_cxi';
import {
  useAvanzarGestionarCreditoCxi,
  useControlesGestionarCreditoCxi,
  useGestionarCreditoCxi,
  useGuardarGestionarCreditoCxi,
} from '../hooks/useGestionarCreditoCxi';

const get_error_message = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message
    ? error.message
    : getErrorMessage(error) || fallback;

interface GestionarCreditoCxiSectionProps {
  idExpediente: number;
  disabled?: boolean;
  showActions?: boolean;
  onSaved?: (formulario: GestionarCreditoCxiFormulario) => void;
  onAdvanced?: () => void;
}

const ordenar_actividad = (actividad: ActividadParalelaCxi): number => {
  const referencia = `${actividad.codigo} ${actividad.actividad}`.toUpperCase();
  if (referencia.includes('PRORRATA')) return 1;
  if (referencia.includes('ABOGADO')) return 2;
  if (referencia.includes('LEASING') || referencia.includes('CAUS')) return 3;
  return 4;
};

export default function GestionarCreditoCxiSection({
  idExpediente,
  disabled = false,
  showActions = true,
  onSaved,
  onAdvanced,
}: GestionarCreditoCxiSectionProps) {
  const toast = useRef<Toast>(null);
  const [formulario, setFormulario] = useState<GestionarCreditoCxiFormulario>(
    buildInitialGestionarCreditoCxi(idExpediente),
  );
  const [hasChanges, setHasChanges] = useState(false);

  const detalle_query = useGestionarCreditoCxi(idExpediente);
  const controles_query = useControlesGestionarCreditoCxi(idExpediente);
  const guardar_mutation = useGuardarGestionarCreditoCxi();
  const avanzar_mutation = useAvanzarGestionarCreditoCxi();

  const detalle = detalle_query.data?.status ? detalle_query.data.detail : null;
  const controles = controles_query.data?.status
    ? controles_query.data.detail
    : EMPTY_GESTIONAR_CREDITO_CXI_CONTROLES;

  const actividades_paralelas = useMemo(
    () =>
      [...(detalle?.actividades_paralelas ?? [])].sort(
        (a, b) => ordenar_actividad(a) - ordenar_actividad(b),
      ),
    [detalle?.actividades_paralelas],
  );

  const motivos_devolucion = useMemo(
    () =>
      controles.motivos_devolucion.map((motivo) => ({
        ...motivo,
        code:
          motivo.code ??
          String(motivo.idBig ?? motivo.id ?? motivo.description ?? ''),
      })),
    [controles.motivos_devolucion],
  );

  const dictamen_habilitado =
    !disabled && Boolean(detalle?.dictamen_habilitado) && idExpediente > 0;
  const isPending = guardar_mutation.isPending || avanzar_mutation.isPending;
  const canAdvance =
    dictamen_habilitado &&
    formulario.id > 0 &&
    formulario.dictamen_final_ep !== null &&
    !hasChanges;

  useEffect(() => {
    setFormulario(buildInitialGestionarCreditoCxi(idExpediente));
    setHasChanges(false);
  }, [idExpediente]);

  useEffect(() => {
    if (!detalle?.formulario) return;

    setFormulario({
      ...buildInitialGestionarCreditoCxi(idExpediente),
      ...detalle.formulario,
      id_expediente: idExpediente,
    });
    setHasChanges(false);
  }, [detalle?.formulario, idExpediente]);

  const updateField = <K extends keyof GestionarCreditoCxiFormulario>(
    field: K,
    value: GestionarCreditoCxiFormulario[K],
  ) => {
    if (!dictamen_habilitado) return;

    setFormulario((current) => {
      const next = { ...current, [field]: value };
      if (field === 'dictamen_final_ep' && value === true) {
        next.motivo_devolucion = null;
        next.observaciones_dictamen = null;
      }
      return next;
    });
    setHasChanges(true);
  };

  const validate = (): string | null => {
    if (!detalle?.actividades_paralelas_finalizadas) {
      return 'Actividades paralelas pendientes.';
    }
    if (formulario.dictamen_final_ep === null) {
      return 'Seleccione el Dictamen Final EP.';
    }
    if (
      formulario.dictamen_final_ep === false &&
      !formulario.motivo_devolucion?.trim()
    ) {
      return 'El motivo de devolución es obligatorio.';
    }
    if (
      formulario.dictamen_final_ep === false &&
      !formulario.observaciones_dictamen?.trim()
    ) {
      return 'Las observaciones del dictamen son obligatorias.';
    }
    return null;
  };

  const showValidation = (message: string) => {
    toast.current?.show({
      severity: 'warn',
      summary: 'Validación',
      detail: message,
      life: 3500,
    });
  };

  const handleGuardar = async () => {
    const validation = validate();
    if (validation) {
      showValidation(validation);
      return;
    }

    try {
      const response = await guardar_mutation.mutateAsync({
        ...formulario,
        id_expediente: idExpediente,
      });
      if (!response.status) {
        throw new Error(response.message || 'No fue posible guardar el dictamen.');
      }

      const saved_form = {
        ...formulario,
        ...response.detail,
        id_expediente: idExpediente,
      };
      setFormulario(saved_form);
      setHasChanges(false);
      onSaved?.(saved_form);
      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Dictamen guardado correctamente.',
        life: 3000,
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: get_error_message(error, 'No fue posible guardar el dictamen.'),
        life: 6000,
      });
    }
  };

  const handleAvanzar = async () => {
    const validation = validate();
    if (validation) {
      showValidation(validation);
      return;
    }
    if (hasChanges || formulario.id <= 0) {
      showValidation('Debe guardar el dictamen antes de avanzar.');
      return;
    }

    try {
      const response = await avanzar_mutation.mutateAsync(idExpediente);
      if (!response.status) {
        throw new Error(response.message || 'No fue posible avanzar la actividad.');
      }

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Actividad avanzada correctamente.',
        life: 2500,
      });
      onAdvanced?.();
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: get_error_message(error, 'No fue posible avanzar la actividad.'),
        life: 6000,
      });
    }
  };

  const firma = detalle?.firmar_escritura_cliente;

  return (
    <div className="w-full">
      <Toast ref={toast} />

      <Accordion className="accordion-step-list" activeIndex={[0]} multiple>
        <AccordionTab
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
              Gestionar Crédito CXI
            </span>
          }
        >
          <div className="rounded border border-slate-200 bg-white p-4">
            {detalle_query.isLoading && (
              <div className="mb-4 text-sm text-blue-600">
                Cargando información...
              </div>
            )}
            {detalle_query.isError && (
              <div className="mb-4 text-sm text-red-600">
                No fue posible consultar la información de Gestión Crédito CXI.
              </div>
            )}

            <section className="rounded border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase text-[#1973b8]">
                <i className="pi pi-file-edit" />
                Datos de Firmar Escritura
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {[
                  {
                    label: 'Número de la escritura',
                    value: firma?.numero_escritura,
                  },
                  {
                    label: 'Fecha de la escritura',
                    value: formatDate(firma?.fecha_escritura),
                  },
                  {
                    label: 'Representante legal',
                    value: firma?.representante_legal,
                  },
                ].map((item) => (
                  <div className="flex flex-col gap-1" key={item.label}>
                    <span className="text-xs font-semibold uppercase text-slate-500">
                      {item.label}
                    </span>
                    <span className="min-h-10 rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800">
                      {item.value || '—'}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-4 rounded border border-blue-200 bg-blue-50 p-4">
              <h3 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase text-[#1973b8]">
                <i className="pi pi-database" />
                Conceptos áreas paralelas
                <i
                  className="pi pi-info-circle"
                  title="Los conceptos se consultan en modo de solo lectura."
                />
              </h3>

              {actividades_paralelas.length > 0 && (
                <div className="overflow-x-auto rounded border border-blue-200 bg-white">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-blue-100/70 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Actividad</th>
                        <th className="w-36 px-4 py-3 font-semibold">Estado</th>
                        <th className="px-4 py-3 font-semibold">Proceso</th>
                        <th className="px-4 py-3 font-semibold">Tipología</th>
                        <th className="px-4 py-3 font-semibold">Casuística</th>
                        <th className="px-4 py-3 font-semibold">Observación</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {actividades_paralelas.map((actividad) => (
                        <tr key={actividad.codigo}>
                            <td className="px-4 py-3 font-medium text-slate-700">
                              {actividad.actividad}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                  !actividad.aplica
                                    ? 'bg-slate-200 text-slate-600'
                                    : actividad.finalizada
                                      ? 'bg-green-100 text-green-700'
                                      : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                {!actividad.aplica
                                  ? 'No aplica'
                                  : actividad.finalizada
                                    ? 'Finalizada'
                                    : 'Pendiente'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-700">
                              {!actividad.aplica
                                ? 'No aplica'
                                : actividad.concepto || 'Sin concepto registrado'}
                            </td>
                            <td className="px-4 py-3 text-slate-700">
                              {!actividad.aplica
                                ? 'No aplica'
                                : actividad.tipologia || '—'}
                            </td>
                            <td className="px-4 py-3 text-slate-700">
                              {!actividad.aplica
                                ? 'No aplica'
                                : actividad.casuistica || '—'}
                            </td>
                            <td className="min-w-56 whitespace-pre-wrap px-4 py-3 text-slate-700">
                              {!actividad.aplica
                                ? 'No aplica'
                                : actividad.observaciones || '—'}
                            </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {actividades_paralelas.length === 0 &&
                !detalle_query.isLoading && (
                <div className="text-sm text-slate-500">
                  No hay actividades paralelas para mostrar.
                </div>
              )}
            </section>

            {!detalle?.actividades_paralelas_finalizadas &&
              !detalle_query.isLoading && (
              <div className="mt-4 rounded border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <i className="pi pi-clock mr-2" />
                El dictamen se habilitará cuando finalicen todas las actividades
                paralelas aplicables.
              </div>
            )}

            <section className="mt-5 border-t border-slate-200 pt-4">
              <fieldset disabled={!dictamen_habilitado || isPending}>
                <div className="flex items-center justify-between gap-4">
                  <label
                    className="text-sm font-semibold text-slate-700"
                    htmlFor="dictamen-final-ep"
                  >
                    ¿Dictamen Final EP? *
                  </label>
                  <InputSwitch
                    inputId="dictamen-final-ep"
                    checked={formulario.dictamen_final_ep === true}
                    disabled={!dictamen_habilitado || isPending}
                    onChange={(event) =>
                      updateField('dictamen_final_ep', Boolean(event.value))
                    }
                  />
                </div>
              </fieldset>
            </section>

            {formulario.dictamen_final_ep === false && (
              <section className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold uppercase text-slate-500">
                    Motivo de devolución *
                  </label>
                  <Dropdown
                    value={formulario.motivo_devolucion}
                    options={motivos_devolucion}
                    optionLabel="description"
                    optionValue="code"
                    placeholder="Seleccione el motivo"
                    emptyMessage="Sin resultados"
                    loading={controles_query.isLoading}
                    disabled={!dictamen_habilitado || isPending}
                    showClear
                    filter={motivos_devolucion.length > 22}
                    className="form-dropdown-presto w-full"
                    onChange={(event) =>
                      updateField('motivo_devolucion', event.value ?? null)
                    }
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold uppercase text-slate-500">
                    Observaciones del dictamen *
                  </label>
                  <InputTextarea
                    value={formulario.observaciones_dictamen ?? ''}
                    rows={4}
                    maxLength={2000}
                    autoResize
                    disabled={!dictamen_habilitado || isPending}
                    placeholder="Detalle las razones del dictamen no conforme..."
                    className="form-textarea-presto w-full"
                    onChange={(event) =>
                      updateField('observaciones_dictamen', event.target.value)
                    }
                  />
                </div>
              </section>
            )}

            {showActions && (
              <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
                <Button
                  type="button"
                  label={guardar_mutation.isPending ? 'Guardando...' : 'Guardar'}
                  icon="pi pi-save"
                  outlined
                  severity="secondary"
                  disabled={!dictamen_habilitado || isPending || !hasChanges}
                  onClick={handleGuardar}
                />
                <Button
                  type="button"
                  label={avanzar_mutation.isPending ? 'Avanzando...' : 'Avanzar'}
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  disabled={!canAdvance || isPending}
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
