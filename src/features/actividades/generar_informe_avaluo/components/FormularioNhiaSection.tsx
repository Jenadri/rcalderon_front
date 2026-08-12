import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import type { ReactNode } from 'react';
import type { NhiaFieldDefinition, NhiaValue } from '../models/generarInformeAvaluo';
import type { FormularioNhiaSectionProps } from '../models/generarInformeSectionProps';

const yesNoOptions = [{ label: 'Sí', value: true }, { label: 'No', value: false }];

function parseNhiaDate(value: NhiaValue): Date | null {
  if (typeof value !== 'string' || !value) {
    return null;
  }
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function serializeNhiaDate(value: Date | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function FormularioNhiaSection({ form, editable, invalidFields, onChange, controls, fields, sections,
  nhiaData, onNhiaFieldChange, onPropertyTypeChange, onDisableNhia, downloadPending, onDownload }: FormularioNhiaSectionProps) {
  const renderControl = (field: NhiaFieldDefinition): ReactNode => {
    const value = nhiaData[field.key] ?? null;
    const disabled = !editable || field.readOnly;
    if (field.control === 'number') {
      return <InputNumber className={`w-full${invalidFields.has(field.key) ? ' p-invalid' : ''}`}
        value={typeof value === 'number' ? value : null} disabled={disabled} useGrouping={false}
        onValueChange={(event) => { onNhiaFieldChange(field.key, event.value ?? null); }} />;
    }
    if (field.control === 'date') {
      return <Calendar className={`w-full${invalidFields.has(field.key) ? ' p-invalid' : ''}`}
        value={parseNhiaDate(value)} disabled={disabled} dateFormat="dd/mm/yy" showIcon
        onChange={(event) => { onNhiaFieldChange(field.key, serializeNhiaDate(event.value as Date | null)); }} />;
    }
    if (field.control === 'select') {
      return <Dropdown className={`w-full${invalidFields.has(field.key) ? ' p-invalid' : ''}`}
        value={value} options={field.options ?? []} disabled={disabled} placeholder="Seleccione" filter={(field.options ?? []).length > 22}
        onChange={(event) => { onNhiaFieldChange(field.key, event.value ?? null); }} />;
    }
    return <InputText className={`w-full${invalidFields.has(field.key) ? ' p-invalid' : ''}`}
      value={typeof value === 'string' ? value : ''} disabled={disabled}
      onChange={(event) => { onNhiaFieldChange(field.key, event.target.value); }} />;
  };

  return <div className="space-y-5">
    <label className="block max-w-md space-y-1 text-sm font-medium text-slate-700">¿Requiere gestión NHIA?
      <Dropdown className={`w-full${invalidFields.has('requiere_gestion_nhia') ? ' p-invalid' : ''}`}
        value={form.requiere_gestion_nhia} options={yesNoOptions} disabled={!editable} placeholder="Seleccione"
        onChange={(event) => {
          onChange('requiere_gestion_nhia', event.value);
          if (!event.value) {
            onDisableNhia();
          }
        }} />
    </label>
    {form.requiere_gestion_nhia && <>
      <label className="block max-w-md space-y-1 text-sm font-medium text-slate-700">Tipo de inmueble NHIA
        <Dropdown className={`w-full${invalidFields.has('id_tipo_inmueble_nhia_parametrica') ? ' p-invalid' : ''}`}
          value={form.id_tipo_inmueble_nhia_parametrica} options={controls?.tipos_inmueble_nhia ?? []}
          optionLabel="description" optionValue="id" disabled={!editable} placeholder="Seleccione" filter={(controls?.tipos_inmueble_nhia ?? []).length > 22}
          onChange={(event) => { onPropertyTypeChange(event.value ?? null); }} />
      </label>
      {sections.map((section) => {
        return <div key={section}>
          <h3 className="mb-2 border-b border-slate-200 pb-1 text-sm font-semibold uppercase text-slate-600">{section}</h3>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {fields.filter((field) => field.section === section).map((field) => {
              return <label key={field.key} className="space-y-1 text-sm text-slate-700">
                {field.label}{renderControl(field)}
              </label>;
            })}
          </div>
        </div>;
      })}
      <div className="flex justify-end border-t border-slate-200 pt-4">
        <Button type="button" icon="pi pi-download" label="Descargar certificación de favorabilidad"
          loading={downloadPending} onClick={onDownload} />
      </div>
    </>}
  </div>;
}
