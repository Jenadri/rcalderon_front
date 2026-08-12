import { useMutation } from '@tanstack/react-query';

import { administracion_menus_service } from '../api/administracion_menus_service';

export const use_create_administracion_menu = () => {
  const mutation = useMutation({
    mutationFn: administracion_menus_service.create,
  });

  return {
    create_menu: mutation.mutateAsync,

    response: mutation.data,

    loading: mutation.isPending,

    error: mutation.error,
  };
};
