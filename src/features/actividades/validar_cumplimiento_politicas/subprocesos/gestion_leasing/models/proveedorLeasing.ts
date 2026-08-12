import type { CatalogoOption } from '@/features/actividades/radicacion/models/catalogo';

/**
 * Tope de proveedores por expediente. El backend valida el mismo número en
 * POST Proveedores/GuardarProveedor, así que este valor es solo para poder
 * deshabilitar el botón antes de disparar la petición.
 */
export const MAX_PROVEEDORES_LEASING = 10;

export interface ProveedorLeasing {
  id?: number;
  id_expediente?: number;
  nombre_completo: string;
  /** Código del catálogo TIPO_DOCUMENTO_ID, no la descripción. */
  tipo_identificacion: string;
  numero_identificacion: string;
  telefono?: string;
  correo_electronico?: string;
}

export interface ControlesGestionLeasing {
  tipo_documento_id: CatalogoOption[];
}

export const EMPTY_CONTROLES_GESTION_LEASING: ControlesGestionLeasing = {
  tipo_documento_id: [],
};

export const EMPTY_PROVEEDOR_LEASING: ProveedorLeasing = {
  nombre_completo: '',
  tipo_identificacion: '',
  numero_identificacion: '',
  telefono: '',
  correo_electronico: '',
};
