import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";

import type { GenerarCartaCompromiso } from "../models/carta_compromiso";
import type { ControlBaseDTO } from "@/shared/models/ControlBaseDTO";

type Props = {
  form: GenerarCartaCompromiso;
  controles: {
    entidad_bancaria: ControlBaseDTO[];
  };
  loading?: boolean;
  onChange: <K extends keyof GenerarCartaCompromiso>(
    field: K,
    value: GenerarCartaCompromiso[K]
  ) => void;
  onGenerar: () => void;
};

export default function CartaCompromisoForm({
  form,
  controles,
  loading = false,
  onChange,
  onGenerar,
}: Props) {
  return (
    <Card className="w-full shadow-md">

      <div className="flex items-center gap-3 mb-5">
        <i className="pi pi-file-edit text-blue-900 text-2xl" />

        <div className="flex flex-col gap-1">
          <p className="font-semibold text-blue-900 text-base m-0">
            Generar Carta de Compromiso
          </p>

          <p className="text-sm text-gray-500 m-0">
            Complete la información requerida para generar la carta de compromiso.
          </p>
        </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Email Constructora
            <span className="text-red-500"> *</span>
          </label>

          <InputText
            value={form.email_constructora}
            onChange={(e) =>
              onChange(
                "email_constructora",
                e.target.value
              )
            }
            placeholder="correo@constructora.com"
          />
        </div>


        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Entidad
            <span className="text-red-500"> *</span>
          </label>

          <Dropdown
            value={form.entidad}
            options={controles?.entidad_bancaria ?? []}
            optionLabel="description"
            optionValue="code"
            placeholder="Seleccione una entidad"
            filter
            showClear
            onChange={(e) =>
              onChange(
                "entidad",
                e.value
              )
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Inmueble
            <span className="text-red-500"> *</span>
          </label>

          <InputText
            value={form.inmueble}
            onChange={(e) => onChange("inmueble", e.target.value)}
            placeholder="Inmueble"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Dirección Inmueble
            <span className="text-red-500"> *</span>
          </label>

          <InputText
            value={form.direccion_inmueble}
            onChange={(e) => onChange("direccion_inmueble", e.target.value)}
            placeholder="Dirección del inmueble"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Conjunto / Proyecto
            <span className="text-red-500"> *</span>
          </label>

          <InputText
            value={form.conjunto_proyecto}
            onChange={(e) => onChange("conjunto_proyecto", e.target.value)}
            placeholder="Conjunto o proyecto"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Ciudad
            <span className="text-red-500"> *</span>
          </label>

          <InputText
            value={form.ciudad}
            onChange={(e) => onChange("ciudad", e.target.value)}
            placeholder="Ciudad"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Matrícula Inmobiliaria
            <span className="text-red-500"> *</span>
          </label>

          <InputText
            value={form.matricula_inmobiliaria}
            onChange={(e) => onChange("matricula_inmobiliaria", e.target.value)}
            placeholder="Matrícula inmobiliaria"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Banco Destinatario
            <span className="text-red-500"> *</span>
          </label>

          <InputText
            value={form.banco_destinatario}
            onChange={(e) => onChange("banco_destinatario", e.target.value)}
            placeholder="Banco destinatario"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-medium text-sm">
            Constructora
            <span className="text-red-500"> *</span>
          </label>

          <InputText
            value={form.constructora}
            onChange={(e) => onChange("constructora", e.target.value)}
            placeholder="Constructora"
          />
        </div>

      </div>


      <div className="flex justify-end mt-5">

        <Button
          label="Generar Carta de Compromiso"
          icon="pi pi-file-pdf"
          loading={loading}
          onClick={onGenerar}
        />

      </div>

    </Card>
  );
}