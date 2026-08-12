import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import {
  buildInitialDatosGeneralesCobertura,
  normalizeDatosGeneralesCobertura,
  EMPTY_CONTROLES_GESTION_COBERTURA,
  TIPO_SUBSIDIO_REDUCE_TU_CUOTA,
  type CatalogoOpcionCobertura,
  type DatosGeneralesCobertura,
} from "../models/gestionCobertura";
import { useDatosGeneralesGestionCobertura } from "../hooks/useDatosGeneralesGestionCobertura";
import { useControlesGestionCobertura } from "../hooks/useControlesGestionCobertura";
import { useGuardarDatosGeneralesGestionCobertura } from "../hooks/useGuardarDatosGeneralesGestionCobertura";

type Props = {
  idExpediente: number;
  readOnly?: boolean;
  onTipoSubsidioChange?: (tipoSubsidio: string | null, opciones: CatalogoOpcionCobertura[]) => void;
};

export type DatosGeneralesGestionCoberturaHandle = {
  guardar: () => Promise<boolean>;
};

const DatosGeneralesGestionCoberturaComponent = forwardRef<
  DatosGeneralesGestionCoberturaHandle,
  Props
>(function DatosGeneralesGestionCoberturaComponent(
  { idExpediente, readOnly = false, onTipoSubsidioChange },
  ref,
) {
  const toast = useRef<Toast>(null);
  const hasHydratedRef = useRef(false);

  const [form, setForm] = useState<DatosGeneralesCobertura>(
    buildInitialDatosGeneralesCobertura(idExpediente),
  );
  const [isBusy, setIsBusy] = useState(false);

  const { data } = useDatosGeneralesGestionCobertura(idExpediente);
  const { data: controlesData } = useControlesGestionCobertura(idExpediente);
  const guardarMutation = useGuardarDatosGeneralesGestionCobertura();

  const controles = controlesData?.status ? controlesData.detail : EMPTY_CONTROLES_GESTION_COBERTURA;
  const esReduceTuCuota = form.tipo_subsidio === TIPO_SUBSIDIO_REDUCE_TU_CUOTA;
  const effectiveDisabled = readOnly || isBusy;

  useEffect(() => {
    if (hasHydratedRef.current) return;

    if (data?.status && data.detail) {
      setForm(normalizeDatosGeneralesCobertura(data.detail, idExpediente));
      hasHydratedRef.current = true;
    } else if (data) {
      setForm(buildInitialDatosGeneralesCobertura(idExpediente));
      hasHydratedRef.current = true;
    }
  }, [data, idExpediente]);

  useEffect(() => {
    onTipoSubsidioChange?.(form.tipo_subsidio, controles.tipos_subsidio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.tipo_subsidio, controles.tipos_subsidio]);

  const updateField = <K extends keyof DatosGeneralesCobertura>(
    field: K,
    value: DatosGeneralesCobertura[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const guardar = async (): Promise<boolean> => {
    if (!idExpediente || idExpediente <= 0) {
      toast.current?.show({
        severity: "warn",
        summary: "Atención",
        detail: "El expediente es obligatorio.",
        life: 4000,
      });
      return false;
    }

    try {
      setIsBusy(true);
      const response = await guardarMutation.mutateAsync({ ...form, id_expediente: idExpediente });

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Datos Generales de Gestión Cobertura guardados correctamente",
          life: 3000,
        });
        setForm(normalizeDatosGeneralesCobertura(response.detail ?? form, idExpediente));
        return true;
      }

      toast.current?.show({
        severity: "warn",
        summary: "Atención",
        detail: response.message || "No se pudo guardar la información.",
        life: 4000,
      });
      return false;
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 4000,
      });
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  useImperativeHandle(ref, () => ({ guardar }));

  return (
    <div className="flex flex-col gap-4 py-2">
      <Toast ref={toast} />

      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-700">
        <i className="pi pi-map-marker" /> Datos Generales - Gestión Cobertura
      </h3>

      <div className="flex flex-col gap-1 md:w-1/3">
        <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Tipo de Subsidio
        </label>
        <Dropdown
          className="w-full form-dropdown-presto"
          value={form.tipo_subsidio}
          options={controles.tipos_subsidio}
          optionLabel="description"
          optionValue="code"
          disabled={effectiveDisabled}
          placeholder="Seleccione..."
          filter={controles.tipos_subsidio.length > 22}
          onChange={(e) => updateField("tipo_subsidio", e.value ?? null)}
        />
      </div>

      {esReduceTuCuota && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Vendedor/Constructor
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.vendedor_constructor}
              disabled={effectiveDisabled}
              placeholder="Vendedor/Constructor..."
              onChange={(e) => updateField("vendedor_constructor", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Nombre del Proyecto
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.nombre_proyecto}
              disabled={effectiveDisabled}
              placeholder="Nombre del proyecto..."
              onChange={(e) => updateField("nombre_proyecto", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Tipo Avalúo
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.tipo_avaluo}
              disabled={effectiveDisabled}
              placeholder="Tipo de avalúo..."
              onChange={(e) => updateField("tipo_avaluo", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Fecha Avalúo
            </label>
            <Calendar
              className="w-full"
              inputClassName="form-input-presto w-full"
              value={form.fecha_avaluo ? new Date(form.fecha_avaluo) : null}
              disabled={effectiveDisabled}
              dateFormat="dd/mm/yy"
              showIcon
              onChange={(e) =>
                updateField(
                  "fecha_avaluo",
                  (e.value as Date | null)?.toISOString().slice(0, 10) ?? null,
                )
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Valor Vivienda
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.valor_vivienda}
              disabled={effectiveDisabled}
              placeholder="Valor de la vivienda..."
              onChange={(e) => updateField("valor_vivienda", e.target.value)}
            />
          </div>
        </div>
      )}

      <h4 className="text-xs font-bold uppercase tracking-wide text-gray-500 mt-2">
        Datos Generales (Aplican para Cualquier Subsidio)
      </h4>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Código Hogar
          </label>
          <InputText
            className="w-full form-input-presto"
            value={form.codigo_hogar}
            disabled={effectiveDisabled}
            placeholder="Código hogar..."
            onChange={(e) => updateField("codigo_hogar", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Valor Subsidio
          </label>
          <InputText
            className="w-full form-input-presto"
            value={form.valor_subsidio}
            disabled={effectiveDisabled}
            placeholder="Valor del subsidio..."
            onChange={(e) => updateField("valor_subsidio", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Programa
          </label>
          <InputText
            className="w-full form-input-presto"
            value={form.programa}
            disabled={effectiveDisabled}
            placeholder="Programa..."
            onChange={(e) => updateField("programa", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Pertenencia Étnica
          </label>
          <InputText
            className="w-full form-input-presto"
            value={form.pertenencia_etnica}
            disabled={effectiveDisabled}
            placeholder="Pertenencia étnica..."
            onChange={(e) => updateField("pertenencia_etnica", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
});

export default DatosGeneralesGestionCoberturaComponent;
