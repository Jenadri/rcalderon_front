import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { InputSwitch } from 'primereact/inputswitch';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import type { ControlesFirmarEscrituraCliente } from '../models/catalogo';
import type { FirmarEscrituraCliente } from '../models/firmar_escritura_cliente';
import { toApiDate, toDate } from '../utils/firmarEscrituraClienteUtils';

type Props = {
  form: FirmarEscrituraCliente;
  controles: ControlesFirmarEscrituraCliente;
  isDisabled: boolean;
  onChange: <K extends keyof FirmarEscrituraCliente>(
    field: K,
    value: FirmarEscrituraCliente[K],
  ) => void;
};

export default function FirmarEscrituraClienteForm({
  form,
  controles,
  isDisabled,
  onChange,
}: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Notaria</label>
        <InputText
          value={form.notaria ?? ''}
          disabled={isDisabled}
          onChange={(e) => onChange('notaria', e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Numero Notaria</label>
        <InputText
          value={form.numero_notaria ?? ''}
          disabled={isDisabled}
          onChange={(e) => onChange('numero_notaria', e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Ciudad Notaria</label>
        <InputText
          value={form.ciudad_notaria ?? ''}
          disabled={isDisabled}
          onChange={(e) => onChange('ciudad_notaria', e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Numero Escritura</label>
        <InputText
          value={form.numero_escritura ?? ''}
          disabled={isDisabled}
          onChange={(e) => onChange('numero_escritura', e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Fecha Escritura</label>
        <Calendar
          value={toDate(form.fecha_escritura)}
          disabled={isDisabled}
          dateFormat="yy-mm-dd"
          showIcon
          onChange={(e) => onChange('fecha_escritura', toApiDate(e.value as Date | null))}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Representante Legal</label>
        <Dropdown
          value={form.representante_legal}
          options={controles.representante_legal}
          optionLabel="description"
          optionValue="code"
          disabled={isDisabled}
          placeholder="Seleccione"
          onChange={(e) => onChange('representante_legal', e.value)}
          showClear
          filter={controles.representante_legal.length > 22}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Tipo de Crédito</label>
        <InputText
          value={form.tipo_credito ?? controles.tipo_credito_actual ?? ''}
          disabled
        />
      </div>

      <div className="flex flex-col gap-2 md:col-span-3">
        <div className="flex items-center justify-between border-b border-slate-200 py-3">
          <label className="font-semibold text-sm">¿Requiere Escalamiento Comercial?</label>
          <InputSwitch
            checked={form.requiere_escalamiento_comercial === true}
            disabled={isDisabled}
            onChange={(e) => onChange('requiere_escalamiento_comercial', Boolean(e.value))}
          />
        </div>
        {form.requiere_escalamiento_comercial === true && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">Tipologia</label>
              <Dropdown
                value={form.tipologia}
                options={controles.tipologia}
                optionLabel="description"
                optionValue="code"
                disabled={isDisabled}
                placeholder={
                  controles.tipologia.length > 0
                    ? 'Seleccione'
                    : 'Sin tipologias configuradas'
                }
                onChange={(e) => onChange('tipologia', e.value)}
                showClear
                filter={controles.tipologia.length > 22}
              />
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 md:col-span-3">
        <div className="flex items-center justify-between border-b border-slate-200 py-3">
          <label className="font-semibold text-sm">¿Requiere Causar?</label>
          <InputSwitch
            checked={form.requiere_causar === true}
            disabled={isDisabled || !controles.es_leasing}
            onChange={(e) => onChange('requiere_causar', Boolean(e.value))}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1 md:col-span-3">
        <label className="font-semibold text-sm">Observaciones</label>
        <InputTextarea
          value={form.observaciones ?? ''}
          rows={4}
          autoResize
          disabled={isDisabled}
          onChange={(e) => onChange('observaciones', e.target.value)}
        />
      </div>
    </div>
  );
}
