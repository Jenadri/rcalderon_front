import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gestionarCreditoCxiService } from '../api/gestionarCreditoCxiService';
import type { GestionarCreditoCxiFormulario } from '../models/gestionar_credito_cxi';

const query_key = 'gestionar-credito-cxi';

export function useGestionarCreditoCxi(id_expediente: number) {
  return useQuery({
    queryKey: [query_key, id_expediente],
    queryFn: () => gestionarCreditoCxiService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
    refetchInterval: (query) =>
      query.state.data?.detail.actividades_paralelas_finalizadas ? false : 10_000,
  });
}

export function useControlesGestionarCreditoCxi(id_expediente: number) {
  return useQuery({
    queryKey: [`${query_key}-controles`, id_expediente],
    queryFn: () => gestionarCreditoCxiService.getControles(),
    enabled: id_expediente > 0,
  });
}

export function useGuardarGestionarCreditoCxi() {
  const query_client = useQueryClient();

  return useMutation({
    mutationFn: (formulario: GestionarCreditoCxiFormulario) =>
      gestionarCreditoCxiService.guardar(formulario),
    onSuccess: (_, variables) => {
      query_client.invalidateQueries({
        queryKey: [query_key, variables.id_expediente],
      });
    },
  });
}

export function useAvanzarGestionarCreditoCxi() {
  return useMutation({
    mutationFn: (id_expediente: number) =>
      gestionarCreditoCxiService.avanzar(id_expediente),
  });
}
