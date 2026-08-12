import { useEffect, useMemo, useState, type ComponentType } from "react";
import { TabView, TabPanel } from "primereact/tabview";

import {
  AREAS_ESCALAMIENTO,
  type AreaEscalamientoControl,
  type EscalamientoArea,
  type SeguimientoSubproceso,
} from "../models/gestionar_escalamientos";
import GestionAvaluosPanel from "./areas/GestionAvaluosPanel";
import GestionEettPanel from "./areas/GestionEettPanel";
import GestionSegurosPanel from "./areas/GestionSegurosPanel";
import { EmbeddedActivityProvider } from "@/shared/contexts/EmbeddedActivityContext";
import GestionLeasingPanel from "./areas/GestionLeasingPanel";
import GestionActivosPanel from "./areas/GestionActivosPanel";
import GestionCoberturaPanel from "./areas/GestionCoberturaPanel";
import GestionCompraCarteraPanel from "./areas/GestionCompraCarteraPanel";
import GestionRemodelacionesPanel from "./areas/GestionRemodelacionesPanel";

type Props = {
  areas: EscalamientoArea[];
  aplicabilidad: AreaEscalamientoControl[];
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
  idActividadSeleccionada?: string | null;
  seguimiento: SeguimientoSubproceso[];
};

type AreaPanelProps = {
  areaData: EscalamientoArea | undefined;
  idExpediente: number;
  onActivityAdvanced: () => Promise<void>;
  idActividadSeleccionada?: string | null;
  seguimiento: SeguimientoSubproceso[];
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

export default function AreasEscalamientoTabs({
  areas,
  aplicabilidad,
  idExpediente,
  onActivityAdvanced,
  idActividadSeleccionada,
  seguimiento,
}: Props) {
  const actividadObjetivo = useMemo(() => {
    if (idActividadSeleccionada) return idActividadSeleccionada;
    return seguimiento.find((item) =>
      item.estado === "Nueva" || item.estado === "En progreso"
    )?.id_actividad_actual ?? null;
  }, [idActividadSeleccionada, seguimiento]);

  const areaObjetivo = useMemo(() => {
    if (!actividadObjetivo) return null;
    if (actividadObjetivo.startsWith("BBVA_AVALUOS_")) return "GESTION_AVALUOS";
    if (actividadObjetivo.startsWith("BBVA_EETT_")) return "GESTION_EETT";
    if (actividadObjetivo.startsWith("BBVA_SEGUROS_")) return "GESTION_SEGUROS";
    if (actividadObjetivo.startsWith("BBVA_LEASING_")) return "GESTION_LEASING";
    if (actividadObjetivo.startsWith("BBVA_CARTERA_")) return "GESTION_COMPRA_CARTERA";
    if (actividadObjetivo.startsWith("BBVA_COBERTURA_")) return "GESTION_COBERTURA";
    if (actividadObjetivo.startsWith("BBVA_ACTIVOS_")) return "GESTION_ACTIVOS";
    if (actividadObjetivo.startsWith("BBVA_REMODELACIONES_") || actividadObjetivo.startsWith("BBVA_REMODEL_")) return "GESTION_REMODELACIONES";
    return null;
  }, [actividadObjetivo]);

  const visibleAreas = useMemo(
    () =>
      AREAS_ESCALAMIENTO.filter(({ key }) =>
        areas.some((area) => area.area === key),
      ),
    [areas],
  );

  const initialIndex = Math.max(
    0,
    visibleAreas.findIndex((area) => area.key === areaObjetivo),
  );
  const [activeIndex, setActiveIndex] = useState(initialIndex);

  useEffect(() => {
    const nextIndex = visibleAreas.findIndex((area) => area.key === areaObjetivo);
    if (nextIndex >= 0) setActiveIndex(nextIndex);
  }, [areaObjetivo, visibleAreas]);

  return (
    <TabView
      className="mi-tabview"
      scrollable
      activeIndex={activeIndex}
      onTabChange={(event) => setActiveIndex(event.index)}
    >
      {visibleAreas.map(({ key, label }) => {
        const areaData = areas.find((a) => a.area === key);
        const escalada = Boolean(areaData);
        const AreaPanel = AREA_PANEL_BY_KEY[key];

        return (
          <TabPanel
            key={key}
            header={<span>{label}</span>}
          >
            <div className="flex flex-col gap-4 py-2">
              <div>
                <EmbeddedActivityProvider>
                  <AreaPanel
                    areaData={areaData}
                    idExpediente={idExpediente}
                    onActivityAdvanced={onActivityAdvanced}
                    idActividadSeleccionada={actividadObjetivo}
                    seguimiento={seguimiento}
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
