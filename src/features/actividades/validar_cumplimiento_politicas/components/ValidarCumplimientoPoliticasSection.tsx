import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Checkbox } from "primereact/checkbox";
import { RadioButton } from "primereact/radiobutton";
import { Toast } from "primereact/toast";
import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import {
  buildInitialFormulario,
  normalizeFormulario,
  validateRequiredFields,
  type AdicionarEscalamientoRequest,
  type ValidarCumplimientoPoliticasFormulario,
} from "../models/validarCumplimientoPoliticas";
import {
  useAdicionarEscalamientoCumplimiento,
  useAvanzarValidarCumplimientoPoliticas,
  useControlesValidarCumplimientoPoliticas,
  useGuardarValidarCumplimientoPoliticas,
  useValidarCumplimientoPoliticas,
} from "../hooks/useValidarCumplimientoPoliticas";
import AdicionarOReabrirEscalamientoModal from "./AdicionarOReabrirEscalamientoModal";
import AreasEscalamientoCumplimientoTabs from "./AreasEscalamientoCumplimientoTabs";

interface Props {
  idExpediente: number;
  hasExpiredOrExpiringDocuments: boolean;
}

type BooleanField =
  "continuar_escalamientos" | "tiene_inmueble_definido" | "escalar_a_comercial";

type TextFieldName =
  | "email_notaria"
  | "email_constructora"
  | "notaria"
  | "numero_notaria"
  | "ciudad_notaria";

type NumberFieldName =
  | "valor_venta"
  | "valor_avaluo"
  | "valor_credito"
  | "porcentaje_carta_aprobacion";

type FormFieldChange = <K extends keyof ValidarCumplimientoPoliticasFormulario>(
  field: K,
  value: ValidarCumplimientoPoliticasFormulario[K],
) => void;

const inputClass =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none";

interface BooleanQuestionProps {
  label: string;
  field: BooleanField;
  value: boolean | null;
  invalid: boolean;
  disabled: boolean;
  onChange: FormFieldChange;
}

function BooleanQuestion({
  label,
  field,
  value,
  invalid,
  disabled,
  onChange,
}: BooleanQuestionProps) {
  return (
    <div
      className={`rounded-md border p-4 ${invalid ? "border-red-500" : "border-gray-200"}`}
    >
      <p className="mb-3 font-semibold text-gray-800">{label} *</p>
      <div className="flex gap-6">
        {[true, false].map((option) => (
          <label key={String(option)} className="flex items-center gap-2">
            <RadioButton
              className="form-radio-presto"
              inputId={`${field}-${option}`}
              name={field}
              value={option}
              checked={value === option}
              disabled={disabled}
              onChange={() => onChange(field, option)}
            />
            {option ? "Sí" : "No"}
          </label>
        ))}
      </div>
    </div>
  );
}

interface TextFieldProps {
  field: TextFieldName;
  label: string;
  value: string;
  placeholder?: string;
  maxLength: number;
  invalid: boolean;
  disabled: boolean;
  onChange: FormFieldChange;
}

function TextField({
  field,
  label,
  value,
  placeholder,
  maxLength,
  invalid,
  disabled,
  onChange,
}: TextFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label} *
      <input
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        onChange={(event) => onChange(field, event.target.value)}
        className={`${inputClass} ${invalid ? "border-red-500" : ""}`}
      />
    </label>
  );
}

interface NumberFieldProps {
  field: NumberFieldName;
  label: string;
  value: number | null;
  invalid: boolean;
  disabled: boolean;
  onChange: FormFieldChange;
}

function NumberField({
  field,
  label,
  value,
  invalid,
  disabled,
  onChange,
}: NumberFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label} *
      <input
        type="number"
        min="0"
        step="0.01"
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) =>
          onChange(
            field,
            event.target.value === "" ? null : Number(event.target.value),
          )
        }
        className={`${inputClass} ${invalid ? "border-red-500" : ""}`}
      />
    </label>
  );
}

export default function ValidarCumplimientoPoliticasSection({
  idExpediente,
  hasExpiredOrExpiringDocuments,
}: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const [form, setForm] = useState(() => buildInitialFormulario(idExpediente));
  const [invalidFields, setInvalidFields] = useState<
    Set<keyof ValidarCumplimientoPoliticasFormulario>
  >(new Set());
  const [editable, setEditable] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { data, isLoading } = useValidarCumplimientoPoliticas(idExpediente);
  const { data: controlesData } =
    useControlesValidarCumplimientoPoliticas(idExpediente);
  const guardarMutation = useGuardarValidarCumplimientoPoliticas();
  const adicionarMutation = useAdicionarEscalamientoCumplimiento();
  const avanzarMutation = useAvanzarValidarCumplimientoPoliticas();
  const isBusy =
    guardarMutation.isPending ||
    adicionarMutation.isPending ||
    avanzarMutation.isPending;
  const escalamientos = data?.status ? (data.detail?.escalamientos ?? []) : [];
  const aplicabilidad = controlesData?.status
    ? (controlesData.detail?.areas ?? [])
    : [];
  const showRegularFields =
    form.continuar_escalamientos === false &&
    form.tiene_inmueble_definido === true &&
    form.escalar_a_comercial === false;

  useEffect(() => {
    const loaded = data?.status ? data.detail?.formulario : null;
    if (!loaded) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setForm(normalizeFormulario(loaded, idExpediente));
        setEditable(!loaded.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [data, idExpediente]);

  const updateField: FormFieldChange = (field, value): void => {
    setForm((current) => ({ ...current, [field]: value }));
    setInvalidFields((current) => {
      if (!current.has(field)) return current;
      const next = new Set(current);
      next.delete(field);
      return next;
    });
  };

  const handleGuardar = async (): Promise<void> => {
    const invalid = validateRequiredFields(form);
    setInvalidFields(invalid);
    if (invalid.size > 0) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "Debe diligenciar los campos requeridos.",
        life: 4000,
      });
      return;
    }

    try {
      const response = await guardarMutation.mutateAsync({ formulario: form });
      toast.current?.show({
        severity: response.status ? "success" : "warn",
        summary: response.status ? "Éxito" : "Atención",
        detail:
          response.message ||
          (response.status
            ? "Borrador guardado correctamente."
            : "No se pudo guardar."),
        life: 3500,
      });
      if (response.status) setEditable(false);
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 4000,
      });
    }
  };

  const handleAvanzar = async (): Promise<void> => {
    if (hasExpiredOrExpiringDocuments) {
      toast.current?.show({
        severity: "warn",
        summary: "Documentos por actualizar",
        detail: "Hay documentos vencidos o próximos a vencer en el Expediente Digital. Se deben actualizar los documentos antes de avanzar.",
        life: 5000,
      });
      return;
    }

    const invalid = validateRequiredFields(form);
    setInvalidFields(invalid);
    if (invalid.size > 0) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "Complete los datos obligatorios de la ruta seleccionada.",
        life: 4000,
      });
      return;
    }

    try {
      const response = await avanzarMutation.mutateAsync(idExpediente);
      if (!response.status) {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message,
          life: 4000,
        });
        return;
      }
      toast.current?.show({
        severity: "success",
        summary: "Éxito",
        detail: "Actividad avanzada correctamente.",
        life: 2000,
      });
      navigate("/home/bandeja");
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 4000,
      });
    }
  };

  const handleSubmitEscalamiento = async (
    payload: AdicionarEscalamientoRequest,
  ): Promise<string | null> => {
    try {
      const response = await adicionarMutation.mutateAsync({
        idExpediente,
        payload,
      });
      if (!response.status) {
        return response.message || "No se pudo adicionar el escalamiento.";
      }
      toast.current?.show({
        severity: "success",
        summary: "Éxito",
        detail: "Escalamiento adicionado o reabierto.",
        life: 3000,
      });
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  };

  return (
    <>
      <Toast ref={toast} />
      <Card className="mb-6 w-full shadow-md card-presto-form">
        {isLoading && (
          <p className="mb-4 text-sm text-blue-600">Cargando información...</p>
        )}
        <div className="flex flex-col gap-4">
          <BooleanQuestion
            label="¿Continuar escalamientos?"
            field="continuar_escalamientos"
            value={form.continuar_escalamientos}
            invalid={invalidFields.has("continuar_escalamientos")}
            disabled={isBusy || !editable}
            onChange={updateField}
          />

          {form.continuar_escalamientos === true && (
            <>
              <div className="flex justify-end">
                <Button
                  type="button"
                  label="Adicionar Escalamiento"
                  icon="pi pi-plus"
                  onClick={() => setModalOpen(true)}
                  disabled={isBusy || !editable}
                />
              </div>
              <AreasEscalamientoCumplimientoTabs
                areas={escalamientos}
                aplicabilidad={aplicabilidad}
                idExpediente={idExpediente}
              />
            </>
          )}

          {form.continuar_escalamientos === false && (
            <BooleanQuestion
              label="¿Tiene inmueble definido?"
              field="tiene_inmueble_definido"
              value={form.tiene_inmueble_definido}
              invalid={invalidFields.has("tiene_inmueble_definido")}
              disabled={isBusy || !editable}
              onChange={updateField}
            />
          )}

          {form.continuar_escalamientos === false &&
            form.tiene_inmueble_definido === true && (
              <BooleanQuestion
                label="¿Requiere escalar a Comercial?"
                field="escalar_a_comercial"
                value={form.escalar_a_comercial}
                invalid={invalidFields.has("escalar_a_comercial")}
                disabled={isBusy || !editable}
                onChange={updateField}
              />
            )}

          {showRegularFields && (
            <>
              <label
                className={`flex items-center gap-2 rounded-md border p-4 font-semibold ${
                  invalidFields.has("confirmar_areas_gestionadas")
                    ? "border-red-500"
                    : "border-gray-200"
                }`}
              >
                <Checkbox
                  className="form-checkbox-presto"
                  checked={form.confirmar_areas_gestionadas}
                  disabled={isBusy || !editable}
                  onChange={(event) =>
                    updateField(
                      "confirmar_areas_gestionadas",
                      Boolean(event.checked),
                    )
                  }
                />
                Confirmar que todas las áreas han sido gestionadas *
              </label>

              <div>
                <h3 className="mb-3 text-lg font-semibold">
                  Datos de Notaría y Constructora
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <TextField
                    field="email_notaria"
                    label="Email Notaría"
                    value={form.email_notaria}
                    placeholder="correo@notaria.com, otro@notaria.com"
                    maxLength={1000}
                    invalid={invalidFields.has("email_notaria")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                  <TextField
                    field="email_constructora"
                    label="Email Constructora"
                    value={form.email_constructora}
                    maxLength={254}
                    invalid={invalidFields.has("email_constructora")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                  <TextField
                    field="notaria"
                    label="Notaría"
                    value={form.notaria}
                    maxLength={200}
                    invalid={invalidFields.has("notaria")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                  <TextField
                    field="numero_notaria"
                    label="Número Notaría"
                    value={form.numero_notaria}
                    maxLength={50}
                    invalid={invalidFields.has("numero_notaria")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                  <TextField
                    field="ciudad_notaria"
                    label="Ciudad Notaría"
                    value={form.ciudad_notaria}
                    maxLength={100}
                    invalid={invalidFields.has("ciudad_notaria")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold">
                  Información Financiera
                </h3>
                <div className="mb-4 flex">
                  <Button
                    type="button"
                    label="Calcular Porcentaje de Financiación"
                    icon="pi pi-calculator"
                    disabled
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <NumberField
                    field="valor_venta"
                    label="Valor de Venta"
                    value={form.valor_venta}
                    invalid={invalidFields.has("valor_venta")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                  <NumberField
                    field="valor_avaluo"
                    label="Valor de Avalúo"
                    value={form.valor_avaluo}
                    invalid={invalidFields.has("valor_avaluo")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                  <NumberField
                    field="valor_credito"
                    label="Valor de Crédito"
                    value={form.valor_credito}
                    invalid={invalidFields.has("valor_credito")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                  <NumberField
                    field="porcentaje_carta_aprobacion"
                    label="Porcentaje de Carta de Aprobación"
                    value={form.porcentaje_carta_aprobacion}
                    invalid={invalidFields.has("porcentaje_carta_aprobacion")}
                    disabled={isBusy || !editable}
                    onChange={updateField}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mt-6">
          <FormActions
            isDisabled={!editable}
            canAdvance={Boolean(form.id) && !editable}
            isBusy={isBusy}
            saveIsPending={guardarMutation.isPending}
            avanzarIsPending={avanzarMutation.isPending}
            onEditar={() => setEditable(true)}
            onGuardar={handleGuardar}
            onAvanzar={handleAvanzar}
            onSalir={() => navigate("/home/bandeja")}
          />
        </div>
      </Card>

      <AdicionarOReabrirEscalamientoModal
        visible={modalOpen}
        areas={escalamientos}
        aplicabilidad={aplicabilidad}
        isSubmitting={adicionarMutation.isPending}
        onHide={() => setModalOpen(false)}
        onSubmit={handleSubmitEscalamiento}
      />
    </>
  );
}
