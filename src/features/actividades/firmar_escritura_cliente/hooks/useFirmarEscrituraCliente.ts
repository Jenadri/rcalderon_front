import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type {
  FirmarEscrituraCliente,
  FirmarEscrituraClienteContacto,
} from '../models/firmar_escritura_cliente';
import type { ControlesFirmarEscrituraCliente } from '../models/catalogo';
import { firmarEscrituraClienteService } from '../api/firmarEscrituraClienteService';

export function useFirmarEscrituraCliente(id_expediente: number) {
  return useQuery({
    queryKey: ['firmar-escritura-cliente', id_expediente],
    queryFn: () => firmarEscrituraClienteService.getByExpediente(id_expediente),
    enabled: id_expediente > 0,
  });
}

export function useControlesFirmarEscrituraCliente(id_expediente: number) {
  return useQuery<ApiResponse<ControlesFirmarEscrituraCliente>>({
    queryKey: ['firmar-escritura-cliente-controles', id_expediente],
    queryFn: () => firmarEscrituraClienteService.getControles(id_expediente),
    enabled: id_expediente > 0,
  });
}

export function useUpsertFirmarEscrituraCliente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: FirmarEscrituraCliente) => firmarEscrituraClienteService.guardar(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['firmar-escritura-cliente', variables.id_expediente] });
    },
  });
}

export function useAvanzarFirmarEscrituraCliente() {
  return useMutation({
    mutationFn: (id_expediente: number) => firmarEscrituraClienteService.avanzar(id_expediente),
  });
}

export function useContactosFirmarEscrituraCliente(id_expediente: number) {
  return useQuery({
    queryKey: ['firmar-escritura-cliente-contactos', id_expediente],
    queryFn: () => firmarEscrituraClienteService.getContactos(id_expediente),
    enabled: id_expediente > 0,
  });
}

export function useCrearContactoFirmarEscrituraCliente(id_expediente: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<FirmarEscrituraClienteContacto>) =>
      firmarEscrituraClienteService.crearContacto(id_expediente, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['firmar-escritura-cliente-contactos', id_expediente] });
    },
  });
}
