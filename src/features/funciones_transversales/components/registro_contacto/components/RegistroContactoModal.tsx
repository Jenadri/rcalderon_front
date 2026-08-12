import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';

export type RegistroContactoModalValues = {
  nro_contacto?: number | null;
  fecha_contacto?: string | null;
  canal_contacto?: string | null;
  resultado_contacto?: string | null;
  detalle_contacto?: string | null;
  inmueble_definido?: boolean | null;
  area_contactada?: string | null;
  observaciones?: string | null;
};

type RegistroContactoControles = {
  canal_contacto?: ControlBaseDTO[];
  resultado_contacto?: ControlBaseDTO[];
  detalle_contacto?: ControlBaseDTO[];
};

type Props = {
  visible: boolean;
  header?: string;
  value: RegistroContactoModalValues;
  controles: RegistroContactoControles;
  loading?: boolean;
  showNumeroFecha?: boolean;
  showCanal?: boolean;
  showAreaContactada?: boolean;
  areaContactadaOptions?: ControlBaseDTO[];
  showInmuebleDefinido?: boolean;
  resultadoFilter?: (option: ControlBaseDTO) => boolean;
  detalleFilter?: (option: ControlBaseDTO) => boolean;
  onHide: () => void;
  onChange: (value: RegistroContactoModalValues) => void;
  onSave: (value: RegistroContactoModalValues) => void;
};

const parseDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const toIso = (value: Date | null | undefined): string | null =>
  value ? value.toISOString() : null;

const fieldClassName = 'w-full border border-[#cfd8e3] rounded-md bg-white';
const calendarClassName = 'w-full [&_.p-inputtext]:!h-[42px] [&_.p-inputtext]:!border [&_.p-inputtext]:!border-[#cfd8e3] [&_.p-inputtext]:!rounded-l-md [&_.p-inputtext]:!pl-3 [&_.p-inputtext]:!pr-2 [&_.p-inputtext]:!text-[#1f2937] [&_.p-datepicker-trigger]:!h-[42px] [&_.p-datepicker-trigger]:!border [&_.p-datepicker-trigger]:!border-[#cfd8e3] [&_.p-datepicker-trigger]:!border-l-0 [&_.p-datepicker-trigger]:!bg-white [&_.p-datepicker-trigger]:!text-[#4b5563]';
const readonlyFieldClassName = 'w-full h-[42px] border border-[#cfd8e3] rounded-md bg-[#f8fafc] px-3 py-2 font-semibold text-[#1f2937]';

export default function RegistroContactoModal({
  visible,
  header = 'Agregar Contacto',
  value,
  controles,
  loading = false,
  showNumeroFecha = false,
  showCanal = false,
  showAreaContactada = false,
  areaContactadaOptions,
  showInmuebleDefinido = true,
  resultadoFilter,
  detalleFilter,
  onHide,
  onChange,
  onSave,
}: Props) {
  const resultadosContacto = (controles.resultado_contacto ?? []).filter((option) =>
    resultadoFilter ? resultadoFilter(option) : true,
  );
  const detallesContacto = (controles.detalle_contacto ?? []).filter((detalle) => {
    const matchesParent = !value.resultado_contacto || detalle.parent_code === value.resultado_contacto;
    const matchesFilter = detalleFilter ? detalleFilter(detalle) : true;
    return matchesParent && matchesFilter;
  });

  const updateValue = <K extends keyof RegistroContactoModalValues>(
    field: K,
    fieldValue: RegistroContactoModalValues[K],
  ) => {
    onChange({ ...value, [field]: fieldValue });
  };

  const handleResultadoChange = (resultado: string | null) => {
    onChange({
      ...value,
      resultado_contacto: resultado,
      detalle_contacto: null,
    });
  };

  const saveDisabled =
    (showCanal && !value.canal_contacto) ||
    (showNumeroFecha && !value.fecha_contacto) ||
    (showAreaContactada && !value.area_contactada) ||
    !value.resultado_contacto ||
    (showInmuebleDefinido && value.inmueble_definido == null) ||
    (detallesContacto.length > 0 && !value.detalle_contacto);

  return (
    <Dialog
      header={header}
      visible={visible}
      onHide={onHide}
      style={{ width: '520px' }}
      modal
    >
      <div className="flex flex-col gap-4 p-2">
        {showNumeroFecha && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">Nro. Contacto</label>
              <InputText
                value={String(value.nro_contacto ?? '')}
                readOnly
                className={readonlyFieldClassName}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-gray-500">Fecha Contacto</label>
              <Calendar
                value={parseDate(value.fecha_contacto)}
                onChange={(e) => updateValue('fecha_contacto', toIso(e.value as Date | null))}
                dateFormat="dd/mm/yy"
                showIcon
                className={calendarClassName}
                inputClassName="!h-[42px] !border !border-[#cfd8e3] !rounded-l-md !pl-3 !pr-2 !text-[#1f2937]"
              />
            </div>
          </div>
        )}

        {showCanal && (
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Canal de Contacto *</label>
            <Dropdown
              value={value.canal_contacto}
              options={controles.canal_contacto ?? []}
              optionLabel="description"
              optionValue="code"
              onChange={(e) => updateValue('canal_contacto', e.value)}
              placeholder="Seleccione"
              className={fieldClassName}
              filter={(controles.canal_contacto ?? []).length > 22}
            />
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Resultado</label>
          <Dropdown
            value={value.resultado_contacto}
            options={resultadosContacto}
            optionLabel="description"
            optionValue="code"
            placeholder="Seleccione"
            className={fieldClassName}
            onChange={(e) => handleResultadoChange(e.value)}
            showClear
            filter={resultadosContacto.length > 22}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Detalle</label>
          <Dropdown
            value={value.detalle_contacto}
            options={detallesContacto}
            optionLabel="description"
            optionValue="code"
            placeholder={
              value.resultado_contacto && detallesContacto.length === 0
                ? 'Sin detalles configurados'
                : 'Seleccione'
            }
            className={fieldClassName}
            disabled={!value.resultado_contacto}
            onChange={(e) => updateValue('detalle_contacto', e.value)}
            showClear
            filter={detallesContacto.length > 22}
          />
        </div>

        {showAreaContactada && (
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Area Contactada *</label>
            {areaContactadaOptions?.length ? (
              <Dropdown
                value={value.area_contactada}
                options={areaContactadaOptions}
                optionLabel="description"
                optionValue="code"
                onChange={(e) => updateValue('area_contactada', e.value)}
                placeholder="Seleccione"
                className={fieldClassName}
                showClear
                filter={(areaContactadaOptions ?? []).length > 22}
              />
            ) : (
              <InputText
                value={value.area_contactada ?? ''}
                onChange={(e) => updateValue('area_contactada', e.target.value)}
                className={fieldClassName}
              />
            )}
          </div>
        )}

        {showInmuebleDefinido && (
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-sm">Inmueble Definido *</label>
            <div className="inline-flex w-fit overflow-hidden rounded-md border border-[#cfd8e3] bg-white">
              <button
                type="button"
                className={`h-[38px] min-w-[64px] px-4 text-sm font-semibold transition ${
                  value.inmueble_definido === true
                    ? 'bg-[#2f7df6] text-white'
                    : 'bg-white text-[#374151] hover:bg-[#f4f6f9]'
                }`}
                onClick={() => updateValue('inmueble_definido', true)}
              >
                Si
              </button>
              <button
                type="button"
                className={`h-[38px] min-w-[64px] border-l border-[#cfd8e3] px-4 text-sm font-semibold transition ${
                  value.inmueble_definido === false
                    ? 'bg-[#2f7df6] text-white'
                    : 'bg-white text-[#374151] hover:bg-[#f4f6f9]'
                }`}
                onClick={() => updateValue('inmueble_definido', false)}
              >
                No
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="font-semibold text-sm">Observaciones</label>
          <InputTextarea
            value={value.observaciones ?? ''}
            rows={4}
            autoResize
            className={fieldClassName}
            onChange={(e) => updateValue('observaciones', e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button label="Cancelar" severity="secondary" outlined onClick={onHide} disabled={loading} />
          <Button
            label="Guardar"
            icon="pi pi-save"
            loading={loading}
            disabled={saveDisabled}
            onClick={() => onSave(value)}
          />
        </div>
      </div>
    </Dialog>
  );
}
