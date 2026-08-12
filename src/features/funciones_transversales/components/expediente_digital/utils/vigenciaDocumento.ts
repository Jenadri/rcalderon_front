export const DIAS_ALERTA_VENCIMIENTO = 7;

export type EstadoVigencia = 'Activo' | 'Por Vencer' | 'Vencido' | '-';

function parseFecha(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const date = new Date(year, month, day);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function normalizarFecha(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

export function calcularEstadoVigencia(
  fechaInicioVigencia?: string | null,
  vigenciaDias?: number | null,
  fechaActual: Date = new Date(),
): EstadoVigencia {
  if (!fechaInicioVigencia || vigenciaDias === null || vigenciaDias === undefined) {
    return '-';
  }

  const fechaInicio = parseFecha(fechaInicioVigencia);

  if (!fechaInicio) {
    return '-';
  }

  const hoy = normalizarFecha(fechaActual);

  if (hoy < fechaInicio) {
    return 'Activo';
  }

  const fechaVencimiento = new Date(fechaInicio);
  fechaVencimiento.setDate(
    fechaVencimiento.getDate() + vigenciaDias,
  );

  if (hoy >= fechaVencimiento) {
    return 'Vencido';
  }

  const inicioAlerta = new Date(fechaVencimiento);
  inicioAlerta.setDate(
    inicioAlerta.getDate() - DIAS_ALERTA_VENCIMIENTO,
  );

  return hoy >= inicioAlerta ? 'Por Vencer' : 'Activo';
}
