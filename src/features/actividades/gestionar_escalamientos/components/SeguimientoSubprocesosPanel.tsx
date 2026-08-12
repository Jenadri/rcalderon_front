import type { ResumenSeguimientoSubprocesos } from
  '../models/gestionar_escalamientos';

type Props = {
  seguimiento: ResumenSeguimientoSubprocesos;
  isLoading?: boolean;
};

const estadoClass: Record<string, string> = {
  'No iniciada': 'bg-gray-100 text-gray-600 border-gray-200',
  Nueva: 'bg-blue-50 text-blue-700 border-blue-200',
  'En progreso': 'bg-amber-50 text-amber-700 border-amber-200',
  Completada: 'bg-green-50 text-green-700 border-green-200',
  'Novedad': 'bg-red-50 text-red-700 border-red-200'
};

export default function SeguimientoSubprocesosPanel({
  seguimiento,
  isLoading = false,
}: Props) {
  if (isLoading) {
    return (
      <div className="mb-4 rounded-md border border-gray-200 p-4 text-sm text-gray-600">
        Consultando el estado de los subprocesos...
      </div>
    );
  }

  return (
    <section className="mb-5 rounded-lg border border-gray-200 bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-blue-800">
            Seguimiento de subprocesos
          </h3>
          <p className="text-sm text-gray-600">
            {seguimiento.completadas} de {seguimiento.total} completados
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-green-200 bg-green-50 px-3 py-1 font-semibold text-green-700">
            Completados: {seguimiento.completadas}
          </span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-semibold text-amber-700">
            En progreso: {seguimiento.en_progreso}
          </span>
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-semibold text-blue-700">
            Nuevos: {seguimiento.nuevas}
          </span>
          <span className="rounded-full border border-gray-200 bg-gray-100 px-3 py-1 font-semibold text-gray-600">
            No iniciados: {seguimiento.no_iniciadas}
          </span>
          {seguimiento.novedades_pendientes > 0 && (
            <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 font-semibold text-red-700">
              Novedades pendientes: {seguimiento.novedades_pendientes}
            </span>
          )}
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full bg-green-500 transition-all"
          style={{
            width:
              seguimiento.total > 0
                ? `${(seguimiento.completadas / seguimiento.total) * 100}%`
                : '0%',
          }}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {seguimiento.subprocesos.map((subproceso) => (
          <div
            key={subproceso.area}
            className="flex items-start justify-between gap-3 rounded-md border border-gray-200 px-3 py-3"
          >
            <div className="min-w-0">
              <div className="font-medium text-gray-800">
                {subproceso.descripcion_area}
              </div>
              <div className="truncate text-xs text-gray-500">
                {subproceso.actividad_actual || 'Sin actividad registrada'}
              </div>
            </div>

            {
              (subproceso.es_novedad_reciente) 
                ? <ItemSeguimiento estado='Novedad' />
                : <ItemSeguimiento estado={subproceso.estado} />
            }
          </div>
        ))}
      </div>
    </section>
  );
}

const ItemSeguimiento = ({
  estado
}: {
  estado: string
}) => {
  return (
    <span
      className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${
        estadoClass[estado] ??
        estadoClass['No iniciada']
      }`}
    >
      {estado}
    </span>
  )
}