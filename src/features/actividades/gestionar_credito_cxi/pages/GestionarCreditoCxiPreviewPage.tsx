import { useParams } from 'react-router-dom';
import GestionarCreditoCxiSection from '../components/GestionarCreditoCxiSection';

export default function GestionarCreditoCxiPreviewPage() {
  const { id_expediente: id_expediente_param } = useParams();
  const parsed_id = Number(id_expediente_param ?? 50167);
  const id_expediente = parsed_id > 0 ? parsed_id : 50167;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 md:px-8">
      <div className="mx-auto max-w-[1480px]">
        <div className="mb-4 rounded border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <strong>Vista temporal conectada al backend.</strong> Expediente:{' '}
          {id_expediente}. Guardar y Avanzar ejecutan operaciones reales.
        </div>

        <GestionarCreditoCxiSection idExpediente={id_expediente} />
      </div>
    </main>
  );
}
