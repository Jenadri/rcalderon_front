
import { Checkbox } from 'primereact/checkbox';
import type { GenerarInformeAvaluo } from '../models/generarInformeAvaluo';
import type { BaseFormSectionProps } from '../models/generarInformeSectionProps';

const businessLines: Array<{ field: keyof GenerarInformeAvaluo; label: string }> = [
  { field: 'linea_comercial', label: 'Comercial' }, { field: 'finagro', label: 'Finagro' },
  { field: 'bancoldex', label: 'Bancoldex' }, { field: 'linea_hipotecaria_vivienda', label: 'Hipotecaria Vivienda' },
  { field: 'linea_leasing_habitacional', label: 'Leasing Habitacional' },
  { field: 'linea_leasing_inmobiliario', label: 'Leasing Inmobiliario' },
];

export function LineasNegocioSection({ form, editable, onChange }: BaseFormSectionProps) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{businessLines.map((line) =>
    <label key={line.field} className="flex items-center gap-2 text-sm text-slate-700">
      <Checkbox className="form-checkbox-presto" inputId={line.field} checked={Boolean(form[line.field])} disabled={!editable}
        onChange={(event) => onChange(line.field, Boolean(event.checked))} />{line.label}
    </label>)}</div>;
}


