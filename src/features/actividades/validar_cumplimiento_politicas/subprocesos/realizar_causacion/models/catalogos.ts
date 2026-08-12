
export interface CatalogoOption {
  code?: string | null;
  description?: string | null;
}

export interface RealizarCausacionCatalogos {
  tipo_regimen: CatalogoOption[];
  declara_renta: CatalogoOption[];
  concepto_vobo_causacion: CatalogoOption[];
  tipologia_devolucion: CatalogoOption[];
  casuistica_devolucion: CatalogoOption[];
}

export const EMPTY_CONTROLES_REALIZAR_CAUSACION: RealizarCausacionCatalogos = {
  tipo_regimen: [],
  declara_renta: [],
  concepto_vobo_causacion: [],
  tipologia_devolucion: [],
  casuistica_devolucion: [],
};

export interface RealizarCausacionFormControles {
  tipo_regimen: CatalogoOption[];
  declara_renta: CatalogoOption[];
  concepto_vobo_causacion: CatalogoOption[];
  tipologia_devolucion: CatalogoOption[];
  casuistica_devolucion: CatalogoOption[];
}

export const EMPTY_FORM_CONTROLES_REALIZAR_CAUSACION: RealizarCausacionFormControles = {
  tipo_regimen: [],
  declara_renta: [],
  concepto_vobo_causacion: [],
  tipologia_devolucion: [],
  casuistica_devolucion: [],
};


