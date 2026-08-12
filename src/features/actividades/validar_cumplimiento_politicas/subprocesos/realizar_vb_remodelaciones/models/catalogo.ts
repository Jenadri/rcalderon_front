
import type { CatalogoOption } from '@/features/actividades/radicacion/models/catalogo';

export interface ControlesRealizarVbRemodelaciones {
  concepto_remodelacion: CatalogoOption[];
  tipologia_remodelacion: CatalogoOption[];
  casuistica_remodelacion: CatalogoOption[];
}

export const EMPTY_CONTROLES_REALIZAR_VB_REMODELACIONES: ControlesRealizarVbRemodelaciones =
  {
    concepto_remodelacion: [],
    tipologia_remodelacion: [],
    casuistica_remodelacion: [],
  };


