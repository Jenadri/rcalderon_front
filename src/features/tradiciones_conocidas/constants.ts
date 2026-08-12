export const DOCUMENTOS_TRADICION = [
  'RPH',
  'Licencia de Construcción',
  'Permiso de Venta',
  'Certificado de Cámara de Comercio',
  'CTL de Mayor Extensión',
] as const;

// Solo visual por ahora: RPH y Licencia de Construcción admiten varios
// archivos (hasta el máximo); el resto sigue siendo de un solo archivo.
export const DOCUMENTOS_MULTIPLES: string[] = ['RPH', 'Licencia de Construcción'];
export const MAX_ARCHIVOS_MULTIPLES = 10;

export function esDocumentoMultiple(nombre: string): boolean {
  return DOCUMENTOS_MULTIPLES.includes(nombre);
}
