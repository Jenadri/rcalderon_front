import { useQuery } from '@tanstack/react-query';

import { administracion_permisos_service } from '../api/administracion_permisos_service';

export const use_get_security_actions = () => {
  const query = useQuery({
    queryKey: ['administracion-security-actions'],
    queryFn: administracion_permisos_service.get_security_actions,
  });

  return {
    security_actions: query.data?.detail ?? [],
    response: query.data,

    loading: query.isLoading,
    fetching: query.isFetching,

    error: query.error,

    reload_security_actions: query.refetch,
  };
};
