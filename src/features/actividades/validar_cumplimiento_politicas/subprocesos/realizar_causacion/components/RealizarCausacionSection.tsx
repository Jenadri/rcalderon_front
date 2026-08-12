
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toast } from 'primereact/toast';
import { confirmDialog, ConfirmDialog } from 'primereact/confirmdialog';

import { getErrorMessage } from '@/core/errors/getErrorMessage';
import FormActions from '@/shared/components/FormActions';
import RealizarCausacionForm from './RealizarCausacionForm';
import type { RealizarCausacionData } from '../models/realizar_causacion';
import {
  buildInitialRealizarCausacion,
  normalizeRealizarCausacion,
  toRealizarCausacionSavePayload,
} from '../models/realizar_causacion.form';
import {
  EMPTY_FORM_CONTROLES_REALIZAR_CAUSACION,
  type RealizarCausacionFormControles,
} from '../models/catalogos';
import { useRealizarCausacion } from '../hooks/useRealizarCausacion';
import { useUpsertRealizarCausacion } from '../hooks/useUpsertRealizarCausacion';
import { useAvanzarRealizarCausacion } from '../hooks/useAvanzarRealizarCausacion';
import { useControlesRealizarCausacion } from '../hooks/useControlesRealizarCausacion';

type Props = {
  idExpediente: number;
  readOnly?: boolean;
  /** Cuando es true, la sección administra su propio isDisabled/canAdvance y renderiza FormActions (Guardar/Avanzar/Salir). */
  standalone?: boolean;
  onAdvanced?: () => void | Promise<void>;
};

export type RealizarCausacionSectionHandle = {
  guardar: () => Promise<boolean>;
};

function normalizeConcept(value: string | null | undefined): string {
  return (value ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_');
}

function isNoFavorable(value: string | null | undefined): boolean {
  const normalized = normalizeConcept(value);
  return normalized === 'NO_FAVORABLE' || normalized === 'NOFAVORABLE';
}

const RealizarCausacionSection = forwardRef<RealizarCausacionSectionHandle, Props>(
  function RealizarCausacionSection(
    { idExpediente, readOnly = false, standalone = false, onAdvanced },
    ref,
  ) {
    const toast = useRef<Toast>(null);
    const navigate = useNavigate();
    const hasHydratedRef = useRef(false);

    const [form, setForm] = useState(() => buildInitialRealizarCausacion(idExpediente));
    const [isBusy, setIsBusy] = useState(false);
    const [isDisabled, setIsDisabled] = useState(true);
    const [canAdvance, setCanAdvance] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const { data, isLoading } = useRealizarCausacion(idExpediente);
    const { data: controlesData } = useControlesRealizarCausacion(idExpediente);
    const saveMutation = useUpsertRealizarCausacion();
    const avanzarMutation = useAvanzarRealizarCausacion();

    const controles = controlesData?.detail ?? EMPTY_FORM_CONTROLES_REALIZAR_CAUSACION;

    const controlesForm: RealizarCausacionFormControles = {
      tipo_regimen: controles.tipo_regimen ?? [],
      declara_renta: controles.declara_renta ?? [],
      concepto_vobo_causacion: controles.concepto_vobo_causacion ?? [],
      tipologia_devolucion: controles.tipologia_devolucion ?? [],
      casuistica_devolucion: controles.casuistica_devolucion ?? [],
    };

    useEffect(() => {
      if (hasHydratedRef.current || isLoading) return;

      if (data?.status && data.detail) {
        const loaded = normalizeRealizarCausacion(data.detail, idExpediente);
        setForm(loaded);
        if (standalone) {
          setIsDisabled(loaded.actividad.id > 0);
          setCanAdvance(loaded.actividad.id > 0);
        }
      } else if (data) {
        setForm(buildInitialRealizarCausacion(idExpediente));
        if (standalone) {
          setIsDisabled(false);
          setCanAdvance(false);
        }
      }

      hasHydratedRef.current = true;
    }, [data, idExpediente, isLoading, standalone]);

    const updateField = <K extends keyof RealizarCausacionData>(
      field: K,
      value: RealizarCausacionData[K],
    ) => {
      setForm((prev) => ({
        ...prev,
        actividad: {
          ...prev.actividad,
          [field]: value,
          ...(field === 'concepto' && !isNoFavorable(String(value ?? ''))
            ? {
                tipologia_devolucion: null,
                casuistica_devolucion: null,
                observaciones: '',
              }
            : {}),
        },
      }));
    };

    const validate = (d: RealizarCausacionData): string => {
      if (!d.tipo_regimen) return 'El Tipo de Régimen es obligatorio.';
      if (d.declara_renta === null || d.declara_renta === undefined) {
        return 'Declara Renta? es obligatorio.';
      }
      if (d.porcentaje === null || d.porcentaje === undefined) {
        return 'El Porcentaje es obligatorio.';
      }
      if (!d.ciudad_inmueble?.trim()) return 'La Ciudad del Inmueble es obligatoria.';
      if (d.valor_venta_base_liquidacion === null || d.valor_venta_base_liquidacion === undefined) {
        return 'El Valor Venta Base Liquidación es obligatorio.';
      }
      if (d.porcentaje_ret_fte === null || d.porcentaje_ret_fte === undefined) {
        return 'El % Ret Fte es obligatorio.';
      }
      if (d.porcentaje_ica === null || d.porcentaje_ica === undefined) {
        return 'El %O Ica es obligatorio.';
      }
      if (!d.concepto) return 'El Concepto (VoBo Causación) es obligatorio.';

      if (isNoFavorable(d.concepto)) {
        if (!d.tipologia_devolucion) {
          return 'La Tipología de Devolución es obligatoria cuando el concepto es No Favorable.';
        }
        if (!d.casuistica_devolucion) {
          return 'La Casuística de Devolución es obligatoria cuando el concepto es No Favorable.';
        }
        if (!d.observaciones?.trim()) {
          return 'Las Observaciones son obligatorias cuando el concepto es No Favorable.';
        }
      }

      return '';
    };

    const guardar = async (): Promise<boolean> => {
      if (!idExpediente || idExpediente <= 0) {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: 'El expediente es obligatorio.',
          life: 3500,
        });
        return false;
      }

      const validationMessage = validate(form.actividad);
      if (validationMessage) {
        toast.current?.show({
          severity: 'warn',
          summary: 'Validación',
          detail: validationMessage,
          life: 4000,
        });
        return false;
      }

      try {
        setIsBusy(true);

        const payload = toRealizarCausacionSavePayload(form, idExpediente);
        const response = await saveMutation.mutateAsync(payload);

        if (response.status) {
          setForm(
            normalizeRealizarCausacion(
              { ...payload, id: response.detail?.id ?? payload.id },
              idExpediente,
            ),
          );

          toast.current?.show({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Realizar Causación guardado correctamente.',
            life: 3000,
          });

          if (standalone) {
            setIsDisabled(true);
            setCanAdvance(true);
          }

          return true;
        }

        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message || 'No se pudo guardar Realizar Causación.',
          life: 4000,
        });

        return false;
      } catch (error) {
        toast.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: getErrorMessage(error),
          life: 4000,
        });
        return false;
      } finally {
        setIsBusy(false);
      }
    };

    useImperativeHandle(ref, () => ({ guardar }));

    const handleEditar = () => {
      setErrorMessage('');
      setIsDisabled(false);
      setCanAdvance(false);
    };

    const handleAvanzarProceso = async () => {
      try {
        setIsBusy(true);
        const res = await avanzarMutation.mutateAsync(idExpediente);
        if (res.status) {
          toast.current?.show({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Actividad avanzada correctamente.',
            life: 2000,
          });
          if (onAdvanced) {
            await onAdvanced();
          } else {
            navigate('/home/bandeja');
          }
        } else {
          setErrorMessage(res.message || 'No se pudo avanzar la actividad.');
        }
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error));
      } finally {
        setIsBusy(false);
      }
    };

    const handleAvanzarClick = () => {
      setErrorMessage('');
      const validationMessage = validate(form.actividad);
      if (validationMessage) {
        setErrorMessage(validationMessage);
        return;
      }

      if (isNoFavorable(form.actividad.concepto)) {
        confirmDialog({
          group: 'realizar-causacion',
          message: `¿Estás seguro de avanzar con concepto "No Favorable" para el Folio [${idExpediente}]? Esta acción no podrá revertirse.`,
          header: 'Confirmación de Avance',
          icon: 'pi pi-exclamation-triangle',
          acceptLabel: 'SÍ',
          rejectLabel: 'NO',
          accept: () => handleAvanzarProceso(),
          reject: () => {},
        });
      } else {
        handleAvanzarProceso();
      }
    };

    const handleSalir = () => {
      navigate('/home/bandeja');
    };

    return (
      <div className="w-full">
        <Toast ref={toast} />
        {standalone && <ConfirmDialog group="realizar-causacion" />}

        {standalone && errorMessage && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 mb-2">
            {errorMessage}
          </div>
        )}

        <RealizarCausacionForm
          form={form.actividad}
          isDisabled={standalone ? isDisabled : readOnly || isBusy}
          updateField={updateField}
          controles={controlesForm}
        />

        {standalone && (
          <div className="p-card shadow-none border-none border-0 bg-transparent">
            <div className="p-card-body p-0">
              <FormActions
                isDisabled={isDisabled}
                canAdvance={canAdvance}
                isBusy={isBusy}
                saveIsPending={saveMutation.isPending}
                avanzarIsPending={avanzarMutation.isPending}
                onEditar={handleEditar}
                onGuardar={guardar}
                onAvanzar={handleAvanzarClick}
                onSalir={onAdvanced ? undefined : handleSalir}
              />
            </div>
          </div>
        )}
      </div>
    );
  },
);

export default RealizarCausacionSection;


