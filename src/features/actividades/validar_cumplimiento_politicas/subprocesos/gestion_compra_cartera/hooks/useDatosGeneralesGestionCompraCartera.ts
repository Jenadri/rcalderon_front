
import { useQuery } from '@tanstack/react-query';
import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { DatosGeneralesCompraCartera } from '../models/gestionCompraCartera';
import { gestionCompraCarteraService } from '../api/gestionCompraCarteraService';

export function useDatosGeneralesGestionCompraCartera(id_expediente: number) {
  return useQuery<ApiResponse<DatosGeneralesCompraCartera>>({
    queryKey: ['gestion_compra_cartera_datos_generales', id_expediente],
    queryFn: () => gestionCompraCarteraService.getDatosGenerales(id_expediente),
    enabled: id_expediente > 0,
  });
}


