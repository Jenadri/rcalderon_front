import { useQuery } from '@tanstack/react-query';

import type { ApiResponse } from '@/core/api/models/ApiResponse';
import type { menu_item_dto } from '../models/administracion_menus_dto';

import { administracion_menus_service } from '../api/administracion_menus_service';

const EMPTY_MENUS: menu_item_dto[] = [];

export const use_get_menu_view_role = (enabled = true) => {
  const query = useQuery<ApiResponse<menu_item_dto[]>, Error>({
    queryKey: ['menu-view-role'],
    queryFn: administracion_menus_service.get_menu_view_role,
    enabled,
  });

  return {
    menus: query.data?.detail ?? EMPTY_MENUS,
    response: query.data,

    loading: query.isLoading,
    fetching: query.isFetching,

    error: query.error,

    reload_menus: query.refetch,
  };
};
