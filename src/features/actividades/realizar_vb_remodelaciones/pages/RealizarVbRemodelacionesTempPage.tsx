import { useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { RealizarVbRemodelacionesSection } from '../index';
import { RealizarVbRemodelacionesSection as RealizarVbRemodelacionesCumplimientoSection } from '@/features/actividades/validar_cumplimiento_politicas/subprocesos/realizar_vb_remodelaciones';
import { useOrigenSubprocesoCumplimiento } from '@/features/actividades/validar_cumplimiento_politicas/hooks/useValidarCumplimientoPoliticas';

export default function RealizarVbRemodelacionesTempPage() {
  const navigate = useNavigate();
  const { id_expediente: idExpedienteParam } = useParams();
  const idExpediente = Number(idExpedienteParam ?? 0);
  const { data: origenData, isLoading: isLoadingOrigen } = useOrigenSubprocesoCumplimiento(idExpediente);
  const esCumplimiento = origenData?.status === true && origenData.detail?.es_cumplimiento === true;
  const ActivitySection = esCumplimiento ? RealizarVbRemodelacionesCumplimientoSection : RealizarVbRemodelacionesSection;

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
            Validación temporal BBV-72: <span className="text-[#2f7df6]">{idExpediente || ''}</span>
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Pantalla temporal para validar el componente Realizar VB Remodelaciones antes de integrarlo al panel definitivo.
          </p>
        </div>

        {idExpediente > 0 && !isLoadingOrigen ? (
          <ActivitySection
            idExpediente={idExpediente}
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
