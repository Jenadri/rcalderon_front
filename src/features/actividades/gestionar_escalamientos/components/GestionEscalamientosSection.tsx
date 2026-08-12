import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import type { AxiosError } from "axios";
import { Card } from "primereact/card";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";

import { getErrorMessage } from "@/core/errors/getErrorMessage";
import FormActions from "@/shared/components/FormActions";
import {
  AREAS_ESCALAMIENTO,
  buildInitialFormulario,
  normalizeFormulario,
  validateAvanzarFormulario,
  type AdicionarEscalamientoRequest,
  type GestionarEscalamientosFormulario,
} from "../models/gestionar_escalamientos";
import { useGestionarEscalamientos } from "../hooks/useGestionarEscalamientos";
import { useControlesGestionarEscalamientos } from "../hooks/useControlesGestionarEscalamientos";
import { useUpsertGestionarEscalamientos } from "../hooks/useUpsertGestionarEscalamientos";
import { useAdicionarEscalamiento } from "../hooks/useAdicionarEscalamiento";
import { useAvanzarGestionarEscalamientos } from "../hooks/useAvanzarGestionarEscalamientos";
import { useIniciarEscalamientosGestionarEscalamientos } from "../hooks/useIniciarEscalamientosGestionarEscalamientos";
import ControlEscalamientosPanel from "./ControlEscalamientosPanel";
import AreasEscalamientoTabs from "./AreasEscalamientoTabs";
import AdicionarEscalamientoModal from "./AdicionarEscalamientoModal";
import SeguimientoSubprocesosPanel from "./SeguimientoSubprocesosPanel";
import { useSeguimientoSubprocesos } from "../hooks/useSeguimientoSubprocesos";
import { useIntentarCerrarGestionSubprocesos } from "../hooks/useIntentarCerrarGestionSubprocesos";

type Props = {
  idExpediente: number;
  idActividad: string;
  idActividadSeleccionada?: string | null;
};

function getAreasActivasFromError(error: unknown): string[] {
  const data = (error as AxiosError<{ detail?: string[] }>)?.response?.data;
  return Array.isArray(data?.detail) ? data.detail : [];
}

export default function GestionEscalamientosSection({
  idExpediente,
  idActividad,
  idActividadSeleccionada,
}: Props) {
  const toast = useRef<Toast>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const buildInitial = (idExp: number): GestionarEscalamientosFormulario => ({
    ...buildInitialFormulario(idExp),
    id_actividad: idActividad,
  });

  const normalize = (
    source: Partial<GestionarEscalamientosFormulario> | null | undefined,
    idExp: number,
  ): GestionarEscalamientosFormulario => ({
    ...normalizeFormulario(source, idExp),
    id_actividad: idActividad,
  });

  const [form, setForm] = useState<GestionarEscalamientosFormulario>(
    buildInitial(idExpediente),
  );
  const [invalidFields, setInvalidFields] = useState<Set<string>>(new Set());
  const [canAdvance, setCanAdvance] = useState(false);
  const [isFormDisabled, setIsFormDisabled] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [areasActivasPopup, setAreasActivasPopup] = useState<string[] | null>(null);
  const [areasNoFavorablesPopup, setAreasNoFavorablesPopup] = useState<string[] | null>(null);
  const [confirmarContinuarVisible, setConfirmarContinuarVisible] = useState(false);

  const hasHydratedRef = useRef(false);
  const currentExpedienteRef = useRef<number>(idExpediente);

  const {
    data,
    dataUpdatedAt,
    isLoading,
    refetch: refetchGestionarEscalamientos,
  } = useGestionarEscalamientos(idExpediente);
  const {
    data: controlesData,
    refetch: refetchControles,
  } = useControlesGestionarEscalamientos(idExpediente);
  const {
    data: seguimientoData,
    isLoading: seguimientoLoading,
    refetch: refetchSeguimiento,
  } = useSeguimientoSubprocesos(idExpediente);
  const saveMutation = useUpsertGestionarEscalamientos();
  const adicionarMutation = useAdicionarEscalamiento();
  const avanzarMutation = useAvanzarGestionarEscalamientos();
  const iniciarEscalamientosMutation =
    useIniciarEscalamientosGestionarEscalamientos();
  const cerrarGestionSubprocesosMutation =
    useIntentarCerrarGestionSubprocesos();

  const areas = data?.status ? data.detail?.areas ?? [] : [];
  const aplicabilidad = controlesData?.status ? controlesData.detail?.areas ?? [] : [];

  const seguimientoVisible = useMemo(() => {
    const seguimiento = seguimientoData?.status ? seguimientoData.detail : null;
    if (!seguimiento) return null;

    const areasCreadas = new Set(areas.map((area) => area.area));
    const subprocesos = seguimiento.subprocesos.filter(
      (subproceso) =>
        areasCreadas.has(subproceso.area) &&
        subproceso.estado !== "No iniciada",
    );

    return {
      ...seguimiento,
      total: subprocesos.length,
      no_iniciadas: 0,
      nuevas: subprocesos.filter((item) => item.estado === "Nueva").length,
      en_progreso: subprocesos.filter((item) => item.estado === "En progreso").length,
      completadas: subprocesos.filter((item) => item.estado === "Completada").length,
      pendientes: subprocesos.filter((item) => item.estado !== "Completada").length,
      novedades_pendientes: subprocesos.filter((item) => item.es_novedad_reciente).length,
      subprocesos,
    };
  }, [areas, seguimientoData]);

  useEffect(() => {
    if (currentExpedienteRef.current !== idExpediente) {
      currentExpedienteRef.current = idExpediente;
      hasHydratedRef.current = false;
      setForm(buildInitial(idExpediente));
      setInvalidFields(new Set());
      setCanAdvance(false);
      setIsFormDisabled(false);
    }
  }, [idExpediente]);

  useEffect(() => {
    if (!idExpediente || idExpediente <= 0) {
      setForm(buildInitial(0));
      setCanAdvance(false);
      setIsFormDisabled(false);
      setInvalidFields(new Set());
      hasHydratedRef.current = true;
      return;
    }

    if (data?.status && data.detail) {
      const loaded = normalize(data.detail.formulario, idExpediente);

      // Reemplaza todo el estado local con la respuesta más reciente.
      // Esto evita conservar continuar_escalamientos=true desde la caché
      // después de volver por un reproceso.
      setForm(loaded);
      setCanAdvance(Boolean(loaded.id && loaded.id > 0));
      setIsFormDisabled(Boolean(loaded.id && loaded.id > 0));
      setInvalidFields(new Set());
      setConfirmarContinuarVisible(false);
      hasHydratedRef.current = true;
      return;
    }

    if (data) {
      setForm(buildInitial(idExpediente));
      setCanAdvance(false);
      setIsFormDisabled(false);
      setInvalidFields(new Set());
      hasHydratedRef.current = true;
    }
  }, [data, dataUpdatedAt, idExpediente]);

  const clearInvalidField = (field: string) => {
    setInvalidFields((prev) => {
      if (!prev.has(field)) return prev;
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };

  const updateField = <K extends keyof GestionarEscalamientosFormulario>(
    field: K,
    value: GestionarEscalamientosFormulario[K],
  ) => {
    clearInvalidField(field as string);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  /** Crea el registro cabecera (gestionar_escalamientos_bbva) si aún no existe. */
  const ensureHeaderRecordExists = async (
    formSnapshot: GestionarEscalamientosFormulario,
  ): Promise<GestionarEscalamientosFormulario | null> => {
    if (formSnapshot.id > 0) return formSnapshot;
    if (!idExpediente || idExpediente <= 0) return null;

    const payload = { formulario: normalize(formSnapshot, idExpediente) };
    const response = await saveMutation.mutateAsync(payload);

    if (!response.status) {
      toast.current?.show({
        severity: "warn",
        summary: "Atención",
        detail: response.message || "No se pudo crear el registro de Control de Escalamientos.",
        life: 4000,
      });
      return null;
    }

    const saved = normalize(response.detail?.formulario ?? payload.formulario, idExpediente);
    setForm(saved);
    setCanAdvance(true);
    hasHydratedRef.current = true;
    return saved;
  };

  const CONTROL_AUTOSAVE_FIELDS = [
    "continuar_escalamientos",
    "tiene_inmueble_definido",
    "escalar_a_comercial",
    "confirmar_areas_gestionadas",
  ] as const;

  /** Guarda de inmediato el Control de Escalamientos ante cualquier cambio de sus campos. */
  const autoSaveFormulario = async (
    formSnapshot: GestionarEscalamientosFormulario,
  ): Promise<boolean> => {
    if (!idExpediente || idExpediente <= 0) return false;

    try {
      setIsBusy(true);

      const payload = { formulario: normalize(formSnapshot, idExpediente) };
      const response = await saveMutation.mutateAsync(payload);

      if (response.status) {
        setForm(normalize(response.detail?.formulario ?? payload.formulario, idExpediente));
        // El autoguardado de controles no sustituye el Guardar manual de la
        // actividad. Mientras el formulario está en edición, Avanzar continúa
        // deshabilitado hasta que handleGuardar finalice correctamente.
        hasHydratedRef.current = true;
        return true;
      } else {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo guardar el cambio.",
          life: 4000,
        });
        return false;
      }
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

  const handleConfirmarContinuarEscalamientos = async () => {
    setConfirmarContinuarVisible(false);

    const formSnapshot: GestionarEscalamientosFormulario = {
      ...form,
      continuar_escalamientos: true,
    };

    clearInvalidField("continuar_escalamientos");

    const saved = await autoSaveFormulario(formSnapshot);
    if (!saved) return;

    try {
      setIsBusy(true);

      const response =
        await iniciarEscalamientosMutation.mutateAsync(idExpediente);

      if (!response.status) {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail:
            response.message ||
            "No se pudieron iniciar los subprocesos independientes.",
          life: 4000,
        });
        return;
      }

      await Promise.all([
        refetchGestionarEscalamientos(),
        refetchControles(),
        refetchSeguimiento(),
        queryClient.invalidateQueries({
          queryKey: [
            "gestionar-escalamientos",
            "estado-actividades-subprocesos",
            idExpediente,
          ],
        }),
      ]);
      setIsFormDisabled(true);

      toast.current?.show({
        severity: "success",
        summary: "Escalamientos iniciados",
        detail:
          `Se iniciaron ${response.detail?.length ?? 0} ` +
          "actividades de los subprocesos independientes.",
        life: 4000,
      });
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: getErrorMessage(error),
        life: 5000,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleFieldChange = <K extends keyof GestionarEscalamientosFormulario>(
    field: K,
    value: GestionarEscalamientosFormulario[K],
  ) => {
    // Durante la edición los switches solo cambian el estado local.
    // La persistencia se realiza exclusivamente al pulsar Guardar.
    updateField(field, value);
    setCanAdvance(false);
  };

  const handleEditar = () => {
    setIsFormDisabled(false);
    setCanAdvance(false);
  };

  const handleGuardar = async () => {
    if (!idExpediente || idExpediente <= 0) return;

    try {
      setIsBusy(true);

      const payload = {
        formulario: normalize(form, idExpediente),
      };
      const response = await saveMutation.mutateAsync(payload);

      if (!response.status) {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo guardar la información.",
          life: 4000,
        });
        return;
      }

      const saved = normalize(
        response.detail?.formulario ?? payload.formulario,
        idExpediente,
      );

      setForm(saved);
      setCanAdvance(Boolean(saved.id && saved.id > 0));
      setIsFormDisabled(true);
      hasHydratedRef.current = true;

      toast.current?.show({
        severity: "success",
        summary: "Éxito",
        detail: "Información guardada correctamente.",
        life: 2500,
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

  const handleActividadEmbebidaAvanzada = async () => {
    await queryClient.invalidateQueries({
      queryKey: [
        "gestionar-escalamientos",
        "estado-actividades-subprocesos",
        idExpediente,
      ],
    });

    await Promise.all([
      refetchGestionarEscalamientos(),
      refetchControles(),
      refetchSeguimiento(),
    ]);

    const cierre =
      await cerrarGestionSubprocesosMutation.mutateAsync(idExpediente);

    await refetchSeguimiento();

    toast.current?.show({
      severity: cierre.detail ? "success" : "info",
      summary: cierre.detail
        ? "Escalamientos finalizados"
        : "Subproceso actualizado",
      detail: cierre.detail
        ? "La etapa de Escalamientos finalizó correctamente. Redirigiendo a la bandeja de actividades."
        : "La actividad fue avanzada y la gestión de escalamientos se actualizó.",
      life: 4000,
    });

    if (cierre.detail) {
      navigate("/home/bandeja");
    }
  };

  const handleAvanzar = async () => {
    const missing = validateAvanzarFormulario(form);
    if (missing.size > 0) {
      setInvalidFields(missing);
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "Datos Obligatorios Faltantes",
        life: 4000,
      });
      return;
    }

    // CA07 (espejo del backend): si el flujo va a Validar Cumplimiento de Políticas
    // (inmueble definido, sin escalar a comercial, áreas confirmadas como gestionadas),
    // el 100% de las áreas deben tener concepto "Favorable" antes de avanzar.
    const requiereTodasFavorables =
      form.continuar_escalamientos === false &&
      form.tiene_inmueble_definido === true &&
      form.escalar_a_comercial === false &&
      form.confirmar_areas_gestionadas === true;

    if (requiereTodasFavorables && areas.length > 0) {
      const noFavorables = areas.filter((a) => a.concepto !== "Favorable");
      if (noFavorables.length > 0) {
        const labelByKey = new Map(AREAS_ESCALAMIENTO.map((a) => [a.key, a.label]));
        setAreasNoFavorablesPopup(noFavorables.map((a) => labelByKey.get(a.area) ?? a.area));
        return;
      }
    }

    setInvalidFields(new Set());

    try {
      setIsBusy(true);

      // Persiste la última selección antes de solicitar el avance. El frontend
      // no decide la transición ni llama directamente a IniciarEscalamientos.
      const saveResponse = await saveMutation.mutateAsync({
        formulario: normalize(form, idExpediente),
      });

      if (!saveResponse.status) {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail:
            saveResponse.message ||
            "No se pudo guardar la decisión de Gestión de Escalamientos.",
          life: 4000,
        });
        return;
      }

      const savedForm = normalize(
        saveResponse.detail?.formulario ?? form,
        idExpediente,
      );
      setForm(savedForm);
      setCanAdvance(true);

      const response = await avanzarMutation.mutateAsync(idExpediente);

      if (!response.status) {
        toast.current?.show({
          severity: "warn",
          summary: "Atención",
          detail: response.message || "No se pudo avanzar la actividad.",
          life: 4000,
        });
        return;
      }

      if (savedForm.continuar_escalamientos === true) {
        await Promise.all([
          refetchGestionarEscalamientos(),
          refetchControles(),
          refetchSeguimiento(),
          queryClient.invalidateQueries({
            queryKey: [
              "gestionar-escalamientos",
              "estado-actividades-subprocesos",
              idExpediente,
            ],
          }),
        ]);

        setIsFormDisabled(true);

        toast.current?.show({
          severity: "success",
          summary: "Escalamientos gestionados",
          detail:
            `Se generaron ${response.detail?.length ?? 0} actividades nuevas. ` +
            "Los SubFlows activos o completados no se duplicaron.",
          life: 4000,
        });
        return;
      }

      toast.current?.show({
        severity: "success",
        summary: "Éxito",
        detail: response.message || "Actividad avanzada correctamente.",
        life: 2000,
      });
      navigate("/home/bandeja");
    } catch (error) {
      const areasActivas = getAreasActivasFromError(error);
      if (areasActivas.length > 0) {
        setAreasActivasPopup(areasActivas);
      } else {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: getErrorMessage(error),
          life: 4000,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleSalir = () => {
    navigate("/home/bandeja");
  };

  /**
   * Adiciona un escalamiento: garantiza que exista el registro cabecera antes de crear el área.
   * Devuelve `null` si tuvo éxito, o el mensaje de error real (del backend) en caso contrario.
   */
  const handleSubmitEscalamiento = async (
    payload: AdicionarEscalamientoRequest,
  ): Promise<string | null> => {
    try {
      setIsBusy(true);

      const header = await ensureHeaderRecordExists(form);
      if (!header) return "No se pudo crear el registro de Control de Escalamientos.";

      const response = await adicionarMutation.mutateAsync({ id_expediente: idExpediente, payload });

      if (response.status) {
        await Promise.all([
          refetchGestionarEscalamientos(),
          refetchControles(),
          refetchSeguimiento(),
        ]);

        toast.current?.show({
          severity: "success",
          summary: "Éxito",
          detail: "Escalamiento adicionado correctamente",
          life: 3000,
        });
        return null;
      }

      return response.message || "No se pudo adicionar el escalamiento.";
    } catch (error) {
      return getErrorMessage(error);
    } finally {
      setIsBusy(false);
    }
  };

  const subprocesosIniciados = Boolean(
    seguimientoVisible && seguimientoVisible.total > 0,
  );

  const mostrarPanelesArea =
    form.continuar_escalamientos === true && subprocesosIniciados;

  return (
    <>
      <Toast ref={toast} />

      <Card className="w-full shadow-md card-presto-form mb-6">
        {isLoading && idExpediente > 0 && (
          <div className="mb-4 text-sm text-blue-600">Cargando información...</div>
        )}

        <ControlEscalamientosPanel
          form={form}
          invalidFields={invalidFields}
          disabled={isBusy || isFormDisabled}
          continuarEscalamientosLocked={
            form.continuar_escalamientos === true &&
            subprocesosIniciados
          }
          onChange={handleFieldChange}
        />

        {mostrarPanelesArea && (
          <>
            {seguimientoVisible && (
              <SeguimientoSubprocesosPanel
                seguimiento={seguimientoVisible}
                isLoading={seguimientoLoading}
              />
            )}

            <div className="flex justify-end mb-2">
              <Button
                type="button"
                label="Adicionar Escalamiento"
                icon="pi pi-plus"
                severity="info"
                onClick={() => setModalOpen(true)}
                disabled={isBusy}
              />
            </div>

            <AreasEscalamientoTabs
              areas={areas}
              aplicabilidad={aplicabilidad}
              idExpediente={idExpediente}
              onActivityAdvanced={handleActividadEmbebidaAvanzada}
              idActividadSeleccionada={idActividadSeleccionada}
              seguimiento={seguimientoData?.status ? seguimientoData.detail?.subprocesos ?? [] : []}
            />
          </>
        )}

        <FormActions
          isDisabled={isFormDisabled}
          canAdvance={canAdvance}
          isBusy={isBusy}
          saveIsPending={saveMutation.isPending}
          avanzarIsPending={
            avanzarMutation.isPending ||
            saveMutation.isPending ||
            cerrarGestionSubprocesosMutation.isPending
          }
          onEditar={handleEditar}
          onGuardar={() => void handleGuardar()}
          onAvanzar={() => void handleAvanzar()}
          onSalir={handleSalir}
          showEditar
          showGuardar
          showAvanzar
          showSalir
        />
      </Card>

      <AdicionarEscalamientoModal
        visible={modalOpen}
        areas={areas}
        aplicabilidad={aplicabilidad}
        isSubmitting={isBusy}
        onHide={() => setModalOpen(false)}
        onSubmit={handleSubmitEscalamiento}
      />

      <Dialog
        header="Confirmar escalamientos"
        visible={confirmarContinuarVisible}
        onHide={() => setConfirmarContinuarVisible(false)}
        modal
        closable={!isBusy}
        closeOnEscape={!isBusy}
        className="w-full md:w-6/12 lg:w-4/12"
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              label="Cancelar"
              severity="secondary"
              outlined
              disabled={isBusy}
              onClick={() => setConfirmarContinuarVisible(false)}
            />
            <Button
              type="button"
              label="Sí, continuar"
              icon="pi pi-check"
              loading={
                isBusy ||
                iniciarEscalamientosMutation.isPending
              }
              onClick={() => void handleConfirmarContinuarEscalamientos()}
            />
          </div>
        }
      >
        <div className="flex gap-3">
          <i className="pi pi-exclamation-triangle text-amber-500 text-2xl mt-1" />
          <div className="text-sm text-gray-700">
            <p className="font-semibold mb-2">
              ¿Está seguro de que desea continuar con los escalamientos?
            </p>
            <p>
              Esta acción habilitará los subprocesos aplicables y no podrá
              deshacerse una vez guardada.
            </p>
          </div>
        </div>
      </Dialog>

      <Dialog
        header="Áreas Activas"
        visible={areasActivasPopup !== null}
        onHide={() => setAreasActivasPopup(null)}
        modal
        className="w-full md:w-6/12 lg:w-4/12"
        footer={
          <div className="flex justify-end">
            <Button label="Cerrar" onClick={() => setAreasActivasPopup(null)} />
          </div>
        }
      >
        <p className="text-sm text-gray-700">
          Se encuentra activa el área {(areasActivasPopup ?? []).join(", ")}. Gestiona el caso
          para poder avanzar.
        </p>
      </Dialog>

      <Dialog
        header="Áreas Pendientes"
        visible={areasNoFavorablesPopup !== null}
        onHide={() => setAreasNoFavorablesPopup(null)}
        modal
        className="w-full md:w-6/12 lg:w-4/12"
        footer={
          <div className="flex justify-end">
            <Button label="Cerrar" onClick={() => setAreasNoFavorablesPopup(null)} />
          </div>
        }
      >
        <p className="text-sm text-gray-700">
          {`Las siguientes áreas aún no cuentan con concepto 'Favorable': ${(areasNoFavorablesPopup ?? []).join(", ")}. Debe gestionarlas antes de avanzar.`}
        </p>
      </Dialog>
    </>
  );
}
