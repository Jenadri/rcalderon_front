
import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Button } from 'primereact/button';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { EMPTY_CONTROLES_REALIZAR_VB_REMODELACIONES } from '../models/catalogo';
import {
  buildInitialNovedadRemodelacion,
  buildInitialRealizarVbRemodelaciones,
  type RealizarVbRemodelaciones,
  type RealizarVbRemodelacionesNovedad,
} from '../models/realizar_vb_remodelaciones';
import {
  useAvanzarRealizarVbRemodelaciones,
  useControlesRealizarVbRemodelaciones,
  useRealizarVbRemodelaciones,
  useUpsertRealizarVbRemodelaciones,
} from '../hooks/useRealizarVbRemodelaciones';
import {
  getCatalogCode,
  isConceptoDevolucion,
  normalizeRealizarVbRemodelaciones,
  validateRealizarVbRemodelaciones,
} from '../utils/realizarVbRemodelacionesUtils';
import NovedadRemodelacionModal from './NovedadRemodelacionModal';
import NovedadesRemodelacionesTable from './NovedadesRemodelacionesTable';

type Props = {
  idExpediente: number;
  disabled?: boolean;
  showActions?: boolean;
  onSaved?: (value: RealizarVbRemodelaciones) => void;
  onAdvanced?: () => void;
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

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
};

export default function RealizarVbRemodelacionesSection({
  idExpediente,
  disabled = false,
  showActions = true,
  onSaved,
  onAdvanced,
}: Props) {
  const toast = useRef<Toast>(null);
  const [form, setForm] = useState<RealizarVbRemodelaciones>(
    buildInitialRealizarVbRemodelaciones(idExpediente),
  );
  const [canAdvance, setCanAdvance] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftNovedad, setDraftNovedad] = useState<RealizarVbRemodelacionesNovedad>(
    buildInitialNovedadRemodelacion(idExpediente),
  );

  const formularioQuery = useRealizarVbRemodelaciones(idExpediente);
  const controlesQuery = useControlesRealizarVbRemodelaciones();
  const guardarMutation = useUpsertRealizarVbRemodelaciones();
  const avanzarMutation = useAvanzarRealizarVbRemodelaciones();

  const controles = controlesQuery.data?.status
    ? controlesQuery.data.detail
    : EMPTY_CONTROLES_REALIZAR_VB_REMODELACIONES;

  const canEdit = !disabled && idExpediente > 0;
  const requiereNovedades = isConceptoDevolucion(form.concepto_remodelacion);

  useEffect(() => {
    setForm(buildInitialRealizarVbRemodelaciones(idExpediente));
    setCanAdvance(false);
  }, [idExpediente]);

  useEffect(() => {
    if (formularioQuery.data?.status) {
      setForm(normalizeRealizarVbRemodelaciones(formularioQuery.data.detail, idExpediente));
      setCanAdvance((formularioQuery.data.detail?.id ?? 0) > 0);
    }
  }, [formularioQuery.data, idExpediente]);

  const updateForm = <K extends keyof RealizarVbRemodelaciones>(
    field: K,
    value: RealizarVbRemodelaciones[K],
  ) => {
    if (!canEdit) return;

    setCanAdvance(false);
    setForm((prev) => {
      const next = { ...prev, [field]: value };

      if (field === 'concepto_remodelacion' && !isConceptoDevolucion(value as string | null)) {
        next.novedades = [];
      }

      return next;
    });
  };

  const openNewNovedad = () => {
    if (!canEdit) return;

    setEditingIndex(null);
    setDraftNovedad(
      buildInitialNovedadRemodelacion(idExpediente, form.id),
    );
    setModalVisible(true);
  };

  const openEditNovedad = (
    row: RealizarVbRemodelacionesNovedad,
    rowIndex: number,
  ) => {
    if (!canEdit) return;

    const actualIndex = getNovedadIndex(row, rowIndex);
    setEditingIndex(actualIndex);
    setDraftNovedad({
      ...buildInitialNovedadRemodelacion(idExpediente, form.id),
      ...row,
      id_expediente: row.id_expediente || idExpediente,
      id_realizar_vb_remodelaciones: row.id_realizar_vb_remodelaciones || form.id,
    });
    setModalVisible(true);
  };

  const saveNovedad = (value: RealizarVbRemodelacionesNovedad) => {
    const normalized: RealizarVbRemodelacionesNovedad = {
      ...value,
      id_expediente: idExpediente,
      id_realizar_vb_remodelaciones: form.id,
      is_active: value.is_active ?? true,
      row_status: value.row_status ?? true,
    };

    setCanAdvance(false);
    setForm((prev) => ({
      ...prev,
      novedades: editingIndex === null
        ? [...(prev.novedades ?? []), normalized]
        : (prev.novedades ?? []).map((item, index) =>
            index === editingIndex ? normalized : item,
          ),
    }));
    setModalVisible(false);
  };

  const removeNovedad = (
    row: RealizarVbRemodelacionesNovedad,
    rowIndex: number,
  ) => {
    if (!canEdit) return;

    confirmDialog({
      header: 'Confirmar eliminación',
      message: '¿Está seguro de eliminar la novedad seleccionada?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptClassName: 'p-button-danger',
      accept: () => {
        const actualIndex = getNovedadIndex(row, rowIndex);
        setCanAdvance(false);
        setForm((prev) => ({
          ...prev,
          novedades: row.id > 0
            ? (prev.novedades ?? []).map((item, index) =>
                index === actualIndex
                  ? { ...item, is_active: false, row_status: false }
                  : item,
              )
            : (prev.novedades ?? []).filter((_, index) => index !== actualIndex),
        }));
      },
    });
  };

  const getNovedadIndex = (
    row: RealizarVbRemodelacionesNovedad,
    visibleIndex: number,
  ) => {
    const byReference = form.novedades.indexOf(row);
    if (byReference >= 0) return byReference;

    if (row.id > 0) {
      const byId = form.novedades.findIndex((item) => item.id === row.id);
      if (byId >= 0) return byId;
    }

    const visibleRows = form.novedades.filter((item) => item.row_status !== false);
    const visibleRow = visibleRows[visibleIndex];
    return visibleRow ? form.novedades.indexOf(visibleRow) : visibleIndex;
  };

  const handleGuardar = async () => {
    const validationMessage = validateRealizarVbRemodelaciones(form);
    if (validationMessage) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: validationMessage,
        life: 3500,
      });
      return;
    }

    try {
      const response = await guardarMutation.mutateAsync({
        ...form,
        id_expediente: idExpediente,
        novedades: requiereNovedades ? form.novedades : [],
      });

      if (!response.status) {
        toast.current?.show({
          severity: 'warn',
          summary: 'Atención',
          detail: response.message ?? 'No fue posible guardar el registro.',
          life: 4000,
        });
        return;
      }

      const normalized = normalizeRealizarVbRemodelaciones(response.detail, idExpediente);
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

  const executeAvanzar = async () => {
    try {
      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (response.status) {
        toast.current?.show({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Actividad avanzada correctamente.',
          life: 2500,
        });
        onAdvanced?.();
        return;
      }

      toast.current?.show({
        severity: 'warn',
        summary: 'Atención',
        detail: response.message ?? 'No fue posible avanzar la actividad.',
        life: 4000,
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: getErrorMessage(error, 'Ocurrió un error al avanzar la actividad.'),
        life: 6000,
      });
    }
  };

  const handleAvanzar = async () => {
    const validationMessage = validateRealizarVbRemodelaciones(form);
    if (validationMessage) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: validationMessage,
        life: 3500,
      });
      return;
    }

    if (!canAdvance) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe guardar los cambios antes de avanzar.',
        life: 3500,
      });
      return;
    }

    await executeAvanzar();
  };

  const conceptoOptions = controles.concepto_remodelacion.map((option) => ({
    ...option,
    code: getCatalogCode(option),
  }));

  return (
    <div className="w-full">
      <Toast ref={toast} />
      <ConfirmDialog />
      <NovedadRemodelacionModal
        visible={modalVisible}
        value={draftNovedad}
        controles={controles}
        loadingControles={controlesQuery.isLoading}
        disabled={!canEdit}
        onHide={() => setModalVisible(false)}
        onSave={saveNovedad}
      />

      <Accordion className="accordion-step-list" activeIndex={[0]} multiple>
        <AccordionTab
          header={
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
              Realizar VB Remodelaciones
            </span>
          }
        >
          <div className="rounded border border-slate-200 bg-white p-4">
            {formularioQuery.isLoading && (
              <div className="mb-4 text-sm text-blue-600">Cargando información...</div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Concepto de Remodelación
                </label>
                <Dropdown
                  value={form.concepto_remodelacion ?? null}
                  options={conceptoOptions}
                  optionLabel="description"
                  optionValue="code"
                  placeholder="Seleccione"
                  emptyMessage="Sin resultados"
                  loading={controlesQuery.isLoading}
                  disabled={!canEdit}
                  showClear
                  onChange={(e) => updateForm('concepto_remodelacion', e.value ?? null)}
                  className="form-dropdown-presto w-full"
                />
              </div>
            </div>

            {requiereNovedades && (
              <NovedadesRemodelacionesTable
                novedades={form.novedades}
                controles={controles}
                canEdit={canEdit}
                onAdd={openNewNovedad}
                onEdit={openEditNovedad}
                onRemove={removeNovedad}
              />
            )}

            {showActions && (
              <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
                <Button
                  type="button"
                  label={guardarMutation.isPending ? 'Guardando...' : 'Guardar'}
                  icon="pi pi-save"
                  outlined
                  severity="secondary"
                  disabled={!canEdit || guardarMutation.isPending || avanzarMutation.isPending}
                  onClick={handleGuardar}
                />
                <Button
                  type="button"
                  label={avanzarMutation.isPending ? 'Avanzando...' : 'Avanzar'}
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  disabled={
                    !canEdit ||
                    !canAdvance ||
                    guardarMutation.isPending ||
                    avanzarMutation.isPending
                  }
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


