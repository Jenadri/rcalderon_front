import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiResponse } from "@/core/api/models/ApiResponse";
import { validarCumplimientoPoliticasService } from "../api/validarCumplimientoPoliticasService";
import type {
  AdicionarEscalamientoRequest,
  AvanzarValidarCumplimientoPoliticasResponse,
  ControlesValidarCumplimientoPoliticas,
  EscalamientoArea,
  OrigenSubprocesoCumplimiento,
  ValidarCumplimientoPoliticasDetalle,
  ValidarCumplimientoPoliticasFormulario,
  ValidarCumplimientoPoliticasRequest,
} from "../models/validarCumplimientoPoliticas";

export function useValidarCumplimientoPoliticas(idExpediente: number) {
  return useQuery<ApiResponse<ValidarCumplimientoPoliticasDetalle>>({
    queryKey: ["validar-cumplimiento-politicas", idExpediente],
    queryFn: () =>
      validarCumplimientoPoliticasService.getByExpediente(idExpediente),
    enabled: idExpediente > 0,
  });
}

export function useControlesValidarCumplimientoPoliticas(idExpediente: number) {
  return useQuery<ApiResponse<ControlesValidarCumplimientoPoliticas>>({
    queryKey: ["controles-validar-cumplimiento-politicas", idExpediente],
    queryFn: () =>
      validarCumplimientoPoliticasService.getControles(idExpediente),
    enabled: idExpediente > 0,
  });
}

export function useOrigenSubprocesoCumplimiento(idExpediente: number) {
  return useQuery<ApiResponse<OrigenSubprocesoCumplimiento>>({
    queryKey: ["origen-subproceso-cumplimiento", idExpediente],
    queryFn: () => {
      return validarCumplimientoPoliticasService.getOrigenSubproceso(idExpediente);
    },
    enabled: idExpediente > 0,
  });
}

export function useGuardarValidarCumplimientoPoliticas() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<ValidarCumplimientoPoliticasFormulario>,
    Error,
    ValidarCumplimientoPoliticasRequest
  >({
    mutationFn: validarCumplimientoPoliticasService.guardar,
    onSuccess: (_, variables) =>
      queryClient.invalidateQueries({
        queryKey: [
          "validar-cumplimiento-politicas",
          variables.formulario.id_expediente,
        ],
      }),
  });
}

export function useAdicionarEscalamientoCumplimiento() {
  const queryClient = useQueryClient();
  return useMutation<
    ApiResponse<EscalamientoArea>,
    Error,
    { idExpediente: number; payload: AdicionarEscalamientoRequest }
  >({
    mutationFn: ({ idExpediente, payload }) =>
      validarCumplimientoPoliticasService.adicionarEscalamiento(
        idExpediente,
        payload,
      ),
    onSuccess: (_, variables) =>
      queryClient.invalidateQueries({
        queryKey: ["validar-cumplimiento-politicas", variables.idExpediente],
      }),
  });
}

export function useAvanzarValidarCumplimientoPoliticas() {
  return useMutation<ApiResponse<AvanzarValidarCumplimientoPoliticasResponse>, Error, number>({
    mutationFn: async (idExpediente) => {
      return validarCumplimientoPoliticasService.avanzar(idExpediente);
    },
  });
}
