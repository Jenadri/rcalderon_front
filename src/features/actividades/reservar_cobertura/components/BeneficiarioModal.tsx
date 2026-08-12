import { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import type { CatalogoOption } from '@/features/actividades/carga_operacion_banco/models/catalogo';
import type { ReservarCoberturaBeneficiario } from '../models/beneficiario';
import { validateBeneficiario } from '../models/beneficiario';

type Props = {
  visible: boolean;
  value: ReservarCoberturaBeneficiario;
  tipoIdentificacionOptions: CatalogoOption[];
  isSaving?: boolean;
  onHide: () => void;
  onSave: (value: ReservarCoberturaBeneficiario) => void;
};

export default function BeneficiarioModal({
  visible,
  value,
  tipoIdentificacionOptions,
  isSaving = false,
  onHide,
  onSave,
}: Props) {
  const [draft, setDraft] = useState<ReservarCoberturaBeneficiario>(value);
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());

  useEffect(() => {
    setDraft(value);
    setInvalidFields(new Set());
  }, [value, visible]);

  const updateField = <K extends keyof ReservarCoberturaBeneficiario>(
    field: K,
    fieldValue: ReservarCoberturaBeneficiario[K],
  ) => {
    setInvalidFields((prev) => {
      if (!prev.has(field as string)) return prev;
      const next = new Set(prev);
      next.delete(field as string);
      return next;
    });
    setDraft((prev) => ({ ...prev, [field]: fieldValue }));
  };

  const handleSave = () => {
    const missing = validateBeneficiario(draft);
    if (missing.size > 0) {
      setInvalidFields(missing);
      return;
    }

    onSave(draft);
  };

  const isEditing = Number(draft.id ?? 0) > 0;

  const footer = (
    <div className="flex justify-end gap-2">
      <Button
        type="button"
        label="Cancelar"
        icon="pi pi-times"
        severity="secondary"
        outlined
        disabled={isSaving}
        onClick={onHide}
      />
      <Button
        type="button"
        label={isSaving ? 'Guardando...' : 'Guardar'}
        icon="pi pi-save"
        disabled={isSaving}
        onClick={handleSave}
      />
    </div>
  );

  return (
    <Dialog
      header={isEditing ? 'Editar Beneficiario' : 'Adicionar Beneficiario'}
      visible={visible}
      onHide={onHide}
      footer={footer}
      modal
      className="w-full md:w-6/12 lg:w-4/12"
    >
      <div className="flex flex-col gap-4 px-1 pb-1">
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Tipo de Identificación *</label>
          <Dropdown
            value={draft.id_tipo_identificacion}
            options={tipoIdentificacionOptions}
            optionLabel="description"
            optionValue="id"
            placeholder="Seleccione"
            filter={tipoIdentificacionOptions.length > 22}
            disabled={isSaving}
            className={`form-dropdown-presto w-full${
              invalidFields.has('id_tipo_identificacion') ? ' p-invalid' : ''
            }`}
            onChange={(e) => updateField('id_tipo_identificacion', e.value ?? null)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Identificación *</label>
          <InputText
            value={draft.identificacion ?? ''}
            disabled={isSaving}
            className={`form-input-presto w-full${
              invalidFields.has('identificacion') ? ' p-invalid' : ''
            }`}
            onChange={(e) => updateField('identificacion', e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Nombre Completo *</label>
          <InputText
            value={draft.nombre_completo ?? ''}
            disabled={isSaving}
            className={`form-input-presto w-full${
              invalidFields.has('nombre_completo') ? ' p-invalid' : ''
            }`}
            onChange={(e) => updateField('nombre_completo', e.target.value)}
          />
        </div>
      </div>
    </Dialog>
  );
}
