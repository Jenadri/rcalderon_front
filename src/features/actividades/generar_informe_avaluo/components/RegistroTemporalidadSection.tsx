import { Calendar } from 'primereact/calendar';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import type { BaseFormSectionProps } from '../models/generarInformeSectionProps';

/**
 * Convierte la fecha persistida en un valor compatible con Calendar sin desplazar la zona horaria.
 * @param value Fecha serializada del formulario.
 * @returns Fecha válida o null cuando no existe un valor utilizable.
 */
function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Serializa la fecha seleccionada usando el contrato yyyy-MM-dd del backend.
 * @param value Fecha seleccionada en Calendar.
 * @returns Fecha serializada o null cuando no hay selección.
 */
function serializeDate(value: Date | null | undefined): string | null {
  if (!value) return null;
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Presenta y valida los datos requeridos del registro de temporalidad.
 * @param props Estado y comportamiento editable de la sección.
 * @returns Sección de causal, fecha y observaciones temporales.
 */
export function RegistroTemporalidadSection({ form, editable, invalidFields, onChange }: BaseFormSectionProps) {
  return <div className="grid gap-4 md:grid-cols-3">
    <label className="space-y-1 text-sm font-medium text-slate-700">Causal de registro *
      <InputText className={`w-full${invalidFields.has('causal_registro') ? ' p-invalid' : ''}`} value={form.causal_registro} disabled={!editable}
        onChange={(event) => onChange('causal_registro', event.target.value)} />
    </label>
    <label className="space-y-1 text-sm font-medium text-slate-700">Fecha de temporalidad *
      <Calendar className="w-full"
        inputClassName={invalidFields.has('fecha_temporalidad') ? 'p-invalid' : undefined}
        value={parseDate(form.fecha_temporalidad)} disabled={!editable}
        showIcon dateFormat="dd/mm/yy" onChange={(event) => onChange('fecha_temporalidad', serializeDate(event.value as Date | null))} />
    </label>
    <label className="space-y-1 text-sm font-medium text-slate-700 md:col-span-3">Observaciones temporales *
      <InputTextarea className={`w-full${invalidFields.has('observaciones_temporales') ? ' p-invalid' : ''}`} rows={3} value={form.observaciones_temporales}
        disabled={!editable} onChange={(event) => onChange('observaciones_temporales', event.target.value)} />
    </label>
  </div>;
}
