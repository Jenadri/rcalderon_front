import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AxiosError } from "axios";
import { Accordion, AccordionTab } from "primereact/accordion";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Toast } from "primereact/toast";
import type { Toast as ToastRef } from "primereact/toast";
import EncabezadoActividad from "@/features/encabezado/pages/EncabezadoActividad";
import ComparativaCondicionesTable from "../components/ComparativaCondicionesTable";
import { MOCK_COMPARATIVA } from "../models/CambioCondicionesDTO";
import { useCambioCondicionesDetalle } from "../hooks/useCambioCondicionesDetalle";
import { useResolverCreditoNuevo } from "../hooks/useResolverCreditoNuevo";

type ModoDecision = "inicial" | "comparativa";

export default function DetalleCambioCondiciones() {
  const navigate = useNavigate();
  const { id_expediente: idExpedienteParam } = useParams();
  const idFolioNuevo = Number(idExpedienteParam ?? 0);
  const [modo, setModo] = useState<ModoDecision>("inicial");
  const [mostrarModalCreditoNuevo, setMostrarModalCreditoNuevo] = useState(false);
  const [mostrarModalDesistir, setMostrarModalDesistir] = useState(false);
  const toast = useRef<ToastRef>(null);

  const { data: detalleData } = useCambioCondicionesDetalle(idFolioNuevo);
  const caso = detalleData?.status ? detalleData.detail ?? undefined : undefined;

  const resolverCreditoNuevo = useResolverCreditoNuevo();

  const confirmarCreditoNuevo = async () => {
    try {
      const resultado = await resolverCreditoNuevo.mutateAsync(idFolioNuevo);
      setMostrarModalCreditoNuevo(false);
      toast.current?.show({
        severity: "success",
        summary: "Crédito Nuevo Independiente",
        detail: resultado.message ?? "El expediente se movió a la Bandeja de Asignadas.",
        life: 4000,
      });
      setTimeout(() => navigate("/home/cambio_condiciones"), 1500);
    } catch (error) {
      setMostrarModalCreditoNuevo(false);
      const mensaje =
        error instanceof AxiosError
          ? error.response?.data?.message ?? "Ocurrió un error al procesar la solicitud."
          : "Ocurrió un error al procesar la solicitud.";
      toast.current?.show({
        severity: "error",
        summary: "No se pudo procesar",
        detail: mensaje,
        life: 5000,
      });
    }
  };

  const confirmarDesistirMigrar = () => {
    setMostrarModalDesistir(false);
    toast.current?.show({
      severity: "success",
      summary: "Migración completada",
      detail: `El folio ${caso?.id_folio_activo} fue desistido y sus datos fueron migrados al folio ${caso?.id_folio_nuevo} (simulado).`,
      life: 4000,
    });
  };

  return (
    <div>
      <button
        type="button"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#1973b8] hover:text-[#0f5f9f]"
        onClick={() => navigate("/home/cambio_condiciones")}
      >
        <i className="pi pi-arrow-left text-xs" />
        Regresar a Bandeja Cambio Condiciones
      </button>

      <div className="mb-6 flex flex-col gap-2 rounded-lg bg-[#03298e] px-6 py-4 text-white md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg font-bold">
            Folio Nuevo: {caso?.id_folio_nuevo ?? idFolioNuevo}
          </p>
          <p className="text-sm text-blue-100">
            Identificación Cliente (Titular 1): {caso?.cedula_titular} |{" "}
            {caso?.nombre_cliente}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-md bg-yellow-100 px-3 py-2 text-xs font-bold text-yellow-800">
          <i className="pi pi-exclamation-triangle" />
          ALERTA MATCH: FOLIO ACTIVO {caso?.id_folio_activo}
        </span>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-md">
        <Accordion multiple activeIndex={[0]}>
          <AccordionTab header="Información General">
            <EncabezadoActividad
              idExpediente={idFolioNuevo}
              activityID=""
            />
          </AccordionTab>
        </Accordion>
      </div>

      <p className="my-4 text-sm text-gray-600">
        Seleccione el enrutamiento para este expediente. Esta acción generará
        cambios en la base de datos y la orquestación del flujo BPM.
      </p>

      {modo === "inicial" && (
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            label="Cambio de Condiciones Migrar"
            icon="pi pi-sync"
            className="btn-cambio-migrar flex-1 justify-center"
            onClick={() => setModo("comparativa")}
          />
          <Button
            type="button"
            label="Crédito Nuevo Independiente"
            icon="pi pi-file"
            outlined
            className="btn-credito-nuevo flex-1 justify-center"
            onClick={() => setMostrarModalCreditoNuevo(true)}
          />
        </div>
      )}

      {modo === "comparativa" && (
        <>
          <ComparativaCondicionesTable data={MOCK_COMPARATIVA} />

          <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              label="Volver a Opciones"
              icon="pi pi-arrow-left"
              outlined
              className="btn-volver-opciones flex-1 justify-center"
              onClick={() => setModo("inicial")}
            />
            <Button
              type="button"
              label={`Desistir Folio ${caso?.id_folio_activo ?? ""} y Migrar`}
              icon="pi pi-trash"
              className="btn-desistir-migrar flex-1 justify-center"
              onClick={() => setMostrarModalDesistir(true)}
            />
          </div>
        </>
      )}

      <Toast ref={toast} />

      <Dialog
        visible={mostrarModalCreditoNuevo}
        onHide={() => setMostrarModalCreditoNuevo(false)}
        showHeader={false}
        modal
        style={{ width: "420px" }}
      >
        <div className="flex flex-col gap-3 p-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <i className="pi pi-question text-xl text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">
            ¿Procesar como Crédito Nuevo?
          </h3>
          <p className="text-sm text-gray-600">
            ¿Estás seguro de procesar este expediente como un Crédito Nuevo
            independiente? No se afectará ni heredará información del caso
            activo.
          </p>
          <div className="mt-1 flex justify-end gap-2">
            <Button
              type="button"
              label="NO, Cancelar"
              className="btn-modal-cancelar"
              onClick={() => setMostrarModalCreditoNuevo(false)}
            />
            <Button
              type="button"
              label="SÍ, Confirmar"
              className="btn-modal-confirmar"
              onClick={confirmarCreditoNuevo}
            />
          </div>
        </div>
      </Dialog>

      <Dialog
        visible={mostrarModalDesistir}
        onHide={() => setMostrarModalDesistir(false)}
        showHeader={false}
        modal
        style={{ width: "480px" }}
        contentClassName="p-0 overflow-hidden rounded-lg"
      >
        <div className="h-1.5 w-full bg-red-500" />
        <div className="flex flex-col gap-4 p-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
            <i className="pi pi-exclamation-triangle text-2xl text-red-600" />
          </div>
          <h3 className="text-xl font-bold text-red-600">
            ¡Atención! Acción Destructiva
          </h3>
          <p className="text-sm text-gray-700">
            Estás a punto de cancelar y{" "}
            <strong>
              Desistir el Folio Antiguo ({caso?.id_folio_activo})
            </strong>
            . Toda su historia clínica, anexos y etapas se migrarán
            automáticamente al Folio Nuevo ({caso?.id_folio_nuevo}) heredando
            las nuevas condiciones.
          </p>
          <p className="text-xs italic text-gray-500">
            Esta acción quedará registrada en bitácora bidireccional y no se
            puede deshacer.
          </p>
          <div className="mt-2 flex justify-end gap-3">
            <Button
              type="button"
              label="Cancelar"
              text
              severity="secondary"
              onClick={() => setMostrarModalDesistir(false)}
            />
            <Button
              type="button"
              label="Confirmar Migración"
              className="btn-desistir-migrar"
              onClick={confirmarDesistirMigrar}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
