import { useRef, useState } from "react";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import {
  filterNumeroIdentificacion,
  isPasaporte,
  isValidEmail,
  onlyDigits,
  onlyRazonSocial,
} from "@/features/actividades/radicacion/utils/inputFilters";
import {
  EMPTY_CONTROLES_GESTION_LEASING,
  EMPTY_PROVEEDOR_LEASING,
  MAX_PROVEEDORES_LEASING,
  type ProveedorLeasing,
} from "../models/proveedorLeasing";
import { useControlesGestionLeasing } from "../hooks/useControlesGestionLeasing";
import { useGuardarProveedorLeasing } from "../hooks/useGuardarProveedorLeasing";
import { useInactivarProveedorLeasing } from "../hooks/useInactivarProveedorLeasing";
import { useProveedoresLeasing } from "../hooks/useProveedoresLeasing";

type Props = {
  idExpediente: number;
  readOnly?: boolean;
};

/** Aísla este ConfirmDialog de los otros que conviven en el panel. */
const CONFIRM_GROUP = "proveedores-leasing-cumplimiento";

export default function ProveedoresLeasingSection({ idExpediente, readOnly = false }: Props) {
  const toast = useRef<Toast>(null);

  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState<ProveedorLeasing>(EMPTY_PROVEEDOR_LEASING);
  const [emailError, setEmailError] = useState(false);
  const [invalid, setInvalid] = useState<Set<string>>(new Set());
  const [isBusy, setIsBusy] = useState(false);

  const { data, refetch } = useProveedoresLeasing(idExpediente);
  const { data: controlesData } = useControlesGestionLeasing(idExpediente);
  const guardarMutation = useGuardarProveedorLeasing();
  const inactivarMutation = useInactivarProveedorLeasing();

  const proveedores = data?.detail ?? [];
  const controles = controlesData?.status
    ? controlesData.detail
    : EMPTY_CONTROLES_GESTION_LEASING;

  const esPasaporte = isPasaporte(form.tipo_identificacion, controles.tipo_documento_id);
  const alcanzoElTope = proveedores.length >= MAX_PROVEEDORES_LEASING;
  const esEdicion = Boolean(form.id);

  /*
   * IMPORTANTE: PrimeReact cachea el resultado del `body` de cada columna y solo lo vuelve a
   * evaluar cuando cambia el `value` de la grilla. Sin este key, al pulsar "Editar" el lápiz y
   * el tacho seguían deshabilitados y solo se activaban al agregar un proveedor (porque ahí sí
   * cambiaba el listado). El key fuerza el remontaje de la grilla al cambiar de modo.
   */
  const gridModeKey = readOnly ? "view" : "edit";

  // La tabla guarda el código del catálogo; la descripción se resuelve aquí para
  // no depender de que el backend la devuelva.
  const descripcionTipoDocumento = (codigo?: string | null) =>
    controles.tipo_documento_id.find((opcion) => opcion.code === codigo)?.description ?? "";

  const updateField = (field: keyof ProveedorLeasing, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setInvalid((prev) => {
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };

  const cerrarModal = () => {
    setForm(EMPTY_PROVEEDOR_LEASING);
    setEmailError(false);
    setInvalid(new Set());
    setVisible(false);
  };

  const abrirCreacion = () => {
    setForm(EMPTY_PROVEEDOR_LEASING);
    setEmailError(false);
    setInvalid(new Set());
    setVisible(true);
  };

  const abrirEdicion = (row: ProveedorLeasing) => {
    setForm({
      ...EMPTY_PROVEEDOR_LEASING,
      ...row,
      telefono: row.telefono ?? "",
      correo_electronico: row.correo_electronico ?? "",
    });
    setEmailError(false);
    setInvalid(new Set());
    setVisible(true);
  };

  const handleGuardar = async () => {
    const faltantes = new Set<string>();
    if (!form.nombre_completo.trim()) faltantes.add("nombre_completo");
    if (!form.numero_identificacion.trim()) faltantes.add("numero_identificacion");

    if (faltantes.size) {
      setInvalid(faltantes);
      toast.current?.show({
        severity: "warn",
        summary: "Datos obligatorios faltantes",
        detail: "Complete los campos resaltados.",
        life: 4000,
      });
      return;
    }

    // Duplicados por número de identificación. Al editar se excluye la propia fila.
    const yaExiste = proveedores.some(
      (proveedor) =>
        proveedor.id !== form.id &&
        proveedor.numero_identificacion?.trim() === form.numero_identificacion.trim(),
    );

    if (yaExiste) {
      setInvalid(new Set(["numero_identificacion"]));
      toast.current?.show({
        severity: "warn",
        summary: "Proveedor duplicado",
        detail: `Ya existe un proveedor con el número de identificación ${form.numero_identificacion.trim()}.`,
        life: 5000,
      });
      return;
    }

    if (!isValidEmail(form.correo_electronico)) {
      setEmailError(true);
      return;
    }

    try {
      setIsBusy(true);
      const response = await guardarMutation.mutateAsync({
        id_expediente: idExpediente,
        data: form,
      });

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: esEdicion
            ? "Proveedor actualizado correctamente."
            : "Proveedor registrado correctamente.",
          life: 3000,
        });
        await refetch();
        cerrarModal();
        return;
      }

      toast.current?.show({
        severity: "warn",
        summary: "Atención",
        detail: response.message || "No fue posible guardar el proveedor.",
        life: 4000,
      });
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const inactivar = async (row: ProveedorLeasing) => {
    if (!row.id) return;

    try {
      setIsBusy(true);
      const response = await inactivarMutation.mutateAsync({
        id_expediente: idExpediente,
        id: row.id,
      });

      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Proveedor eliminado del listado.",
          life: 3000,
        });
        await refetch();
        return;
      }

      toast.current?.show({
        severity: "warn",
        summary: "Atención",
        detail: response.message || "No fue posible eliminar el proveedor.",
        life: 4000,
      });
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 4000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const confirmarInactivacion = (row: ProveedorLeasing) => {
    confirmDialog({
      // El `group` es obligatorio aquí: en el panel de Gestión Leasing conviven otros
      // ConfirmDialog (Realizar Causación, Orden de Giro). Sin group, la llamada
      // imperativa puede resolverse contra otra instancia y no abrir nada.
      group: CONFIRM_GROUP,
      header: "Confirmar eliminación",
      message: `¿Está seguro de querer eliminar a ${row.nombre_completo}?`,
      icon: "pi pi-exclamation-triangle",
      // Sin `style` el diálogo toma el ancho del mensaje y queda de lado a lado.
      style: { width: "30rem", maxWidth: "92vw" },
      acceptLabel: "Eliminar",
      rejectLabel: "Cancelar",
      // `mr-3` / `ml-3` separan los botones: por defecto quedan pegados.
      rejectClassName: "p-button-text mr-3",
      acceptClassName: "p-button-danger ml-3",
      accept: () => inactivar(row),
    });
  };

  const accionesTemplate = (row: ProveedorLeasing) => (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        icon="pi pi-pencil"
        rounded
        text
        severity="warning"
        tooltip="Editar"
        tooltipOptions={{ position: "top" }}
        disabled={readOnly || isBusy}
        onClick={() => abrirEdicion(row)}
      />
      <Button
        type="button"
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        tooltip="Eliminar"
        tooltipOptions={{ position: "top" }}
        disabled={readOnly || isBusy}
        onClick={() => confirmarInactivacion(row)}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <Toast ref={toast} />
      <ConfirmDialog group={CONFIRM_GROUP} />

      <div className="flex items-center justify-between">
        <h4 className="border-b pb-1 font-bold tracking-wider text-blue-800">Proveedores</h4>

        {/*
          El botón se muestra siempre y solo se habilita cuando la actividad está en
          edición, para que el usuario vea que la acción existe antes de darle a "Editar".
        */}
        <div className="flex items-center gap-3">
          {alcanzoElTope && (
            <small className="text-amber-700">
              Máximo {MAX_PROVEEDORES_LEASING} proveedores por expediente.
            </small>
          )}
          <Button
            label="Adicionar Proveedor"
            icon="pi pi-user-plus"
            disabled={readOnly || alcanzoElTope || isBusy}
            onClick={abrirCreacion}
          />
        </div>
      </div>

      <DataTable
        key={`proveedores-leasing-grid-${gridModeKey}`}
        value={proveedores}
        emptyMessage="No existen proveedores registrados."
        paginator={proveedores.length > 5}
        rows={5}
      >
        <Column field="nombre_completo" header="Nombre Proveedor" />
        <Column
          header="Tipo Identificación"
          body={(row: ProveedorLeasing) => descripcionTipoDocumento(row.tipo_identificacion)}
        />
        <Column field="numero_identificacion" header="Número Identificación" />
        <Column field="telefono" header="Teléfono" />
        <Column field="correo_electronico" header="Correo Electrónico" />
        {/*
          La columna se declara SIEMPRE, nunca condicionada: PrimeReact arma las columnas a
          partir del render inicial del DataTable y una columna condicional no aparece. Los
          botones se deshabilitan con `readOnly` y el `key` se fuerza para que la grilla
          vuelva a pintar la celda al entrar o salir de edición.
        */}
        <Column
          key={`acciones-proveedor-${gridModeKey}`}
          header="Acciones"
          body={accionesTemplate}
          style={{ width: "8rem", textAlign: "center" }}
        />
      </DataTable>

      <Dialog
        header={esEdicion ? "Editar Proveedor" : "Adicionar Proveedor"}
        visible={visible}
        modal
        draggable={false}
        style={{ width: "450px" }}
        appendTo={document.body}
        onHide={cerrarModal}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              label="Cancelar"
              icon="pi pi-times"
              className="p-button-text"
              disabled={isBusy}
              onClick={cerrarModal}
            />
            <Button
              label="Guardar"
              icon="pi pi-check"
              severity="success"
              loading={isBusy}
              onClick={handleGuardar}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label>Nombre Proveedor *</label>
            <InputText
              value={form.nombre_completo}
              className={`form-input-presto${invalid.has("nombre_completo") ? " p-invalid" : ""}`}
              onChange={(e) => updateField("nombre_completo", onlyRazonSocial(e.target.value))}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-gray-500">Tipo Documento</label>
            <Dropdown
              value={form.tipo_identificacion}
              options={controles.tipo_documento_id}
              optionLabel="description"
              optionValue="code"
              filter={(controles.tipo_documento_id ?? []).length > 22}
              className="form-dropdown-presto"
              placeholder="Seleccionar..."
              onChange={(e) => {
                updateField("tipo_identificacion", e.value ?? "");
                updateField("numero_identificacion", "");
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label>Número Identificación *</label>
            <InputText
              value={form.numero_identificacion}
              className={`form-input-presto${
                invalid.has("numero_identificacion") ? " p-invalid" : ""
              }`}
              placeholder={
                esPasaporte ? "Ingrese N° de pasaporte" : "Ingrese N° de identificación"
              }
              onChange={(e) =>
                updateField(
                  "numero_identificacion",
                  filterNumeroIdentificacion(e.target.value, esPasaporte),
                )
              }
            />
          </div>

          <div className="flex flex-col gap-1">
            <label>Teléfono</label>
            <InputText
              value={form.telefono ?? ""}
              className="form-input-presto"
              onChange={(e) => updateField("telefono", onlyDigits(e.target.value, 10))}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label>Correo Electrónico</label>
            <InputText
              value={form.correo_electronico ?? ""}
              className={`form-input-presto${emailError ? " p-invalid" : ""}`}
              onChange={(e) => {
                updateField("correo_electronico", e.target.value);
                setEmailError(!isValidEmail(e.target.value));
              }}
            />
            {emailError && (
              <small className="text-red-500">
                Ingrese un correo electrónico válido (texto@texto.texto).
              </small>
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
}
