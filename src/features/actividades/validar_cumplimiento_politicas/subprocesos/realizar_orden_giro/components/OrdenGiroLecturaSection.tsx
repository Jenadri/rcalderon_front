
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import type { DatosOrdenGiroLectura } from "../models/realizar_orden_giro";

interface OrdenGiroLecturaSectionProps {
  data: DatosOrdenGiroLectura;
}

const formatValue = (value: string | number | boolean | null | undefined) => {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "boolean") {
    return value ? "Si" : "No";
  }

  return String(value);
};

function ReadonlyField({
  label,
  value,
}: {
  label: string;
  value: string | number | boolean | null | undefined;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="font-semibold text-sm">{label}</label>
      <InputText
        value={formatValue(value)}
        disabled
        className="w-full form-input-presto"
      />
    </div>
  );
}

export default function OrdenGiroLecturaSection({
  data,
}: OrdenGiroLecturaSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <ReadonlyField label="Mes" value={data.mesOkCaus} />
      <ReadonlyField label="Dia" value={data.diaOkCaus} />
      <ReadonlyField
        label="Tiempo / Status"
        value={data.tiempoStatusOkCaus}
      />
      <ReadonlyField
        label="Fecha Solicitud Giro"
        value={data.fechaSolicitudGiro}
      />
      <ReadonlyField label="Instruccion" value={data.instruccion} />
      <ReadonlyField label="Forma y Valor Pago 1" value={data.formaValorPago1} />
      <ReadonlyField label="Forma y Valor Pago 2" value={data.formaValorPago2} />
      <ReadonlyField
        label="Fecha Hora Indicador Giro"
        value={data.fechaHoraIndicadorGiro}
      />
      <ReadonlyField label="Revisado Por" value={data.revisadoPor} />
      <ReadonlyField label="VR COLOCACION" value={data.vrColocacion} />
      <ReadonlyField label="4x1000" value={data.cuatroPorMil} />
      <ReadonlyField label="ROP" value={data.rop} />
      <ReadonlyField
        label="Es Una Recausacion"
        value={data.esUnaRecausacion}
      />

      <div className="flex flex-col gap-1 md:col-span-2">
        <label className="font-semibold text-sm">Observaciones</label>
        <InputTextarea
          value={formatValue(data.observaciones)}
          disabled
          rows={4}
          autoResize
          className="w-full form-textarea-presto"
        />
      </div>
    </div>
  );
}


