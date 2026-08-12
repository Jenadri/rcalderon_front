export interface CatalogoOption {
    code?: string | null;
    description?: string | null;
}

// Grupo de catalogos
export interface DevolucionVbComercialCumplimientoCatalogos {
    motivo_cierre: CatalogoOption[];
}

export const EMPTY_CONTROLES_VALIDAR_INTEGRACION: DevolucionVbComercialCumplimientoCatalogos = {
    motivo_cierre: []
};

export interface DevolucionVbComercialCumplimientoFormControles {
  motivo_cierre: CatalogoOption[];
}

export const EMPTY_CONTROLES_DEVOLUCION_VB_COMERCIAL_CUMPLIMIENTO : DevolucionVbComercialCumplimientoFormControles = {
  motivo_cierre: []
};