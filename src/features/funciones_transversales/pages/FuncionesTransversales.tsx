import { type ReactNode, useState } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import BitacoraPage from "@/features/funciones_transversales/components/bitacora/pages/Bitacora";
import HistorialExpedientePage from "@/features/funciones_transversales/components/historial_expediente/pages/HistorialExpediente";
import ExpedienteDigitalPage from "@/features/funciones_transversales/components/expediente_digital/pages/ExpedienteDigital";
import CartaAprobacionBbvaPage from "@/features/funciones_transversales/components/carta_aprobacion_bbva/pages/CartaAprobacionBbva";
import CartaCompromisoPage from "@/features/funciones_transversales/components/carta_compromiso/pages/CartaCompromiso";
import CartaDisminucionPage from "@/features/funciones_transversales/components/carta_disminucion/pages/CartaDisminucion";
import RegistroContactoPage from "@/features/funciones_transversales/components/registro_contacto/pages/RegistroContacto";

type Props = {
  idExpediente: number;
  idActividad: string;
  filter_by_activity?: boolean;
  show_bitacora?: boolean;
  show_registro_contacto?: boolean;
  show_carta_aprobacion?: boolean;
  show_carta_compromiso?: boolean;
  show_carta_disminucion?: boolean;
  registro_contacto_content?: ReactNode;
  locked_categoria_id?: number;
  locked_documento_id?: number;
  onDocumentUploaded?: () => void;
  onDocumentsLoaded?: (docs: { id_tipo_documento: number; estado: string }[]) => void;
  onDocumentExpirationChange?: (has_expired_or_expiring_documents: boolean) => void;
};

export default function FuncionesTransversales({
  idExpediente,
  idActividad,
  filter_by_activity = false,
  show_bitacora = true,
  show_registro_contacto = true,
  show_carta_aprobacion = true,
  show_carta_compromiso = true,
  show_carta_disminucion = true,
  registro_contacto_content,
  locked_categoria_id,
  locked_documento_id,
  onDocumentUploaded,
  onDocumentsLoaded,
  onDocumentExpirationChange,
}: Props) {

  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <TabView className="mi-tabview"
      activeIndex={activeIndex}
      onTabChange={(e) => setActiveIndex(e.index)}
      scrollable
    >

      <TabPanel header="Expediente Digital" leftIcon="pi pi-list">
        <ExpedienteDigitalPage
          id_expediente={idExpediente}
          activity_id={idActividad}
          filter_by_activity={filter_by_activity}
          locked_categoria_id={locked_categoria_id}
          locked_documento_id={locked_documento_id}
          onDocumentUploaded={onDocumentUploaded}
          onDocumentsLoaded={onDocumentsLoaded}
          onDocumentExpirationChange={onDocumentExpirationChange}
        />
      </TabPanel>

      {show_bitacora && (
        <TabPanel header="Bitácora" leftIcon="pi pi-list">
          <BitacoraPage
            id_expediente={idExpediente}
            id_actividad={idActividad}
          />
        </TabPanel>
      )}

      <TabPanel header="Historial de Expedientes" leftIcon="pi pi-history">
        <HistorialExpedientePage
          id_expediente={idExpediente}
        />
      </TabPanel>

      {show_registro_contacto && (
        <TabPanel header="Registro Contacto" leftIcon="pi pi-phone">
          {registro_contacto_content ?? (
            <RegistroContactoPage
              id_expediente={idExpediente}
              id_actividad={idActividad}
            />
          )}
        </TabPanel>
      )}

      {show_carta_aprobacion && (
        <TabPanel header="Carta de Aprobación" leftIcon="pi pi-file-edit">
          <CartaAprobacionBbvaPage
            id_expediente={idExpediente}
          />
        </TabPanel>
      )}

      {show_carta_compromiso && (
        <TabPanel header="Carta de Compromiso" leftIcon="pi pi-users">
          <CartaCompromisoPage
            id_expediente={idExpediente}
          />
        </TabPanel>
      )}

      {show_carta_disminucion && (
        <TabPanel header="Carta de Disminución" leftIcon="pi pi-dollar">
          <CartaDisminucionPage
            id_expediente={idExpediente}
            id_actividad={idActividad}
          />
        </TabPanel>
      )}

    </TabView>
  );
}
