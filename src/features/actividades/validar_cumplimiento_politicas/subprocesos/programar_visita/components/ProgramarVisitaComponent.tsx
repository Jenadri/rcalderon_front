
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import FormActions from '@/shared/components/FormActions';
import { PROGRAMAR_VISITA_ACTIVITY_ID } from '../constants/programarVisitaConstants';
import {
  buildInitialProgramarVisita,
  type ProgramarVisitaForm,
} from '../models/ProgramarVisita';
import {
  useAvanzarProgramarVisita,
  useEnviarNotificacionProgramarVisita,
  useGuardarProgramarVisita,
  useProgramarVisita,
} from '../hooks/useProgramarVisita';
import ProgramarVisitaSection from './ProgramarVisitaSection';

type ProgramarVisitaField = keyof ProgramarVisitaForm;
type ValidationErrors = Partial<Record<ProgramarVisitaField, string>>;

interface Props {
  idExpediente: number;
  disabled?: boolean;
  showActions?: boolean;
  showNotificationAction?: boolean;
  onSaved?: (formulario: ProgramarVisitaForm) => void;
  onAdvanced?: (nextActivityId?: string | null) => void | Promise<void>;
  onEdit?: () => void;
  onExit?: () => void;
}

const validateRequired = (formulario: ProgramarVisitaForm): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!formulario.fecha_programada_visita) {
    errors.fecha_programada_visita = 'La fecha programada es obligatoria.';
  }
  if (!formulario.hora_visita) {
    errors.hora_visita = 'La hora de visita es obligatoria.';
  }
  if (!formulario.nombre_contacto?.trim()) {
    errors.nombre_contacto = 'El nombre de contacto es obligatorio.';
  }
  if (!formulario.telefono_contacto?.trim()) {
    errors.telefono_contacto = 'El teléfono de contacto es obligatorio.';
  }

  return errors;
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const response = error.response?.data as {
      message?: string;
      detail?: string;
      title?: string;
    } | undefined;

    return response?.message || response?.detail || response?.title || error.message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
};

export default function ProgramarVisitaComponent({
  idExpediente,
  disabled = false,
  showActions = true,
  showNotificationAction = true,
  onSaved,
  onAdvanced,
  onEdit,
  onExit,
}: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const [form, setForm] = useState<ProgramarVisitaForm>(
    buildInitialProgramarVisita(idExpediente),
  );
  const [isDisabled, setIsDisabled] = useState(disabled);
  const [canAdvance, setCanAdvance] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});

  const formularioQuery = useProgramarVisita(idExpediente);
  const guardarMutation = useGuardarProgramarVisita();
  const avanzarMutation = useAvanzarProgramarVisita();
  const notificacionMutation = useEnviarNotificacionProgramarVisita();

  const isBusy =
    guardarMutation.isPending ||
    avanzarMutation.isPending ||
    notificacionMutation.isPending;

  useEffect(() => {
    setForm(buildInitialProgramarVisita(idExpediente));
    setIsDisabled(disabled);
    setCanAdvance(false);
    setErrors({});
  }, [idExpediente, disabled]);

  useEffect(() => {
    const registro = formularioQuery.data?.detail;
    if (!formularioQuery.data?.status || !registro) return;

    const formulario = {
      ...buildInitialProgramarVisita(idExpediente),
      ...registro,
      id_expediente: idExpediente,
      id_actividad: PROGRAMAR_VISITA_ACTIVITY_ID,
    };

    setForm(formulario);
    setIsDisabled(disabled || formulario.id > 0);
    setCanAdvance(formulario.id > 0);
    setErrors({});
  }, [formularioQuery.data, idExpediente, disabled]);

  const updateField = <K extends ProgramarVisitaField>(
    field: K,
    value: ProgramarVisitaForm[K],
  ) => {
    if (isDisabled) return;

    setForm((current) => ({ ...current, [field]: value }));
    setCanAdvance(false);
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleGuardar = async () => {
    try {
      const response = await guardarMutation.mutateAsync({
        ...form,
        id_expediente: idExpediente,
        id_actividad: PROGRAMAR_VISITA_ACTIVITY_ID,
        is_active: true,
        row_status: true,
      });

      if (!response.status) {
        toast.current?.show({
          severity: 'warn',
          summary: 'No fue posible guardar',
          detail: response.message ?? 'El backend rechazó el formulario.',
          life: 4000,
        });
        return;
      }

      setForm(response.detail);
      setIsDisabled(true);
      setCanAdvance(true);
      setErrors({});
      onSaved?.(response.detail);
      toast.current?.show({
        severity: 'success',
        summary: 'Guardado',
        detail: 'La programación de la visita fue guardada correctamente.',
        life: 3000,
      });
    } catch (error: unknown) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error al guardar',
        detail: getErrorMessage(error, 'No fue posible guardar la programación de la visita.'),
        life: 4000,
      });
    }
  };

  const handleEditar = () => {
    if (disabled) return;

    setIsDisabled(false);
    setCanAdvance(false);
    onEdit?.();
  };

  const handleSalir = () => {
    if (onExit) {
      onExit();
      return;
    }

    navigate('/home/bandeja');
  };

  const handleAvanzar = async () => {
    const validationErrors = validateRequired(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Complete los datos obligatorios antes de avanzar.',
        life: 3500,
      });
      return;
    }

    try {
      const response = await avanzarMutation.mutateAsync(idExpediente);
      if (!response.status) {
        toast.current?.show({
          severity: 'warn',
          summary: 'No fue posible avanzar',
          detail: response.message ?? 'El backend rechazó el avance.',
          life: 4000,
        });
        return;
      }

      const nextActivityId =
        Array.isArray(response.detail) && response.detail.length > 0
          ? response.detail[0]?.id_actividad ?? null
          : null;

      await onAdvanced?.(nextActivityId);

      toast.current?.show({
        severity: 'success',
        summary: 'Actividad avanzada',
        detail: 'La actividad avanzó correctamente.',
        life: 3000,
      });
    } catch (error: unknown) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error al avanzar',
        detail: getErrorMessage(error, 'No fue posible avanzar la actividad.'),
        life: 4000,
      });
    }
  };

  const handleEnviarNotificacion = async () => {
    const validationErrors = validateRequired(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Complete fecha, hora y datos de contacto antes de notificar.',
        life: 3500,
      });
      return;
    }

    if (!canAdvance) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Guardar cambios',
        detail: 'Guarde el formulario antes de enviar la notificación.',
        life: 3500,
      });
      return;
    }

    try {
      const response = await notificacionMutation.mutateAsync(idExpediente);
      toast.current?.show({
        severity: response.status ? 'success' : 'warn',
        summary: response.status ? 'Notificación registrada' : 'No fue posible notificar',
        detail: response.message ?? response.detail.mensaje,
        life: 3500,
      });
    } catch (error: unknown) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error al notificar',
        detail: getErrorMessage(error, 'No fue posible registrar la notificación.'),
        life: 4000,
      });
    }
  };

  if (formularioQuery.isLoading) {
    return <div className="py-4 text-sm text-gray-500">Cargando Programar Visita...</div>;
  }

  if (formularioQuery.error) {
    return (
      <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {getErrorMessage(formularioQuery.error, 'No fue posible cargar Programar Visita.')}
      </div>
    );
  }

  return (
    <>
      <Toast ref={toast} />

      <ProgramarVisitaSection
        form={form}
        isDisabled={isDisabled}
        errors={errors}
        onChange={updateField}
      />

      {showNotificationAction && (
        <div className="mt-4 flex justify-end">
          <Button
            type="button"
            label="Enviar notificación al cliente"
            icon="pi pi-send"
            outlined
            disabled={isBusy || !canAdvance}
            loading={notificacionMutation.isPending}
            onClick={handleEnviarNotificacion}
          />
        </div>
      )}

      {showActions && (
        <div className="mt-5">
          <FormActions
            isDisabled={isDisabled}
            canAdvance={canAdvance}
            isBusy={isBusy}
            saveIsPending={guardarMutation.isPending}
            avanzarIsPending={avanzarMutation.isPending}
            onEditar={handleEditar}
            onGuardar={handleGuardar}
            onAvanzar={handleAvanzar}
            onSalir={handleSalir}
          />
        </div>
      )}
    </>
  );
}


