import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { InputSwitch } from "primereact/inputswitch";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import {
  buildInitialGestionAvaluos,
  normalizeGestionAvaluos,
  EMPTY_CONTROLES_GESTION_AVALUOS,
  CODIGO_CLASE_AVALUO_TIPO,
  type GestionAvaluos,
} from "../models/gestionAvaluos";
import { useGestionAvaluos } from "../hooks/useGestionAvaluos";
import { useControlesGestionAvaluos } from "../hooks/useControlesGestionAvaluos";
import { useGuardarGestionAvaluos } from "../hooks/useGuardarGestionAvaluos";

type Props = {
  idExpediente: number;
  readOnly?: boolean;
};

export type DatosGeneralesGestionAvaluosHandle = {
  guardar: () => Promise<boolean>;
};

const DatosGeneralesGestionAvaluosComponent = forwardRef<DatosGeneralesGestionAvaluosHandle, Props>(
  function DatosGeneralesGestionAvaluosComponent({ idExpediente, readOnly = false }, ref) {
    const toast = useRef<Toast>(null);
    const hasHydratedRef = useRef(false);

    const [form, setForm] = useState<GestionAvaluos>(buildInitialGestionAvaluos(idExpediente));
    const [isBusy, setIsBusy] = useState(false);

    const { data } = useGestionAvaluos(idExpediente);
    const { data: controlesData } = useControlesGestionAvaluos(idExpediente);
    const guardarMutation = useGuardarGestionAvaluos();

    const controles = controlesData?.status ? controlesData.detail : EMPTY_CONTROLES_GESTION_AVALUOS;
    const effectiveDisabled = readOnly || isBusy;
    const esAvaluoTipo =
      controles.clases_avaluo.find((c) => c.id === form.id_clase_avaluo)?.code ===
      CODIGO_CLASE_AVALUO_TIPO;

    const departamentoSeleccionado = controles.departamentos.find(
      (d) => d.id === form.id_departamento_inmueble,
    );
    const municipiosFiltrados = controles.municipios.filter(
      (m) => m.parent_code === departamentoSeleccionado?.code,
    );

    useEffect(() => {
      if (hasHydratedRef.current) return;

      if (data?.status && data.detail) {
        setForm(normalizeGestionAvaluos(data.detail, idExpediente));
        hasHydratedRef.current = true;
      } else if (data) {
        setForm(buildInitialGestionAvaluos(idExpediente));
        hasHydratedRef.current = true;
      }
    }, [data, idExpediente]);

    const updateField = <K extends keyof GestionAvaluos>(field: K, value: GestionAvaluos[K]) => {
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
            detail: "Datos Generales de Gestión Avalúos guardados correctamente",
            life: 3000,
          });
          setForm(normalizeGestionAvaluos(response.detail ?? form, idExpediente));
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
          <i className="pi pi-map-marker" /> Datos Generales - Gestión Avalúos
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Inmueble</label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_inmueble}
              options={controles.inmuebles}
              optionLabel="description"
              optionValue="id"
              disabled={effectiveDisabled}
              placeholder="Seleccione..."
              filter={controles.inmuebles.length > 22}
              onChange={(e) => updateField("id_inmueble", e.value ?? null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Departamento de Inmueble
            </label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_departamento_inmueble}
              options={controles.departamentos}
              optionLabel="description"
              optionValue="id"
              disabled={effectiveDisabled}
              placeholder="Seleccione..."
              filter={controles.departamentos.length > 22}
              showClear
              emptyMessage="Sin resultados"
              onChange={(e) => {
                updateField("id_departamento_inmueble", e.value ?? null);
                updateField("id_municipio_inmueble", null);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Ciudad de Inmueble
            </label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_municipio_inmueble}
              options={municipiosFiltrados}
              optionLabel="description"
              optionValue="id"
              disabled={effectiveDisabled || !form.id_departamento_inmueble}
              placeholder={form.id_departamento_inmueble ? "Seleccione..." : "Seleccione un departamento primero"}
              filter={municipiosFiltrados.length > 22}
              showClear
              emptyMessage="Sin resultados"
              onChange={(e) => updateField("id_municipio_inmueble", e.value ?? null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Dirección Inmueble
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.direccion_inmueble}
              disabled={effectiveDisabled}
              placeholder="Dirección..."
              onChange={(e) => updateField("direccion_inmueble", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Barrio</label>
            <InputText
              className="w-full form-input-presto"
              value={form.barrio}
              disabled={effectiveDisabled}
              placeholder="Barrio..."
              onChange={(e) => updateField("barrio", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Tipo de Predio
            </label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_tipo_predio}
              options={controles.tipos_predio}
              optionLabel="description"
              optionValue="id"
              disabled={effectiveDisabled}
              placeholder="Seleccione..."
              filter={controles.tipos_predio.length > 22}
              onChange={(e) => updateField("id_tipo_predio", e.value ?? null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Subproducto</label>
            <InputText
              className="w-full form-input-presto"
              value={form.subproducto}
              disabled
              placeholder="Heredado de Información General"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Firma Valuadora
            </label>
            <InputText
              className="w-full form-input-presto"
              value={form.firma_valuadora}
              disabled
              placeholder="Heredado del Asignador de Firmas"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Clase de Avalúo
            </label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_clase_avaluo}
              options={controles.clases_avaluo}
              optionLabel="description"
              optionValue="id"
              disabled={effectiveDisabled}
              placeholder="Seleccione..."
              filter={controles.clases_avaluo.length > 22}
              onChange={(e) => updateField("id_clase_avaluo", e.value ?? null)}
            />
          </div>

          {esAvaluoTipo && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Avalúo Tipo
              </label>
              <InputSwitch
                checked={Boolean(form.avaluo_tipo)}
                disabled={effectiveDisabled}
                onChange={(e) => updateField("avaluo_tipo", Boolean(e.value))}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-slate-200 py-2">
            <label className="text-sm">Hipoteca con BBVA</label>
            <InputSwitch
              checked={form.hipoteca_bbva}
              disabled={effectiveDisabled}
              onChange={(e) => updateField("hipoteca_bbva", Boolean(e.value))}
            />
          </div>

          <div className="flex items-center justify-between border-b border-slate-200 py-2">
            <label className="text-sm">Cobertura de Gobierno</label>
            <InputSwitch
              checked={form.cobertura_gobierno}
              disabled={effectiveDisabled}
              onChange={(e) => updateField("cobertura_gobierno", Boolean(e.value))}
            />
          </div>

          <div className="flex items-center justify-between border-b border-slate-200 py-2">
            <label className="text-sm">¿Requiere Visita?</label>
            <InputSwitch
              checked={form.requiere_visita}
              disabled={effectiveDisabled}
              onChange={(e) => updateField("requiere_visita", Boolean(e.value))}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Observaciones Generales
          </label>
          <InputTextarea
            className="w-full form-textarea-presto"
            rows={4}
            value={form.observaciones_generales}
            disabled={effectiveDisabled}
            placeholder="Observaciones generales..."
            onChange={(e) => updateField("observaciones_generales", e.target.value)}
          />
        </div>
      </div>
    );
  },
);

export default DatosGeneralesGestionAvaluosComponent;
