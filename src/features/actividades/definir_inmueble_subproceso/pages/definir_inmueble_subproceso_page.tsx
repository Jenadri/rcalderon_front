import { useParams } from 'react-router-dom';

import DefinirInmuebleSubprocesoSection from
  '../components/DefinirInmuebleSubprocesoSection';

export default function DefinirInmuebleSubprocesoPage() {
  const { id_expediente: idParam } = useParams();
  const idExpediente = Number(idParam ?? 0);

  return <DefinirInmuebleSubprocesoSection idExpediente={idExpediente} />;
}
