import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { InputText } from 'primereact/inputtext';
import { Paginator } from 'primereact/paginator';
import { TabView, TabPanel } from 'primereact/tabview';
import { Toast } from 'primereact/toast';

import ConfirmarAprobacionDialog from '../components/ConfirmarAprobacionDialog';
import ConfirmarCambioEstadoDialog from '../components/ConfirmarCambioEstadoDialog';
import ConfirmarEnvioDialog from '../components/ConfirmarEnvioDialog';
import DocumentosTradicionDialog, {
  type DocumentoResumenItem,
} from '../components/DocumentosTradicionDialog';
import EditarTradicionDialog, {
  type DocumentoTradicionEditarGrupo,
} from '../components/EditarTradicionDialog';
import NegarSolicitudDialog from '../components/NegarSolicitudDialog';
import SolicitudTradicionCard from '../components/SolicitudTradicionCard';
import SolicitudTradicionFormDialog, {
  buildDocumentosUploadIniciales,
  type DocumentoUpload,
} from '../components/SolicitudTradicionFormDialog';
import { DOCUMENTOS_TRADICION, esDocumentoMultiple } from '../constants';
import { documentosTradicionService } from '../api/tradiciones_conocidas_service';
import { useAuth } from '@/app/providers/AuthProvider';
import { useAprobarSolicitudTradicion } from '../hooks/useAprobarSolicitudTradicion';
import { useActualizarTradicionConocida } from '../hooks/useActualizarTradicionConocida';
import { useCambiarEstadoTradicion } from '../hooks/useCambiarEstadoTradicion';
import { useCatalogosTradicionConocida } from '../hooks/useCatalogosTradicionConocida';
import { useCrearSolicitudTradicion } from '../hooks/useCrearSolicitudTradicion';
import { useNegarSolicitudTradicion } from '../hooks/useNegarSolicitudTradicion';
import { useSolicitudesTradicionConocida } from '../hooks/useSolicitudesTradicionConocida';
import { useTradicionesConocidas } from '../hooks/useTradicionesConocidas';
import { resolverDescripcionCatalogo } from '../utils';
import type {
  DocumentoTradicionArchivo,
  SolicitudTradicion,
  SolicitudTradicionFormValues,
  TradicionConocida,
} from '../models/TradicionesConocidasDTO';

function TradicionStatCard({
  icon,
  iconBg,
  label,
  value,
}: {
  icon: string;
  iconBg: string;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className={`flex h-12 w-12 items-center justify-center rounded-full ${iconBg}`}>
        <i className={`pi ${icon} text-xl text-white`} />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

function VipBadge({ vip }: { vip: string }) {
  return (
    <span
      className={`inline-flex h-6 min-w-8 items-center justify-center rounded-full px-1 text-xs font-bold ${
        vip.toUpperCase() === 'SI' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
      }`}
    >
      {vip}
    </span>
  );
}

function EstadoBadge({ estado }: { estado: TradicionConocida['estado'] }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        estado === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
      }`}
    >
      {estado}
    </span>
  );
}

const CAMPOS_OBLIGATORIOS: (keyof SolicitudTradicionFormValues)[] = [
  'ciudad_inmueble',
  'codigo_proyecto',
  'proyecto',
  'constructora',
  'nro_id_firma',
  'firma',
  'nit_abogado',
  'nombre_abogado',
  'correo_constructora',
];

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const SOLICITUDES_POR_PAGINA = 3;

const buildInitialSolicitudForm = (): SolicitudTradicionFormValues => ({
  ciudad_inmueble: '',
  codigo_proyecto: '',
  proyecto: '',
  constructora: '',
  nro_id_firma: '',
  firma: '',
  nit_abogado: '',
  nombre_abogado: '',
  vip: '',
  proyecto_av_tipo: '',
  tipo_desembolso: '',
  correo_constructora: '',
});

function formatFecha(value: string): string {
  const fecha = new Date(value);
  if (Number.isNaN(fecha.getTime())) return value;

  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${fecha.getFullYear()}`;
}

function buildDocumentosEditarVacios(): DocumentoTradicionEditarGrupo[] {
  return DOCUMENTOS_TRADICION.map((nombre) => ({ nombre, archivos: [] }));
}

function agruparDocumentosPorNombre(lista: DocumentoTradicionArchivo[]): DocumentoTradicionEditarGrupo[] {
  return DOCUMENTOS_TRADICION.map((nombre) => ({
    nombre,
    archivos: lista.filter((doc) => doc.nombre_documento === nombre),
  }));
}

function resumirDocumentosCargados(lista: DocumentoTradicionArchivo[]): DocumentoResumenItem[] {
  return DOCUMENTOS_TRADICION.map((nombre) => ({
    nombre,
    cantidadCargados: lista.filter((doc) => doc.nombre_documento === nombre).length,
    esMultiple: esDocumentoMultiple(nombre),
  }));
}

function extractErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  if (error instanceof Error) return error.message;
  return 'Ocurrió un error inesperado.';
}

export default function TradicionesConocidasPage() {
  const toast = useRef<Toast>(null);
  const { hasPermission } = useAuth();
  const puedeEditar = hasPermission('TradicionesConocidas-Editar');
  const puedeAprobarONegar = hasPermission('TradicionesConocidas-Avanzar');

  const [busqueda, setBusqueda] = useState('');
  const [solicitudesFirst, setSolicitudesFirst] = useState(0);
  const [documentosModal, setDocumentosModal] = useState<{
    constructora: string;
    proyecto: string;
    documentos: DocumentoResumenItem[];
  } | null>(null);

  const [visibleSolicitudForm, setVisibleSolicitudForm] = useState(false);
  const [visibleConfirmEnvio, setVisibleConfirmEnvio] = useState(false);
  const [solicitudForm, setSolicitudForm] = useState<SolicitudTradicionFormValues>(
    buildInitialSolicitudForm(),
  );
  const [documentosSolicitud, setDocumentosSolicitud] = useState<DocumentoUpload[]>(
    buildDocumentosUploadIniciales(),
  );

  const [solicitudPendienteAprobar, setSolicitudPendienteAprobar] =
    useState<SolicitudTradicion | null>(null);
  const [solicitudPendienteNegar, setSolicitudPendienteNegar] =
    useState<SolicitudTradicion | null>(null);
  const [motivoNegacion, setMotivoNegacion] = useState('');

  const [tradicionEditar, setTradicionEditar] = useState<TradicionConocida | null>(null);
  const [editarForm, setEditarForm] = useState<SolicitudTradicionFormValues>(
    buildInitialSolicitudForm(),
  );
  const [documentosEditar, setDocumentosEditar] = useState<DocumentoTradicionEditarGrupo[]>(
    buildDocumentosEditarVacios(),
  );
  const [subiendoDocumentoEditar, setSubiendoDocumentoEditar] = useState(false);

  const [cambioEstadoTradicion, setCambioEstadoTradicion] = useState<TradicionConocida | null>(
    null,
  );
  const [accionCambioEstado, setAccionCambioEstado] = useState<'inhabilitar' | 'habilitar'>(
    'inhabilitar',
  );

  const { tradiciones, loading: loadingTradiciones, reloadTradiciones } = useTradicionesConocidas();
  const {
    solicitudes,
    loading: loadingSolicitudes,
    reloadSolicitudes,
  } = useSolicitudesTradicionConocida();
  const { crearSolicitud } = useCrearSolicitudTradicion();
  const { aprobarSolicitud } = useAprobarSolicitudTradicion();
  const { negarSolicitud } = useNegarSolicitudTradicion();
  const { cambiarEstado } = useCambiarEstadoTradicion();
  const { actualizarTradicion } = useActualizarTradicionConocida();
  const { ciudadOptions } = useCatalogosTradicionConocida();

  const tradicionesActivas = tradiciones.filter((t) => t.estado === 'Activo').length;
  const tradicionesInhabilitadas = tradiciones.filter((t) => t.estado === 'Inactivo').length;
  const solicitudesEnAprobacion = solicitudes.filter((s) => s.estado === 'En aprobación').length;

  const tradicionesFiltradas = useMemo(() => {
    const term = busqueda.trim().toLowerCase();

    const filtradas = term
      ? tradiciones.filter((t) =>
          [t.constructora, t.proyecto].some((value) => value.toLowerCase().includes(term)),
        )
      : tradiciones;

    return [...filtradas].sort((a, b) => {
      const fechaA = new Date(a.created_date).getTime();
      const fechaB = new Date(b.created_date).getTime();
      return fechaB - fechaA;
    });
  }, [tradiciones, busqueda]);

  const solicitudesOrdenadas = useMemo(() => {
    return [...solicitudes].sort((a, b) => {
      const fechaA = new Date(a.created_date).getTime();
      const fechaB = new Date(b.created_date).getTime();
      return fechaB - fechaA;
    });
  }, [solicitudes]);

  useEffect(() => {
    setSolicitudesFirst(0);
  }, [solicitudes.length]);

  const solicitudesPagina = solicitudesOrdenadas.slice(
    solicitudesFirst,
    solicitudesFirst + SOLICITUDES_POR_PAGINA,
  );

  const abrirDocumentosModal = async (row: TradicionConocida) => {
    try {
      const response = await documentosTradicionService.listarPorTradicion(row.id_tradicion_conocida);
      setDocumentosModal({
        constructora: row.constructora,
        proyecto: row.proyecto,
        documentos: resumirDocumentosCargados(response.detail),
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: extractErrorMessage(error),
        life: 4000,
      });
    }
  };

  const handleNuevaSolicitud = () => {
    setSolicitudForm(buildInitialSolicitudForm());
    setDocumentosSolicitud(buildDocumentosUploadIniciales());
    setVisibleSolicitudForm(true);
  };

  const handleChangeFormField = <K extends keyof SolicitudTradicionFormValues>(
    field: K,
    value: SolicitudTradicionFormValues[K],
  ) => {
    setSolicitudForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAgregarDocumento = (nombre: string, file: File) => {
    setDocumentosSolicitud((prev) =>
      prev.map((doc) => (doc.nombre === nombre ? { ...doc, archivos: [...doc.archivos, file] } : doc)),
    );
  };

  const handleEliminarDocumentoStaged = (nombre: string, index: number) => {
    setDocumentosSolicitud((prev) =>
      prev.map((doc) =>
        doc.nombre === nombre
          ? { ...doc, archivos: doc.archivos.filter((_, i) => i !== index) }
          : doc,
      ),
    );
  };

  const handleEnviarSolicitud = () => {
    const faltantes = CAMPOS_OBLIGATORIOS.filter(
      (campo) => !solicitudForm[campo]?.toString().trim(),
    );

    if (faltantes.length > 0) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Complete todos los campos obligatorios.',
        life: 3000,
      });
      return;
    }

    if (!EMAIL_REGEX.test(solicitudForm.correo_constructora.trim())) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe ingresar un correo de constructora válido.',
        life: 3000,
      });
      return;
    }

    if (documentosSolicitud.some((doc) => doc.archivos.length === 0)) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe cargar los 5 documentos de la tradición.',
        life: 3000,
      });
      return;
    }

    setVisibleSolicitudForm(false);
    setVisibleConfirmEnvio(true);
  };

  const handleCancelarConfirmacion = () => {
    setVisibleConfirmEnvio(false);
    setVisibleSolicitudForm(true);
  };

  const handleConfirmarEnvio = async () => {
    try {
      const response = await crearSolicitud(solicitudForm);
      const idSolicitud = response.detail.id_solicitud_tradicion;

      const archivosPendientes = documentosSolicitud.flatMap((doc) =>
        doc.archivos.map((file) => ({ nombre: doc.nombre, file })),
      );

      const fallidos: string[] = [];
      for (const { nombre, file } of archivosPendientes) {
        try {
          await documentosTradicionService.subirParaSolicitud(idSolicitud, nombre, file);
        } catch {
          fallidos.push(`${nombre} (${file.name})`);
        }
      }

      setVisibleConfirmEnvio(false);
      await reloadSolicitudes();

      if (fallidos.length > 0) {
        toast.current?.show({
          severity: 'warn',
          summary: 'Solicitud enviada con observaciones',
          detail: `La solicitud quedó registrada, pero no se pudieron cargar: ${fallidos.join(', ')}.`,
          life: 5000,
        });
      } else {
        toast.current?.show({
          severity: 'success',
          summary: 'Solicitud enviada',
          detail: 'Quedó registrada en estado "En aprobación".',
          life: 3000,
        });
      }
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: extractErrorMessage(error),
        life: 4000,
      });
    }
  };

  const handleAbrirConfirmarAprobacion = (solicitud: SolicitudTradicion) => {
    setSolicitudPendienteAprobar(solicitud);
  };

  const handleCancelarAprobacion = () => {
    setSolicitudPendienteAprobar(null);
  };

  const handleConfirmarAprobacion = async () => {
    if (!solicitudPendienteAprobar) return;

    try {
      await aprobarSolicitud(solicitudPendienteAprobar.id_solicitud_tradicion);
      setSolicitudPendienteAprobar(null);
      await Promise.all([reloadSolicitudes(), reloadTradiciones()]);

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Solicitud aprobada. La tradición ya hace parte de la matriz oficial.',
        life: 3500,
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: extractErrorMessage(error),
        life: 4000,
      });
    }
  };

  const handleAbrirNegarSolicitud = (solicitud: SolicitudTradicion) => {
    setMotivoNegacion('');
    setSolicitudPendienteNegar(solicitud);
  };

  const handleCancelarNegacion = () => {
    setSolicitudPendienteNegar(null);
    setMotivoNegacion('');
  };

  const handleConfirmarNegacion = async () => {
    if (!solicitudPendienteNegar) return;

    if (!motivoNegacion.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe indicar el motivo de la negación.',
        life: 3000,
      });
      return;
    }

    try {
      await negarSolicitud({
        idSolicitudTradicion: solicitudPendienteNegar.id_solicitud_tradicion,
        motivoRechazo: motivoNegacion.trim(),
      });
      setSolicitudPendienteNegar(null);
      setMotivoNegacion('');
      await reloadSolicitudes();

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Solicitud negada correctamente.',
        life: 3000,
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: extractErrorMessage(error),
        life: 4000,
      });
    }
  };

  const handleAbrirEditarTradicion = async (tradicion: TradicionConocida) => {
    setTradicionEditar(tradicion);
    setEditarForm({
      ciudad_inmueble: tradicion.ciudad_inmueble,
      codigo_proyecto: tradicion.codigo_proyecto,
      proyecto: tradicion.proyecto,
      constructora: tradicion.constructora,
      nro_id_firma: tradicion.nro_id_firma,
      firma: tradicion.firma,
      nit_abogado: tradicion.nit_abogado,
      nombre_abogado: tradicion.nombre_abogado,
      vip: tradicion.vip,
      proyecto_av_tipo: tradicion.proyecto_av_tipo,
      tipo_desembolso: tradicion.tipo_desembolso,
      correo_constructora: tradicion.correo_constructora,
    });
    setDocumentosEditar(buildDocumentosEditarVacios());

    try {
      const response = await documentosTradicionService.listarPorTradicion(tradicion.id_tradicion_conocida);
      setDocumentosEditar(agruparDocumentosPorNombre(response.detail));
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar los documentos existentes de la tradición.',
        life: 4000,
      });
    }
  };

  const handleChangeEditarField = <K extends keyof SolicitudTradicionFormValues>(
    field: K,
    value: SolicitudTradicionFormValues[K],
  ) => {
    setEditarForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubirDocumentoEditar = async (nombre: string, file: File) => {
    if (!tradicionEditar) return;

    setSubiendoDocumentoEditar(true);
    try {
      await documentosTradicionService.subirParaTradicion(
        tradicionEditar.id_tradicion_conocida,
        nombre,
        file,
      );
      const response = await documentosTradicionService.listarPorTradicion(
        tradicionEditar.id_tradicion_conocida,
      );
      setDocumentosEditar(agruparDocumentosPorNombre(response.detail));
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: extractErrorMessage(error),
        life: 4000,
      });
    } finally {
      setSubiendoDocumentoEditar(false);
    }
  };

  const handleEliminarDocumentoEditar = async (idDocumento: number) => {
    if (!tradicionEditar) return;

    setSubiendoDocumentoEditar(true);
    try {
      await documentosTradicionService.eliminarDeTradicion(idDocumento);
      const response = await documentosTradicionService.listarPorTradicion(
        tradicionEditar.id_tradicion_conocida,
      );
      setDocumentosEditar(agruparDocumentosPorNombre(response.detail));
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: extractErrorMessage(error),
        life: 4000,
      });
    } finally {
      setSubiendoDocumentoEditar(false);
    }
  };

  const handleCancelarEditarTradicion = () => {
    setTradicionEditar(null);
  };

  const handleGuardarEdicionTradicion = async () => {
    if (!tradicionEditar) return;

    if (!EMAIL_REGEX.test(editarForm.correo_constructora.trim())) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Validación',
        detail: 'Debe ingresar un correo de constructora válido.',
        life: 3000,
      });
      return;
    }

    try {
      await actualizarTradicion({ ...tradicionEditar, ...editarForm });
      setTradicionEditar(null);
      await Promise.all([reloadTradiciones(), reloadSolicitudes()]);

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Tradición actualizada correctamente.',
        life: 3000,
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: extractErrorMessage(error),
        life: 4000,
      });
    }
  };

  const handleAbrirCambioEstado = (
    tradicion: TradicionConocida,
    accion: 'inhabilitar' | 'habilitar',
  ) => {
    setCambioEstadoTradicion(tradicion);
    setAccionCambioEstado(accion);
  };

  const handleCancelarCambioEstado = () => {
    setCambioEstadoTradicion(null);
  };

  const handleConfirmarCambioEstado = async () => {
    if (!cambioEstadoTradicion) return;

    const nuevoEstado: TradicionConocida['estado'] =
      accionCambioEstado === 'inhabilitar' ? 'Inactivo' : 'Activo';

    try {
      await cambiarEstado({ id: cambioEstadoTradicion.id_tradicion_conocida, nuevoEstado });
      setCambioEstadoTradicion(null);
      await reloadTradiciones();

      toast.current?.show({
        severity: 'success',
        summary: 'Éxito',
        detail:
          accionCambioEstado === 'inhabilitar'
            ? 'Tradición inhabilitada correctamente.'
            : 'Tradición habilitada correctamente.',
        life: 3000,
      });
    } catch (error) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: extractErrorMessage(error),
        life: 4000,
      });
    }
  };

  return (
    <>
      <Toast ref={toast} />

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Tradiciones Conocidas</h2>
          <p className="text-gray-500">
            Administre la matriz oficial de combinaciones Constructora - Proyecto y gestione las
            solicitudes de nuevas tradiciones.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-6">
        <TradicionStatCard
          icon="pi-building"
          iconBg="bg-blue-500"
          label="Tradiciones Activas"
          value={tradicionesActivas}
        />
        <TradicionStatCard
          icon="pi-clock"
          iconBg="bg-yellow-500"
          label="Solicitudes en Aprobación"
          value={solicitudesEnAprobacion}
        />
        <TradicionStatCard
          icon="pi-ban"
          iconBg="bg-gray-400"
          label="Tradiciones Inhabilitadas"
          value={tradicionesInhabilitadas}
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <TabView className="mi-tabview">
          <TabPanel header="Matriz Oficial" leftIcon="pi pi-table mr-2">
            <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:w-96">
                <i className="pi pi-search pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-gray-500" />
                <InputText
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar por constructora o proyecto..."
                  className="w-full rounded-md border border-gray-300 py-2"
                  style={{ paddingLeft: '2.75rem', paddingRight: '0.75rem' }}
                />
              </div>

              <Button
                label="Solicitud de Nueva Tradición"
                icon="pi pi-plus"
                severity="info"
                onClick={handleNuevaSolicitud}
              />
            </div>

            <DataTable
              value={tradicionesFiltradas}
              paginator
              rows={5}
              rowsPerPageOptions={[5, 10, 20]}
              loading={loadingTradiciones}
              responsiveLayout="scroll"
              emptyMessage="No existen tradiciones registradas"
              size="small"
              className="text-sm datatable-presto"
            >
              <Column
                header="Ciudad Inmueble"
                body={(row: TradicionConocida) =>
                  resolverDescripcionCatalogo(row.ciudad_inmueble, ciudadOptions)
                }
              />
              <Column field="codigo_proyecto" header="Cód. Proyecto" />
              <Column field="constructora" header="Constructora" />
              <Column field="proyecto" header="Proyecto" />              
              <Column field="nro_id_firma" header="Nro. Id. Firma" />
              <Column field="firma" header="Firma" />
              <Column field="nit_abogado" header="NIT Abogado" />
              <Column field="nombre_abogado" header="Nombre Abogado" />
              <Column header="VIP" body={(row: TradicionConocida) => <VipBadge vip={row.vip} />} />
              <Column
                header="Fecha Creación/Mod."
                body={(row: TradicionConocida) => formatFecha(row.modified_date ?? row.created_date)}
              />
              <Column field="proyecto_av_tipo" header="Proyecto AV Tipo" />
              <Column field="tipo_desembolso" header="Tipo Desembolso" />
              <Column field="correo_constructora" header="Correo Constructora" />
              <Column
                header="Doc. Tradición"
                body={() => (
                  <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-600">
                    {DOCUMENTOS_TRADICION.length}/{DOCUMENTOS_TRADICION.length}
                  </span>
                )}
              />
              <Column
                header="Estado"
                body={(row: TradicionConocida) => <EstadoBadge estado={row.estado} />}
              />
              <Column
                header="Acciones"
                body={(row: TradicionConocida) => (
                  <div className="flex gap-2">
                    <Button
                      icon="pi pi-eye"
                      severity="info"
                      rounded
                      outlined
                      onClick={() => abrirDocumentosModal(row)}
                    />

                    {puedeEditar && (
                      <>
                        <Button
                          icon="pi pi-pencil"
                          severity="warning"
                          rounded
                          outlined
                          onClick={() => handleAbrirEditarTradicion(row)}
                        />

                        {row.estado === 'Activo' ? (
                          <Button
                            icon="pi pi-ban"
                            severity="danger"
                            rounded
                            outlined
                            onClick={() => handleAbrirCambioEstado(row, 'inhabilitar')}
                          />
                        ) : (
                          <Button
                            icon="pi pi-check"
                            severity="success"
                            rounded
                            outlined
                            onClick={() => handleAbrirCambioEstado(row, 'habilitar')}
                          />
                        )}
                      </>
                    )}
                  </div>
                )}
              />
            </DataTable>
          </TabPanel>

          <TabPanel
            header={
              <span className="flex items-center gap-2">
                Solicitudes de Nueva Tradición
                {solicitudes.length > 0 && (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                    {solicitudes.length}
                  </span>
                )}
              </span>
            }
            leftIcon="pi pi-inbox mr-2"
          >
            <div className="mb-5 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
              <i className="pi pi-info-circle mt-0.5" />
              <span>
                Esta sección muestra las combinaciones constructora-proyecto que aún no existían
                en la matriz oficial. Gestor Constructor Banco y Analista de Vivienda las
                visualizan en modo lectura; Administrador cuenta con las opciones de aprobación
                o negación.
              </span>
            </div>

            {loadingSolicitudes ? (
              <p className="text-center text-sm text-gray-500 py-6">Cargando solicitudes...</p>
            ) : solicitudes.length === 0 ? (
              <p className="text-center text-sm text-gray-500 py-6">
                No existen solicitudes registradas
              </p>
            ) : (
              <>
                <div className="flex flex-col gap-4">
                  {solicitudesPagina.map((solicitud) => (
                    <SolicitudTradicionCard
                      key={solicitud.id_solicitud_tradicion}
                      solicitud={solicitud}
                      puedeAprobar={puedeAprobarONegar}
                      onAprobar={handleAbrirConfirmarAprobacion}
                      onRechazar={handleAbrirNegarSolicitud}
                    />
                  ))}
                </div>

                {solicitudesOrdenadas.length > SOLICITUDES_POR_PAGINA && (
                  <Paginator
                    first={solicitudesFirst}
                    rows={SOLICITUDES_POR_PAGINA}
                    totalRecords={solicitudesOrdenadas.length}
                    onPageChange={(e) => setSolicitudesFirst(e.first)}
                    className="mt-4"
                  />
                )}
              </>
            )}
          </TabPanel>
        </TabView>
      </div>

      <DocumentosTradicionDialog tradicion={documentosModal} onHide={() => setDocumentosModal(null)} />

      <SolicitudTradicionFormDialog
        visible={visibleSolicitudForm}
        values={solicitudForm}
        documentos={documentosSolicitud}
        onChangeField={handleChangeFormField}
        onAgregarDocumento={handleAgregarDocumento}
        onEliminarDocumento={handleEliminarDocumentoStaged}
        onHide={() => setVisibleSolicitudForm(false)}
        onEnviar={handleEnviarSolicitud}
      />

      <ConfirmarEnvioDialog
        visible={visibleConfirmEnvio}
        onCancel={handleCancelarConfirmacion}
        onConfirm={handleConfirmarEnvio}
      />

      <ConfirmarAprobacionDialog
        visible={!!solicitudPendienteAprobar}
        onCancel={handleCancelarAprobacion}
        onConfirm={handleConfirmarAprobacion}
      />

      <NegarSolicitudDialog
        visible={!!solicitudPendienteNegar}
        motivo={motivoNegacion}
        onChangeMotivo={setMotivoNegacion}
        onCancel={handleCancelarNegacion}
        onConfirm={handleConfirmarNegacion}
      />

      <EditarTradicionDialog
        visible={!!tradicionEditar}
        values={editarForm}
        documentos={documentosEditar}
        subiendoDocumento={subiendoDocumentoEditar}
        onChangeField={handleChangeEditarField}
        onSubirDocumento={handleSubirDocumentoEditar}
        onEliminarDocumento={handleEliminarDocumentoEditar}
        onHide={handleCancelarEditarTradicion}
        onGuardar={handleGuardarEdicionTradicion}
      />

      <ConfirmarCambioEstadoDialog
        visible={!!cambioEstadoTradicion}
        tradicion={cambioEstadoTradicion}
        accion={accionCambioEstado}
        onCancel={handleCancelarCambioEstado}
        onConfirm={handleConfirmarCambioEstado}
      />
    </>
  );
}
