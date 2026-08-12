import { Calendar } from "primereact/calendar";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import type {
  DatosOrdenGiroLectura,
  RealizarOrdenGiroData,
} from "../models/realizar_orden_giro";

// Backend guarda estas columnas como "timestamp without time zone": Npgsql 8 rechaza
// escribir un DateTime en UTC (Kind=Utc) ahi, y toISOString() siempre devuelve UTC con
// sufijo "Z". Se construye la fecha/hora local manualmente para evitar el 500.
function toLocalIsoString(date: Date, withTime: boolean): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  const datePart = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

  if (!withTime) {
    return datePart;
  }

  return `${datePart}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

interface OrdenGiroLecturaSectionProps {
  data: DatosOrdenGiroLectura;
  form: RealizarOrdenGiroData;
  isDisabled: boolean;
  updateField: <K extends keyof RealizarOrdenGiroData>(
    field: K,
    value: RealizarOrdenGiroData[K],
  ) => void;
}

export default function OrdenGiroLecturaSection({
  data,
  form,
  isDisabled,
  updateField,
}: OrdenGiroLecturaSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Mes OkCaus</label>
        <InputText
          value={form.mesOkCaus ?? ""}
          onChange={(e) => updateField("mesOkCaus", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Dia OkCaus</label>
        <InputText
          value={form.diaOkCaus ?? ""}
          onChange={(e) => updateField("diaOkCaus", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Sem OkCaus</label>
        <InputText
          value={form.semOkCaus ?? ""}
          onChange={(e) => updateField("semOkCaus", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Tiempo OkCaus</label>
        <InputText
          value={form.tiempoOkCaus ?? ""}
          onChange={(e) => updateField("tiempoOkCaus", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Status OkCaus</label>
        <InputText
          value={form.statusOkCaus ?? ""}
          onChange={(e) => updateField("statusOkCaus", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Fecha Solicitud Giro</label>
        <Calendar
          className="w-full"
          inputClassName="form-input-presto w-full"
          value={form.fechaSolicitudGiro ? new Date(form.fechaSolicitudGiro) : null}
          dateFormat="dd/mm/yy"
          showIcon
          disabled={isDisabled}
          onChange={(e) => {
            const value = e.value as Date | null;
            updateField(
              "fechaSolicitudGiro",
              value ? toLocalIsoString(value, false) : null,
            );
          }}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Instruccion</label>
        <InputText
          value={form.instruccion ?? ""}
          onChange={(e) => updateField("instruccion", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Forma de Pago 1</label>
        <InputText
          value={form.formaPago1 ?? ""}
          onChange={(e) => updateField("formaPago1", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Valor Pago 1</label>
        <InputNumber
          value={form.valorPago1}
          onValueChange={(e) => updateField("valorPago1", e.value ?? null)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Forma de Pago 2</label>
        <InputText
          value={form.formaPago2 ?? ""}
          onChange={(e) => updateField("formaPago2", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Valor Pago 2</label>
        <InputNumber
          value={form.valorPago2}
          onValueChange={(e) => updateField("valorPago2", e.value ?? null)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Fecha Hora Indicador Giro</label>
        <Calendar
          className="w-full"
          inputClassName="form-input-presto w-full"
          value={form.fechaHoraIndicadorGiro ? new Date(form.fechaHoraIndicadorGiro) : null}
          dateFormat="dd/mm/yy"
          showTime
          hourFormat="24"
          showIcon
          disabled={isDisabled}
          onChange={(e) => {
            const value = e.value as Date | null;
            updateField(
              "fechaHoraIndicadorGiro",
              value ? toLocalIsoString(value, true) : null,
            );
          }}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">
          Fecha Hora Autorizacion Pago y/o Devolucion
        </label>
        <Calendar
          className="w-full"
          inputClassName="form-input-presto w-full"
          value={
            form.fechaHoraAutorizacionPagoDevolucion
              ? new Date(form.fechaHoraAutorizacionPagoDevolucion)
              : null
          }
          dateFormat="dd/mm/yy"
          showTime
          hourFormat="24"
          showIcon
          disabled={isDisabled}
          onChange={(e) => {
            const value = e.value as Date | null;
            updateField(
              "fechaHoraAutorizacionPagoDevolucion",
              value ? toLocalIsoString(value, true) : null,
            );
          }}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Revisado Por</label>
        <InputText
          value={form.revisadoPor ?? ""}
          onChange={(e) => updateField("revisadoPor", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Aprobada (Si/No)</label>
        <InputText
          value={form.aprobada ?? ""}
          onChange={(e) => updateField("aprobada", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">VR Colocacion</label>
        <InputNumber
          value={form.vrColocacion}
          onValueChange={(e) => updateField("vrColocacion", e.value ?? null)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">4x1000</label>
        <InputNumber
          value={form.cuatroPorMil}
          onValueChange={(e) => updateField("cuatroPorMil", e.value ?? null)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Estado Actual</label>
        <InputText
          value={form.estadoActual ?? ""}
          onChange={(e) => updateField("estadoActual", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">ROP</label>
        <InputNumber
          value={form.rop}
          onValueChange={(e) => updateField("rop", e.value ?? null)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">No. ROP</label>
        <InputText
          value={form.noRop ?? ""}
          onChange={(e) => updateField("noRop", e.target.value)}
          disabled={isDisabled}
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Fecha Pago ROP</label>
        <Calendar
          className="w-full"
          inputClassName="form-input-presto w-full"
          value={form.fechaPagoRop ? new Date(form.fechaPagoRop) : null}
          dateFormat="dd/mm/yy"
          showIcon
          disabled={isDisabled}
          onChange={(e) => {
            const value = e.value as Date | null;
            updateField(
              "fechaPagoRop",
              value ? toLocalIsoString(value, false) : null,
            );
          }}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Es Una Recausacion</label>
        <InputText
          value={data.esUnaRecausacion ?? ""}
          disabled
          autoComplete="off"
          inputClassName="form-input-presto w-full"
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-1 md:col-span-2">
        <label className="font-semibold text-sm">Observaciones</label>
        <InputTextarea
          value={form.observaciones ?? ""}
          onChange={(e) => updateField("observaciones", e.target.value)}
          rows={4}
          autoResize
          disabled={isDisabled}
          autoComplete="off"
          className="w-full form-textarea-presto"
        />
      </div>
    </div>
  );
}
