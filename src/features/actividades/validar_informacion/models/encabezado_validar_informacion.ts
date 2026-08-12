import type { EncabezadoDTO } from '@/features/encabezado/models/encabezado';
import type { ValidarInformacionBBVA } from './validar_informacion';

export interface EncabezadoValidarInformacion {
  scoring?: string | null;
  id_tipo_sub_producto?: string | null;
  monto_otorgado_original?: number | null;
  plazo_meses?: number | null;
  tasa?: number | null;
  condiciones_organismo_decisor?: string | null;
  codigo_oficina?: string | null;
  descripcion_oficina?: string | null;
  codigo_asesor?: string | null;
  correo_declarativo_original?: string | null;
  telefono_declarativo_original?: string | null;
  situacion_laboral?: string | null;
}

export interface ValidarInformacionConEncabezadoDTO {
  formulario: ValidarInformacionBBVA;
  encabezado: EncabezadoValidarInformacion;
}

export const EMPTY_ENCABEZADO_VALIDAR_INFORMACION: EncabezadoValidarInformacion = {
  scoring: null,
  id_tipo_sub_producto: null,
  monto_otorgado_original: null,
  plazo_meses: null,
  tasa: null,
  condiciones_organismo_decisor: null,
  codigo_oficina: null,
  descripcion_oficina: null,
  codigo_asesor: null,
  correo_declarativo_original: null,
  telefono_declarativo_original: null,
  situacion_laboral: null,
};

/**
 * Mapea el encabezado general (EncabezadoDTO) a la forma que consumen las
 * secciones compartidas (Datos del Credito, Condiciones Financieras, etc.).
 *
 * @param source - Encabezado general devuelto por Encabezado/infoEncabezado.
 * @returns Encabezado en la forma EncabezadoValidarInformacion.
 */
export function mapEncabezadoValidarInformacion(
  source: EncabezadoDTO | null | undefined,
): EncabezadoValidarInformacion {
  return {
    scoring: source?.id_scoring ?? null,
    id_tipo_sub_producto: source?.id_tipo_sub_producto ?? null,
    monto_otorgado_original: source?.monto_otorgado ?? null,
    plazo_meses: null,
    tasa: null,
    condiciones_organismo_decisor: source?.condiciones_organismo_decisor ?? null,
    codigo_oficina: source?.codigo_oficina_bbva ?? null,
    descripcion_oficina: source?.descripcion_oficina_bbva ?? null,
    codigo_asesor: source?.codigo_asesor_bbva ?? null,
    correo_declarativo_original: source?.correo_declarativo ?? null,
    telefono_declarativo_original: source?.telefono_declarativo ?? null,
    situacion_laboral: source?.situacion_laboral ?? null,
  };
}
