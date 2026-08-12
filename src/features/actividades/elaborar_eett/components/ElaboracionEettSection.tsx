import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';
import type { ElaboracionEett } from '../models/elaborar_eett';

type Props = {
  value: ElaboracionEett;
  disabled: boolean;
  conceptoOptions: ControlBaseDTO[];
  tipologiaOptions: ControlBaseDTO[];
  casuisticaOptions: ControlBaseDTO[];
  showTipologia: boolean;
  loadingConcepto?: boolean;
  loadingTipologia?: boolean;
  loadingCasuistica?: boolean;
  invalidFields?: Set<string>;
  onConceptoChange: (value: string) => void;
  onTipologiaChange: (value: string | null) => void;
  onCasuisticaChange: (value: string | null) => void;
  onObservacionesChange: (value: string) => void;
};

const emptyMessage = 'Sin resultados';

export default function ElaboracionEettSection({
  value,
  disabled,
  conceptoOptions,
  tipologiaOptions,
  casuisticaOptions,
  showTipologia,
  loadingConcepto = false,
  loadingTipologia = false,
  loadingCasuistica = false,
  invalidFields,
  onConceptoChange,
  onTipologiaChange,
  onCasuisticaChange,
  onObservacionesChange,
}: Props) {
  const inv = (field: string) => invalidFields?.has(field) ?? false;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Concepto Estudio de Títulos *
        </label>
        <Dropdown
          value={value.id_concepto_estudio_titulos || null}
          options={conceptoOptions}
          optionLabel="description"
          optionValue="code"
          onChange={(e) => onConceptoChange(e.value ?? '')}
          placeholder="Seleccione concepto"
          className={`form-dropdown-presto w-full${inv('id_concepto_estudio_titulos') ? ' p-invalid' : ''}`}
          disabled={disabled}
          loading={loadingConcepto}
          emptyMessage={emptyMessage}
          filter={conceptoOptions.length > 22}
        />
        {inv('id_concepto_estudio_titulos') && (
          <small className="p-error">El concepto es obligatorio.</small>
        )}
      </div>

      {showTipologia && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Tipología *
            </label>
            <Dropdown
              value={value.id_tipologia ?? null}
              options={tipologiaOptions}
              optionLabel="description"
              optionValue="code"
              onChange={(e) => onTipologiaChange(e.value ?? null)}
              placeholder="Tipología (pendiente de selección)..."
              className={`form-dropdown-presto w-full${inv('id_tipologia') ? ' p-invalid' : ''}`}
              disabled={disabled}
              loading={loadingTipologia}
              emptyMessage={emptyMessage}
              showClear
              filter={tipologiaOptions.length > 22}
            />
            {inv('id_tipologia') && (
              <small className="p-error">La tipología es obligatoria para el concepto seleccionado.</small>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Casuística *
            </label>
            <Dropdown
              value={value.id_casuistica ?? null}
              options={casuisticaOptions}
              optionLabel="description"
              optionValue="code"
              onChange={(e) => onCasuisticaChange(e.value ?? null)}
              placeholder="Casuística (pendiente de tipología)..."
              className={`form-dropdown-presto w-full${inv('id_casuistica') ? ' p-invalid' : ''}`}
              disabled={disabled || !value.id_tipologia}
              loading={loadingCasuistica}
              emptyMessage={emptyMessage}
              showClear
              filter={casuisticaOptions.length > 22}
            />
            {inv('id_casuistica') && (
              <small className="p-error">La casuística es obligatoria para la tipología seleccionada.</small>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Observaciones *
        </label>
        <InputTextarea
          value={value.observaciones ?? ''}
          onChange={(e) => onObservacionesChange(e.target.value)}
          rows={4}
          maxLength={500}
          className={`form-textarea-presto w-full${inv('observaciones') ? ' p-invalid' : ''}`}
          disabled={disabled}
          placeholder="Ingrese observaciones (máx. 500 caracteres)"
        />
        {inv('observaciones') && (
          <small className="p-error">Las observaciones son obligatorias.</small>
        )}
      </div>
    </div>
  );
}