
import { Calendar } from 'primereact/calendar';
import { InputSwitch } from 'primereact/inputswitch';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { PROGRAMAR_VISITA_LABELS } from '../constants/programarVisitaConstants';
import type { ProgramarVisitaForm } from '../models/ProgramarVisita';

type ProgramarVisitaField = keyof ProgramarVisitaForm;

interface Props {
  form: ProgramarVisitaForm;
  isDisabled: boolean;
  errors?: Partial<Record<ProgramarVisitaField, string>>;
  onChange: <K extends ProgramarVisitaField>(
    field: K,
    value: ProgramarVisitaForm[K],
  ) => void;
}

const parseDate = (value: string | null): Date | null => {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const parseTime = (value: string | null): Date | null => {
  if (!value) return null;

  const [hours = '0', minutes = '0', seconds = '0'] = value.split(':');
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), Number(seconds), 0);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value: Date): string => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}T00:00:00`;
};

const formatTime = (value: Date): string => {
  const hours = String(value.getHours()).padStart(2, '0');
  const minutes = String(value.getMinutes()).padStart(2, '0');
  const seconds = String(value.getSeconds()).padStart(2, '0');

  return `${hours}:${minutes}:${seconds}`;
};

function FieldError({ message }: { message?: string }) {
  return message ? <small className="p-error">{message}</small> : null;
}

export default function ProgramarVisitaSection({
  form,
  isDisabled,
  errors = {},
  onChange,
}: Props) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="programar-visita-fecha" className="text-sm font-semibold">
            {PROGRAMAR_VISITA_LABELS.fecha_programada_visita}
          </label>
          <Calendar
            inputId="programar-visita-fecha"
            value={parseDate(form.fecha_programada_visita)}
            disabled={isDisabled}
            dateFormat="dd/mm/yy"
            placeholder="dd/mm/aaaa"
            showIcon
            className={`w-full ${errors.fecha_programada_visita ? 'p-invalid' : ''}`}
            inputClassName="form-input-presto w-full"
            onChange={(event) =>
              onChange(
                'fecha_programada_visita',
                event.value instanceof Date ? formatDate(event.value) : null,
              )
            }
          />
          <FieldError message={errors.fecha_programada_visita} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="programar-visita-contacto" className="text-sm font-semibold">
            {PROGRAMAR_VISITA_LABELS.nombre_contacto}
          </label>
          <InputText
            id="programar-visita-contacto"
            value={form.nombre_contacto ?? ''}
            disabled={isDisabled}
            maxLength={150}
            placeholder="Nombre del contacto..."
            className={`form-input-presto w-full ${errors.nombre_contacto ? 'p-invalid' : ''}`}
            onChange={(event) => onChange('nombre_contacto', event.target.value)}
          />
          <FieldError message={errors.nombre_contacto} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="programar-visita-hora" className="text-sm font-semibold">
            {PROGRAMAR_VISITA_LABELS.hora_visita}
          </label>
          <Calendar
            inputId="programar-visita-hora"
            value={parseTime(form.hora_visita)}
            disabled={isDisabled}
            timeOnly
            hourFormat="24"
            placeholder="HH:mm"
            className={`w-full ${errors.hora_visita ? 'p-invalid' : ''}`}
            inputClassName="form-input-presto w-full"
            onChange={(event) =>
              onChange(
                'hora_visita',
                event.value instanceof Date ? formatTime(event.value) : null,
              )
            }
          />
          <FieldError message={errors.hora_visita} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="programar-visita-telefono" className="text-sm font-semibold">
            {PROGRAMAR_VISITA_LABELS.telefono_contacto}
          </label>
          <InputText
            id="programar-visita-telefono"
            value={form.telefono_contacto ?? ''}
            disabled={isDisabled}
            maxLength={20}
            placeholder="Teléfono..."
            className={`form-input-presto w-full ${errors.telefono_contacto ? 'p-invalid' : ''}`}
            onChange={(event) => onChange('telefono_contacto', event.target.value)}
          />
          <FieldError message={errors.telefono_contacto} />
        </div>

        <div className="flex items-center justify-between gap-4 md:col-span-2">
          <label htmlFor="programar-visita-completada" className="text-sm font-semibold">
            {PROGRAMAR_VISITA_LABELS.visita_completada}
          </label>
          <InputSwitch
            inputId="programar-visita-completada"
            checked={form.visita_completada === true}
            disabled={isDisabled}
            onChange={(event) => onChange('visita_completada', event.value === true)}
          />
        </div>

        <div className="flex flex-col gap-1 md:col-span-2">
          <label htmlFor="programar-visita-observaciones" className="text-sm font-semibold">
            {PROGRAMAR_VISITA_LABELS.observaciones_agendamiento}
          </label>
          <InputTextarea
            id="programar-visita-observaciones"
            value={form.observaciones_agendamiento ?? ''}
            disabled={isDisabled}
            maxLength={500}
            rows={4}
            autoResize
            placeholder="Observaciones sobre el agendamiento de la visita..."
            className="form-textarea-presto w-full"
            onChange={(event) => onChange('observaciones_agendamiento', event.target.value)}
          />
        </div>
      </div>
    </div>
  );
}


