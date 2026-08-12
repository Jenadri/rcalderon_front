import { useMutation } from '@tanstack/react-query';

import { administracion_permisos_service } from '../api/administracion_permisos_service';

export const use_save_role_permission = () => {
  const mutation = useMutation({
    mutationFn: administracion_permisos_service.save_role_permission,
  });

  return {
    save_role_permission: mutation.mutateAsync,

    response: mutation.data,

    loading: mutation.isPending,

    error: mutation.error,
  };
};
