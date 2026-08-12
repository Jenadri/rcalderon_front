
import type { CatalogoOption } from '@/features/actividades/carga_operacion_banco/models/catalogo';

export interface ControlesReservarCobertura {
  concepto: CatalogoOption[];
  tipificacion: CatalogoOption[];
  detalle_devolucion: CatalogoOption[];
  tipo_identificacion: CatalogoOption[];
  sexo: CatalogoOption[];
}

export const EMPTY_CONTROLES_RESERVAR_COBERTURA: ControlesReservarCobertura = {
  concepto: [],
  tipificacion: [],
  detalle_devolucion: [],
  tipo_identificacion: [],
  sexo: [],
};


