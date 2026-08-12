export interface VoboConstructorControles {
    dictamen_banco: CatalogoItem[];
}

export const EMPTY_CONTROLES_VOBO_CONSTRUCTOR: VoboConstructorControles = {
    dictamen_banco: []
};

export interface CatalogoItem {
    code: string;
    description: string;
    value?: string;
}