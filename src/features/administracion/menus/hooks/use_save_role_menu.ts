import { useMutation } from '@tanstack/react-query';

import { administracion_menus_service } from '../api/administracion_menus_service';

export const use_save_role_menu = () => {
  const mutation = useMutation({
    mutationFn: administracion_menus_service.save_role_menu,
  });

  return {
    save_role_menu: mutation.mutateAsync,

    response: mutation.data,

    loading: mutation.isPending,

    error: mutation.error,
  };
};
