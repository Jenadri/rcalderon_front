import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import {
  EMPTY_CONTROLES_VALIDAR_INFORMACION,
  type ControlesValidarInformacion,
} from '../../validar_informacion/models/catalogo';
import { definirInmuebleCumplimientoService } from
  '../api/definirInmuebleCumplimientoService';
import type {
  DefinirInmuebleCumplimientoAvanzarResponse,
  DefinirInmuebleCumplimientoBBVA,
  DefinirInmuebleCumplimientoDetalle,
} from '../models/definir_inmueble_cumplimiento';

export function useDefinirInmuebleCumplimiento(id_expediente: number) {
  return useQuery<ApiResponse<DefinirInmuebleCumplimientoDetalle | null>>({
    queryKey: ['definir-inmueble-cumplimiento', id_expediente],
    queryFn: () =>
      definirInmuebleCumplimientoService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}

export function useControlesDefinirInmuebleCumplimiento(
  id_expediente: number,
) {
  return useQuery<ApiResponse<ControlesValidarInformacion>>({
    queryKey: ['controles-definir-inmueble-cumplimiento', id_expediente],
    queryFn: () => definirInmuebleCumplimientoService.getControles(),
    enabled: id_expediente > 0,
    placeholderData: {
      status: true,
      detail: EMPTY_CONTROLES_VALIDAR_INFORMACION,
      message: '',
    },
  });
}

export function useUpsertDefinirInmuebleCumplimiento() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<DefinirInmuebleCumplimientoBBVA>,
    Error,
    DefinirInmuebleCumplimientoBBVA
  >({
    mutationFn: (payload) =>
      definirInmuebleCumplimientoService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['definir-inmueble-cumplimiento', variables.id_expediente],
      });
    },
  });
}

export function useAvanzarDefinirInmuebleCumplimiento() {
  return useMutation<
    ApiResponse<DefinirInmuebleCumplimientoAvanzarResponse>,
    Error,
    number
  >({
    mutationFn: (id_expediente) =>
      definirInmuebleCumplimientoService.avanzar(id_expediente),
  });
}
