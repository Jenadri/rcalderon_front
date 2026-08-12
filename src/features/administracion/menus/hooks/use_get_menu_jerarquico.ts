import { useMutation } from '@tanstack/react-query';

import { administracion_menus_service } from '../api/administracion_menus_service';

export const use_get_menu_jerarquico = () => {
  const mutation = useMutation({
    mutationFn: administracion_menus_service.get_menu_jerarquico,
  });

  return {
    get_menu_jerarquico: mutation.mutateAsync,

    response: mutation.data,
    menus: mutation.data?.detail ?? [],

    loading: mutation.isPending,

    error: mutation.error,
  };
};
