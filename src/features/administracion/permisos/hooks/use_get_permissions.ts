import { useMutation } from '@tanstack/react-query';

import { administracion_permisos_service } from '../api/administracion_permisos_service';

export const use_get_permissions = () => {
  const mutation = useMutation({
    mutationFn: administracion_permisos_service.get_permissions,
  });

  return {
    get_permissions: mutation.mutateAsync,

    response: mutation.data,
    permissions: mutation.data?.detail ?? [],

    loading: mutation.isPending,

    error: mutation.error,
  };
};
