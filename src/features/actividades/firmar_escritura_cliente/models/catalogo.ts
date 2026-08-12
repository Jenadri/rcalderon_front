import type { CatalogoOption } from '@/features/actividades/radicacion/models/catalogo';

export interface ControlesFirmarEscrituraCliente {
  formulario_habilitado: boolean;
  tipo_credito_actual?: string | null;
  es_cxi: boolean;
  es_leasing: boolean;
  tipos_credito_escrituracion: string[];
  tipo_credito: CatalogoOption[];
  tipologia: CatalogoOption[];
  representante_legal: CatalogoOption[];
  resultado_contacto: CatalogoOption[];
  detalle_contacto: CatalogoOption[];
}

export const EMPTY_CONTROLES_FIRMAR_ESCRITURA_CLIENTE: ControlesFirmarEscrituraCliente =
  {
    formulario_habilitado: true,
    tipo_credito_actual: null,
    es_cxi: false,
    es_leasing: false,
    tipos_credito_escrituracion: [],
    tipo_credito: [],
    tipologia: [],
    representante_legal: [],
    resultado_contacto: [],
    detalle_contacto: [],
  };
