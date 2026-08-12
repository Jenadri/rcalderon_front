import type { ControlBaseDTO } from '@/shared/models/ControlBaseDTO';

export type EstadoParametrizacion = 'Activo' | 'Inactivo' | 'Todos';

export interface ParametrizacionDocumentalFiltros {
  tipoCreditoCodigo?: string;
  categoriaFuncional?: string;
  documentoId?: number;
  estado?: EstadoParametrizacion;
}

export interface ParametrizacionDocumentalItem {
  tipoCreditoCodigo: string;
  tipoCreditoDescripcion?: string | null;
  idDocumento: number;
  documento: string;
  categoriaFuncional: string;
  obligatorio: boolean;
  bloqueante: boolean;
  checklist: boolean;
  estado: Exclude<EstadoParametrizacion, 'Todos'>;
}

export interface SelectOption<T> {
  label: string;
  value: T;
}

export interface ParametrizacionDocumentalControles {
  tiposCredito: ControlBaseDTO[];
  categorias: string[];
  documentos: Array<{
    idDocumento: number;
    documento: string;
  }>;
}
