import { useMutation } from '@tanstack/react-query';

import { administracion_permisos_service } from '../api/administracion_permisos_service';

export const use_get_permission_by_role = () => {
  const mutation = useMutation({
    mutationFn: administracion_permisos_service.get_permission_by_role,
  });

  return {
    get_permission_by_role: mutation.mutateAsync,

    response: mutation.data,
    permissions: mutation.data?.detail ?? [],

    loading: mutation.isPending,

    error: mutation.error,
  };
};
