import { InputText } from 'primereact/inputtext';

import type { RadicacionDatosComercial } from '../models/radicacion';

interface DatosComercialSectionProps {
  value: RadicacionDatosComercial;
  disabled: boolean;
  onChange: <K extends keyof RadicacionDatosComercial>(
    field: K,
    value: RadicacionDatosComercial[K],
  ) => void;
}

export default function DatosComercialSection({
  value,
  disabled,
  onChange,
}: DatosComercialSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Correo Declarativo Cliente</label>
        <InputText
          value={value.correo_declarativo_cliente ?? ''}
          onChange={(e) => onChange('correo_declarativo_cliente', e.target.value)}
          type="email"
          className="w-full"
          disabled={disabled}
          placeholder="correo@ejemplo.com"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500">Número Teléfono Declarativo</label>
        <InputText
          value={value.numero_telefono_declarativo ?? ''}
          onChange={(e) => onChange('numero_telefono_declarativo', e.target.value)}
          className="w-full"
          disabled={disabled}
          placeholder="300 000 0000"
        />
      </div>
    </div>
  );
}
