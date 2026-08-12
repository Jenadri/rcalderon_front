// CA-02: la Carta de Disminución solo aplica para estos 9 tipos de crédito.
// Fuente: catálogo TIPO_CREDITO_ESCRITURACION (database/BBV-86/MultiBanca/003_bbv86_seed_catalogos_firmar_escritura_cliente.sql).
const TIPOS_CREDITO_ELEGIBLES = [
  'Constructor individual',
  'Hipotecario Nuevo',
  'Hipotecario Usado',
  'Hipotecario CXI',
  'Leaseback Habitacional',
  'Leasing Nuevo',
  'Leasing Usado',
  'Leasing CXI',
  'Remodelación Para Ampliar / Hipotecar',
];

function normalizar(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toUpperCase();
}

const TIPOS_CREDITO_ELEGIBLES_NORMALIZADOS = new Set(
  TIPOS_CREDITO_ELEGIBLES.map(normalizar),
);

export function isTipoCreditoElegibleDisminucion(
  idTipoSubProducto: string | null | undefined,
): boolean {
  if (!idTipoSubProducto) return false;
  return TIPOS_CREDITO_ELEGIBLES_NORMALIZADOS.has(normalizar(idTipoSubProducto));
}

export const MENSAJE_TIPO_CREDITO_NO_ELEGIBLE =
  'El tipo de crédito actual no permite la generación de carta de disminución.';
