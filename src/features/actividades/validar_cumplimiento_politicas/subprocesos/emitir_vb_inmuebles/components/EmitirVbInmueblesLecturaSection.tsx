
import { InputText } from "primereact/inputtext";
import type { EmitirVbInmueblesDatosHeredados } from "../models/emitir_vb_inmuebles";

interface EmitirVbInmueblesLecturaSectionProps {
  data: EmitirVbInmueblesDatosHeredados;
}

const displayValue = (value: string | null) => value ?? "";

export default function EmitirVbInmueblesLecturaSection({
  data,
}: EmitirVbInmueblesLecturaSectionProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Nombre Titular</label>
        <InputText
          value={displayValue(data.nombre_titular)}
          disabled
          className="w-full form-input-presto"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Cedula Titular</label>
        <InputText
          value={displayValue(data.cedula_titular)}
          disabled
          className="w-full form-input-presto"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="font-semibold text-sm">Scoring Actual</label>
        <InputText
          value={displayValue(data.scoring_actual)}
          disabled
          className="w-full form-input-presto"
        />
      </div>

      {data.mostrar_datos_vendedor && (
        <>
          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Nombre Vendedor</label>
            <InputText
              value={displayValue(data.nombre_vendedor)}
              disabled
              className="w-full form-input-presto"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Cedula Vendedor</label>
            <InputText
              value={displayValue(data.cedula_vendedor)}
              disabled
              className="w-full form-input-presto"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-semibold text-sm">Scoring a Cancelar</label>
            <InputText
              value={displayValue(data.scoring_a_cancelar)}
              disabled
              className="w-full form-input-presto"
            />
          </div>
        </>
      )}
    </div>
  );
}


