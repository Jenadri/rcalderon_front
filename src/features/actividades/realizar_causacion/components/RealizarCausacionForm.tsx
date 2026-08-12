import { useMemo } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';

import type { RealizarCausacionData } from '../models/realizar_causacion';
import type { RealizarCausacionFormControles } from '../models/catalogos';
import { useDropdownTooltip } from '@/shared/hooks/useDropdownTooltip';

interface RealizarCausacionFormProps {
  form: RealizarCausacionData;
  isDisabled: boolean;
  updateField: <K extends keyof RealizarCausacionData>(
    field: K,
    value: RealizarCausacionData[K],
  ) => void;
  controles: RealizarCausacionFormControles;
}

export default function RealizarCausacionForm({
  form,
  isDisabled,
  updateField,
  controles,
}: RealizarCausacionFormProps) {
  const { itemTemplate, valueTemplate } = useDropdownTooltip('description');

  const esNoFavorable = (form.concepto ?? '').toUpperCase().replace(/\s+/g, '_') === 'NO_FAVORABLE';

  const parseAprobado = (texto: string): boolean | null => {
    const normalizado = texto.trim().toLowerCase();
    if (normalizado.startsWith('s')) return true;
    if (normalizado.startsWith('n')) return false;
    return null;
  };

  // ── Valores calculados ──────────────────────────────────────────────────────
  const totalFactura = useMemo(() => {
    const z = form.valor_venta_base_liquidacion ?? 0;
    const ab = form.canon_extra ?? 0;
    const ac = form.valor_deuda_cesion ?? 0;
    return z - ab - ac;
  }, [form.valor_venta_base_liquidacion, form.canon_extra, form.valor_deuda_cesion]);

  const retencionRta = useMemo(() => {
    const z = form.valor_venta_base_liquidacion ?? 0;
    const pct = form.porcentaje_ret_fte ?? 0;
    return (z * pct) / 100;
  }, [form.valor_venta_base_liquidacion, form.porcentaje_ret_fte]);

  const retencionIca = useMemo(() => {
    const z = form.valor_venta_base_liquidacion ?? 0;
    const pct = form.porcentaje_ica ?? 0;
    return (z * pct) / 100;
  }, [form.valor_venta_base_liquidacion, form.porcentaje_ica]);

  const totalImpuestos = useMemo(() => {
    return retencionRta + (form.retencion_rta_dif ?? 0) + retencionIca;
  }, [retencionRta, form.retencion_rta_dif, retencionIca]);

  const totalAPagar = useMemo(() => {
    return totalFactura - totalImpuestos;
  }, [totalFactura, totalImpuestos]);

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const fechaIndicador = form.fecha_hora_indicador_causacion
    ? new Date(form.fecha_hora_indicador_causacion)
    : null;

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* FECHA HORA INDICADOR CAUSACIÓN */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">FECHA HORA INDICADOR CAUSACIÓN</label>
          <Calendar
            value={fechaIndicador}
            showTime
            hourFormat="24"
            placeholder="Fecha Hora Indicador Causación (L)..."
            className="w-full form-input-presto"
            disabled
          />
        </div>

        {/* RESPONSABLE CAUSACIÓN */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">RESPONSABLE CAUSACIÓN</label>
          <InputText
            value={form.nombre_proveedor ?? ''}
            className="form-input-presto w-full"
            placeholder="Responsable Causación (M)..."
            disabled
          />
        </div>

        {/* VOBO CAUSACIÓN */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">VOBO CAUSACIÓN</label>
          <Dropdown
            value={form.concepto}
            options={controles.concepto_vobo_causacion}
            optionLabel="description"
            optionValue="code"
            filter={controles.concepto_vobo_causacion.length > 22}
            onChange={(e) => updateField('concepto', e.value)}
            placeholder="VoBo Causación (N)..."
            className="w-full form-dropdown-presto"
            disabled={isDisabled}
            itemTemplate={itemTemplate}
            valueTemplate={valueTemplate}
          />
        </div>

        {/* CAUSAL */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">CAUSAL</label>
          <Dropdown
            value={form.tipologia_devolucion}
            options={controles.tipologia_devolucion}
            optionLabel="description"
            optionValue="code"
            filter={controles.tipologia_devolucion.length > 22}
            onChange={(e) => updateField('tipologia_devolucion', e.value)}
            placeholder="CAUSAL (P)..."
            className="w-full form-dropdown-presto"
            disabled={isDisabled}
            itemTemplate={itemTemplate}
            valueTemplate={valueTemplate}
          />
        </div>

        {/* CONCEPTO DEVOLUCIÓN */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">CONCEPTO DEVOLUCIÓN</label>
          <Dropdown
            value={form.casuistica_devolucion}
            options={controles.casuistica_devolucion}
            optionLabel="description"
            optionValue="code"
            filter={controles.casuistica_devolucion.length > 22}
            onChange={(e) => updateField('casuistica_devolucion', e.value)}
            placeholder="CONCEPTO DEVOLUCIÓN (Q)..."
            className="w-full form-dropdown-presto"
            disabled={isDisabled}
            itemTemplate={itemTemplate}
            valueTemplate={valueTemplate}
          />
        </div>

        {/* OBSERVACIÓN C */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">OBSERVACIÓN C</label>
          <InputTextarea
            value={form.observaciones ?? ''}
            onChange={(e) => updateField('observaciones', e.target.value)}
            rows={2}
            autoResize
            className="form-textarea-presto w-full"
            disabled={isDisabled}
            placeholder="Observación C (R)..."
          />
        </div>

        {/* TIPO DE RÉGIMEN */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">TIPO DE RÉGIMEN</label>
          <Dropdown
            value={form.tipo_regimen}
            options={controles.tipo_regimen}
            optionLabel="description"
            optionValue="code"
            filter={controles.tipo_regimen.length > 22}
            onChange={(e) => updateField('tipo_regimen', e.value)}
            placeholder="Tipo de Régimen (T)..."
            className="w-full form-dropdown-presto"
            disabled={isDisabled}
            itemTemplate={itemTemplate}
            valueTemplate={valueTemplate}
          />
        </div>

        {/* DECLARA RENTA? */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">DECLARA RENTA?</label>
          <Dropdown
            value={form.declara_renta}
            options={[
              { label: 'Sí', value: true },
              { label: 'No', value: false },
            ]}
            optionLabel="label"
            optionValue="value"
            onChange={(e) => updateField('declara_renta', e.value as boolean)}
            placeholder="Declara Renta? (U)..."
            className="w-full form-dropdown-presto"
            disabled={isDisabled}
          />
        </div>

        {/* NOTA ADICIONAL */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">NOTA ADICIONAL</label>
          <InputText
            value={form.nota_adicional ?? ''}
            onChange={(e) => updateField('nota_adicional', e.target.value)}
            placeholder="Nota Adicional (V)..."
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* PORCENTAJE */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">PORCENTAJE</label>
          <InputNumber
            value={form.porcentaje ?? null}
            onValueChange={(e) => updateField('porcentaje', e.value ?? null)}
            placeholder="Porcentaje (W)..."
            suffix=" %"
            minFractionDigits={2}
            maxFractionDigits={4}
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* CIUDAD DEL INMUEBLE */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">CIUDAD DEL INMUEBLE</label>
          <InputText
            value={form.ciudad_inmueble ?? ''}
            onChange={(e) => updateField('ciudad_inmueble', e.target.value)}
            placeholder="Ciudad del Inmueble (X)..."
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* VALOR VENTA BASE LIQUIDACIÓN */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">VALOR VENTA BASE LIQUIDACIÓN</label>
          <InputNumber
            value={form.valor_venta_base_liquidacion ?? null}
            onValueChange={(e) =>
              updateField('valor_venta_base_liquidacion', e.value ?? null)
            }
            placeholder="VALOR VENTA Base Liquidación (Z)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* (+) IMPO CONSUMO */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">(+) IMPO CONSUMO</label>
          <InputNumber
            value={form.impo_consumo ?? null}
            onValueChange={(e) => updateField('impo_consumo', e.value ?? null)}
            placeholder="(+) Impo Consumo (AA)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* (-) CANON EXTRA */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">(-) CANON EXTRA</label>
          <InputNumber
            value={form.canon_extra ?? null}
            onValueChange={(e) => updateField('canon_extra', e.value ?? null)}
            placeholder="(-) Canon Extra (AB)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* VALOR DEUDA CESIÓN */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">VALOR DEUDA CESIÓN</label>
          <InputNumber
            value={form.valor_deuda_cesion ?? null}
            onValueChange={(e) =>
              updateField('valor_deuda_cesion', e.value ?? null)
            }
            placeholder="Valor Deuda Cesión (AC)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* % RET FTE */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">% RET FTE</label>
          <InputNumber
            value={form.porcentaje_ret_fte ?? null}
            onValueChange={(e) => updateField('porcentaje_ret_fte', e.value ?? null)}
            placeholder="% Ret Fte (AD)..."
            suffix=" %"
            minFractionDigits={2}
            maxFractionDigits={4}
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* (-) RETENCIÓN RTA */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">(-) RETENCIÓN RTA</label>
          <InputNumber
            value={retencionRta}
            placeholder="(-) Retención Rta (AE)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled
          />
        </div>

        {/* (-) RETENCIÓN RTA DIF */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">(-) RETENCIÓN RTA DIF</label>
          <InputNumber
            value={form.retencion_rta_dif ?? null}
            onValueChange={(e) =>
              updateField('retencion_rta_dif', e.value ?? null)
            }
            placeholder="(-) Retención Rta Dif (AF)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* %O ICA */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">%O ICA</label>
          <InputNumber
            value={form.porcentaje_ica ?? null}
            onValueChange={(e) => updateField('porcentaje_ica', e.value ?? null)}
            placeholder="%O Ica (AG)..."
            suffix=" %"
            minFractionDigits={2}
            maxFractionDigits={4}
            className="form-input-presto w-full"
            disabled={isDisabled}
          />
        </div>

        {/* (-) RETENCIÓN ICA */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">(-) RETENCIÓN ICA</label>
          <InputNumber
            value={retencionIca}
            placeholder="(-) Retención ICA (AI)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled
          />
        </div>

        {/* TOTAL FACTURA */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">TOTAL FACTURA</label>
          <InputNumber
            value={totalFactura}
            placeholder="TOTAL FACTURA (AJ)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled
          />
        </div>

        {/* TOTAL IMPUESTOS */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">TOTAL IMPUESTOS</label>
          <InputNumber
            value={totalImpuestos}
            placeholder="TOTAL IMPUESTOS (AK)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled
          />
        </div>

        {/* TOTAL A PAGAR */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">TOTAL A PAGAR</label>
          <InputNumber
            value={totalAPagar}
            placeholder="TOTAL A PAGAR (AL)..."
            mode="currency"
            currency="COP"
            locale="es-CO"
            className="form-input-presto w-full"
            disabled
          />
        </div>
      </div>
    </div>
  );
}
