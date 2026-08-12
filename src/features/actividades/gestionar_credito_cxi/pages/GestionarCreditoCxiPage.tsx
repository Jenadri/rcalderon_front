import { useNavigate, useParams } from 'react-router-dom';
import GestionarCreditoCxiSection from '../components/GestionarCreditoCxiSection';

export default function GestionarCreditoCxiPage() {
  const navigate = useNavigate();
  const { id_expediente: id_expediente_param } = useParams();
  const id_expediente = Number(id_expediente_param ?? 0);

  if (id_expediente <= 0) {
    return (
      <div className="rounded border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Debe indicar un expediente válido en la URL.
      </div>
    );
  }

  return (
    <GestionarCreditoCxiSection
      idExpediente={id_expediente}
      onAdvanced={() => navigate('/home/bandeja')}
    />
  );
}
