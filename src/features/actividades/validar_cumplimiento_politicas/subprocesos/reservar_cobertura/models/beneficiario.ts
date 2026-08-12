
export interface ReservarCoberturaBeneficiario {
  id?: number;
  id_expediente: number;
  id_tipo_identificacion: number | null;
  identificacion: string | null;
  nombre_completo: string | null;
}

export const buildEmptyBeneficiario = (
  id_expediente: number,
): ReservarCoberturaBeneficiario => ({
  id_expediente,
  id_tipo_identificacion: null,
  identificacion: null,
  nombre_completo: null,
});

export function validateBeneficiario(
  form: Pick<ReservarCoberturaBeneficiario, 'id_tipo_identificacion' | 'identificacion' | 'nombre_completo'>,
): Set<string> {
  const missing = new Set<string>();

  if (!form.id_tipo_identificacion) missing.add('id_tipo_identificacion');
  if (!form.identificacion?.trim()) missing.add('identificacion');
  if (!form.nombre_completo?.trim()) missing.add('nombre_completo');

  return missing;
}


