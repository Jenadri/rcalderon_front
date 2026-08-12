import { useQuery } from '@tanstack/react-query';

import { administracion_permisos_service } from '../api/administracion_permisos_service';

export const use_get_business_entities = () => {
  const query = useQuery({
    queryKey: ['administracion-business-entities'],
    queryFn: administracion_permisos_service.get_business_entities,
  });

  return {
    business_entities: query.data?.detail ?? [],
    response: query.data,

    loading: query.isLoading,
    fetching: query.isFetching,

    error: query.error,

    reload_business_entities: query.refetch,
  };
};
