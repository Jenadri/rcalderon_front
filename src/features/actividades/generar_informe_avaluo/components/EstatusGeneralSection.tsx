import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import type { BaseFormSectionProps } from '../models/generarInformeSectionProps';

const yesNoOptions = [{ label: 'Sí', value: true }, { label: 'No', value: false }];

interface EstatusGeneralSectionProps extends BaseFormSectionProps {
  /** Indica si el actor debe resolver la compuerta de escalamiento a Riesgos. */
  showRiskDecision: boolean;
}

/**
 * Presenta la decisión de escalamiento a Riesgos y las observaciones generales.
 * @param props Estado y comportamiento editable de la sección.
 * @returns Sección de estatus general del informe.
 */
export function EstatusGeneralSection({
  form,
  editable,
  invalidFields,
  onChange,
  showRiskDecision,
}: EstatusGeneralSectionProps) {
  return <div className="grid gap-4 md:grid-cols-2">
    {showRiskDecision && (
      <label className="space-y-1 text-sm font-medium text-slate-700">¿Requiere escalamiento a Riesgos? *
        <Dropdown className={`w-full${invalidFields.has('requiere_escalamiento_riesgos') ? ' p-invalid' : ''}`} value={form.requiere_escalamiento_riesgos} options={yesNoOptions}
          disabled={!editable} placeholder="Seleccione" onChange={(event) => onChange('requiere_escalamiento_riesgos', event.value)} />
      </label>
    )}
    <label className="space-y-1 text-sm font-medium text-slate-700 md:col-span-2">Observaciones
      <InputTextarea className="w-full" rows={3} value={form.observaciones} disabled={!editable}
        onChange={(event) => onChange('observaciones', event.target.value)} />
    </label>
  </div>;
}
