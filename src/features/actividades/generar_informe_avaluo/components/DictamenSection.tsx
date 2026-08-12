import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import type { DictamenSectionProps } from '../models/generarInformeSectionProps';

const conceptoOptions = [{ label: 'Favorable', value: 'Cumple' }, { label: 'No Favorable', value: 'No Cumple' }];

export function DictamenSection({ form, editable, invalidFields, onChange, controls }: DictamenSectionProps) {
  const selectedTipologia = controls?.tipologias.find(
    (item) => item.id === form.id_tipologia_parametrica,
  );
  const filteredCasuisticas = selectedTipologia
    ? (controls?.casuisticas ?? []).filter(
      (item) => !item.parentCode || item.parentCode === selectedTipologia.code,
    )
    : controls?.casuisticas ?? [];

  return <div className="grid gap-4 md:grid-cols-3">
    <label className="space-y-1 text-sm font-medium text-slate-700">Decisión Gestión Avalúos
      <InputText className="w-full" value={form.decision_gestion_avaluos} disabled />
    </label>
    <label className="space-y-1 text-sm font-medium text-slate-700">Concepto Firma Valuadora
      <Dropdown className="w-full" value={form.concepto_firma_valuadora || null} options={conceptoOptions}
        disabled={!editable} placeholder="Seleccione" onChange={(event) => onChange('concepto_firma_valuadora', event.value ?? '')} />
    </label>
    {form.concepto_firma_valuadora === 'No Cumple' && <>
      <label className="space-y-1 text-sm font-medium text-slate-700">Tipología *
        <Dropdown className={`w-full${invalidFields.has('id_tipologia_parametrica') ? ' p-invalid' : ''}`} value={form.id_tipologia_parametrica} options={controls?.tipologias ?? []}
          optionLabel="description" optionValue="id" disabled={!editable} placeholder="Seleccione" filter={(controls?.tipologias ?? []).length > 22}
          onChange={(event) => { onChange('id_tipologia_parametrica', event.value ?? null); onChange('id_casuistica_parametrica', null); }} />
      </label>
      <label className="space-y-1 text-sm font-medium text-slate-700">Casuística *
        <Dropdown className={`w-full${invalidFields.has('id_casuistica_parametrica') ? ' p-invalid' : ''}`} value={form.id_casuistica_parametrica} options={filteredCasuisticas}
          optionLabel="description" optionValue="id" disabled={!editable || !form.id_tipologia_parametrica}
          placeholder="Seleccione" filter={filteredCasuisticas.length > 22} onChange={(event) => onChange('id_casuistica_parametrica', event.value ?? null)} />
      </label>
    </>}
  </div>;
}
