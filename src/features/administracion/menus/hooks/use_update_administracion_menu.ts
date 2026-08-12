import { useMutation } from '@tanstack/react-query';

import { administracion_menus_service } from '../api/administracion_menus_service';

export const use_update_administracion_menu = () => {
  const mutation = useMutation({
    mutationFn: administracion_menus_service.update,
  });

  return {
    update_menu: mutation.mutateAsync,

    response: mutation.data,

    loading: mutation.isPending,

    error: mutation.error,
  };
};
