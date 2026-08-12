import { useQuery } from '@tanstack/react-query';
import { tradicionesConocidasService } from '../api/tradiciones_conocidas_service';

export const useCatalogosTradicionConocida = () => {
  const vip = useQuery({
    queryKey: ['catalogo-vip'],
    queryFn: tradicionesConocidasService.getVipOptions,
  });

  const proyectoAvTipo = useQuery({
    queryKey: ['catalogo-proyecto-av-tipo'],
    queryFn: tradicionesConocidasService.getProyectoAvTipoOptions,
  });

  const tipoDesembolso = useQuery({
    queryKey: ['catalogo-tipo-desembolso'],
    queryFn: tradicionesConocidasService.getTipoDesembolsoOptions,
  });

  const ciudad = useQuery({
    queryKey: ['catalogo-ciudad'],
    queryFn: tradicionesConocidasService.getCiudadOptions,
  });

  return {
    vipOptions: vip.data?.detail ?? [],
    proyectoAvTipoOptions: proyectoAvTipo.data?.detail ?? [],
    tipoDesembolsoOptions: tipoDesembolso.data?.detail ?? [],
    ciudadOptions: ciudad.data?.detail ?? [],
    loading: vip.isLoading || proyectoAvTipo.isLoading || tipoDesembolso.isLoading || ciudad.isLoading,
  };
};
