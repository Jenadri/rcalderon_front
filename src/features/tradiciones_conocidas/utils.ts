import type { CatalogoOpcion } from './models/TradicionesConocidasDTO';

export function resolverDescripcionCatalogo(codigo: string, opciones: CatalogoOpcion[]): string {
  return opciones.find((o) => o.code === codigo)?.description ?? codigo;
}
