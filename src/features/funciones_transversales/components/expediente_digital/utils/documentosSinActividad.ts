export const DOCUMENTOS_SIN_ACTIVIDAD = [
  { id: 1002, nombre: 'Carta de aprobacion' },
  { id: 83, nombre: 'Carta de disminucion' },
  { id: 33, nombre: 'Carta de compromiso' },
];

export const DOCUMENTOS_SIN_ACTIVIDAD_IDS = new Set(DOCUMENTOS_SIN_ACTIVIDAD.map((documento) => {
  return documento.id;
}));
