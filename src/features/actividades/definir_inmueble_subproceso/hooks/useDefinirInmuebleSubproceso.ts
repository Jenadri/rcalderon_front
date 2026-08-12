import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import {
  EMPTY_CONTROLES_VALIDAR_INFORMACION,
  type ControlesValidarInformacion,
} from '../../validar_informacion/models/catalogo';
import { definirInmuebleSubprocesoService } from
  '../api/definirInmuebleSubprocesoService';
import type {
  DefinirInmuebleSubprocesoAvanzarResponse,
  DefinirInmuebleSubprocesoBBVA,
} from '../models/definir_inmueble_subproceso';

export function useDefinirInmuebleSubproceso(id_expediente: number) {
  return useQuery<ApiResponse<DefinirInmuebleSubprocesoBBVA | null>>({
    queryKey: ['definir-inmueble-subproceso', id_expediente],
    queryFn: () =>
      definirInmuebleSubprocesoService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}

export function useControlesDefinirInmuebleSubproceso(id_expediente: number) {
  return useQuery<ApiResponse<ControlesValidarInformacion>>({
    queryKey: ['controles-definir-inmueble-subproceso', id_expediente],
    queryFn: () => definirInmuebleSubprocesoService.getControles(),
    enabled: id_expediente > 0,
    placeholderData: {
      status: true,
      detail: EMPTY_CONTROLES_VALIDAR_INFORMACION,
      message: '',
    },
  });
}

export function useUpsertDefinirInmuebleSubproceso() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<DefinirInmuebleSubprocesoBBVA>,
    Error,
    DefinirInmuebleSubprocesoBBVA
  >({
    mutationFn: (payload) => definirInmuebleSubprocesoService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['definir-inmueble-subproceso', variables.id_expediente],
      });
    },
  });
}

export function useAvanzarDefinirInmuebleSubproceso() {
  return useMutation<
    ApiResponse<DefinirInmuebleSubprocesoAvanzarResponse>,
    Error,
    { id_expediente: number; confirmar: boolean }
  >({
    mutationFn: ({ id_expediente, confirmar }) =>
      definirInmuebleSubprocesoService.avanzar(id_expediente, confirmar),
  });
}
