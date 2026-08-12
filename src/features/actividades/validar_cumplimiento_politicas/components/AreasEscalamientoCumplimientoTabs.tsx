import { useCallback, useMemo, useState, type ComponentType } from "react";
import { TabPanel, TabView } from "primereact/tabview";
import { useQueryClient } from "@tanstack/react-query";

import { EmbeddedActivityProvider } from "@/shared/contexts/EmbeddedActivityContext";
import {
  AREAS_ESCALAMIENTO,
  type AreaEscalamientoControl,
  type EscalamientoArea,
} from "../models/validarCumplimientoPoliticas";
import { useEstadosActividadesSubprocesos } from "../hooks/useEstadosActividadesSubprocesos";
import GestionAvaluosPanel from "../subprocesos/areas/GestionAvaluosPanel";
import GestionEettPanel from "../subprocesos/areas/GestionEettPanel";
import GestionSegurosPanel from "../subprocesos/areas/GestionSegurosPanel";
import GestionLeasingPanel from "../subprocesos/areas/GestionLeasingPanel";
import GestionActivosPanel from "../subprocesos/areas/GestionActivosPanel";
import GestionCoberturaPanel from "../subprocesos/areas/GestionCoberturaPanel";
import GestionCompraCarteraPanel from "../subprocesos/areas/GestionCompraCarteraPanel";
import GestionRemodelacionesPanel from "../subprocesos/areas/GestionRemodelacionesPanel";

interface Props {
  areas: EscalamientoArea[];
  aplicabilidad: AreaEscalamientoControl[];
  idExpediente: number;
}

type AreaPanelProps = {
  areaData: EscalamientoArea | undefined;
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
  idActividadSeleccionada?: string | null;
};

const AREA_PANEL_BY_KEY: Record<string, ComponentType<AreaPanelProps>> = {
  GESTION_AVALUOS: GestionAvaluosPanel,
  GESTION_EETT: GestionEettPanel,
  GESTION_SEGUROS: GestionSegurosPanel,
  GESTION_LEASING: GestionLeasingPanel,
  GESTION_ACTIVOS: GestionActivosPanel,
  GESTION_COBERTURA: GestionCoberturaPanel,
  GESTION_COMPRA_CARTERA: GestionCompraCarteraPanel,
  GESTION_REMODELACIONES: GestionRemodelacionesPanel,
};

/**
 * Resuelve el area a la que pertenece una actividad interna a partir del prefijo
 * de su identificador de workflow.
 */
function resolverAreaPorActividad(idActividad: string | null): string | null {
  if (!idActividad) return null;
  if (idActividad.startsWith("BBVA_AVALUOS_")) return "GESTION_AVALUOS";
  if (idActividad.startsWith("BBVA_EETT_")) return "GESTION_EETT";
  if (idActividad.startsWith("BBVA_SEGUROS_")) return "GESTION_SEGUROS";
  if (idActividad.startsWith("BBVA_LEASING_")) return "GESTION_LEASING";
  if (idActividad.startsWith("BBVA_CARTERA_")) return "GESTION_COMPRA_CARTERA";
  if (idActividad.startsWith("BBVA_COBERTURA_")) return "GESTION_COBERTURA";
  if (idActividad.startsWith("BBVA_ACTIVOS_")) return "GESTION_ACTIVOS";
  if (
    idActividad.startsWith("BBVA_REMODELACIONES_") ||
    idActividad.startsWith("BBVA_REMODEL_")
  ) {
    return "GESTION_REMODELACIONES";
  }
  return null;
}

/**
 * Compone los ocho paneles de area de Cumplimiento (BBV-104). La actividad
 * activa se resuelve con los estados filtrados por origen, de modo que una
 * instancia iniciada desde BBV-57 no selecciona ni habilita un panel aqui.
 */
export default function AreasEscalamientoCumplimientoTabs({
  areas,
  aplicabilidad,
  idExpediente,
}: Props) {
  const queryClient = useQueryClient();
  const { data: estadosData } = useEstadosActividadesSubprocesos(idExpediente);

  const actividadObjetivo = useMemo(() => {
    const estados = estadosData?.status ? estadosData.detail ?? [] : [];
    return estados.find((estado) => estado.activa)?.id_actividad ?? null;
  }, [estadosData]);

  const areaObjetivo = useMemo(
    () => resolverAreaPorActividad(actividadObjetivo),
    [actividadObjetivo],
  );

  const areasVisibles = useMemo(
    () => AREAS_ESCALAMIENTO.filter(({ key }) => areas.some((area) => area.area === key)),
    [areas],
  );

  // La pestaña activa se deriva del area objetivo. La seleccion manual del
  // usuario prevalece mientras el area objetivo no cambie; cuando cambia, la
  // vista vuelve a seguir a la actividad activa sin necesidad de un efecto.
  const [seleccionManual, setSeleccionManual] = useState<
    { areaObjetivo: string | null; index: number } | null
  >(null);

  const indiceDerivado = Math.max(
    0,
    areasVisibles.findIndex((area) => area.key === areaObjetivo),
  );

  const activeIndex =
    seleccionManual && seleccionManual.areaObjetivo === areaObjetivo
      ? seleccionManual.index
      : indiceDerivado;

  const onActivityAdvanced = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["validar-cumplimiento-politicas", idExpediente],
      }),
      queryClient.invalidateQueries({
        queryKey: ["controles-validar-cumplimiento-politicas", idExpediente],
      }),
      queryClient.invalidateQueries({
        queryKey: [
          "validar-cumplimiento-politicas",
          "estado-actividades-subprocesos",
          idExpediente,
        ],
      }),
    ]);
  }, [queryClient, idExpediente]);

  return (
    <TabView
      className="mi-tabview"
      scrollable
      activeIndex={activeIndex}
      onTabChange={(event) => {
        setSeleccionManual({ areaObjetivo, index: event.index });
      }}
    >
      {areasVisibles.map(({ key, label }) => {
        const areaData = areas.find((item) => item.area === key);
        const control = aplicabilidad.find((item) => item.code === key);
        const AreaPanel = AREA_PANEL_BY_KEY[key];

        if (!AreaPanel) {
          return (
            <TabPanel key={key} header={label}>
              <div className="grid grid-cols-1 gap-3 rounded-md border border-gray-200 p-4 md:grid-cols-2">
                <div>
                  <span className="font-semibold">Estado:</span>{" "}
                  {areaData?.estado ?? control?.estado ?? "No iniciada"}
                </div>
                <div>
                  <span className="font-semibold">Concepto:</span>{" "}
                  {areaData?.concepto ?? "Pendiente"}
                </div>
              </div>
            </TabPanel>
          );
        }

        return (
          <TabPanel key={key} header={<span>{label}</span>}>
            <div className="flex flex-col gap-4 py-2">
              <div>
                <EmbeddedActivityProvider>
                  <AreaPanel
                    areaData={areaData}
                    idExpediente={idExpediente}
                    onActivityAdvanced={onActivityAdvanced}
                    idActividadSeleccionada={actividadObjetivo}
                  />
                </EmbeddedActivityProvider>
              </div>
            </div>
          </TabPanel>
        );
      })}
    </TabView>
  );
}
