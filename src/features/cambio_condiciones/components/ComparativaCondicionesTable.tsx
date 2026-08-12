import type {
  CampoComparativaDTO,
  ComparativaExpedientesDTO,
} from "../models/CambioCondicionesDTO";

function CampoRow({ campo, esNuevo }: { campo: CampoComparativaDTO; esNuevo: boolean }) {
  const valor = esNuevo ? campo.valorNuevo : campo.valorAntiguo;
  const resaltar = esNuevo && campo.variacion !== "none";

  return (
    <div className="flex items-center justify-between gap-2 border-b border-gray-100 py-2 last:border-b-0">
      <span className="text-sm text-gray-500">{campo.label}:</span>
      <span
        className={
          resaltar
            ? "flex items-center gap-1 text-sm font-semibold text-green-600"
            : "text-sm font-semibold text-gray-800"
        }
      >
        {valor}
        {resaltar && (
          <i
            className={
              campo.variacion === "up"
                ? "pi pi-arrow-up text-xs"
                : "pi pi-arrow-down text-xs"
            }
          />
        )}
      </span>
    </div>
  );
}

export default function ComparativaCondicionesTable({
  data,
}: {
  data: ComparativaExpedientesDTO;
}) {
  return (
    <div>
      <div className="presto-section-header rounded-md">
        Comparativa de Expedientes
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="mb-2 text-sm font-bold text-gray-700">
            Expediente Antiguo (Activo: {data.id_folio_activo})
          </p>
          {data.campos.map((campo) => (
            <CampoRow key={campo.label} campo={campo} esNuevo={false} />
          ))}
        </div>

        <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-bold text-blue-900">
            <i className="pi pi-star-fill text-xs text-blue-700" />
            Expediente Nuevo ({data.id_folio_nuevo})
          </p>
          {data.campos.map((campo) => (
            <CampoRow key={campo.label} campo={campo} esNuevo />
          ))}
        </div>
      </div>
    </div>
  );
}
