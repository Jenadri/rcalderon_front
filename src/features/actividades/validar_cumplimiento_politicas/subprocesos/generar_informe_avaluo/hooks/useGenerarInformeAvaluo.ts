
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { generarInformeAvaluoService } from '../api/generarInformeAvaluoService';
import type { GenerarInformeAvaluo } from '../models/generarInformeAvaluo';

export function useGenerarInformeAvaluo(idExpediente: number) {
  return useQuery({
    queryKey: ['generar-informe-avaluo', idExpediente],
    queryFn: () => generarInformeAvaluoService.getByExpediente(idExpediente),
    enabled: idExpediente > 0,
  });
}


export function useGenerarInformeControles(idExpediente: number) {
  return useQuery({
    queryKey: ['generar-informe-avaluo-controles', idExpediente],
    queryFn: () => generarInformeAvaluoService.getControles(idExpediente),
    enabled: idExpediente > 0,
  });
}

export function useConfiguracionNhia(idExpediente: number, idTipoInmueble: number | null) {
  return useQuery({
    queryKey: ['configuracion-nhia', idExpediente, idTipoInmueble],
    queryFn: () => generarInformeAvaluoService.getConfiguracionNhia(idExpediente, idTipoInmueble ?? 0),
    enabled: idExpediente > 0 && Boolean(idTipoInmueble),
  });
}

export function useGuardarGenerarInforme(idExpediente: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerarInformeAvaluo) => generarInformeAvaluoService.guardar(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['generar-informe-avaluo', idExpediente] }),
        queryClient.invalidateQueries({ queryKey: ['bitacora', idExpediente] }),
      ]);
    },
  });
}

export function useAvanzarGenerarInforme(idExpediente: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => generarInformeAvaluoService.avanzar(idExpediente),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['bitacora', idExpediente] });
    },
  });
}

export function useDescargarCertificacionNhia(idExpediente: number) {
  return useMutation({
    mutationFn: () => generarInformeAvaluoService.descargarCertificacion(idExpediente),
  });
}


