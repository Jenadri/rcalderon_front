import { useParams } from 'react-router-dom';

import DefinirInmuebleCumplimientoSection from
  '../components/DefinirInmuebleCumplimientoSection';

export default function DefinirInmuebleCumplimientoPage() {
  const { id_expediente: idParam } = useParams();
  const idExpediente = Number(idParam ?? 0);

  return <DefinirInmuebleCumplimientoSection idExpediente={idExpediente} />;
}
