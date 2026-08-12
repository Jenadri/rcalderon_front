import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputSwitch } from "primereact/inputswitch";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import {
  buildInitialDatosGeneralesSeguros,
  normalizeDatosGeneralesSeguros,
  EMPTY_CONTROLES_GESTION_SEGUROS,
  CODIGO_VALIDACION_ELEVAR_UNIDAD_SEGUROS,
  type DatosGeneralesSeguros,
} from "../models/gestionSeguros";
import { useDatosGeneralesGestionSeguros } from "../hooks/useDatosGeneralesGestionSeguros";
import { useControlesGestionSeguros } from "../hooks/useControlesGestionSeguros";
import { useGuardarDatosGeneralesGestionSeguros } from "../hooks/useGuardarDatosGeneralesGestionSeguros";

type Props = {
  idExpediente: number;
  readOnly?: boolean;
  seguroEndoso?: boolean | null;
  onSeguroEndosoChange?: (value: boolean) => void;
  requiereExamenesMedicos?: boolean | null;
  onRequiereExamenesMedicosChange?: (value: boolean) => void;
};

export type DatosGeneralesGestionSegurosHandle = {
  guardar: () => Promise<boolean>;
};

const DatosGeneralesGestionSegurosComponent = forwardRef<DatosGeneralesGestionSegurosHandle, Props>(
  function DatosGeneralesGestionSegurosComponent(
    {
      idExpediente,
      readOnly = false,
      seguroEndoso,
      onSeguroEndosoChange,
      requiereExamenesMedicos,
      onRequiereExamenesMedicosChange,
    },
    ref,
  ) {
    const toast = useRef<Toast>(null);
    const hasHydratedRef = useRef(false);

    const [form, setForm] = useState<DatosGeneralesSeguros>(
      buildInitialDatosGeneralesSeguros(idExpediente),
    );
    const [isBusy, setIsBusy] = useState(false);

    const { data } = useDatosGeneralesGestionSeguros(idExpediente);
    const { data: controlesData } = useControlesGestionSeguros(idExpediente);
    const guardarMutation = useGuardarDatosGeneralesGestionSeguros();

    const controles = controlesData?.status ? controlesData.detail : EMPTY_CONTROLES_GESTION_SEGUROS;
    const effectiveDisabled = readOnly || isBusy;
    const esElevarUnidadSeguros =
      controles.validaciones.find((v) => v.id === form.id_validacion)?.code ===
      CODIGO_VALIDACION_ELEVAR_UNIDAD_SEGUROS;

    useEffect(() => {
      if (hasHydratedRef.current) return;

      if (data?.status && data.detail) {
        setForm(normalizeDatosGeneralesSeguros(data.detail, idExpediente));
        hasHydratedRef.current = true;
      } else if (data) {
        setForm(buildInitialDatosGeneralesSeguros(idExpediente));
        hasHydratedRef.current = true;
      }
    }, [data, idExpediente]);

    useEffect(() => {
      if (seguroEndoso === undefined || seguroEndoso === null) return;

      setForm((prev) => (prev.seguro_endoso === seguroEndoso ? prev : { ...prev, seguro_endoso: seguroEndoso }));
    }, [seguroEndoso]);

    useEffect(() => {
      if (requiereExamenesMedicos === undefined || requiereExamenesMedicos === null) return;

      setForm((prev) =>
        prev.requiere_examenes_medicos === requiereExamenesMedicos
          ? prev
          : { ...prev, requiere_examenes_medicos: requiereExamenesMedicos },
      );
    }, [requiereExamenesMedicos]);

    const updateField = <K extends keyof DatosGeneralesSeguros>(
      field: K,
      value: DatosGeneralesSeguros[K],
    ) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSeguroEndosoChange = (value: boolean) => {
      updateField("seguro_endoso", value);
      onSeguroEndosoChange?.(value);
    };

    const handleRequiereExamenesMedicosChange = (value: boolean) => {
      updateField("requiere_examenes_medicos", value);
      onRequiereExamenesMedicosChange?.(value);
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

      const codigoConceptoConsulta = controles.conceptos_consulta.find(
        (option) => option.id === form.id_concepto_consulta,
      )?.code;
      const esConceptoCumulo = (codigoConceptoConsulta ?? "").toUpperCase().includes("CUMULO");
      const valorCumulo = Number(form.cumulo);

      if (esConceptoCumulo && !(Number.isFinite(valorCumulo) && valorCumulo > 0)) {
        toast.current?.show({
          severity: "warn",
          summary: "Validación",
          detail: "Debe diligenciar el valor de Cúmulo, mayor a cero, cuando el Concepto Consulta corresponde a Cúmulo.",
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
            detail: "Datos Generales de Gestión Seguros guardados correctamente",
            life: 3000,
          });
          setForm(normalizeDatosGeneralesSeguros(response.detail ?? form, idExpediente));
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

        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-700">
            <i className="pi pi-map-marker" /> Datos Generales - Gestión Seguros
          </h3>
        </div>

        <div className="flex items-center justify-between border-b border-slate-200 py-2">
          <label className="text-sm">¿Seguro Endoso?</label>
          <InputSwitch
            checked={form.seguro_endoso}
            disabled={effectiveDisabled}
            onChange={(e) => handleSeguroEndosoChange(Boolean(e.value))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Sexo</label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_sexo}
              options={controles.sexos}
              optionLabel="description"
              optionValue="id"
              disabled={effectiveDisabled}
              placeholder="Seleccione..."
              filter={controles.sexos.length > 22}
              onChange={(e) => updateField("id_sexo", e.value ?? null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Tipo de Cliente
            </label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_tipo_cliente}
              options={controles.tipos_cliente}
              optionLabel="description"
              optionValue="id"
              disabled={effectiveDisabled}
              placeholder="Seleccione..."
              filter={controles.tipos_cliente.length > 22}
              onChange={(e) => updateField("id_tipo_cliente", e.value ?? null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Validación
            </label>
            <Dropdown
              className="w-full form-dropdown-presto"
              value={form.id_validacion}
              options={controles.validaciones}
              optionLabel="description"
              optionValue="id"
              disabled={effectiveDisabled}
              placeholder="Seleccione..."
              filter={controles.validaciones.length > 22}
              onChange={(e) => updateField("id_validacion", e.value ?? null)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Cúmulo</label>
            <InputText
              className="w-full form-input-presto"
              value={form.cumulo}
              disabled={effectiveDisabled}
              placeholder="Valor de cúmulo asegurado..."
              onChange={(e) => updateField("cumulo", e.target.value)}
            />
          </div>

          {esElevarUnidadSeguros && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Concepto Consulta
              </label>
              <Dropdown
                className="w-full form-dropdown-presto"
                value={form.id_concepto_consulta}
                options={controles.conceptos_consulta}
                optionLabel="description"
                optionValue="id"
                disabled={effectiveDisabled}
                placeholder="Seleccione..."
                filter={controles.conceptos_consulta.length > 22}
                onChange={(e) => updateField("id_concepto_consulta", e.value ?? null)}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-b border-slate-200 py-2">
          <label className="text-sm">¿Requiere Exámenes Médicos?</label>
          <InputSwitch
            checked={form.requiere_examenes_medicos}
            disabled={effectiveDisabled}
            onChange={(e) => handleRequiereExamenesMedicosChange(Boolean(e.value))}
          />
        </div>
      </div>
    );
  },
);

export default DatosGeneralesGestionSegurosComponent;
