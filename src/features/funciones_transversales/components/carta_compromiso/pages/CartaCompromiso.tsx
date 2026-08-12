import { useRef, useState } from "react";
import { Toast } from "primereact/toast";

import CartaCompromisoForm from "../components/CartaCompromisoForm";
import CartaCompromisoHistorico from "../components/CartaCompromisoHistorico";

import type {
  GenerarCartaCompromiso,
} from "../models/carta_compromiso";

import { useCartaCompromisoHistorico } from "../hooks/useCartaCompromisoHistorico";
import { useControlesCartaCompromiso } from "../hooks/useControlesCartaCompromiso";
import { useGenerarCartaCompromiso } from "../hooks/useGenerarCartaCompromiso";
import { useDescargarCartaCompromiso } from "../hooks/useDescargarCartaCompromiso";

type Props = {
  id_expediente: number;
};

function downloadBlob(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  document.body.appendChild(anchor);
  anchor.style.display = 'none';
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();

  window.URL.revokeObjectURL(url);
  anchor.remove();
}

const buildInitialForm = (): GenerarCartaCompromiso => ({
  email_constructora: "",
  entidad: "",
  inmueble: "",
  direccion_inmueble: "",
  conjunto_proyecto: "",
  ciudad: "",
  matricula_inmobiliaria: "",
  banco_destinatario: "",
  constructora: "",
});

export default function CartaCompromisoPage({
  id_expediente,
}: Props) {

  const toast = useRef<Toast>(null);

  // FORMULARIO
  const [form, setForm] =
    useState<GenerarCartaCompromiso>(
      buildInitialForm()
    );

  // QUERIES
  const {
    data: cartaData,
    refetch: refetchCartas,
  } = useCartaCompromisoHistorico(id_expediente);

  const {
    data: controlesData,
  } = useControlesCartaCompromiso(id_expediente);

  // MUTATIONS
  const generarMutation = useGenerarCartaCompromiso();
  const descargarMutation = useDescargarCartaCompromiso();

  const controles = controlesData?.detail ?? {
      entidad_bancaria: []
    };


  const registros = cartaData?.detail ?? [];

  // UPDATE FORM
  const updateField = <
    K extends keyof GenerarCartaCompromiso
  >(
    field: K,
    value: GenerarCartaCompromiso[K]
  ) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };



  // VALIDACION (CA08): todos los campos del formulario son obligatorios.
  const CAMPOS_OBLIGATORIOS: (keyof GenerarCartaCompromiso)[] = [
    "email_constructora",
    "entidad",
    "inmueble",
    "direccion_inmueble",
    "conjunto_proyecto",
    "ciudad",
    "matricula_inmobiliaria",
    "banco_destinatario",
    "constructora",
  ];

  const validateForm = () => {
    const faltaAlguno = CAMPOS_OBLIGATORIOS.some(
      (campo) => !form[campo] || !form[campo].trim()
    );

    return faltaAlguno
      ? "Campos obligatorios faltantes, por favor revisa los datos."
      : "";
  };



  // GENERAR CARTA
  const handleGenerar = async () => {

    const error = validateForm();

    if (error) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: error,
        life: 3000,
      });
      return;
    }

    try {
      const response =
        await generarMutation.mutateAsync({
          id_expediente,
          data: form,
        });
      if (response.status) {
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Carta de compromiso generada correctamente.",
          life: 3000,
        });
        setForm(buildInitialForm());
        await refetchCartas();
      }
      else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail:
            response.message ??
            "No fue posible generar la carta.",
          life: 3000,
        });
      }
    }
    catch(error:any) {
      toast.current?.show({
        severity:"error",
        summary:"Error",
        detail:
          error?.response?.data?.message ??
          "Ocurrió un error generando la carta.",
        life:3000
      });
    }
  };



  // DESCARGAR PDF
  const handleDescargar = async (
    id_carta_compromiso: number,
    nombre_archivo?: string
  ) => {
    try {
      const blob =
        await descargarMutation.mutateAsync({
          id_expediente,
          id_carta_compromiso,
        });

      downloadBlob(
        blob,
        nombre_archivo ?? `CartaCompromiso_${id_carta_compromiso}.pdf`
      );

    } catch (error) {

      console.error(
        "Error al descargar carta de compromiso:",
        error
      );

      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "No fue posible descargar el PDF.",
        life: 3000,
      });
    }
  };

  return (
    <>
      <Toast ref={toast}/>
      <div className="flex flex-col gap-4">
        <CartaCompromisoForm
          form={form}
          controles={controles}
          loading={generarMutation.isPending}
          onChange={updateField}
          onGenerar={handleGenerar}
        />
        <CartaCompromisoHistorico
          registros={registros}
          loading={descargarMutation.isPending}
          onDescargar={handleDescargar}
        />
      </div>
    </>
  );
}