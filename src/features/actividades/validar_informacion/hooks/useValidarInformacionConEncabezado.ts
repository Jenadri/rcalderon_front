import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import { encabezadoService } from '@/features/encabezado/api/encabezadoService';
import type { EncabezadoDTO } from '@/features/encabezado/models/encabezado';
import type {
  ValidarInformacionConEncabezadoDTO,
} from '../models/encabezado_validar_informacion';
import { mapEncabezadoValidarInformacion } from '../models/encabezado_validar_informacion';
import type { ValidarInformacionBBVA } from '../models/validar_informacion';
import { validarInformacionService } from '../api/validarInformacionService';

const ACTIVITY_ID = 'BBVA_CONTACTO_VALIDAR_INFORMACION_8DAA7A61';

/**
 * Completa (sin sobrescribir) los datos de Titular 1/2 en el formulario con lo que
 * ya trae el encabezado general, mientras el endpoint propio de Validar Informacion
 * no los siembre por si mismo.
 *
 * @param formulario - Formulario devuelto por validar-informacion/GetByExpediente.
 * @param encabezado - Encabezado general devuelto por Encabezado/infoEncabezado.
 * @returns Formulario con los campos de Titular 1/2 completados cuando estaban vacios.
 */
function mergeTitularesDesdeEncabezado(
  formulario: ValidarInformacionBBVA,
  encabezado: EncabezadoDTO | null | undefined,
): ValidarInformacionBBVA {
  if (!encabezado) return formulario;

  const emailTitular1 = encabezado.titulares?.[0]?.email ?? null;

  return {
    ...formulario,
    tipo_id_t1: formulario.tipo_id_t1 || encabezado.tipo_documento_id_t1 || null,
    numero_id_t1: formulario.numero_id_t1 || encabezado.numero_identificacion_t1 || null,
    nombre_completo_t1: formulario.nombre_completo_t1 || encabezado.nombre_completo_t1 || null,
    celular_t1: formulario.celular_t1 || encabezado.celular_t1 || null,
    email_t1: formulario.email_t1 || emailTitular1,
    situacion_laboral_t1: formulario.situacion_laboral_t1 || encabezado.situacion_laboral || null,
    cliente_nomina_t1:
      formulario.cliente_nomina_t1 ?? encabezado.cliente_nomina ?? null,
    numero_id_t2: formulario.numero_id_t2 || encabezado.numero_identificacion_t2 || null,
    nombre_completo_t2: formulario.nombre_completo_t2 || encabezado.nombre_completo_t2 || null,
  };
}

export function useValidarInformacionConEncabezado(
  id_expediente: number,
) {
  return useQuery<ApiResponse<ValidarInformacionConEncabezadoDTO>>({
    queryKey: [
      'validar-informacion-con-encabezado',
      id_expediente,
    ],
    queryFn: async () => {
      const [formularioResponse, encabezadoResponse] =
        await Promise.all([
          validarInformacionService.getByExpediente(id_expediente),
          encabezadoService.getInfoEncabezado(
            id_expediente,
            ACTIVITY_ID,
          ),
        ]);

      const formularioBase = formularioResponse.detail ?? {
        id: 0,
        id_expediente,
        id_actividad: ACTIVITY_ID,
      };

      return {
        status: formularioResponse.status,
        message: formularioResponse.message,
        detail: {
          formulario: mergeTitularesDesdeEncabezado(formularioBase, encabezadoResponse.detail),
          encabezado: mapEncabezadoValidarInformacion(encabezadoResponse.detail),
        },
      };
    },
    enabled: id_expediente > 0,
  });
}
