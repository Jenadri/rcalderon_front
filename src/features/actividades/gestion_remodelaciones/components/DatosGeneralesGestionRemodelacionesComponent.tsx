import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Checkbox } from "primereact/checkbox";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import {
  buildInitialGestionRemodelacionesDatosGenerales,
  normalizeGestionRemodelacionesDatosGenerales,
  type GestionRemodelacionesDatosGenerales,
} from "../models/gestionRemodelacionesDatosGenerales";
import { useDatosGeneralesGestionRemodelaciones } from "../hooks/useDatosGeneralesGestionRemodelaciones";
import { useGuardarDatosGeneralesGestionRemodelaciones } from "../hooks/useGuardarDatosGeneralesGestionRemodelaciones";

type Props = {
  idExpediente: number;
  readOnly?: boolean;
};

export type DatosGeneralesGestionRemodelacionesHandle = {
  guardar: () => Promise<boolean>;
  puedeAvanzar: () => boolean;
};

const DatosGeneralesGestionRemodelacionesComponent = forwardRef<
  DatosGeneralesGestionRemodelacionesHandle,
  Props
>(function DatosGeneralesGestionRemodelacionesComponent(
  { idExpediente, readOnly = false },
  ref,
) {
  const toast = useRef<Toast>(null);
  const hasHydratedRef = useRef(false);

  const [form, setForm] = useState<GestionRemodelacionesDatosGenerales>(
    buildInitialGestionRemodelacionesDatosGenerales(idExpediente),
  );
  const [isBusy, setIsBusy] = useState(false);

  const { data } = useDatosGeneralesGestionRemodelaciones(idExpediente);
  const guardarMutation = useGuardarDatosGeneralesGestionRemodelaciones();

  useEffect(() => {
    hasHydratedRef.current = false;
    setForm(buildInitialGestionRemodelacionesDatosGenerales(idExpediente));
  }, [idExpediente]);

  useEffect(() => {
    if (hasHydratedRef.current) return;

    if (data?.status && data.detail) {
      setForm(normalizeGestionRemodelacionesDatosGenerales(data.detail, idExpediente));
      hasHydratedRef.current = true;
    } else if (data) {
      setForm(buildInitialGestionRemodelacionesDatosGenerales(idExpediente));
      hasHydratedRef.current = true;
    }
  }, [data, idExpediente]);

  const guardar = async (): Promise<boolean> => {
    if (!idExpediente || idExpediente <= 0) return false;

    try {
      setIsBusy(true);
      const response = await guardarMutation.mutateAsync({
        ...form,
        id_expediente: idExpediente,
      });

      if (response.status) {
        setForm(
          normalizeGestionRemodelacionesDatosGenerales(
            response.detail ?? form,
            idExpediente,
          ),
        );
        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Datos Generales de Gestión Remodelaciones guardados correctamente",
          life: 3000,
        });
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

  const puedeAvanzar = (): boolean =>
    form.confirmar_escalamiento_area === true;

  useImperativeHandle(ref, () => ({ guardar, puedeAvanzar }));

  return (
    <div className="flex flex-col gap-4 py-2">
      <Toast ref={toast} />

      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-700">
        <i className="pi pi-map-marker" /> Datos Generales - Gestión Remodelaciones
      </h3>

      <div className="grid grid-cols-1 gap-4">
        <div className="flex items-center gap-3">
          <Checkbox
            className="calculo-checkbox-visible"
            inputId="confirmar_escalamiento_area_remodelaciones"
            checked={form.confirmar_escalamiento_area}
            disabled={readOnly || isBusy}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                confirmar_escalamiento_area: Boolean(event.checked),
              }))
            }
          />
          <label
            htmlFor="confirmar_escalamiento_area_remodelaciones"
            className="font-semibold text-sm"
          >
            Confirmar Escalamiento Área
          </label>
        </div>
      </div>
    </div>
  );
});

export default DatosGeneralesGestionRemodelacionesComponent;
