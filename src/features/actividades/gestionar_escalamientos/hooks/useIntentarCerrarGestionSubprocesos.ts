import { useMutation } from '@tanstack/react-query';
import { gestionarEscalamientosService } from
  '../api/gestionarEscalamientosService';

export function useIntentarCerrarGestionSubprocesos() {
  return useMutation({
    mutationFn: (idExpediente: number) =>
      gestionarEscalamientosService.intentarCerrarGestionSubprocesos(
        idExpediente,
      ),
  });
}
