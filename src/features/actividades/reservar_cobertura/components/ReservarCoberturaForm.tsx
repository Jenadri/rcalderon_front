import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import type { ControlesReservarCobertura } from '../models/catalogo';
import {
  CONCEPTO_RESERVAR_COBERTURA_FAVORABLE,
  type ReservarCobertura,
} from '../models/reservarCobertura';
import {
  TIPO_SUBSIDIO_MI_CASA_YA,
  TIPO_SUBSIDIO_REDUCE_TU_CUOTA,
} from '@/features/actividades/gestion_cobertura/models/gestionCobertura';

type Props = {
  form: ReservarCobertura;
  controles: ControlesReservarCobertura;
  isDisabled: boolean;
  invalidFields: Set<string>;
  updateField: <K extends keyof ReservarCobertura>(field: K, value: ReservarCobertura[K]) => void;
  tipoSubsidio: string | null;
};

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseDateTime(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default function ReservarCoberturaForm({
  form,
  controles,
  isDisabled,
  invalidFields,
  updateField,
  tipoSubsidio,
}: Props) {
  const inv = (field: string) => invalidFields.has(field);
  const esNoFavorable =
    (form.concepto ?? '').toLowerCase() !== CONCEPTO_RESERVAR_COBERTURA_FAVORABLE.toLowerCase();
  const esMiCasaYa = tipoSubsidio === TIPO_SUBSIDIO_MI_CASA_YA;
  const esReduceTuCuota = tipoSubsidio === TIPO_SUBSIDIO_REDUCE_TU_CUOTA;

  const conceptoOptions = controles.concepto.filter((option) => option.id !== 2059);

  const selectedTipificacion = controles.tipificacion.find(
    (option) => option.id === form.id_tipificacion,
  );
  const detalleDevolucionOptions = selectedTipificacion
    ? controles.detalle_devolucion.filter(
        (option) => !option.parent_code || option.parent_code === selectedTipificacion.code,
      )
    : controles.detalle_devolucion;

  return (
    <div className="flex flex-col gap-5">
      {(esMiCasaYa || esReduceTuCuota) && (
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
          {esMiCasaYa && (
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-sm">Código Hogar</label>
              <InputText
                value={form.codigo_hogar ?? ''}
                disabled={isDisabled}
                className="form-input-presto w-full"
                onChange={(e) => updateField('codigo_hogar', e.target.value)}
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Calificación SISBEN IV *</label>
            <InputText
              value={form.calificacion_sisben_iv ?? ''}
              disabled={isDisabled}
              className={`form-input-presto w-full${
                inv('calificacion_sisben_iv') ? ' p-invalid' : ''
              }`}
              onChange={(e) => updateField('calificacion_sisben_iv', e.target.value)}
            />
          </div>

          {esMiCasaYa && (
            <>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Condiciones Especiales</label>
                <InputText
                  value={form.condiciones_especiales ?? ''}
                  disabled={isDisabled}
                  className="form-input-presto w-full"
                  onChange={(e) => updateField('condiciones_especiales', e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Subsidios Complementarios</label>
                <InputText
                  value={form.subsidios_complementarios ?? ''}
                  disabled={isDisabled}
                  className="form-input-presto w-full"
                  onChange={(e) => updateField('subsidios_complementarios', e.target.value)}
                />
              </div>
            </>
          )}

          {esReduceTuCuota && (
            <>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Fecha de Nacimiento</label>
                <Calendar
                  value={parseDate(form.fecha_nacimiento)}
                  onChange={(e) =>
                    updateField(
                      'fecha_nacimiento',
                      (e.value as Date | null)?.toISOString().slice(0, 10) ?? null,
                    )
                  }
                  showIcon
                  dateFormat="dd/mm/yy"
                  disabled={isDisabled}
                  className="w-full"
                  inputClassName="form-input-presto w-full"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Sexo</label>
                <Dropdown
                  value={form.id_sexo}
                  options={controles.sexo}
                  optionLabel="description"
                  optionValue="id"
                  placeholder="Seleccione..."
                  disabled={isDisabled}
                  className="form-dropdown-presto w-full"
                  filter={controles.sexo.length > 22}
                  onChange={(e) => updateField('id_sexo', e.value ?? null)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">País</label>
                <InputText
                  value={form.pais ?? ''}
                  disabled={isDisabled}
                  className="form-input-presto w-full"
                  onChange={(e) => updateField('pais', e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Estado Civil</label>
                <InputText
                  value={form.estado_civil ?? ''}
                  disabled={isDisabled}
                  className="form-input-presto w-full"
                  onChange={(e) => updateField('estado_civil', e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-sm">Discapacidad</label>
                <InputText
                  value={form.discapacidad ?? ''}
                  disabled={isDisabled}
                  className="form-input-presto w-full"
                  onChange={(e) => updateField('discapacidad', e.target.value)}
                />
              </div>
            </>
          )}
        </div>
      )}

    <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Responsable *</label>
        <InputText
          value={form.responsable ?? ''}
          disabled={isDisabled}
          className={`form-input-presto w-full${inv('responsable') ? ' p-invalid' : ''}`}
          onChange={(e) => updateField('responsable', e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Comercial *</label>
        <InputText
          value={form.comercial ?? ''}
          disabled={isDisabled}
          className={`form-input-presto w-full${inv('comercial') ? ' p-invalid' : ''}`}
          onChange={(e) => updateField('comercial', e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Canal *</label>
        <InputText
          value={form.canal ?? ''}
          disabled
          className={`form-input-presto w-full${inv('canal') ? ' p-invalid' : ''}`}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Oficina *</label>
        <InputText
          value={form.oficina ?? ''}
          disabled
          className={`form-input-presto w-full${inv('oficina') ? ' p-invalid' : ''}`}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Fecha y Hora Recibido *</label>
        <Calendar
          value={parseDateTime(form.fecha_hora_recibido)}
          onChange={(e) =>
            updateField(
              'fecha_hora_recibido',
              (e.value as Date | null)?.toISOString() ?? null,
            )
          }
          showTime
          showIcon
          hourFormat="24"
          dateFormat="dd/mm/yy"
          disabled={isDisabled}
          className={`w-full${inv('fecha_hora_recibido') ? ' p-invalid' : ''}`}
          inputClassName={`form-input-presto w-full${
            inv('fecha_hora_recibido') ? ' p-invalid' : ''
          }`}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Respuesta Consulta *</label>
        <InputText
          value={form.respuesta_consulta ?? ''}
          disabled={isDisabled}
          className={`form-input-presto w-full${inv('respuesta_consulta') ? ' p-invalid' : ''}`}
          onChange={(e) => updateField('respuesta_consulta', e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Concepto *</label>
        <Dropdown
          value={form.concepto}
          options={conceptoOptions}
          optionLabel="description"
          optionValue="code"
          placeholder="Seleccione"
          disabled={isDisabled}
          className={`form-dropdown-presto w-full${inv('concepto') ? ' p-invalid' : ''}`}
          filter={conceptoOptions.length > 22}
          onChange={(e) => {
            const value = e.value ?? null;
            updateField('concepto', value);
            if ((value ?? '').toLowerCase() === CONCEPTO_RESERVAR_COBERTURA_FAVORABLE.toLowerCase()) {
              updateField('id_tipificacion', null);
              updateField('id_detalle_devolucion', null);
            }
          }}
        />
      </div>

      {esNoFavorable && (
        <>
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Tipificación *</label>
            <Dropdown
              value={form.id_tipificacion}
              options={controles.tipificacion}
              optionLabel="description"
              optionValue="id"
              placeholder="Seleccione"
              disabled={isDisabled}
              className={`form-dropdown-presto w-full${inv('id_tipificacion') ? ' p-invalid' : ''}`}
              filter={controles.tipificacion.length > 22}
              onChange={(e) => {
                updateField('id_tipificacion', e.value ?? null);
                updateField('id_detalle_devolucion', null);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Detalles Devolución *</label>
            <Dropdown
              value={form.id_detalle_devolucion}
              options={detalleDevolucionOptions}
              optionLabel="description"
              optionValue="id"
              placeholder="Seleccione..."
              disabled={isDisabled || !form.id_tipificacion}
              className={`form-dropdown-presto w-full${
                inv('id_detalle_devolucion') ? ' p-invalid' : ''
              }`}
              filter={detalleDevolucionOptions.length > 22}
              onChange={(e) => updateField('id_detalle_devolucion', e.value ?? null)}
            />
          </div>
        </>
      )}
      </div>
    </div>
  );
}
