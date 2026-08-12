import { Button } from 'primereact/button';
import { useCatalogosTradicionConocida } from '../hooks/useCatalogosTradicionConocida';
import type { SolicitudTradicion } from '../models/TradicionesConocidasDTO';
import { resolverDescripcionCatalogo } from '../utils';

function formatFecha(value: string): string {
  const fecha = new Date(value);
  if (Number.isNaN(fecha.getTime())) return value;

  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${fecha.getFullYear()}`;
}

const ESTADO_BADGE_STYLES: Record<SolicitudTradicion['estado'], string> = {
  'En aprobación': 'bg-yellow-100 text-yellow-700',
  Activo: 'bg-green-100 text-green-700',
  Inactivo: 'bg-red-100 text-red-600',
};

const ESTADO_BADGE_ICON: Record<SolicitudTradicion['estado'], string> = {
  'En aprobación': 'pi-clock',
  Activo: 'pi-check-circle',
  Inactivo: 'pi-ban',
};

const ESTADO_BADGE_LABEL: Record<SolicitudTradicion['estado'], string> = {
  'En aprobación': 'En Aprobación',
  Activo: 'Activo',
  Inactivo: 'Inactivo',
};

interface SolicitudTradicionCardProps {
  solicitud: SolicitudTradicion;
  puedeAprobar: boolean;
  onAprobar: (solicitud: SolicitudTradicion) => void;
  onRechazar: (solicitud: SolicitudTradicion) => void;
}

export default function SolicitudTradicionCard({
  solicitud,
  puedeAprobar,
  onAprobar,
  onRechazar,
}: SolicitudTradicionCardProps) {
  const mostrarAcciones = puedeAprobar && solicitud.estado === 'En aprobación';
  const { ciudadOptions } = useCatalogosTradicionConocida();

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-bold text-gray-900">
            {solicitud.constructora} — {solicitud.proyecto}
          </h4>
          <p className="mt-0.5 text-sm text-gray-500">
            Solicitado por{' '}
            <span className="font-semibold text-gray-700">
              {solicitud.solicitado_por_nombre ?? `Usuario #${solicitud.solicitado_por}`}
            </span>
            {solicitud.solicitado_por_rol && ` (${solicitud.solicitado_por_rol})`} el{' '}
            {formatFecha(solicitud.modified_date ?? solicitud.created_date)}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${ESTADO_BADGE_STYLES[solicitud.estado]}`}
          >
            <i className={`pi ${ESTADO_BADGE_ICON[solicitud.estado]}`} />
            {ESTADO_BADGE_LABEL[solicitud.estado]}
          </span>

          {mostrarAcciones && (
            <div className="flex gap-2">
              <Button
                label="Negar"
                icon="pi pi-times-circle"
                className="btn-modal-confirmar-danger"
                onClick={() => onRechazar(solicitud)}
              />
              <Button
                label="Aprobar"
                icon="pi pi-check-circle"
                className="btn-modal-confirmar-success"
                onClick={() => onAprobar(solicitud)}
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-gray-100 pt-4 md:grid-cols-4">
        <div>
          <p className="text-xs text-gray-400">Ciudad</p>
          <p className="text-sm font-medium text-gray-800">
            {resolverDescripcionCatalogo(solicitud.ciudad_inmueble, ciudadOptions)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Cód. Proyecto</p>
          <p className="text-sm font-medium text-gray-800">{solicitud.codigo_proyecto}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Firma</p>
          <p className="text-sm font-medium text-gray-800">{solicitud.firma}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Abogado</p>
          <p className="text-sm font-medium text-gray-800">{solicitud.nombre_abogado}</p>
        </div>

        <div>
          <p className="text-xs text-gray-400">VIP</p>
          <p className="text-sm font-medium text-gray-800">{solicitud.vip}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Tipo Desembolso</p>
          <p className="text-sm font-medium text-gray-800">{solicitud.tipo_desembolso}</p>
        </div>
        <div className="col-span-2">
          <p className="text-xs text-gray-400">Correo Constructora</p>
          <p className="text-sm font-medium text-gray-800">{solicitud.correo_constructora}</p>
        </div>
      </div>

      {solicitud.estado === 'Inactivo' && solicitud.motivo_rechazo && (
        <div className="mt-4 rounded-md border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="font-semibold">Motivo de negación:</span> {solicitud.motivo_rechazo}
        </div>
      )}
    </div>
  );
}
