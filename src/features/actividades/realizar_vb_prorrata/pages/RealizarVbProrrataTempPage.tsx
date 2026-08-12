import { useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { useEncabezado } from '@/features/encabezado/hooks/useEncabezado';
import {
  ACTIVITY_ID_REALIZAR_VB_PRORRATA,
  RealizarVbProrrataSection,
} from '../index';

export default function RealizarVbProrrataTempPage() {
  const navigate = useNavigate();
  const { id_expediente: idExpedienteParam } = useParams();
  const idExpediente = Number(idExpedienteParam ?? 0);
  const encabezadoQuery = useEncabezado(
    idExpediente,
    ACTIVITY_ID_REALIZAR_VB_PRORRATA,
  );
  const encabezado = encabezadoQuery.data?.status
    ? encabezadoQuery.data.detail
    : null;

  return (
    <div className="min-h-full bg-[#f4f6f9] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-[1480px]">
        <button
          type="button"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#1973b8] hover:text-[#0f5f9f]"
          onClick={() => navigate('/home/bandeja')}
        >
          <i className="pi pi-arrow-left text-xs" />
          Volver a Bandeja de Asignadas
        </button>

        <div className="mb-7">
          <h1 className="text-2xl font-bold text-[#1973b8]">
            Validación temporal BBV-87:{' '}
            <span className="text-[#2f7df6]">{idExpediente || ''}</span>
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Vista temporal conectada al backend para validar Realizar VB Prorrata.
          </p>
        </div>

        {idExpediente > 0 ? (
          <RealizarVbProrrataSection
            idExpediente={idExpediente}
            scoringHeredado={encabezado?.id_scoring}
            montoOtorgado={encabezado?.monto_otorgado}
            onAdvanced={() => navigate('/home/bandeja')}
          />
        ) : (
          <div className="rounded border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
            Debe indicar un expediente válido en la URL.
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button
            type="button"
            label="Volver"
            icon="pi pi-arrow-left"
            severity="secondary"
            outlined
            onClick={() => navigate('/home/bandeja')}
          />
        </div>
      </div>
    </div>
  );
}
