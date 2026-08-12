import { useEffect, useMemo, useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import type { ControlesRealizarVbRemodelaciones } from '../models/catalogo';
import type { RealizarVbRemodelacionesNovedad } from '../models/realizar_vb_remodelaciones';
import { getCatalogCode } from '../utils/realizarVbRemodelacionesUtils';

type Props = {
  visible: boolean;
  value: RealizarVbRemodelacionesNovedad;
  controles: ControlesRealizarVbRemodelaciones;
  loadingControles?: boolean;
  disabled?: boolean;
  onHide: () => void;
  onSave: (value: RealizarVbRemodelacionesNovedad) => void;
};

const normalizeSingleCatalogValue = (
  value: string | null | undefined,
  options: ControlesRealizarVbRemodelaciones[keyof ControlesRealizarVbRemodelaciones],
) => {
  if (value) return value;
  return options.length === 1 ? getCatalogCode(options[0]) : null;
};

export default function NovedadRemodelacionModal({
  visible,
  value,
  controles,
  loadingControles = false,
  disabled = false,
  onHide,
  onSave,
}: Props) {
  const [draft, setDraft] = useState<RealizarVbRemodelacionesNovedad>(value);

  const tipologiaOptions = useMemo(
    () => (controles.tipologia_remodelacion ?? []).map((option) => ({
      ...option,
      code: getCatalogCode(option),
    })),
    [controles.tipologia_remodelacion],
  );
  const casuisticaOptions = useMemo(
    () => (controles.casuistica_remodelacion ?? []).map((option) => ({
      ...option,
      code: getCatalogCode(option),
    })),
    [controles.casuistica_remodelacion],
  );

  useEffect(() => {
    setDraft({
      ...value,
      tipologia_remodelacion: normalizeSingleCatalogValue(
        value.tipologia_remodelacion,
        tipologiaOptions,
      ),
      casuistica_remodelacion: normalizeSingleCatalogValue(
        value.casuistica_remodelacion,
        casuisticaOptions,
      ),
    });
  }, [value, tipologiaOptions, casuisticaOptions]);

  const updateField = <K extends keyof RealizarVbRemodelacionesNovedad>(
    field: K,
    fieldValue: RealizarVbRemodelacionesNovedad[K],
  ) => {
    if (disabled) return;
    setDraft((prev) => ({ ...prev, [field]: fieldValue }));
  };

  const isSaveDisabled =
    disabled ||
    !draft.tipologia_remodelacion ||
    !draft.casuistica_remodelacion ||
    !draft.observaciones?.trim();

  const footer = (
    <div className="flex justify-end gap-2">
      <Button
        type="button"
        label="Cancelar"
        icon="pi pi-times"
        severity="secondary"
        outlined
        onClick={onHide}
      />
      <Button
        type="button"
        label="Guardar"
        icon="pi pi-save"
        disabled={isSaveDisabled}
        onClick={() => onSave(draft)}
      />
    </div>
  );

  return (
    <Dialog
      header="Agregar Novedad"
      visible={visible}
      onHide={onHide}
      footer={footer}
      modal
      className="w-full md:w-8/12 lg:w-6/12"
    >
      <div className="card-presto-form grid grid-cols-1 gap-5 px-1 pb-1">
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Tipología Remodelación *</label>
          <Dropdown
            value={draft.tipologia_remodelacion ?? null}
            options={tipologiaOptions}
            optionLabel="description"
            optionValue="code"
            placeholder="Seleccione"
            emptyMessage="Sin resultados"
            loading={loadingControles}
            disabled={disabled}
            showClear
            onChange={(e) => updateField('tipologia_remodelacion', e.value ?? null)}
            className="form-dropdown-presto w-full"
            filter={tipologiaOptions.length > 22}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Causística Remodelación *</label>
          <Dropdown
            value={draft.casuistica_remodelacion ?? null}
            options={casuisticaOptions}
            optionLabel="description"
            optionValue="code"
            placeholder="Seleccione"
            emptyMessage="Sin resultados"
            loading={loadingControles}
            disabled={disabled}
            showClear
            onChange={(e) => updateField('casuistica_remodelacion', e.value ?? null)}
            className="form-dropdown-presto w-full"
            filter={casuisticaOptions.length > 22}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Observaciones *</label>
          <InputTextarea
            value={draft.observaciones ?? ''}
            rows={5}
            autoResize
            disabled={disabled}
            maxLength={1000}
            onChange={(e) => updateField('observaciones', e.target.value)}
            className="form-input-presto w-full"
          />
        </div>
      </div>
    </Dialog>
  );
}
