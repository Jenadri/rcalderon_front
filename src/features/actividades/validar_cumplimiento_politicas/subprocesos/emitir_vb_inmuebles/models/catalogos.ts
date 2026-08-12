
export interface CatalogoTipologiaOption {
  code: string;
  description: string;
}

export interface EmitirVbInmueblesCatalogos {
  concepto: string[];
  tipologia_devolucion: CatalogoTipologiaOption[];
  casuistica_devolucion: unknown[];
  casuistica_habilitada?: boolean;
  pendiente_catalogos_reales: boolean;
}

export interface EmitirVbInmueblesFormControles {
  concepto: string[];
  tipologia_devolucion: CatalogoTipologiaOption[];
}

export const EMPTY_CONTROLES_EMITIR_VB_INMUEBLES: EmitirVbInmueblesCatalogos = {
  concepto: [],
  tipologia_devolucion: [],
  casuistica_devolucion: [],
  casuistica_habilitada: false,
  pendiente_catalogos_reales: false,
};

export function normalizeTipologiaOptions(
  source: unknown,
): CatalogoTipologiaOption[] {
  if (!Array.isArray(source)) {
    return [];
  }

  return source.reduce<CatalogoTipologiaOption[]>((acc, item) => {
    if (typeof item === "string") {
      acc.push({
        code: item,
        description: item,
      });
      return acc;
    }

    if (item && typeof item === "object") {
      const record = item as Record<string, unknown>;
      const code =
        typeof record.code === "string"
          ? record.code
          : typeof record.value === "string"
            ? record.value
            : "";
      const description =
        typeof record.description === "string"
          ? record.description
          : typeof record.label === "string"
            ? record.label
            : code;

      if (code) {
        acc.push({
          code,
          description,
        });
      }
    }

    return acc;
  }, []);
}


