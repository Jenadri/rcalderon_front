import { useQuery } from '@tanstack/react-query';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { administracion_menu } from '../models/administracion_menus_dto';

import { administracion_menus_service } from '../api/administracion_menus_service';

export const use_administracion_menus = () => {
  const query = useQuery<
    ApiResponse<administracion_menu[]>,
    Error
  >({
    queryKey: ['administracion-menus'],
    queryFn: administracion_menus_service.get_menus,
  });

  return {
    menus: query.data?.detail ?? [],
    response: query.data,

    loading: query.isLoading,
    fetching: query.isFetching,

    error: query.error,

    reload_menus: query.refetch,
  };
};
