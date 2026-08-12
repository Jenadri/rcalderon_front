
import type { CatalogoOption } from '@/features/actividades/carga_operacion_banco/models/catalogo';

export interface ControlesMarcarCobertura {
  concepto: CatalogoOption[];
  tipologia_devolucion: CatalogoOption[];
  casuistica_devolucion: CatalogoOption[];
}

export const EMPTY_CONTROLES_MARCAR_COBERTURA: ControlesMarcarCobertura = {
  concepto: [],
  tipologia_devolucion: [],
  casuistica_devolucion: [],
};


